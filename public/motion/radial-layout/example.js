const forms = ["orbit","clover","bloom","edge","ribbon","halo","nova","knot","tide","coil","link","spiral"]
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

const settings=radialLayout.defaults
const photos=['Y9uYq6aDHAU','0mXdghvJ61U','s-5usW1C-r0','FeqQOmlTcBI','4G6DOKSwO8U','Iolb87fOx3Y','-HIiNFXcbtQ','vEfLsZzkRts','xyuYk9oLA8I','IkiQcIEFObg','1wiOxB6ajgE','x9xYNkYjyYY']
const orbit=document.querySelector('#orbit')
const hub=document.querySelector('.hub')
const caption=document.querySelector('.choice-name')
let picked=-1, aim=-1, bearing=0, drag=null, skipClick=false
const choices=forms.map((_,i)=>{
 const b=document.createElement('button')
 b.type='button'
 b.className='piece'
 const art=picture(i)
 const number=document.createElement('span')
 number.className='number'
 number.textContent=String(i+1).padStart(2,'0')
 art.append(number)
 b.append(art)
 orbit.append(b)
 b.onclick=()=>{if(ring.open&&!drag)commit(i)}
 b.onpointermove=e=>{if(aim!==i&&!drag&&ring.open&&e.pointerType!=='touch')preview(i)}
 b.onpointerleave=()=>{if(!drag&&aim===i)preview(-1)}
 b.onfocus=()=>{if(b.matches(':focus-visible'))preview(i,true)}
 b.onblur=()=>{if(!drag&&aim===i)preview(-1)}
 return b
})
const labels=labelStack(caption,choices)
const hubBounds=surfaceBounds(hub)
const ring=radialLayout(orbit)
const arrow=hub.querySelector('.bearing')
let arrowFrame=0
function paintArrow(){
 arrowFrame=0
 arrow.style.transform='rotate('+bearing+'deg)'
}
function turnTo(degrees,tracking=false){
 // Keep the shortest arc when crossing the angle boundary.
 const delta=degrees-bearing
 const step=delta-360*Math.round(delta/360)
 if(Math.abs(step)<.001)return
 bearing+=step
 // Keep the latest direction even on a high polling rate mouse.
 if(tracking&&settings.enabled&&!calm.matches){
  if(!arrowFrame)arrowFrame=requestAnimationFrame(paintArrow)
 }else{
  if(arrowFrame)cancelAnimationFrame(arrowFrame)
  paintArrow()
 }
}
function followPointer(x,y){
 // At the pivot tiny movements have no reliable direction.
 if(x*x+y*y<25)return
 turnTo(Math.atan2(x,-y)*180/Math.PI,true)
}
document.addEventListener('pointermove',e=>{
 if(!ring.open||drag||e.pointerType==='touch'||!e.isPrimary)return
 const box=hubBounds()
 followPointer(e.clientX-box.left-box.width/2,e.clientY-box.top-box.height/2)
})
function updateContent(){
 choices.forEach((el,i)=>{
  loadPhoto(el.firstChild,photos[i])
  el.ariaLabel=settings.target==='Photos'?'Photo '+(i+1):settings.target==='Numbers'?String(i+1):titleFor(i)
 })
 labels.refresh()
 const ms=settings.duration/settings.speed
 const quick=settings.easing.startsWith('cubic-bezier(.1,')
 scene.style.setProperty('--leave',ms*(quick?.075:.22)+'ms')
 scene.style.setProperty('--arrive',ms*.83+'ms')
 scene.toggleAttribute('data-still',!settings.enabled)
 label()
 if(!settings.enabled)ring.stop()
}
function label(){
 const current=picked<0?'':', selected '+choices[picked].ariaLabel
 const text=(ring.open?'Close':'Open')+' shortcuts'+current
 if(hub.ariaLabel!==text)hub.ariaLabel=text
 hub.toggleAttribute('data-picked',picked>=0)
 const index=ring.open?aim:picked
 const visible=index>=0&&!['Type','Numbers'].includes(settings.target)
 if(visible)labels.show(index)
 caption.toggleAttribute('data-on',visible)
}
function preview(i,keyboard=false){
 if(keyboard)turnTo(360*i/choices.length)
 if(i===aim)return
 if(aim>=0)choices[aim].removeAttribute('data-aim')
 aim=i
 if(i>=0)choices[i].setAttribute('data-aim','')
 label()
}
function show(value,animate=true,tracking=false){
 preview(-1)
 if(!value&&orbit.contains(document.activeElement))hub.focus({preventScroll:true})
 if(orbit.inert===value)orbit.inert=!value
 if(hub.ariaExpanded!==String(value))hub.ariaExpanded=String(value)
 choices.forEach((el,i)=>{
  el.toggleAttribute('data-lit',i===picked)
  if(el.ariaPressed!==String(i===picked))el.ariaPressed=String(i===picked)
 })
 ring.set(value,picked,animate,tracking)
 label()
}
function commit(i){
 picked=i
 show(false)
}
hub.onclick=e=>{
 if(skipClick&&e.detail){skipClick=false;return}
 show(!ring.open)
}

