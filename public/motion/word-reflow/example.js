const scene=document.querySelector('.demo')
const surface=scene.querySelector('.surface')
const host=scene.querySelector('.words')
const settings=wordReflow.defaults

function atPoint(x,y){return 'translate3d('+x+'px,'+y+'px,0)'}
function ramp(t){return Math.min(1,Math.max(0,t))}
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

const guides=Array.from(scene.querySelectorAll('.guide'))
let half=host.clientWidth/2,phase=1
settings.onWidth=p=>{
 phase=p
 const distance=half*(.64+.38*p)
 guides[0].style.transform=atPoint(-distance,0)
 guides[1].style.transform=atPoint(distance,0)
}
const flow=wordReflow(host)
new ResizeObserver(([entry])=>{
 half=entry.contentRect.width/2
 settings.onWidth(phase)
}).observe(host)
function setTarget(){
 surface.ariaLabel='Line width. '+settings.text
 flow.refresh()
}
function choose(value,mode){
 const next=ramp(value)
 const percent=String(Math.round(next*100)),label=next>.5?'Wide':'Compact'
 if(surface.ariaValueNow!==percent)surface.ariaValueNow=percent
 if(surface.ariaValueText!==label)surface.ariaValueText=label
 flow.to(next,mode)
}
let drag
surface.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 const box=host.getBoundingClientRect()
 drag={id:e.pointerId,start:e.clientX,center:box.left+box.width/2,previous:flow.goal,moved:false}
 surface.setPointerCapture(e.pointerId)
}
surface.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 if(!drag.moved&&Math.abs(e.clientX-drag.start)<4)return
 drag.moved=true
 choose((Math.abs(e.clientX-drag.center)/half-.64)/.38,'track')
}
surface.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 const {moved}=drag
 drag=null
 if(!moved)demonstrate()
 else choose(Math.round(flow.goal),'track')
}
function cancelDrag(){
 if(drag)choose(drag.previous)
 drag=null
}
surface.onlostpointercapture=surface.onpointercancel=cancelDrag
surface.onkeydown=e=>{
 if(e.key==='Escape'&&drag){e.stopPropagation();cancelDrag();return}
 const action={Home:0,End:1,ArrowLeft:0,ArrowDown:0,ArrowUp:1,ArrowRight:1,Enter:flow.goal>.5?0:1,' ':flow.goal>.5?0:1}
 if(Object.hasOwn(action,e.key)){e.preventDefault();choose(action[e.key])}
}
function demonstrate(){choose(flow.goal>.5?0:1)}
function layoutState(){return flow.goal}
function restoreScene(p){choose(p,'instant')}
setTarget()
restoreScene(1)
