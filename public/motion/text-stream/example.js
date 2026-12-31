const scene=document.querySelector('.demo')
const surface=scene.querySelector('.surface')
const host=scene.querySelector('.words')
const settings=textStream.defaults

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

const stream=textStream(host)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let fading,intent
function finish(){
 clearTimeout(intent)
 fading?.cancel()
 fading=null
 stream.to(1,'instant')
}
function setTarget(){
 surface.ariaLabel='Replay message. '+settings.text
 finish()
 stream.refresh()
}
function demonstrate(){
 clearTimeout(intent)
 if(!settings.enabled||reduced.matches)return finish()
 if(fading)return
 fading=host.animate([{opacity:1},{opacity:0}],{duration:Math.min(145,settings.duration*.14)/settings.speed,easing:'ease-out',fill:'forwards'})
 fading.onfinish=()=>{
  fading.cancel()
  fading=null
  stream.to(0,'instant')
  stream.to(1)
 }
}
function layoutState(){return 1}
function restoreScene(){finish()}
// Ignore a passing pointer. Once started, let the message finish.
function enter(){
 if(fading||stream.position<1||!settings.enabled||reduced.matches)return
 intent=setTimeout(demonstrate,85)
}
bindTextHover(surface,demonstrate,enter,()=>clearTimeout(intent))
reduced.addEventListener('change',finish)
setTarget()
