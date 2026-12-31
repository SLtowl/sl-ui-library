import {mountReviewHeader} from '/site-shell/motion-shell.mjs'
import {categories,examples,posters} from '/motion/library.mjs'
import {openPage} from './entry.mjs'

import {initialEntry,viewport} from './visit.mjs'

export function startMotion(visit){
  if(visit.connectMotion)return visit.connectMotion
  // The first Layout cards are real server markup. Let the browser present
  // them and the shared header while the editor and remaining demos load.
  mountReviewHeader({current:'Motion',catalogSearch:true})
  const grid=document.getElementById('motions')
  const early=new AbortController()
  const field=document.getElementById('q')
  let action,typed
  seedMotion(grid,field)
  if(grid.firstElementChild){
    document.body.dataset.browser='Motion'
    if(document.documentElement.hasAttribute('data-restored')||
        !visit.from&&performance.getEntriesByType('navigation')[0]?.type==='back_forward'){
      // Preserve the full scroll range even while the editor is loading.
      // startCatalog adopts these same cards and adds live controls.
      extendLayout(grid,Infinity)
      document.dispatchEvent(new Event('sl-grid-resume'))
    }else openPage()

    // An early press should reach exactly the item that was visible. Do
    // not intercept scrolling, native links or a press inside a live iframe.
    const options={signal:early.signal}
    grid.addEventListener('click',event=>{
      const {target}=event
      if(!target.matches('.stage,[data-open]'))return
      const rect=target.getBoundingClientRect()
      action={target,x:event.clientX-rect.left,y:event.clientY-rect.top}
    },options)
    field.addEventListener('input',()=>{typed=field.value;action=null},options)
    field.form?.addEventListener('submit',e=>e.preventDefault(),options)
  }
  visit.leave(()=>early.abort())

  function connectMotion(){
    early.abort()
    if(typed!==undefined){
      field.value=typed
      field.dispatchEvent(new Event('input',{bubbles:true}))
    }
    if(action){
      const {target,x,y}=action
      action=null
      if(target.matches('[data-open]'))target.click()
      else{
        const box=target.getBoundingClientRect()
        target.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:box.left+x,clientY:box.top+y}))
      }
    }
  }
  visit.connectMotion=connectMotion
  return connectMotion
}

initialEntry(import.meta.url,startMotion)

// Extend the server's first six cells in a detached grid. The live studio
// adopts these exact image nodes, including the rows on taller displays.
export function extendLayout(grid,limit){
  if(grid.childElementCount>=limit)return
  const existing=new Set(Array.from(grid.children,el=>el.dataset.id))
  for(const item of examples){
    if(item.category!=='layout'||existing.has(item.id))continue
    const card=document.createElement('article')
    card.className='card'
    card.dataset.id=item.id
    fillMotionCard(card,item,true)
    grid.append(card)
    if(grid.childElementCount>=limit)break
  }
}

export function fillMotionCard(card,item,eager){
  if(!card.firstElementChild){
    card.innerHTML='<div class="stage"></div><div class="foot"><b></b><button class="open" type="button" data-open>Open code</button></div>'
    const name=card.querySelector('b')
    name.title=name.textContent=item.name
    card.querySelector('button').setAttribute('aria-label','Open '+item.name+' code')
  }
  const stage=card.firstElementChild
  const src=posters[item.id]
  if(src&&!stage.querySelector('img')){
    const img=document.createElement('img')
    img.className='motion-poster'
    img.alt=''
    img.draggable=false
    img.decoding='async'
    if(!eager){
      img.fetchPriority='low'
      if(viewport.width<=680)img.loading='lazy'
    }
    img.src='/motion/'+src
    stage.append(img)
  }
  return stage
}

// A static host can't choose which cards to include for a query. Reuse the
// editor's filter and keep slots in catalog order so clearing a query or
// selecting a different category later never reorders the animations.
export function matchingMotions(category, query) {
  const words = query.toLowerCase().trim().split(/\s+/)
  if (!words[0]) return examples.filter(c => c.category === category)
  return examples.filter(c => {
    const text = [c.category, c.name, c.description, c.tags, 'motion'].join(' ').toLowerCase()
    return words.every(word => text.includes(word))
  })
}

function seedMotion(grid, field) {
  const params = new URLSearchParams(location.search)
  const cat = categories.find(c => c.id === params.get('cat')) || categories[0]
  const query = params.get('q') || ''
  if (cat.id === 'layout' && !query.trim()) return
  field.value = query
  const matches = matchingMotions(cat.id, query)
  const visible = new Set(matches)
  const list = document.createDocumentFragment()
  let priority = 0
  for (const c of examples) {
    const card = document.createElement('article')
    card.className = 'card'
    card.dataset.id = c.id
    card.hidden = !visible.has(c)
    if (!card.hidden) fillMotionCard(card, c, priority++ < 6)
    list.append(card)
  }
  grid.replaceChildren(list)
  document.querySelector('.shelf-head h2').textContent = query.trim() ? 'Results' : cat.label
  document.querySelector('.shelf-head span').textContent = matches.length
  if (!matches.length) {
    const empty = document.getElementById('empty-category')
    empty.querySelector('p').textContent = 'No matches. Try another word.'
    empty.querySelector('button').textContent = 'Clear search'
    empty.hidden = false
  }
}
