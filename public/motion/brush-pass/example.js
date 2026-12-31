// Move across the print to steer three curved brush strokes. Tap to hold the painted area or reposition it.

const title="Brush Pass"

const scene=document.querySelector('.demo')
const surface=scene.querySelector('.surface')
const host=surface.querySelector('.motion-root')
const settings=brushPass.defaults
const sample=brushPass(host,settings)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let resting=0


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


let down,lock=false,active=false,rect
function locate(e){
 const r=rect??=host.getBoundingClientRect()
 if(!r.width||!r.height)return
 sample.locate((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
}
function openAt(open,mode){
 if(open!==active||mode==='instant')sample.to(+open,mode)
 active=open
 if(surface.ariaPressed!==String(lock))surface.ariaPressed=String(lock)
}
function demonstrate(){lock=!lock;openAt(lock)}
function layoutState(){return [+lock,...sample.point]}
function restoreScene(s){
 if(down)resetPointer()
 lock=Array.isArray(s)?!!s[0]:!!s
 sample.locate(...(Array.isArray(s)?s.slice(1):[.5,.5]),'instant')
 openAt(lock,'instant')
}
function setTarget(){rect=null;sample.refresh()}
surface.addEventListener('pointerenter',e=>{
 if(e.pointerType==='mouse'&&!lock){
  rect=host.getBoundingClientRect();locate(e);openAt(true)
 }
})
surface.addEventListener('pointermove',e=>{
 if(down&&down.id===e.pointerId){
  if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>6)down.moved=true
  locate(e);openAt(true)
 }else if(!lock&&e.pointerType==='mouse'){locate(e);openAt(true)}
})
surface.addEventListener('pointerleave',()=>{if(!down&&!lock){openAt(false);rect=null}})
surface.addEventListener('pointerdown',e=>{
 if(e.button||!e.isPrimary||down)return
 const r=rect=host.getBoundingClientRect()
 const [x,y]=sample.point
 down={start:[x,y],x:e.clientX,y:e.clientY,id:e.pointerId,repeat:lock&&Math.hypot(e.clientX-r.left-x*r.width,e.clientY-r.top-y*r.height)<24}
 surface.setPointerCapture(e.pointerId)
 locate(e);openAt(true)
})
surface.addEventListener('pointerup',e=>{
 if(down?.id!==e.pointerId)return
 lock=!!down.moved||!down.repeat;down=null
 if(surface.hasPointerCapture(e.pointerId))surface.releasePointerCapture(e.pointerId)
 openAt(lock)
})
surface.addEventListener('click',e=>{if(!e.detail&&!e.pointerType)demonstrate()})
surface.addEventListener('keydown',e=>{
 const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
 if(e.key==='Escape'&&(active||down)){
  e.preventDefault();e.stopPropagation()
  if(down)resetPointer()
  else{lock=false;openAt(false)}
  return
 }
 if(!d)return
 e.preventDefault()
 const [x,y]=sample.point
 sample.locate(x+d[0]*.125,y+d[1]*.125)
 lock=true;openAt(true)
})
function resetPointer(e){
 if(e?.pointerId!=null&&e.pointerId!==down?.id)return
 const t=down
 down=null;rect=null
 if(t){
  if(surface.hasPointerCapture(t.id))surface.releasePointerCapture(t.id)
  sample.locate(...t.start)
 }
 if(!lock)openAt(false)
}
window.addEventListener('blur',resetPointer)
window.addEventListener('resize',()=>rect=null)
window.addEventListener('scroll',()=>rect=null,{passive:true,capture:true})
surface.addEventListener('pointercancel',resetPointer)
surface.addEventListener('lostpointercapture',resetPointer)
stopCue()
restoreScene(0)