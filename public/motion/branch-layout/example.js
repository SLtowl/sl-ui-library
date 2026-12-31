const forms = ["clover","halo","orbit","bloom","ribbon","edge","nova","coil","twist"]
const scene=document.querySelector('.demo')
const names=['Layers','Heart','Spark','Globe','Star','Moon','Bookmark','Mail','Camera','Clock','Box','Music']
const paths=[
 'M12 3 22 8.5 12 14 2 8.5 12 3 M2.5 13 12 18 21.5 13 M2.5 17 12 22 21.5 17',
 'M12 20.5 4.1 13a5.6 5.6 0 0 1 7.9-8 5.6 5.6 0 0 1 7.9 8Z',
 'M12 2.8C13.4 9.6 14.4 10.6 21.2 12 14.4 13.4 13.4 14.4 12 21.2 10.6 14.4 9.6 13.4 2.8 12 9.6 10.6 10.6 9.6 12 2.8Z',
 'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0M3 12h18M8 12a4 9 0 1 1 8 0 4 9 0 1 1-8 0',
 'm12 2.7 3.04 6.15 6.8.99-4.92 4.8 1.16 6.77L12 18.2l-6.08 3.21 1.16-6.77-4.92-4.8 6.8-.99Z',
 'M20.9 14A9 9 0 0 1 10 3.1 9.05 9.05 0 1 0 20.9 14Z',
 'M5 20.5V5.7A2.7 2.7 0 0 1 7.7 3h8.6A2.7 2.7 0 0 1 19 5.7v14.8L12 16Z',
 'M5 5h14q3 0 3 3v8q0 3-3 3H5q-3 0-3-3V8q0-3 3-3ZM2.8 6.4 12 13l9.2-6.6',
 'M5 7h2L9 4h6l2 3h2q3 0 3 3v7q0 3-3 3H5q-3 0-3-3v-7q0-3 3-3Zm3.5 6a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0',
 'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0M12 7v5l3 2',
 'm12 2 9 5v10l-9 5-9-5V7Zm-9 5 9 5 9-5m-9 5v10M7.5 4.5l9 5',
 'M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0V5l11-2v13a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
]
const letters=['Aa','Rg','Sg','Qy','Mx','Bb','Tt','Fy','Hh','Ww','Nn','Dd']
const calm=matchMedia('(prefers-reduced-motion: reduce)')
function titleFor(i){
 const name=forms[i]
 return settings.target==='Type'?letters[i]:settings.target==='Icons'?names[i]:name[0].toUpperCase()+name.slice(1)
}
// The input surface stays still while its children move. Invalidate the
// cached bounds when the viewport moves or a fresh gesture starts.
function surfaceBounds(el){
 let box
 const invalidate=()=>{box=null}
 new ResizeObserver(invalidate).observe(el)
 window.addEventListener('resize',invalidate)
 window.addEventListener('scroll',invalidate,{capture:true,passive:true})
 el.addEventListener('pointerenter',invalidate)
 el.addEventListener('pointerdown',invalidate,true)
 return ()=>box??=el.getBoundingClientRect()
}
// Stack labels in the same grid cell. Selecting an item never reflows text.
function labelStack(container,buttons){
 const labels=buttons.map(()=>container.appendChild(document.createElement('span')))
 container.classList.add('label-stack')
 let current=-1
 return {
  refresh(){
   labels.forEach((el,i)=>{
    const text=buttons[i].ariaLabel
    if(el.textContent!==text)el.textContent=text
   })
  },
  show(i){
   if(i===current)return
   if(current>=0)labels[current].removeAttribute('data-current')
   if(i>=0)labels[i].setAttribute('data-current','')
   current=i
  }
 }
}
const sculptures=[]
function picture(i){
 const art=document.createElement('span')
 art.className='art'
 art.setAttribute('aria-hidden','true')
 const solid=document.createElement('span')
 solid.className='sculpture'
 sculptures.push(solid)
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 24 24')
 const path=document.createElementNS(svg.namespaceURI,'path')
 path.setAttribute('d',paths[i])
 svg.append(path)
 const type=document.createElement('span')
 type.className='letter'+(i%2===0?' serif':'')+(i%3===2?' italic':'')
 type.textContent=letters[i]
 art.append(solid,svg,type)
 return art
}
function setTarget(){
 const {enabled,speed,duration,target}=settings
 // Load the optional sprites once, when this target is actually used.
 if(target==='Objects'&&sculptures.length){
  sculptures.forEach((el,i)=>el.style.setProperty('--form','url("'+forms[i]+'.webp")'))
  sculptures.length=0
 }
 if(scene.dataset.target&&scene.dataset.target!==target)scene.setAttribute('data-switched','')
 scene.dataset.target=target
 scene.style.setProperty('--paint',(enabled?Math.min(320,duration*.49)/speed:0)+'ms')
 updateContent()
}
function loadPhoto(el,id){
 if(settings.target!=='Photos'||el.querySelector('.photo'))return
 const img=new Image()
 img.className='photo'
 img.alt=''
 img.draggable=false
 img.src=id+'.jpg'
 el.append(img)
}

