// Pick a visible word or spin the column. Release to coast into the closest unit. The scale on the right jumps directly to any row.

const title="Wheel Select"

const gesture={"axis":"y","invert":true,"relative":true,"steps":6,"coast":52,"low":0.14,"high":0.86}

const scene=document.querySelector('.demo')
const surface=scene.querySelector('.surface')
const host=surface.querySelector('.motion-root')
const settings=wheelSelect.defaults
const sample=wheelSelect(host,settings)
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


// The gesture is captured only for the chosen object. A second pointer
// cannot steal it, and Escape or a system cancellation restores the snapshot.
const {axis='x',steps=0,low=.12,high=.88,invert=false,relative=false,coast=0}=gesture
const art=sample.controls
let pointer,slot=sample.selected
const thumbs=art.marks.map((m,i)=>{
 const b=document.createElement('button')
 b.className='handle';b.type='button';b.setAttribute('role','slider')
 b.ariaLabel=m[3]
 b.setAttribute('aria-valuemin','0')
 b.setAttribute('aria-valuemax',String(steps||100))
 b.setAttribute('aria-orientation',axis==='y'?'vertical':'horizontal')
 surface.append(b)
 return b
})
function artBounds(){
 const m=host.firstElementChild.getScreenCTM()
 return m&&m.a>0&&m.d>0?{left:m.e,top:m.f,width:320*m.a,height:240*m.d}:surface.getBoundingClientRect()
}
function local(e,r){
 return [(e.clientX-r.left)*320/r.width,(e.clientY-r.top)*240/r.height]
}
function fraction(x,y,d){
 if(art.read)return art.read(d.index,x,y,d)
 if(axis==='turn'){
  let t=Math.atan2(x-160,120-y)/(2*Math.PI)
  if(t<0)t+=1
  if(d.phase!=null){
   while(t-d.phase>.5)t--
   while(t-d.phase<-.5)t++
  }
  d.phase=t
  return t
 }
 const pos=axis==='y'?y/240:x/320
 return ((invert?1-pos:pos)-low)/(high-low)
}
function clamp(v){return Math.min(1,Math.max(0,v))}
function detent(p){return steps?Math.round(p*steps)/steps:p}
let synced=0
function sync(){
 synced++
 const values=sample.values
 thumbs.forEach((el,i)=>{
  const [x,y,w,,h=w]=art.marks[i]
  const xy=x+' '+y+' '+w+' '+h
  if(el.xy!==xy){
   el.xy=xy;el.style.cssText='--u:'+x+';--v:'+y+';--w:'+w+';--h:'+h
  }
  const v=Math.round(values[i]*(steps||100)*100)/100
  if(el.v!==v){
   el.v=v;el.setAttribute('aria-valuenow',String(v))
   el.setAttribute('aria-valuetext',art.label?.(values[i],i)??(steps?'Position '+(1+Math.round(v))+' of '+(steps+1):Math.round(v)+'%'))
  }
  if(el.tabIndex!==(slot===i?0:-1))el.tabIndex=slot===i?0:-1
 })
}
settings.onProgress=sync
function showValue(i,p,mode='move',lift=0,tilt=0){
 if(!Number.isFinite(p)||!thumbs[i])return
 const prior=synced
 slot=i;sample.select(i,p,mode,lift,tilt)
 resting=sample.goal
 if(prior===synced)sync()
}
function demonstrate(){showValue(slot,resting>=.5?0:1)}
function restoreScene(value){
 if(pointer)end({pointerId:pointer.id},true)
 if(Array.isArray(value))sample.restore(value)
 else {
  sample.restore(sample.original)
  if(value)sample.to(value,'instant')
 }
 slot=sample.selected;resting=sample.goal;sync()
}
function layoutState(){return pointer?pointer.previous:sample.state}
function setTarget(){sample.refresh();sync()}
// Programmatic focus can inherit :focus-visible from the last keyboard action.
// Keep pointer mode through release, then let Tab into the frame start fresh.
surface.addEventListener('focusout',e=>{
 if(!surface.contains(e.relatedTarget))delete surface.dataset.input
})
surface.addEventListener('pointerdown',e=>{
 surface.dataset.input='pointer'
 if(pointer||!e.isPrimary||e.button!==0)return
 const bounds=artBounds(),[x,y]=local(e,bounds)
 const i=sample.hit(x,y)
 if(!thumbs[i])return
 e.preventDefault();stopCue()
 slot=i;sync();thumbs[i].focus({preventScroll:true})
 surface.setPointerCapture(e.pointerId)
 const start=sample.values[i]
 pointer={id:e.pointerId,index:i,bounds,x,y,start,previous:sample.state,stamp:e.timeStamp,last:start,speed:0,moved:false}
 pointer.origin=fraction(x,y,pointer)
 if(art.attach)pointer.attached=art.attach(i,x,y,pointer)
 else pointer.attached=relative||Math.abs(start-pointer.origin)<(steps?Math.min(.12,.4/steps):.065)
})
surface.addEventListener('pointermove',e=>{
 if(!pointer||pointer.id!==e.pointerId)return
 const d=pointer,[x,y]=local(e,d.bounds)
 const dx=x-d.x,dy=y-d.y
 if(!d.moved&&Math.hypot(dx,dy)<3.1)return
 if(!d.moved&&e.pointerType==='touch'&&axis==='x'&&Math.abs(dx)<Math.abs(dy))return
 d.moved=true
 const t=fraction(x,y,d)
 let v=d.attached?d.start+(t-d.origin):t
 if(art.move)v=art.move(d.index,x,y,d)
 if(axis==='turn'&&(v<0||v>1))v=(v%1+1)%1
 v=clamp(v)
 const dt=e.timeStamp-d.stamp
 if(dt>=4){
  const delta=v-d.last
  d.speed=d.speed*.48+(axis==='turn'&&Math.abs(delta)>.5?0:delta/dt)*.52
  d.last=v;d.stamp=e.timeStamp
 }
 d.lastValue=v
 const lift=clamp(Math.hypot(dx,dy)/27)
 const twist=Math.max(-1,Math.min(1,d.speed*225))
 showValue(d.index,v,'instant',lift,twist)
})
function end(e,cancel=false){
 if(!pointer||e.pointerId!==pointer.id)return
 const d=pointer
 pointer=null
 if(surface.hasPointerCapture(d.id))surface.releasePointerCapture(d.id)
 if(cancel){
  sample.restore(d.previous,'move')
  slot=sample.selected;resting=sample.goal;sync()
  return
 }
 const [x,y]=local(e,d.bounds)
 const i=d.index
 let value=d.lastValue??d.start
 if(!d.moved){
  value=art.tap?art.tap(i,x,y,d.start,d):fraction(x,y,d)
 }else{
  const velocity=e.timeStamp-d.stamp<88&&!reduced.matches?d.speed:0
  const guess=value+Math.min(.19,Math.max(-.19,velocity*coast))
  value=art.drop?art.drop(i,value,guess,d):guess
 }
 showValue(i,detent(clamp(value)))
}
surface.addEventListener('pointerup',e=>end(e))
for(const type of ['pointercancel','lostpointercapture'])surface.addEventListener(type,e=>end(e,true))
surface.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&pointer){e.preventDefault();e.stopPropagation();end({pointerId:pointer.id},true);return}
 if(pointer||e.altKey||e.metaKey||e.ctrlKey)return
 surface.dataset.input='keyboard'
 const i=Math.max(0,thumbs.indexOf(e.target))
 const v=sample.state[i+1]
 const step=1/(steps||20)
 const targets={Home:0,End:1,ArrowLeft:v-step,ArrowRight:v+step,PageUp:v+.25,PageDown:v-.25,
  ArrowUp:v+(axis==='y'&&!invert?-step:step),ArrowDown:v+(axis==='y'&&!invert?step:-step),
  Enter:v>.5?0:1,' ':v>.5?0:1}
 if(!Object.hasOwn(targets,e.key))return
 e.preventDefault();stopCue()
 if(thumbs.length>1&&((axis==='x'&&['ArrowUp','ArrowDown'].includes(e.key))||(axis==='y'&&['ArrowLeft','ArrowRight'].includes(e.key)))){
  slot=(i+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+thumbs.length)%thumbs.length
  sync();thumbs[slot].focus({preventScroll:true});return
 }
 showValue(i,detent(clamp(targets[e.key])))
})
surface.addEventListener('click',e=>{
 if(e.detail===0&&!e.pointerType){
  const i=thumbs.indexOf(e.target)
  if(i>=0)showValue(i,sample.state[i+1]>=.5?0:1)
 }
})
window.addEventListener('blur',()=>{if(pointer)end({pointerId:pointer.id},true)})
stopCue()
sync()
restoreScene(0)
if(art.refresh&&document.fonts)document.fonts.ready.then(setTarget)