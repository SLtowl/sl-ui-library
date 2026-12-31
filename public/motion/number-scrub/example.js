const scene=document.querySelector('.demo')
const surface=scene.querySelector('.surface')
const host=scene.querySelector('.number-art')
const settings=numberScrub.defaults
const motion=numberScrub(host)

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


let drag=null
const read=p=>Math.round(settings.from+(settings.to-settings.from)*p)
function choose(p,mode){
 motion.to(p,mode)
 const value=String(read(motion.goal))
 if(surface.ariaValueNow!==value)surface.ariaValueNow=value
 if(surface.ariaValueText!==value+settings.target)surface.ariaValueText=value+settings.target
}
function setTarget(edited){
 motion.refresh()
 surface.ariaLabel='Adjust value'
 surface.setAttribute('aria-valuemin',Math.min(settings.from,settings.to))
 surface.setAttribute('aria-valuemax',Math.max(settings.from,settings.to))
 if(edited==='from'||edited==='to')restoreScene(Number(edited==='to'))
 else choose(motion.goal)
}
function layoutState(){return motion.goal}
function restoreScene(p){choose(p,'instant')}
function demonstrate(){choose(motion.goal>=.5?0:1)}
function selectAt(e){
 const {left,width}=drag.bounds??=surface.getBoundingClientRect()
 if(width)choose(((e.clientX-left)/width-.08)/.84,'track')
}
function finish(cancel=false){
 if(!drag)return
 const {id,start}=drag
 drag=null
 if(surface.hasPointerCapture(id))surface.releasePointerCapture(id)
 if(cancel)choose(start,'track')
}
surface.onpointerdown=e=>{
 if(drag||!e.isPrimary||e.button!==0)return
 drag={id:e.pointerId,start:motion.goal,x:e.clientX,y:e.clientY,active:e.pointerType!=='touch'}
 surface.setPointerCapture(e.pointerId)
 // Defer a touch until it becomes a horizontal drag or a tap.
 if(drag.active)selectAt(e)
}
surface.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 if(!(e.buttons&1))return finish()
 if(!drag.active){
  if(Math.abs(e.clientX-drag.x)<=Math.max(4,Math.abs(e.clientY-drag.y)))return
  drag.active=true
 }
 selectAt(e)
}
surface.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 selectAt(e)
 finish()
}
surface.onpointercancel=surface.onlostpointercapture=e=>{
 if(drag?.id===e.pointerId)finish(true)
}
window.addEventListener('blur',()=>finish(true))
new ResizeObserver(()=>{if(drag)drag.bounds=null}).observe(surface)
surface.onkeydown=e=>{
 if(e.key==='Escape'&&drag){
  e.stopPropagation()
  e.preventDefault()
  finish(true)
  return
 }
 const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1,PageUp:10,PageDown:-10}
 if(e.key==='Home'||e.key==='End')choose(Number(e.key==='End'))
 else if(Object.hasOwn(delta,e.key)){
  const span=Math.abs(settings.to-settings.from)||1
  choose(Math.round(motion.goal*span)/span+delta[e.key]/span,'track')
 }else return
 e.preventDefault()
}
stopCue()
setTarget()