const settings=branchLayout.defaults
scene.dataset.target=settings.target
// The demo owns input and focus. The exported layout accepts plain DOM elements.
function bindGesture(host,handlers){
 const bounds=surfaceBounds(host)
 let active=null
 function position(e){
  const rect=bounds()
  const x=e.clientX-rect.left,y=e.clientY-rect.top
  return {x,y,w:rect.width,h:rect.height,rect,target:e.target,pointerType:e.pointerType}
 }
 function cancel(){
  if(!active)return
  const {id}=active
  active=null
  if(host.hasPointerCapture(id))host.releasePointerCapture(id)
  handlers.cancel?.()
 }
 host.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||active)return
  const p=position(e)
  if(handlers.start?.(p)===false)return
  active={id:e.pointerId,from:p,moved:false}
  host.setPointerCapture(e.pointerId)
 })
 host.addEventListener('pointermove',e=>{
  if(!e.isPrimary)return
  if(!active){
   if(e.pointerType!=='touch'&&!e.buttons)handlers.hover?.(position(e))
   return
  }
  if(active.id!==e.pointerId)return
  const p=position(e),{from}=active
  if(!active.moved&&Math.hypot(p.x-from.x,p.y-from.y)<5)return
  active.moved=true
  handlers.move?.(p,from)
 })
 host.addEventListener('pointerup',e=>{
  if(active?.id!==e.pointerId)return
  const {from,moved}=active
  active=null
  const p=position(e)
  if(!handlers.allowOutside&&(p.x<0||p.x>p.w||p.y<0||p.y>p.h))handlers.cancel?.()
  else if(moved)handlers.release?.(p,from)
  else handlers.tap?.(from)
 })
 host.addEventListener('pointerleave',()=>{if(!active)handlers.leave?.()})
 for(const event of ['lostpointercapture','pointercancel']){
  host.addEventListener(event,e=>{if(active?.id===e.pointerId)cancel()})
 }
 window.addEventListener('blur',cancel)
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&active){e.preventDefault();e.stopPropagation();cancel()}
 },true)
 host.addEventListener('click',e=>{
  if(!e.detail&&e.target.closest('button'))handlers.activate?.(e.target.closest('button'))
 })
}
function makePiece(i,button=true){
 const el=document.createElement(button?'button':'span')
 el.className='piece'
 if(button)el.type='button'
 el.append(picture(i))
 return el
}
function moveKey(e,current,total){
 const by={ArrowLeft:-1,ArrowRight:1,ArrowDown:1,ArrowUp:-1}
 if(!(e.key in by)&&!['Home','End'].includes(e.key))return null
 e.preventDefault()
 return e.key==='Home'?0:e.key==='End'?total-1:(current+total+by[e.key])%total
}