// A tap toggles the ring. Dragging from the hub can choose in one motion.
// Use the final slot angles, even if the actual icons are still travelling.
hub.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||drag)return
 skipClick=false
 const r=orbit.getBoundingClientRect()
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx:r.left+r.width/2,cy:r.top+r.height/2,
       size:r.width,wasOpen:ring.open,moved:false}
 hub.setPointerCapture(e.pointerId)
}
function point(e){
 if(!drag||drag.id!==e.pointerId)return
 if(!drag.moved){
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return
  drag.moved=true
  if(!ring.open)show(true,true,true)
 }
 const x=e.clientX-drag.cx,y=e.clientY-drag.cy
 followPointer(x,y)
 const radius=Math.hypot(x,y)/drag.size
 if(radius<.19||radius>.56){preview(-1);return}
 const n=choices.length,slot=Math.atan2(x,-y)*n/(2*Math.PI)
 const d=slot-aim
 if(aim>=0&&Math.abs(d-n*Math.round(d/n))<.57)return
 preview((Math.round(slot)+n)%n)
}
hub.onpointermove=point
function endDrag(cancel){
 const current=drag
 if(!current)return
 drag=null
 if(hub.hasPointerCapture(current.id))hub.releasePointerCapture(current.id)
 skipClick=cancel||current.moved
 if(!current.moved)return
 if(!cancel&&aim>=0)commit(aim)
 else if(current.wasOpen!==ring.open)show(current.wasOpen)
 else preview(-1)
}
hub.onpointerup=e=>{
 if(e.pointerId!==drag?.id)return
 point(e)
 endDrag(false)
}
hub.onlostpointercapture=hub.onpointercancel=e=>{if(e.pointerId===drag?.id)endDrag(true)}
window.addEventListener('blur',()=>endDrag(true))
scene.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&(ring.open||drag)){
  e.preventDefault()
  e.stopPropagation()
  if(drag)endDrag(true)
  else show(false)
  hub.focus({preventScroll:true})
  return
 }
 if(drag)return
 const step={ArrowRight:1,ArrowDown:1,ArrowUp:-1,ArrowLeft:-1}[e.key]
 if(!step&&e.key!=='Home'&&e.key!=='End')return
 e.preventDefault()
 if(!ring.open)show(true)
 const i=choices.indexOf(document.activeElement),n=choices.length
 const next=e.key==='Home'?0:e.key==='End'?n-1:i<0?Math.max(0,picked):(i+n+step)%n
 choices[next].focus({preventScroll:true})
 preview(next,true)
})
function preparePreview(){show(false,false)}
function demonstrate(){show(!ring.open)}
function layoutState(){return [ring.open,picked]}
function restoreScene(state){picked=state[1];show(state[0],false)}
show(true,false)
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
