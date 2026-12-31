// Choose individual slices or paint across several. Each eighth can be selected and cleared independently.

const title="Fraction Slices"

const scene=document.querySelector('.demo')
const surface=scene.querySelector('.surface')
const host=surface.querySelector('.motion-root')
const settings=fractionSlices.defaults
const sample=fractionSlices(host,settings)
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


// Pointer coordinates are converted to the artboard once per gesture.
// Arrow keys work with the same controls as touch and pen.
let press=null,cursor=0,marks=[]
function artPoint(e,m){
 return [(e.clientX-m.e)/m.a,(e.clientY-m.f)/m.d]
}
function announce(){
 const c=sample.controls,v=sample.selected
 const reading=c.describe(v),label=title+', '+reading
 if(surface.ariaLabel!==label)surface.ariaLabel=label
 marks.forEach((b,i)=>{
  const name=c.targets[i][3],pressed=String(c.pressed?c.pressed(i,v):v[i]>.5),tab=i===cursor?0:-1
  if(name&&b.ariaLabel!==name)b.ariaLabel=name
  if(b.ariaPressed!==pressed)b.ariaPressed=pressed
  if(b.tabIndex!==tab)b.tabIndex=tab
 })
 if(!marks.length){
  const value=String(c.amount?.(v)??v)
  if(surface.getAttribute('aria-valuenow')!==value)surface.setAttribute('aria-valuenow',value)
  if(surface.getAttribute('aria-valuetext')!==reading)surface.setAttribute('aria-valuetext',reading)
 }
}
function controls(){
 const c=sample.controls
 marks.forEach(b=>b.remove());marks=[]
 if(!c.targets){
  surface.tabIndex=0;surface.setAttribute('role','slider')
  surface.setAttribute('aria-valuemin',c.min)
  surface.setAttribute('aria-valuemax',c.max)
  surface.setAttribute('aria-orientation',c.axis==='y'?'vertical':'horizontal')
 }else{
  surface.setAttribute('role','group')
  marks=c.targets.map(([x,y,s,name],i)=>{
   const b=document.createElement('button')
   b.className='art-key';b.ariaLabel=name
   b.type='button'
   b.style.cssText='--u:'+x+';--v:'+y+';--s:'+s
   b.addEventListener('click',e=>{
    if(e.detail||e.pointerType)return
    const v=c.input(i,sample.selected,{})
    cursor=i
    if(v!=null)sample.select(v)
    announce()
   })
   surface.append(b);return b
  })
 }
 announce()
}
function demonstrate(){stopCue();sample.to(sample.goal>=.5?0:1);announce()}
function layoutState(){return [sample.goal,sample.selected,cursor]}
function restoreScene(s){
 cancel(false)
 if(Array.isArray(s)){
  cursor=s[2]||0
  sample.select(s[1],'instant',s[0])
 }else sample.to(s?1:0,'instant')
 announce()
}
function setTarget(key){
 const v=sample.selected
 cancel(false);sample.refresh()
 if(key==='from'||key==='to')sample.to(+(key==='to'),'instant')
 else if(key==='target')sample.select(v,'instant')
 controls()
}
function respond(e,phase){
 const c=sample.controls,t=press
 const [x,y]=artPoint(e,t.m)
 const dx=x-t.x,dy=y-t.y
 if(phase==='move'&&Math.abs(dx)+Math.abs(dy)<2&&!t.moved)return
 if(phase==='move')t.moved=true
 let v
 if(c.targets){
  const i=c.hit(x,y,sample.selected)
  if(i<0||t.index===i)return
  t.index=cursor=i
  v=c.input(i,sample.selected,t)
 }else v=c.input(x,y,t,phase,dx,dy)
 if(v==null)return
 sample.select(v,phase==='move'&&c.track?'track':'move')
 announce()
}
surface.addEventListener('pointerdown',e=>{
 if(press||e.button!==0||!e.isPrimary)return
 const m=host.querySelector('svg').getScreenCTM()
 if(!m||!m.a||!m.d)return
 const [x,y]=artPoint(e,m)
 stopCue()
 press={m,x,y,id:e.pointerId,start:sample.selected,previous:sample.goal}
 surface.setPointerCapture(e.pointerId)
 respond(e,'down')
})
surface.addEventListener('pointermove',e=>{
 if(press?.id===e.pointerId)respond(e,'move')
})
function cancel(reset=true){
 if(!press)return
 const t=press;press=null
 if(surface.hasPointerCapture(t.id))surface.releasePointerCapture(t.id)
 if(reset){sample.select(t.start,'move',t.previous);announce()}
}
surface.addEventListener('pointerup',e=>{
 if(press?.id!==e.pointerId)return
 respond(e,'up')
 cancel(false)
})
for(const event of ['pointercancel','lostpointercapture'])surface.addEventListener(event,()=>cancel())
window.addEventListener('blur',()=>cancel())
surface.addEventListener('keydown',e=>{
 const c=sample.controls
 const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1}[e.key]
 if(e.key==='Escape'&&press){e.preventDefault();e.stopPropagation();cancel();return}
 if(!d&&!['Home','End',' ','Enter'].includes(e.key))return
 stopCue()
 if(marks.length){
  if(e.key===' '||e.key==='Enter')return
  e.preventDefault()
  const actual=marks.indexOf(e.target)
  if(actual!==-1)cursor=actual
  const step=c.stride&&['ArrowDown','ArrowUp'].includes(e.key)?-c.stride*d:d
  cursor=d?(cursor+step+marks.length)%marks.length:e.key==='Home'?0:marks.length-1
  announce();marks[cursor].focus({preventScroll:true})
 }else{
  e.preventDefault()
  if(e.key==='Enter'||e.key===' '){demonstrate();return}
  const v=sample.selected
  sample.select(d?(c.key?.(v,d,e)??v+(c.step||1)*d):c.range?.(e.key)??(e.key==='Home'?c.min:c.max))
  announce()
 }
})
settings.onProgress=()=>{
 if(marks.length&&sample.controls.pressed)announce()
}
controls()
stopCue()