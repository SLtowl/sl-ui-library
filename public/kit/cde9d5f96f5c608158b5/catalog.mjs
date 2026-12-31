import {visit,visibleCount,viewport} from './visit.mjs'
import {createBrowser,revealCategory} from './browser.mjs'
import {isSample,paintStage,prepareScenes} from './finish.mjs'

const materials=['glass','matte','product']
const first=['glass-generate','glass-share','glass-record','matte-copy','matte-download','matte-like']
const styleOf=c=>c.collection||'matte'

// Some cards wrap their notes onto more lines than the original size table
// assumed. Allow for the stage inset before fitting the content, not after
// it mounts. This also keeps lazy rows from pushing neighbours down.
const taller={
  'matte-inputs-account-services-returns-v11':878,
  'matte-feedback-next-twenty-not-found-v11':776,
  'matte-navigation-compositions-footer-v11':349,
  'matte-navigation-route-finder-v11':455,
  'matte-inputs-compositions-wizard-v11':392,
  'matte-inputs-account-extensions-ownership-v11':610,
  'matte-selection-account-extensions-rewards-v11':681,
  'matte-inputs-compositions-newsletter-v11':273
}
export function previewBounds(id,size){
  if(id==='product-weekdays')return [328,104]
  if(!size)return
  const [width,height]=size
  // Include padding and responsive field labels in the fitting envelope.
  const inset=id.includes('-account-extensions-')?164:id.endsWith('-v11')?60:24
  return [width,Math.max(height,taller[id]||0)+inset]
}

// Mount at most one desktop row at a time. Prioritize visible cards and
// measure their stages together before any shadow roots change the layout.
export function previewQueue(wakeCard){
  const pending=new Map()
  // A finger can move several rows during a mobile round trip. Start the
  // next screen of controls early, with one speculative mount per frame.
  const phone=viewport.width<=680
  const margin=phone&&!navigator.connection?.saveData?Math.min(750,Math.round(viewport.height*.82)):120
  let frame=0,settle=0,lastY=0,lastTime=0
  function schedule(){
    if(!frame&&!settle&&pending.size)frame=requestAnimationFrame(drain)
  }
  // Fast flings can cross dozens of rows before a single demo is ready.
  // Keep the queue live but leave those rows alone until scrolling slows.
  function resume(){
    settle=0
    schedule()
  }
  visit.on(window,'scroll',()=>{
    const now=performance.now(),y=scrollY
    const speed=Math.abs(y-lastY)/Math.max(8,Math.min(now-lastTime,45))
    lastY=y;lastTime=now
    if(speed>3.6){
      clearTimeout(settle)
      settle=setTimeout(resume,85)
    }else if(settle&&speed<1.6){
      clearTimeout(settle)
      resume()
    }
  },{passive:true})
  const observer=new IntersectionObserver(entries=>{
    for(const {target, isIntersecting, boundingClientRect:r} of entries){
      if(isIntersecting&&target.isConnected)pending.set(target,r.top+scrollY)
      else pending.delete(target)
    }
    schedule()
  },{rootMargin:margin+'px 0px'})
  function drain(){
    frame=0
    if(settle||!pending.size)return
    const y=scrollY,h=innerHeight
    const priority=top=>Math.max(0,top-y-h,y-top-160)
    const batch=[...pending].sort((a,b)=>priority(a[1])-priority(b[1])).slice(0,3)
    const sizes=batch.map(([card])=>{
      if(card.dataset.material==='glass')return
      const stage=card.firstElementChild
      return {clientWidth:stage.clientWidth,clientHeight:stage.clientHeight}
    })
    const start=performance.now()
    for(const [i,[card]] of batch.entries()){
      pending.delete(card)
      if(card.isConnected){
        wakeCard(card,sizes[i])
        if(card.dataset.id==='product-transfer'){
          const preview=card.querySelector('sl-preview')
          // Keep the full accessible name. The amount field also has a
          // currency switch and a Max button inside its fixed width.
          const label=()=>{
            const field=preview.shadowRoot?.querySelector('input[inputmode=decimal]')
            if(field)field.placeholder='Amount'
          }
          if(preview?.dataset.ready)label()
          else preview?.addEventListener('previewloaded',label,{once:true})
        }
      }
      if(performance.now()-start>4||(phone&&priority(batch[i][1])>0))break
    }
    schedule()
  }
  return {
    observe(card,firstPaint=false){
      if(card.firstElementChild.firstElementChild)return
      if(firstPaint)wakeCard(card)
      else observer.observe(card)
    },
    unobserve(card){pending.delete(card);observer.unobserve(card)},
    disconnect(){
      cancelAnimationFrame(frame);frame=0
      clearTimeout(settle);settle=0
      pending.clear();observer.disconnect();observer.takeRecords()
    }
  }
}

// The close button moves out of this strip for Glass. Its available width
// can therefore change without a window resize, including on first open.
function fitSourceTabs(moveKnob){
  const tabs=document.getElementById('sheet-tabs')
  visit.watch(new ResizeObserver(([entry])=>{
    const width=entry.contentRect.width
    if(!width)return
    const js=tabs.querySelector('button[data-file="example.js"]')
    if(js){
      js.setAttribute('aria-label','JavaScript')
      const label=width<230?'JS':'JavaScript'
      if(js.textContent!==label)js.textContent=label
    }
    moveKnob(true)
  })).observe(tabs)
}

