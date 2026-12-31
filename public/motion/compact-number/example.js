const scene=document.querySelector('.demo')
const surface=scene.querySelector('.surface')
const host=scene.querySelector('.number-art')
const settings=compactNumber.defaults
const motion=compactNumber(host)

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

// Listen on the stable hit area, never on individual moving letters.
// Touch, pen and keyboard activation stay native to the button.
function bindTextHover(element,activate,enter,leave){
 let hovering=false,lastPointer=''
 element.addEventListener('pointerdown',e=>{lastPointer=e.pointerType})
 element.addEventListener('click',e=>{
  if(!e.detail||(e.pointerType||lastPointer)!=='mouse')activate()
 })
 if(!enter)return
 // An automatic catalog cue must not compete with a hover.
 stopCue()
 function begin(e){
  if(e.pointerType!=='mouse'||e.buttons||hovering)return
  hovering=true
  enter()
 }
 function end(e){
  if(!hovering||(e.pointerType&&e.pointerType!=='mouse'))return
  hovering=false
  leave?.()
 }
 element.addEventListener('pointerenter',begin)
 element.addEventListener('pointermove',begin)
 element.addEventListener('pointerleave',end)
 element.addEventListener('pointercancel',end)
 window.addEventListener('blur',end)
}

let resting=0
function show(p,mode){
 motion.to(p,mode)
 surface.ariaLabel='Switch value. '+host.dataset[p?'end':'start']
 surface.ariaPressed=String(!!p)
}
function setTarget(edited){
 motion.refresh()
 if(edited==='from'||edited==='to'||edited==='value')restoreScene(Number(edited==='to'))
 else surface.ariaLabel='Switch value. '+host.dataset[motion.goal?'end':'start']
}
function layoutState(){return resting}
function restoreScene(p){resting=p;show(p,'instant')}
function demonstrate(){resting=1-motion.goal;show(resting)}
bindTextHover(surface,demonstrate,()=>show(1-resting),()=>show(resting))
restoreScene(0)
