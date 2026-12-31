import {initialEntry,viewport} from '/kit/cde9d5f96f5c608158b5/visit.mjs'
import {createBrowser,revealCategory,createMotionMemory} from '/kit/cde9d5f96f5c608158b5/browser.mjs';
import {showDialog,hideDialog} from '/kit/cde9d5f96f5c608158b5/browser.mjs';
import {createStudio} from './studio.mjs'
import {categories,examples,previews,posters,configuredSource,controls} from './library.mjs'
import {startMotion,fillMotionCard,matchingMotions} from '/kit/cde9d5f96f5c608158b5/motion-start.mjs'
      import {createMotionQueue} from '/kit/cde9d5f96f5c608158b5/motion-queue.mjs'
export function mount(visit){
const connectMotion=startMotion(visit)
      const {toolbar,playbackBar,showSettings,sync,flushPreview,query,setPane,clearSettings}=createStudio()

const recent=createMotionMemory();



function moveKnob(instant){const knob=tabsEl.querySelector('.tabs-knob'),b=tabsEl.querySelector('[aria-selected=true]');if(!knob||!b)return;if(instant)knob.style.transition='none';knob.style.width=b.offsetWidth+'px';knob.style.transform=`translateX(${b.offsetLeft}px)`;if(instant){knob.offsetWidth;knob.style.transition=''}}
function drawTabs(list,current){const knob=document.createElement('span');knob.className='tabs-knob';tabsEl.replaceChildren(knob,...list.map(([label,file])=>{const b=document.createElement('button');b.type='button';b.role='tab';b.textContent=label;b.dataset.file=file;b.setAttribute('aria-selected',String(file===current));return b}))}
// A small colouring pass, one expression for all five formats. The text itself is unchanged, so Copy gives the exact source.
const TOKENS=/(<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|(<\/?[a-zA-Z][\w:-]*|\/?>)|\b(import|export|default|from|const|let|var|function|return|if|else|for|while|new|class|async|await|this|true|false|null|undefined)\b|([\w-]+(?==["'{]|\s*:\s))|(#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em|ms|s|%|vh|vw|deg)?)/g,TOKEN_CLASS=['c','s','t','k','a','n'];
const esc=t=>t.replace(/[&<>]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[m]);
function paintCode(text){if(text.length>240000){code.textContent=text;return}let html='',at=0;for(const m of text.matchAll(TOKENS)){const kind=m.slice(1).findIndex(Boolean);if(kind<0)continue;html+=esc(text.slice(at,m.index))+`<span class="${TOKEN_CLASS[kind]}">${esc(m[0])}</span>`;at=m.index+m[0].length}code.innerHTML=html+esc(text.slice(at))}
function showSource(file,instant){const mine=++shown;for(const b of tabsEl.querySelectorAll('button'))b.setAttribute('aria-selected',String(b.dataset.file===file));moveKnob(instant);copyBtn.disabled=true;const slow=setTimeout(()=>{if(mine===shown)code.textContent='Preparing source…'},200);Promise.resolve(sheetSource.load(file)).then(text=>{clearTimeout(slow);if(mine!==shown)return;paintCode(text);code.scrollTop=0;copyBtn.disabled=false;if(!calm.matches)code.animate([{opacity:0},{opacity:1}],{duration:260,easing:'ease-out'})}).catch(()=>{clearTimeout(slow);if(mine===shown)code.textContent='Could not load this file. Please try again.'})}

function setFx(b,state,back){clearTimeout(b._t);if(state)b.dataset.state=state;else delete b.dataset.state;if(back)b._t=setTimeout(()=>setFx(b),back)}



const $=s=>document.querySelector(s), calm=matchMedia('(prefers-reduced-motion:reduce)')
const sheet=$('#sheet'),big=$('#sheet-big'),tabsEl=$('#sheet-tabs'),code=$('#sheet-code'),copyBtn=$('#sheet-copy'),zipBtn=$('#sheet-zip')
let shown=0,sheetSource
const formats=[['Motion','motion.js'],['HTML','index.html'],['CSS','style.css'],['JS','example.js']]
// A screenful of demos shares one autoplay queue. User input still plays
// immediately, and leaving the viewport removes any pending introduction.
const introductions=new Map()
let timer,nextCue=0
function manualInput(){
 nextCue=Math.max(nextCue,performance.now()+840)
 if(introductions.size)advanceQueue()
}
function advanceQueue(){
 clearTimeout(timer)
 if(!introductions.size||sheet.open||document.hidden)return
 timer=setTimeout(()=>{
  if(!introductions.size||sheet.open||document.hidden)return
  const [frame,play]=introductions.entries().next().value
  introductions.delete(frame)
  const time=play()
  if(time)nextCue=performance.now()+Math.max(300,time)
  advanceQueue()
 },Math.max(0,nextCue-performance.now()))
}
function schedule(frame,play){
 if(!frame.isConnected||parked.has(frame.closest('.card')))return ()=>{}
 introductions.set(frame,play)
 advanceQueue()
 return ()=>introductions.delete(frame)
}
visit.on(document,'visibilitychange',advanceQueue)
function preview(c,sourceFrame,initial){
 const f=initial||document.createElement('iframe')
 f.title=c.name
 f.setAttribute('aria-description',c.description)
 f.dataset.motion=c.id
 const [small,full=small]=previews[c.id]
 if(!initial)f.src='./'+(sourceFrame?full:small)
 const openState=sourceFrame?.contentWindow?.layoutState?.()??savedStates.get(c.id)
 function ready(){
   if(!f.isConnected||f.dataset.ready||!f.contentDocument?.querySelector('.demo'))return
   sync(f);recent.watch(f.contentDocument,c.id)
   if(!sourceFrame){
    motionQueue.watchInput(f.contentDocument);for(const type of ['pointerdown','keydown','pointerenter']){
     f.contentDocument.addEventListener(type,manualInput,{passive:true})
    }
   }
   if(c.id==='focus-grid'){
     if(sourceFrame)f.contentWindow.restoreFocusGrid(sourceFrame.contentWindow.currentTile?.()??0)
     else f.contentWindow.previewFocusGrid()
   }
   if(f.contentWindow.startLayoutPreview){
     if(sourceFrame)f.contentWindow.restoreLayout(openState??sourceFrame.contentWindow?.layoutState?.())
     else if(savedStates.has(c.id)){
       f.contentWindow.restoreLayout(savedStates.get(c.id))
       savedStates.delete(c.id)
     }else if(c.category!=='layout'||!f.contentWindow.preparePreview){
       f.contentWindow.startLayoutPreview(200,play=>schedule(f,play))
     }
     // The first five Layout scenes already have useful open states.
     // Their intro would snap back to a collapsed pose over a visible
     // image. Let the user's gesture or Replay animate from this pose.
   }
   f.contentDocument.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!e.defaultPrevented&&sheet.open)hideDialog(sheet)
   })
   f.dataset.ready='1'
 }
 f.addEventListener('sl-motion-ready',ready,{once:true})
 f.onload=()=>{
  ready()
  if(!f.dataset.ready||!f.hasAttribute('data-booting')||!f.isConnected)return
  const doc=f.contentDocument
  // Do not expose a white document while its typeface or images are pending.
  const reveal=()=>{
   if(!f.isConnected)return
   const img=f.parentElement.querySelector('.motion-poster')
   if(img)img.hidden=true
   delete f.dataset.booting
   if(f.pendingTap){
    const [x,y]=f.pendingTap
    delete f.pendingTap
    const node=doc?.elementFromPoint(x,y)
    if(node?.closest('.demo'))node.closest('button,[role="button"]')?.click()
   }
  }
  if(doc?.fonts.status==='loading')doc.fonts.ready.then(reveal)
  else reveal()
 }
 if(initial&&f.contentDocument?.readyState==='complete')f.onload()
 return f
}
// The preview already carries the exact Motion script. Only the defaults
// depend on the editor. Never use the thumbnail's demo code or media URLs.
function sourceForDialog(id,frame){
 const files=new Map()
 let template
 return {async load(file){
  const motion=file==='motion.js'
  const suffix=motion?query(id):''
  if(motion&&frame.dataset.ready){
   if(template===undefined){
    const src=frame.contentDocument?.scripts[0]?.textContent||''
    const marker=src.lastIndexOf('\n'+controls[id].fn+'.defaults = ')
    template=marker>0?src.slice(0,marker):null
   }
   if(template)return configuredSource(id,template,Object.fromEntries(new URLSearchParams(suffix)))
  }
  // An early click may precede iframe readiness. Fall back to the server
  // without retaining variants, and share the three static tabs until close.
  if(!files.has(file)){
   const request=fetch('./'+id+'/'+file).then(r=>{
    if(!r.ok)throw Error('Source unavailable')
    return r.text()
   })
   if(motion)return request.then(async original=>(await import('./motion-export.mjs')).customize(id,original,suffix))
   files.set(file,request.catch(error=>{files.delete(file);throw error}))
  }
  return files.get(file)
 }}
}
let restoreScroll
function openDemo(c,settings){
 restoreScroll={left:scrollX,top:scrollY,behavior:'instant'}
 setFx(copyBtn);setFx(zipBtn)
 sheet.dataset.id=c.id
 $('#sheet-title').textContent=c.name
 $('#sheet-desc').textContent=c.description
 const card=cards.get(c.id)
 mountPreview(c,card)
 const original=card.querySelector('iframe')
 sheetSource=sourceForDialog(c.id,original)
 original.contentWindow?.settlePreview?.()
 const f=preview(c,original)
 let sourceKey
 function viewCode(){
  const first=sourceKey===undefined
  const refresh=sourceKey!==query(c.id)
  setPane(false)
  if(first){
   code.textContent=''
   drawTabs(formats,'motion.js')
  }
  if(!sheet.open)showDialog(sheet)
  // A loading preview still points to about:blank and cannot relay Escape.
  $('#sheet-close').focus({preventScroll:true})
  if(refresh){
   sourceKey=query(c.id)
   setFx(copyBtn)
   setFx(zipBtn)
   showSource('motion.js',true)
  }else moveKnob(true)
 }
 function adjust(){
  showSettings(f,viewCode,()=>hideDialog(sheet))
  if(!sheet.open)showDialog(sheet)
  $('.adjust-panel .x').focus({preventScroll:true})
 }
 const bar=toolbar(f,adjust)
 bar.addEventListener('click',event=>{
  if(event.target.closest('[data-speed-for]')&&!sheet.classList.contains('adjusting')
     &&tabsEl.querySelector('[aria-selected=true]')?.dataset.file==='motion.js'){
   sourceKey=query(c.id)
   setFx(copyBtn)
   showSource('motion.js',true)
  }
 })
 big.replaceChildren(f,hint(c),bar)
 if(settings)adjust()
 else viewCode()
}
// Keep the catalog searchable without starting every demo on page load.
const cards=new Map(), savedStates=new Map(), parked=new Map()
// Keep quick tab switches warm. After that retain only plain selection data,
// not DOM nodes or objects from a detached iframe's JS realm.
function parkPreview(c,card){
 pendingMount.delete(card)
 if(parked.has(card))return
 const f=card.querySelector('iframe')
 if(!f)return
 introductions.delete(f)
 const item={visible:!!f.dataset.visible}
 item.release=()=>{
  if(parked.get(card)!==item)return
  clearTimeout(item.timer)
  parked.delete(card)
  if((!card.hidden&&near.has(card))||!f.isConnected||(sheet.open&&sheet.dataset.id===c.id)||document.activeElement===f)return
  const state=f.contentWindow?.previewSnapshot?.()
  if(state!=null)savedStates.set(c.id,structuredClone(state))
  introductions.delete(f)
  onScreen.unobserve(f)
  const stage=card.querySelector('.stage')
  f.remove()
  const img=stage.querySelector('.motion-poster')
  if(img)img.hidden=false
 }
 item.timer=setTimeout(function retire(){
  if(recent.has(c.id))return
  if(!card.hidden&&motionQueue.scrolling(360)){
    item.timer=setTimeout(retire,400)
    return
  }
  if(window.requestIdleCallback)window.requestIdleCallback(item.release,{timeout:900})
  else item.release()
 },4700)
 parked.set(card,item)
 // Keep a short scroll-back cache even when a search matches the full catalog.

 recent.trim(parked)
}
const onScreen=new IntersectionObserver(entries=>{
 for(const entry of entries){
  const f=entry.target
  if(!f.isConnected)continue
  if(!entry.isIntersecting&&f.dataset.visible)f.contentWindow?.settlePreview?.()
  if(entry.isIntersecting)f.dataset.visible='1'
  else delete f.dataset.visible
 }
},{rootMargin:'24px 0px'})
// Stable card slots allow native find, scrolling and keyboard navigation
// without keeping dozens of browsing contexts or animation clocks alive.
const catalogById=new Map(examples.map(item=>[item.id,item]))
const near=new Set()
// A fast flick can cross many rows in one frame. Keep the dimensions fixed
// and only request a document if its slot is still near the viewport.


      const pendingMount=new Set()
      const motionQueue=createMotionQueue({
        catalogById,posters,near,pendingMount,sheet,
        mountPreview,parkPreview,unpark,ensureBar,
        quiet(until){
          nextCue=Math.max(nextCue,until)
          if(introductions.size)advanceQueue()
        }
      })
      const {windowed,ahead,warmCard,requestBatch}=motionQueue
    
const bindings={
 'radial-layout':'drag','mosaic-layout':'pick','wave-grid':'hover','lens-layout':'hover','snap-layout':'drag',
 'time-flip':'hover','compact-number':'hover','price-roll':'hover','number-scrub':'drag',
 'smart-replace':'hover','weight-wave':'hover','ink-highlight':'hover','text-stream':'hover',
 'word-reflow':'drag','progress-count':'pick'
}
const signs={
 hover:'M5 3L19 13L12.5 14L9 21Z',
 tap:'M9 13V6a2 2 0 1 1 4 0v4l5.5 1.5a3 3 0 0 1 2 3L19 21H10L4 14a2 2 0 0 1 3-2l2 2 M6 7a5 5 0 0 1 10 0',
 drag:'M3 12H21M7 8L3 12L7 16M17 8L21 12L17 16',
 scroll:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0ZM12 6v5',
 run:'M7 4L19 12L7 20Z',
 turn:'M19 7V2M19 7H14M19 7A8 8 0 1 0 20 14'
}
function hint(c){
 const n=document.createElement('span')
 n.className='gesture-hint'
 n.setAttribute('aria-hidden','true')
 let kind=bindings[c.id]||c.action||'tap'
 if(kind==='press'||kind==='hover'&&!matchMedia('(hover:hover)').matches)kind='tap'
 const angle=kind==='drag'&&c.axis==='y'?' style="transform:rotate(90deg)"':''
 const sign=kind==='meter'||kind==='pick'?'tap':kind==='drag'&&c.axis==='turn'?'turn':kind
 const labels={meter:'Pick',pick:'Pick',hover:'Hover',tap:'Tap',drag:'Drag',scroll:'Scroll',run:'Replay'}
 n.innerHTML='<svg viewBox="0 0 24 24"'+angle+'><path d="'+signs[sign]+'"/></svg>'+(c.id==='corner-dock'?'Pick or drag':labels[kind])
 return n
}
function addCard(c,list,existing){
 const card=existing||document.createElement('article')
 if(!existing){
  card.className='card'
  card.dataset.id=c.id
  card.hidden=true
  list.append(card)
 }
 cards.set(c.id,card)
}
// Expand an empty catalog slot only when its category or search is shown.
function prepareCard(c,card,eager){
 if(card.dataset.prepared)return
 card.dataset.prepared='1'
 const stage=fillMotionCard(card,c,eager)
 stage.append(hint(c))
 if(stage.querySelector('iframe'))mountPreview(c,card)
 card.addEventListener('focusin',()=>mountPreview(c,card))
 card.querySelector('.open').onclick=()=>openDemo(c,false)
 // An explicit press always has priority over the background queue.
 // Enter can be generated by a page moving under a stationary mouse.
 // Only actual cursor travel, a press or keyboard focus indicates intent.
 motionQueue.bindStage(c,card,stage)
}
function unpark(card){
 const slot=parked.get(card)
 if(!slot)return
 clearTimeout(slot.timer)
 parked.delete(card)
}
function ensureBar(c,card){
 const stage=card.querySelector('.stage')
 if(!stage.querySelector('.motion-bar')){
  stage.append(playbackBar(c.id,c.name,()=>mountPreview(c,card),()=>openDemo(c,true)))
 }
}
function mountPreview(c,card){
 pendingMount.delete(card)
 unpark(card)
 const stage=card.querySelector('.stage')
 const initial=stage.querySelector('iframe')
 if(initial&&stage.querySelector('.motion-bar'))return initial
 ensureBar(c,card)
 const f=preview(c,null,initial)
 // A focused frame may outlive its parking timer. Retire it once focus
 // actually moves and keep its state for the return journey.
 f.addEventListener('blur',()=>queueMicrotask(()=>{
  if(f.isConnected&&(card.hidden||!near.has(card)))parkPreview(c,card)
 }))
 if(!initial){
  if(stage.querySelector('.motion-poster'))f.dataset.booting=''
  stage.insertBefore(f,stage.querySelector('.motion-bar'))
 }
 onScreen.observe(f)
 return f
}
tabsEl.onclick=e=>{const b=e.target.closest('button');if(b){setFx(copyBtn);showSource(b.dataset.file)}}
tabsEl.onkeydown=e=>{
 if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return
 e.preventDefault()
 const buttons=[...tabsEl.querySelectorAll('button')]
 const i=e.key==='Home'?0:e.key==='End'?buttons.length-1:(buttons.indexOf(e.target)+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length
 buttons[i].focus();buttons[i].click()
}
$('#sheet-close').onclick=()=>hideDialog(sheet)
sheet.oncancel=e=>{e.preventDefault();hideDialog(sheet)}
sheet.onclick=e=>{
 if(e.target!==sheet)return
 const r=sheet.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hideDialog(sheet)
}
sheet.onclose=()=>{
 shown++
 sheetSource=null
 clearSettings()
 code.replaceChildren()
 const scroll=restoreScroll;restoreScroll=null
 const live=big.querySelector('iframe')?.contentWindow
 const cardFrame=cards.get(sheet.dataset.id)?.querySelector('iframe')
 flushPreview(cardFrame)
 const source=cardFrame?.contentWindow
 if(live?.frameElement?.dataset.ready&&live.layoutState&&source?.restoreLayout)source.restoreLayout(live.layoutState())
 sheet.classList.remove('adjusting');document.documentElement.classList.remove('modal');big.replaceChildren()
 if(scroll)window.scrollTo(scroll)
 if(cardFrame){
  const card=cards.get(sheet.dataset.id)
  if(card.hidden||!near.has(card))parkPreview(catalogById.get(sheet.dataset.id),card)
 }
 requestBatch()
 advanceQueue()
}
copyBtn.onclick=async()=>{try{await navigator.clipboard.writeText(code.textContent);setFx(copyBtn,'done',1500)}catch{setFx(copyBtn,'fail',1800)}}
let saving
visit.leave(()=>saving?.abort())
sheet.addEventListener('close',()=>saving?.abort(),{signal:visit.signal})
zipBtn.onclick=async()=>{
  if(saving&&!saving.signal.aborted)return
  const id=sheet.dataset.id, params=query(id)
  const task=saving=new AbortController()
  zipBtn.setAttribute('aria-busy','true')
  try{
    const {download}=await import('./motion-export.mjs')
    task.signal.throwIfAborted()
    await download(id,params,task.signal)
    if(!task.signal.aborted)setFx(zipBtn,'done',1500)
  }catch{
    if(!task.signal.aborted)setFx(zipBtn,'fail',1800)
  }finally{
    if(saving===task){saving=null;zipBtn.removeAttribute('aria-busy')}
  }
}
const groupIds=categories.map(c=>c.id),state={cat:'layout'}
let dockSig='',activeDock
let displayed=new Set()
const q=$('#q'),clear=$('#clear-search'),empty=$('#empty-category')
$('.sl-field__label').textContent='Search animations'
q.setAttribute('role','searchbox')
for(const attr of ['aria-autocomplete','aria-controls','aria-expanded'])q.removeAttribute(attr)

function render(animate=false){
 markCategory(q.value.trim()?null:state.cat);
 const query=q.value.toLowerCase().trim()
 const current=categories.find(c=>c.id===state.cat)
 const now=performance.now()
 if(activeDock!==undefined)motionQueue.navigate(now)
 if(activeDock!==state.cat){
  
activeDock=state.cat
 }
 const matches=matchingMotions(state.cat,query)
 const next=new Set(matches),n=matches.length
 const columns=viewport.width>1150?3:viewport.width>680?2:1
 // Rescue returning frames BEFORE adding the outgoing category to the
 // bounded cache. Otherwise eviction depends on the order of the sections.
 for(const c of next)if(!displayed.has(c))unpark(cards.get(c.id))
 for(const c of displayed){
  if(next.has(c))continue
  const card=cards.get(c.id)
  card.hidden=true
  ahead.unobserve(card);windowed.unobserve(card)
  near.delete(card)
  parkPreview(c,card)
 }
 for(let i=0;i<n;i++){
  const c=matches[i]
  if(displayed.has(c))continue
  const card=cards.get(c.id)
  prepareCard(c,card,i<columns*2)
      if(i<columns*2)warmCard(card)
      else ahead.observe(card)
  card.hidden=false
  windowed.observe(card)
 }
 displayed=next
 clear.hidden=!q.value
 $('.shelf-head h2').textContent=query?'Results':current.label
 $('.shelf-head span').textContent=n
 empty.hidden=!!n
 if(!n){
  empty.querySelector('p').textContent=query?'No matches. Try another word.':'Coming soon. '+current.description
  empty.querySelector('button').textContent=query?'Clear search':'Back to Layout'
 }
 $('#search-help').textContent=n+' animations'

 if(animate)revealCategory(matches.slice(0,6).map(c=>cards.get(c.id)))
}
function save(push){if(visit.signal.aborted)return;
 const params=new URLSearchParams()
 if(state.cat!=='layout')params.set('cat',state.cat)
 if(q.value)params.set('q',q.value)
 history[push?'pushState':'replaceState'](null,'',location.pathname+(params.size?'?'+params:''))
}
function restore(){
 const params=new URLSearchParams(location.search)
 state.cat=groupIds.includes(params.get('cat'))?params.get('cat'):'layout'
 q.value=params.get('q')||''
 render()
}
function returnToStart(top=0){
 // Choosing a category or typing a query is an explicit destination. The
 // instant reset to row one must not trigger the fast-scroll pause.
 window.scrollTo({top,behavior:'instant'});motionQueue.jumped()
}
function selectCategory(id){const top=categoryStart();
 if(id===state.cat&&!q.value)return
 state.cat=id
 nextCue=0
 q.value=''
 render(true)
 save(true);returnToStart(top)
}
function startCatalog(){
 const list=document.createDocumentFragment()
 const root=$('#motions')
 const initial=new Map(Array.from(root.children,el=>[el.dataset.id,el]))
 for(const c of examples)addCard(c,list,initial.get(c.id))
 root.append(list)
 restore()
 if(document.documentElement.hasAttribute('data-resuming')){
        visit.on(document,'sl-restore-motion',({detail:{id,settings}})=>{
          const c=catalogById.get(id), card=cards.get(id)
          if(c&&card&&!card.hidden)openDemo(c,settings)
        },{once:true})
      }
 dockScroll.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(b)selectCategory(groupIds[b.dataset.go])
 })
 dockScroll.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
  e.preventDefault()
  const n=categories.length
  const i=e.key==='Home'?0:e.key==='End'?n-1:(Number(e.target.dataset.go)+(e.key==='ArrowRight'?1:-1)+n)%n
  dockScroll.querySelector('[data-go="'+i+'"]').focus({preventScroll:true})
  selectCategory(groupIds[i])
 })
 
        let pending
        visit.leave(()=>clearTimeout(pending))
        q.oninput=e=>{
          clearTimeout(pending)
          clear.hidden=!q.value
          if(e?.isComposing)return
          const query=q.value
          const update=()=>{if(q.value===query){const top=categoryStart();render();save(false);returnToStart(top)}}
          if(query)pending=setTimeout(update,110)
          else update()
        }
 clear.onclick=()=>{q.value='';q.oninput();q.focus()}
 empty.querySelector('button').onclick=()=>q.value?clear.click():selectCategory('layout')
 $('#finder').onsubmit=e=>e.preventDefault()
 visit.on(window,'popstate',restore)
 visit.on(window,'resize',()=>{if(sheet.open)moveKnob(true)})
 visit.on(window,'pageshow',()=>document.documentElement.classList.remove('going'))
}

const {dockScroll,select:markCategory,categoryStart}=createBrowser(categories,examples,'Motion');

startCatalog()
connectMotion()

if(!visit.from)visit.show()
      visit.leave(()=>{
        clearTimeout(timer)
        introductions.clear()
        pendingMount.clear()
        onScreen.disconnect()
        for(const item of parked.values())clearTimeout(item.timer)
        parked.clear()
      })
}
initialEntry(import.meta.url,mount)