export function createCatalog({components,categories,sizes,makeCard,previewsInView,state,words,hay,build,saveUrl,peek,moveKnob}){
  const {select,categoryStart}=createBrowser(categories,components,'Components')
  visit.watch(previewsInView)
  fitSourceTabs(moveKnob)
  prepareScenes(components)
  const main=document.querySelector('#main'),q=document.querySelector('#q')
  const width={'data-display':400,navigation:340,overlays:320,menus:320}
  const groups=new Map(materials.map(id=>[id,new Set(components.filter(c=>styleOf(c)===id).map(c=>c.category))]))
  const params=new URLSearchParams(location.search)
  const open=params.get('open')||params.get('component')
  const linked=open&&components.find(c=>c.id===open)
  if(linked&&!state.coll&&!state.q){
    state.cat=linked.category
    state.coll=styleOf(linked)
  }
  const covers=document.createElement('div')
  covers.className='covers'
  covers.setAttribute('role','group')
  covers.setAttribute('aria-label','Collection')
  document.querySelector('#dock').before(covers)
  const buttons=materials.map(id=>{
    const b=document.createElement('button')
    b.type='button'
    b.dataset.material=id
    b.innerHTML='<span>'+id[0].toUpperCase()+id.slice(1)+'</span><i aria-hidden="true"><i></i></i>'
    b.onclick=()=>switchView(groups.get(id).has(state.cat)?state.cat:'buttons',id)
    covers.append(b)
    return b
  })
  covers.addEventListener('keydown',e=>{
    if(!['ArrowRight','ArrowLeft'].includes(e.key))return
    e.preventDefault()
    const delta=e.key==='ArrowRight'?1:-1
    const b=buttons[(buttons.indexOf(e.target)+delta+buttons.length)%buttons.length]
    b.focus({preventScroll:true})
    b.click()
  })
  function switchView(cat,style){
    if(state.cat===cat&&state.coll===style&&!state.q&&!q.value)return
    const top=categoryStart()
    state.cat=cat
    q.value=state.q=''
    state.coll=style
    build()
    revealCategory(main.querySelector('.track').children)
    saveUrl(true)
    if(top!==window.scrollY)scrollTo({top,behavior:'instant'})
  }
  function jumpTo(index){
    const cat=categories[index]?.id
    if(cat)switchView(cat,state.coll)
  }
  let dockState,initial=true
  function buildComponents(){
    const g=categories.find(x=>x.id===state.cat)||categories[0]
    state.cat=g.id
    document.querySelector('#clear-search').hidden=!q.value
    const terms=words(),search=terms.length>0
    if(!groups.get(state.coll)?.has(g.id))state.coll=materials.find(k=>groups.get(k).has(g.id))
    const glass=state.coll==='glass'&&g.id==='buttons'&&!search
    const list=search?components.filter(c=>terms.every(t=>hay.get(c.id).includes(t))):
      components.filter(c=>c.category===g.id&&(styleOf(c)===state.coll||(glass&&isSample(c.id))))
    const order=c=>first.indexOf(c.id)+1||100
    if(glass)list.sort((a,b)=>order(a)-order(b))
    if(peek)list.splice(12)
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(!search&&b.dataset.material===state.coll)))
    const nextDock=state.coll+'/'+(search?'results':g.id)
    if(nextDock!==dockState){
      select(search?null:g.id,groups.get(state.coll))
      dockState=nextDock
    }
    const retained=search&&main.querySelector('.shelf[data-category=results]')
    const section=retained||document.createElement('section')
    section.className='shelf'
    section.dataset.category=search?'results':g.id
    section.style.setProperty('--min',search?300:width[g.id]||300)
    if(!search)section.dataset.collection=state.coll
    if(!retained)section.innerHTML='<div class="shelf-head"><h2></h2><span></span></div><div class="track"></div>'
    const title=section.firstElementChild,track=section.querySelector('.track')
    title.querySelector('h2').textContent=search?'Results':g.label
    title.querySelector('span').textContent=list.length
    title.setAttribute('aria-live','polite')
    // Results stay in catalog order. Preserve live shadow roots and their
    // interaction state when a more specific query still matches a card.
    if(retained){
      section.querySelector('.no-results')?.remove()
      const keep=new Set(list.map(c=>c.id))
      for(const card of Array.from(track.children))if(!keep.has(card.dataset.id))card.remove()
    }
    if(!list.length){
      const empty=document.createElement('div')
      empty.className='no-results'
      empty.innerHTML='<h3>No matching components</h3><button type="button">Clear search</button>'
      empty.querySelector('button').onclick=()=>{switchView(g.id,state.coll);q.focus()}
      section.append(empty)
    }
    let remaining=track.firstElementChild
    for(const c of list){
      if(remaining?.dataset.id===c.id){remaining=remaining.nextElementSibling;continue}
      const card=makeCard(c)
      card.dataset.material=glass?'glass':styleOf(c)
      if(card.dataset.material==='matte'){
        const size=previewBounds(c.id,sizes[c.id])
        if(size&&size[1]>235){
          card.style.setProperty('--content-floor',Math.ceil(Math.min(640,(size[1]+24)*.69))+'px')
          card.style.setProperty('--single-floor',Math.ceil((size[1]+24)*.84)+'px')
        }
      }
      if(card.dataset.material==='glass')paintStage(card,c.id,glass)
      if(search){
        const style=document.createElement('small')
        style.textContent=styleOf(c)
        card.querySelector('.foot b').after(style)
      }
      track.insertBefore(card,remaining)
    }
    if(!retained)main.replaceChildren(section)
    const prime=initial&&glass&&!params.size&&!document.documentElement.hasAttribute('data-restored')
    initial=false
    // The first three Glass buttons form the first phone screen. The
    // observer picks up the partial row and taller screens after paint.
    const eager=!prime?0:viewport.width<=680?Math.min(3,Math.ceil(viewport.height/260)):visibleCount(track.children)
    let i=0
    for(const card of track.children){
      previewsInView.observe(card,prime&&i<eager)
      i++
    }
  }
  return {buildComponents,jumpTo,categoryStart}
}
