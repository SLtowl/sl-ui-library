// Choose a glyph to increase its weight and give it extra space. Neighbours adjust their spacing together.

const title="Optical Spacing"

const scene=document.querySelector('.demo')
const surface=scene.querySelector('.surface')
const host=surface.querySelector('.motion-root')
const settings=opticalSpacing.defaults
const sample=opticalSpacing(host,settings)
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


// Hover over a measured unit. A tap or keyboard press keeps the selection.
// For pointer-following effects, a mouse click must never lock the target.
let pinned=-1,frameId=0,px=0,py=0,contact=''
function updateLabel(){
 surface.ariaLabel=title+', '+(sample.goal&&settings.replacement?settings.replacement:settings.text)
 surface.ariaPressed=String(pinned>=0)
}
let bounds
function resetBounds(){bounds=null}
new ResizeObserver(resetBounds).observe(host)
window.addEventListener('resize',resetBounds)
window.addEventListener('scroll',resetBounds,{passive:true,capture:true})
surface.addEventListener('pointerenter',resetBounds)
function indexAt(x,y){
 const r=bounds??=host.getBoundingClientRect()
 return sample.hit(x-r.x,y-r.y)
}
function pin(i,mode){
 pinned=i<0||!sample.count?-1:Math.min(sample.count-1,i)
 sample.select(pinned,mode)
 updateLabel()
}
function demonstrate(){pin(pinned<0?sample.index:-1)}
function layoutState(){return [pinned,sample.index]}
function restoreScene(v){
 cancelMove()
 const i=Array.isArray(v)?v[0]:v?sample.index:-1
 if(i===-1&&Array.isArray(v)&&v[1]!==sample.index)sample.select(v[1],'instant')
 pin(i,'instant')
}
function setTarget(field){
 resetBounds()
 sample.refresh()
 if(['text','replacement'].includes(field))pin(field==='text'?-1:sample.index,'instant')
 else {if(pinned>=sample.count)pinned=-1;updateLabel()}
}
function cancelMove(){cancelAnimationFrame(frameId);frameId=0}
function attend(e){
 if(e.pointerType!=='mouse')return
 if(sample.followPointer){
  if(pinned!==-1){pinned=-1;updateLabel()}
 }else if(e.buttons||pinned!==-1)return
 px=e.clientX;py=e.clientY
 if(frameId)return
 frameId=requestAnimationFrame(()=>{
  frameId=0
  if(pinned===-1)sample.select(indexAt(px,py))
 })
}
function leave(){
 resetBounds()
 cancelMove()
 if(pinned<0)sample.select(-1)
}
surface.addEventListener('pointerenter',attend)
surface.addEventListener('pointermove',attend)
surface.addEventListener('pointerleave',leave)
surface.addEventListener('pointercancel',leave)
window.addEventListener('blur',leave)
surface.addEventListener('pointerdown',e=>{resetBounds();contact=e.pointerType})
surface.addEventListener('click',e=>{
 // Some browsers expose click as a MouseEvent even after a touch.
 if(sample.followPointer&&(e.pointerType||(e.detail&&contact))==='mouse')return
 cancelMove()
 const i=e.detail?indexAt(e.clientX,e.clientY):sample.index
 pin(pinned===i?-1:i)
})
surface.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(pinned>=0){e.preventDefault();e.stopPropagation();pin(-1)}return}
 const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key]
 if(!d&&e.key!=='Home'&&e.key!=='End')return
 e.preventDefault();cancelMove()
 if(!sample.count)return
 pin(d?(sample.index+d+sample.count)%sample.count:e.key==='Home'?0:sample.count-1)
})
stopCue()
updateLabel()