const scene=document.querySelector('.demo')
const surface=scene.querySelector('.surface')
const host=scene.querySelector('.number-art')
const settings=progressCount.defaults
const motion=progressCount(host)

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


let selection=null,press
surface.ariaLabel='Progress in percent. Drag the ring or use the arrow keys.'
surface.setAttribute('aria-valuemin','0')
surface.setAttribute('aria-valuemax','100')
function announce(){
 const v=Math.round(motion.percent)
 surface.setAttribute('aria-valuenow',v)
 surface.setAttribute('aria-valuetext',v+'%')
}
function show(p,mode){
 selection=null
 motion.to(p,mode);announce()
}
function seek(n,mode){
 selection=Math.round(Math.max(0,Math.min(100,n)))
 motion.seek(selection,mode);announce()
}
function setTarget(edited){
 motion.refresh()
 if(edited==='from'||edited==='to'){stopCue();restoreScene(Number(edited==='to'))}
}
function layoutState(){return selection==null?motion.goal:[selection]}
function restoreScene(p){if(Array.isArray(p))seek(p[0],'instant');else show(p,'instant')}
function demonstrate(){show(motion.goal>=.5?0:1)}
function dial(e,r){
 const x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2
 const d=Math.hypot(x,y)/r.width
 const a=Math.atan2(x,-y)*50/Math.PI
 let v=Math.round(a<0?a+100:a)
 if(press?.moved){
  if(v<8&&selection>90)v=100
  if(v>92&&selection<10)v=0
 }
 return {d,v}
}
surface.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||press)return
 const r=host.querySelector('svg').getBoundingClientRect()
 const {d,v}=dial(e,r)
 if(d>.52)return
 stopCue()
 press={id:e.pointerId,r,ring:d>=.305,before:layoutState(),x:e.clientX,y:e.clientY}
 surface.setPointerCapture(e.pointerId)
 if(press.ring)seek(v)
})
surface.addEventListener('pointermove',e=>{
 if(!press||e.pointerId!==press.id)return
 if(!press.moved&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<4)return
 press.moved=true
 const {d,v}=dial(e,press.r)
 if(d<.19)return
 press.ring=true
 if(selection!==v)seek(v,'track')
})
surface.addEventListener('pointerup',e=>{
 if(!press||e.pointerId!==press.id)return
 const {ring,moved}=press
 press=null
 if(!ring&&!moved)demonstrate()
})
function cancel(){
 if(!press)return
 const {id,before}=press;press=null
 if(surface.hasPointerCapture(id))surface.releasePointerCapture(id)
 if(Array.isArray(before))seek(before[0])
 else show(before)
}
for(const event of ['lostpointercapture','pointercancel'])surface.addEventListener(event,e=>{if(press?.id===e.pointerId)cancel()})
window.addEventListener('blur',cancel)
surface.onclick=e=>{if(e.detail===0&&!e.pointerType){stopCue();demonstrate()}}
surface.onpointerenter=e=>{
 if(e.pointerType==='mouse'&&!touched){stopCue();show(1)}
}
surface.onkeydown=e=>{
 if(e.key==='Escape'&&press){e.preventDefault();e.stopPropagation();cancel();return}
 const step={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:10,PageDown:-10}[e.key]
 if(!step&&!['Home','End',' ','Enter'].includes(e.key))return
 stopCue();e.preventDefault()
 if(e.key===' '||e.key==='Enter')demonstrate()
 else seek(step?motion.percent+step:e.key==='Home'?0:100)
}
restoreScene(!settings.enabled||matchMedia('(prefers-reduced-motion: reduce)').matches?1:0)
if(window===window.top)startLayoutPreview(180)