const field=scene.querySelector('.field'),root=field.querySelector('.root')
const groups=Array.from(field.querySelectorAll('.parent'))
const keys=[0,10,7,2,4,6,8,11,3]
const leaves=groups.map((el,i)=>keys.slice(i*3,i*3+3).map((k,j)=>{
 const leaf=makePiece(i*3+j)
 leaf.querySelector('path').setAttribute('d',paths[k])
 leaf.classList.add('leaf')
 el.parentElement.append(leaf)
 return leaf
}))
const tree=branchLayout(field)
let branch=1,chosen=-1,before,lit
function updateContent(){
 leaves.flat().forEach((el,i)=>el.ariaLabel=settings.target==='Icons'?names[keys[i]]:titleFor(i))
 if(!settings.enabled)tree.stop()
}
function light(index){
 const next=leaves[branch][chosen<0?index:chosen]
 if(next===lit)return
 lit?.removeAttribute('data-lit')
 lit=next
 lit?.setAttribute('data-lit','')
}
function setBranch(index,leaf=-1,mode){
 const expanded=leaf===-1
 if(!expanded&&document.activeElement!==root&&field.contains(document.activeElement))root.focus({preventScroll:true})
 branch=index
 chosen=leaf
 if(root.ariaExpanded!==String(expanded)){
  root.ariaExpanded=String(expanded)
  root.ariaLabel=expanded?'Follow selected path':'Show all branches'
 }
 groups.forEach((el,i)=>{
  const inert=!expanded&&i!==branch
  if(el.inert!==inert)el.inert=inert
  if(el.ariaExpanded!==String(i===branch))el.ariaExpanded=String(i===branch)
  leaves[i].forEach((b,j)=>{
   const hidden=i!==branch||(!expanded&&j!==chosen)
   const pressed=String(chosen===j&&i===branch)
   if(b.inert!==hidden)b.inert=hidden
   if(b.ariaPressed!==pressed)b.ariaPressed=pressed
  })
 })
 light(-1)
 tree.show(branch,chosen,mode)
}
function activate(el){
 const parent=groups.indexOf(el)
 if(chosen>=0)setBranch(branch)
 else if(el===root)setBranch(branch,1)
 else if(parent>=0)setBranch(parent)
 else if(leaves[branch].includes(el))setBranch(branch,leaves[branch].indexOf(el))
}
function column(p){return Math.max(0,Math.min(2,Math.round((p.x/p.w-.5)/.345)+1))}
function trace(p){
 const level=p.y/p.h
 if(level<.32)light(-1)
 else if(level<.68){
  if(branch!==column(p))setBranch(column(p),-1,'track')
  light(-1)
 }else light(column(p))
}
bindGesture(field,{
 hover(p){
  if(chosen>=0)return
  const next=groups.indexOf(p.target.closest('.parent'))
  if(next>=0&&next!==branch){stopCue();setBranch(next)}
  light(leaves[branch].indexOf(p.target.closest('.leaf')))
 },
 leave(){light(-1)},
 start(p){
  if(!p.target.closest('.piece'))return false
  before=[branch,chosen]
 },
 move(p){
  if(chosen>=0)setBranch(branch,-1,'track')
  trace(p)
 },
 release(p){
  if(p.y/p.h<.32)restoreChoice()
  else if(p.y/p.h>=.68)setBranch(branch,column(p))
  else setBranch(column(p))
 },
 cancel:restoreChoice,
 tap(p){activate(p.target.closest('.piece'))},activate
})
function restoreChoice(){setBranch(...before)}
field.onkeydown=e=>{
 const el=e.target
 if(e.key==='Escape'&&chosen>=0){
  e.preventDefault();e.stopPropagation();setBranch(branch);root.focus({preventScroll:true});return
 }
 if(chosen>=0)return
 let next
 if(e.key==='ArrowUp')next=groups.includes(el)?root:groups[branch]
 else if(e.key==='ArrowDown')next=el===root?groups[branch]:leaves[branch][1]
 else{
  const row=leaves[branch].includes(el)?leaves[branch]:groups
  const i=moveKey(e,el===root?branch:row.indexOf(el),3)
  if(i===null)return
  next=row[i]
 }
 e.preventDefault()
 if(groups.includes(next))setBranch(groups.indexOf(next))
 next.focus({preventScroll:true})
 light(leaves[branch].indexOf(next))
}
function preparePreview(){setBranch(1,1,'instant')}
function demonstrate(){if(chosen>=0)setBranch(branch);else setBranch((branch+1)%3)}
function layoutState(){return [branch,chosen]}
function restoreScene([index,leaf]){setBranch(index,leaf,'instant')}
setBranch(1,-1,'instant')
setTarget()

// These hooks are optional. A standalone example waits for user input.
// The offline example also respects the motion switch for CSS feedback.
if(!settings.enabled)scene.setAttribute('data-motion-off','')
let cue, seen, dequeue, touched=false
function stopCue(){
  if(touched)return
  touched=true
  dequeue?.()
  clearTimeout(cue)
  seen?.disconnect()
}
function startLayoutPreview(delay,schedule){
  if(touched||!settings.enabled||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  function play(){
    if(touched||document.hidden||!settings.enabled||matchMedia('(prefers-reduced-motion: reduce)').matches)return 0
    // Leave an informative resting frame while the page is scrolling or
    // other demos have priority. Prepare only the demo about to play.
    if(typeof preparePreview==='function')preparePreview()
    stopCue()
    demonstrate()
    const stagger=(settings.delay||0)*Math.max(0,scene.querySelectorAll('.piece').length-1)
    return (settings.duration+stagger)/settings.speed
  }
  seen=new IntersectionObserver(([entry])=>{
    clearTimeout(cue)
    dequeue?.()
    if(entry.intersectionRatio<.48 || touched)return
    cue=setTimeout(()=>{
      if(schedule)dequeue=schedule(play)
      else play()
    },delay)
  },{threshold:.48})
  seen.observe(scene)
}
// The catalog calls this as a card leaves view or goes behind the dialog.
function previewSnapshot(){return touched?layoutState():null}
function settlePreview(){
 if(!touched)return
 restoreScene(layoutState())
}
function replayLayout(){stopCue();demonstrate()}
function restoreLayout(state){
  stopCue()
  if(state!=null) restoreScene(state)
}
scene.addEventListener('pointerdown',stopCue)
scene.addEventListener('focusin',stopCue)
// A catalog frame can restore a selection as soon as the example is
// mounted. Waiting for the last image risks a flash of the default view.
if(window.frameElement?.hasAttribute('data-motion')){
 queueMicrotask(()=>window.frameElement?.dispatchEvent(new Event('sl-motion-ready')))
}
