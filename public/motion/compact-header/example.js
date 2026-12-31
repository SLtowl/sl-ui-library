// Scroll or pick a track. Its artwork becomes the compact cover and the same title follows it. Choose the header to unfold it.

const title="Compact Header"

const scene=document.querySelector('.demo')
const surface=scene.querySelector('.surface')
const host=surface.querySelector('.motion-root')
const settings=compactHeader.defaults
const sample=compactHeader(host,settings)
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


// Wheel, touch and native page scrolling stay native. Navigating to a
// chapter moves that same scroll surface, and user input interrupts it.
const view=document.createElement('div')
view.className='chapters'
surface.prepend(view);view.append(host)
const rail=document.createElement('div')
rail.className='scroll-guide';rail.ariaHidden='true';view.append(rail)
let range=1,writing=false,raf=0,scripted=-1,aim=0,held=null,focusSlot=0
const stops=sample.stops
const anchors=sample.marks.map((m,i)=>{
 const el=document.createElement('button')
 el.type='button';el.className='waypoint'
 el.ariaLabel=m[3]
 el.addEventListener('click',e=>{
  if(!e.detail&&!e.pointerType)goTo(i,false)
 })
 view.append(el)
 return el
})
const positions=anchors.map(()=>[])
function follow(p){
 rail.style.setProperty('--fraction',p*100+'%')
 const a=sample.nearest(p)
 for(let i=0;i<anchors.length;i++){
  const el=anchors[i],m=sample.marks[i],prev=positions[i]
  if(prev[0]!==m[0]||prev[1]!==m[1]||prev[2]!==m[2]||prev[3]!==m[4]){
   el.style.cssText='--x:'+m[0]+';--y:'+m[1]+';--w:'+m[2]+';--h:'+(m[4]??m[2])
   prev[0]=m[0];prev[1]=m[1];prev[2]=m[2];prev[3]=m[4]
  }
  const on=i===a?'step':'false'
  if(el.ariaCurrent!==on)el.ariaCurrent=on
 }
 if(writing){
  scripted=p*range
  surface.scrollTop=scripted
  if(Math.abs(p-aim)<.00001)writing=false
 }
}
settings.onProgress=follow
function updateLabel(){
 surface.ariaLabel=title+'. Scroll or select a point. '+Math.round(resting*100)+'%'
 focusSlot=sample.nearest(resting)
 anchors.forEach((b,i)=>b.tabIndex=i===focusSlot?0:-1)
}
function readScroll(){
 raf=0
 const y=surface.scrollTop
 if(scripted>=0&&Math.abs(y-scripted)<1.1)return
 scripted=-1;stopCue();writing=false
 aim=resting=Math.min(1,Math.max(0,y/range))
 sample.to(resting,'track')
 updateLabel()
}
function setProgress(p,how){
 if(!Number.isFinite(p))return
 aim=resting=Math.max(0,Math.min(1,p))
 writing=true
 sample.to(resting,how)
 if(how==='instant'||Math.abs(sample.position-resting)<.00001)follow(resting)
 updateLabel()
}
function goTo(i,focus){
 stopCue();setProgress(stops[Math.max(0,Math.min(stops.length-1,i))])
 if(focus)anchors[focusSlot]?.focus({preventScroll:true})
}
function demonstrate(){setProgress(aim>.5?0:1)}
function layoutState(){return resting}
function restoreScene(p){setProgress(p,'instant')}
function setTarget(){sample.refresh();updateLabel()}
function measureRange(){
 range=Math.max(1,surface.scrollHeight-surface.clientHeight)
 setProgress(resting,'instant')
}
new ResizeObserver(measureRange).observe(surface)
surface.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(readScroll)},{passive:true})
// Cancel the writer before the browser applies the first wheel/touch delta.
// Waiting for a queued 'scroll' event lets another tween frame overwrite it.
function takeOver(){
 if(!writing)return
 writing=false;scripted=-1
 cancelAnimationFrame(raf);raf=0
 aim=resting=Math.max(0,Math.min(1,surface.scrollTop/range))
 sample.to(resting,'instant')
 updateLabel()
}
surface.addEventListener('wheel',takeOver,{passive:true})
surface.addEventListener('touchstart',takeOver,{passive:true})
function destination(e){
 const m=host.firstElementChild.getScreenCTM()
 if(!m?.a||!m.d)return -1
 const x=(e.clientX-m.e)/m.a,y=(e.clientY-m.f)/m.d
 if(e.target===rail){
  const r=rail.getBoundingClientRect()
  return Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))
 }
 return sample.hit(x,y)
}
surface.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary)return
 takeOver()
 const p=destination(e)
 held={id:e.pointerId,x:e.clientX,y:e.clientY,p}
})
surface.addEventListener('pointercancel',()=>{held=null})
surface.addEventListener('pointerup',e=>{
 if(!held||e.pointerId!==held.id)return
 const {p,x,y}=held;held=null
 if(Math.hypot(e.clientX-x,e.clientY-y)>8||p<0)return
 stopCue();setProgress(p)
})
surface.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return
 const i=sample.nearest(aim)
 const prev=aim>stops[i]+.002?i:i-1,next=aim<stops[i]-.002?i:i+1
 const steps={Home:0,End:stops.length-1,ArrowUp:prev,ArrowDown:next,ArrowLeft:prev,ArrowRight:next,PageUp:i-2,PageDown:i+2}
 if(e.target===surface&&(e.key==='Enter'||e.key===' ')){
  e.preventDefault();goTo(next>=stops.length?0:next,false);return
 }
 if(!Object.hasOwn(steps,e.key))return
 e.preventDefault();goTo(steps[e.key],e.target!==surface)
})
stopCue()
measureRange()