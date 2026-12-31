// Pick colours directly from the illustration. Each sample lifts out of its own region and settles into the palette below.

const title="Palette Extract"

const scene=document.querySelector('.demo')
const surface=scene.querySelector('.surface')
const host=surface.querySelector('.motion-root')
const settings=paletteExtract.defaults
const sample=paletteExtract(host,settings)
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


// Invisible DOM buttons align with the artwork. Keyboard focus and
// pointer hit testing share the same logical targets at every size.
const art=sample.controls
const hoverable=surface.dataset.action==='hover'
let focusIndex=sample.index,overIndex=-1,locked=false,request=0,press=null
let mainButton
if(art.primary){
 const [x,y,w,name,h=w]=art.primary
 mainButton=document.createElement('button')
 mainButton.type='button';mainButton.className='hotspot primary'
 mainButton.ariaLabel=name
 mainButton.style.cssText='--u:'+x+';--v:'+y+';--w:'+w+';--h:'+h
 mainButton.addEventListener('click',e=>{if(!e.detail&&!e.pointerType)cycle()})
 surface.append(mainButton)
}
const keys=art.marks.map(([x,y,size,name,height=size],i)=>{
 const el=document.createElement('button')
 el.type='button';el.className='hotspot';el.ariaLabel=name
 el.style.cssText='--u:'+x+';--v:'+y+';--w:'+size+';--h:'+height
 el.addEventListener('click',e=>{if(e.detail===0&&!e.pointerType)activate(i)})
 surface.append(el)
 return el
})
// The SVG viewport stays fixed while its marks animate.
let viewport
function invalidateViewport(){viewport=null}
new ResizeObserver(invalidateViewport).observe(host)
window.addEventListener('resize',invalidateViewport)
window.addEventListener('scroll',invalidateViewport,{passive:true,capture:true})
surface.addEventListener('pointerenter',invalidateViewport)
surface.addEventListener('pointerdown',invalidateViewport)
function point(e,g=viewport??=host.firstElementChild.getScreenCTM()){
 if(!g?.a||!g?.d)return -1
 const x=(e.clientX-g.e)/g.a,y=(e.clientY-g.f)/g.d
 const k=sample.hit(x,y,e.pointerType==='mouse'?3:8)
 if(k===-1&&art.primary){
  const [cx,cy,w,,h=w]=art.primary
  if(Math.abs(x-cx)<=w*.5&&Math.abs(y-cy)<=h*.5)return -2
 }
 return k
}
function update(){
 const s=sample.state
 keys.forEach((el,i)=>{
  const on=String(s[i+1]>.5),tab=i===focusIndex?0:-1
  if(el.ariaPressed!==on)el.ariaPressed=on
  if(el.tabIndex!==tab)el.tabIndex=tab
 })
}
function cycle(){
 if(art.cycle==='next')activate((sample.selected+1)%keys.length)
 else activate(sample.selected<0?focusIndex:sample.selected)
}
function activate(i){
 if(i===-2){cycle();return}
 if(i<0)return
 stopCue()
 focusIndex=i
 if(hoverable){
  locked=!(locked&&i===sample.selected)
  if(locked)sample.select(i)
  else sample.clear()
 }else{
  sample.toggle(i);locked=sample.state.slice(1).some(Boolean)
 }
 update()
}
function demonstrate(){activate(focusIndex)}
function setTarget(){invalidateViewport();sample.refresh();update()}
function layoutState(){return [locked?1:0,focusIndex,...sample.state]}
function restoreScene(s){
 overIndex=-1
 if(Array.isArray(s)){
  locked=!!s[0];focusIndex=s[1];sample.restore(s.slice(2))
 }else{
  locked=!!s;focusIndex=art.initial??0;sample.restore(s)
 }
 update()
}
function leave(){
 invalidateViewport()
 cancelAnimationFrame(request);request=0;overIndex=-1
 if(surface.style.cursor)surface.style.cursor=''
 if(hoverable&&!locked)sample.clear()
 update()
}
surface.addEventListener('pointermove',e=>{
 if(press&&art.scrub&&press.id===e.pointerId){
  const i=point(e)
  if(i>=0&&i!==(press.next??press.i)){
   press.next=i;focusIndex=i;sample.select(i);update()
  }
  return
 }
 if(press||e.buttons||e.pointerType!=='mouse')return
 if(!hoverable||locked){
  if(art.overlay||art.hit){
   cancelAnimationFrame(request)
   request=requestAnimationFrame(()=>{
    request=0
    const cursor=point(e)>=0?'pointer':''
    if(surface.style.cursor!==cursor)surface.style.cursor=cursor
   })
  }
  return
 }
 cancelAnimationFrame(request)
 request=requestAnimationFrame(()=>{
  request=0
  const i=point(e)
  if(i<0||locked||overIndex===i)return
  overIndex=focusIndex=i
  sample.select(i);update()
 })
})
surface.addEventListener('pointerleave',leave)
surface.addEventListener('pointerdown',e=>{
 if(press||!e.isPrimary||e.button!==0)return
 cancelAnimationFrame(request);request=0
 const i=point(e)
 if(i===-1)return
 press={i,id:e.pointerId,x:e.clientX,y:e.clientY,start:sample.state,focus:focusIndex}
 surface.setPointerCapture(e.pointerId)
})
surface.addEventListener('pointerup',e=>{
 if(!press||e.pointerId!==press.id)return
 const t=press;press=null
 if(surface.hasPointerCapture(t.id))surface.releasePointerCapture(t.id)
 const i=Math.hypot(e.clientX-t.x,e.clientY-t.y)<8?t.i:point(e)
 if(t.next!=null){
  focusIndex=i>=0?i:t.next;locked=true;sample.select(focusIndex);update()
 }else if(i!==-1)activate(i)
})
function cancelSelection(){
 if(!press)return
 const t=press
 press=null
 if(surface.hasPointerCapture(t.id))surface.releasePointerCapture(t.id)
 if(t.next!=null){
  focusIndex=t.focus
  sample.restore(t.start,'move')
 }
 update()
}
for(const name of ['pointercancel','lostpointercapture'])surface.addEventListener(name,e=>{
 if(e.pointerId===press?.id)cancelSelection()
})
window.addEventListener('blur',()=>{cancelSelection();leave()})
surface.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&press){e.preventDefault();e.stopPropagation();cancelSelection();return}
 if(e.key==='Escape'&&(locked||sample.selected>=0)){
  e.preventDefault();e.stopPropagation();locked=false;overIndex=-1;sample.clear();update();return
 }
 const axis={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
 if(!axis&&!['Home','End'].includes(e.key))return
 e.preventDefault()
 let next=e.key==='Home'?0:keys.length-1
 if(axis){
  const index=keys.indexOf(e.target),[u,v]=art.marks[index>=0?index:focusIndex]
  const [a,b]=axis
  let best=Infinity
  for(let i=0;i<keys.length;i++){
   if(i===index)continue
   const [x,y]=art.marks[i]
   const travel=(x-u)*a+(y-v)*b
   const cost=(travel>2?travel:990+travel)+2*Math.abs((x-u)*b-(y-v)*a)
   if(cost<best){next=i;best=cost}
  }
 }
 focusIndex=next
 if(hoverable&&!locked)sample.select(next)
 update();keys[next].focus({preventScroll:true})
})
surface.addEventListener('focusout',e=>{if(!surface.contains(e.relatedTarget))leave()})
stopCue()
update()