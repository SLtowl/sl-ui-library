// Tap anywhere in the editor to load the entire snippet. The caret follows the code to the final brace.

const title="Code Stream"

const scene=document.querySelector('.demo')
const surface=scene.querySelector('.surface')
const host=surface.querySelector('.motion-root')
const settings=codeStream.defaults
const sample=codeStream(host,settings)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let resting=0
function updateLabel(){
 const value=host.dataset[resting?'end':'start']??(resting&&settings.replacement?settings.replacement:settings.text)
 surface.ariaLabel=title+(value?', '+value:'')
 surface.ariaPressed=String(!!resting)
}
function choose(p,mode){
 sample.to(p,mode)
 updateLabel()
}
function demonstrate(){
 resting=sample.goal>.5?0:1
 choose(resting)
}
function layoutState(){return resting}
function restoreScene(p){resting=p;choose(p,'instant')}
function setTarget(key){
 sample.refresh()
 if(['from','to','text','replacement'].includes(key))restoreScene(+(key==='to'||key==='replacement'))
 else updateLabel()
}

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


surface.addEventListener('click',()=>{stopCue();demonstrate()})
surface.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&resting){stopCue();demonstrate()}
})
restoreScene(0)
stopCue()