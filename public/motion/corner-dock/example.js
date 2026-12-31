// Tap or pull any object to open it. Bring a corner to the centre to swap places. Tap the large object to close.

const title="Corner Dock"

const scene=document.querySelector('.demo')
const surface=scene.querySelector('.surface')
const host=surface.querySelector('.motion-root')
const settings=cornerDock.defaults
const sample=cornerDock(host,settings)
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


// One focus stop per layout. Arrows follow the visible geometry, even
// after a change of order. Pointer hits resolve to the actual child.
const buttons=Array.from(host.children)
const wave=title==='Wave Grid'
const names=buttons.map(b=>b.dataset.names.split('|'))
let cursor=Math.floor(buttons.length/2),chosen=-1,hover=-1,press=null
function labels(){
 const medium={Objects:0,Icons:1,Type:2}[settings.target]??0
 buttons.forEach((el,i)=>{
  el.ariaLabel=names[i][medium]
  el.ariaPressed=String(i===chosen)
  el.tabIndex=cursor===i?0:-1
 })
}
function select(index,mode){
 if(index>=0)cursor=index
 chosen=index
 labels()
 sample.select(index,mode)
}
function toggle(i){stopCue();select(i===chosen?-1:i,wave?'pulse':undefined)}
function demonstrate(){cancel();select(chosen===-1?cursor:-1)}
function layoutState(){return [chosen,cursor]}
function restoreScene(s){
 cancel()
 if(hover>=0)over(-1)
 if(Array.isArray(s)){
  cursor=s[1]
  select(s[0],'instant')
 }else select(s?cursor:-1,'instant')
}
function setTarget(){sample.refresh();surface.toggleAttribute('data-still',!settings.enabled);labels()}
function nearest(x,y){
 // Forgive a small gap on touch. Empty space never starts a canned demo.
 let index=-1,best=14
 for(let i=0;i<buttons.length;i++){
  const r=buttons[i].getBoundingClientRect()
  const distance=Math.hypot(Math.max(0,r.left-x,x-r.right),Math.max(0,r.top-y,y-r.bottom))
  if(distance<best){best=distance;index=i}
 }
 return index
}
function point(e){
 const i=buttons.indexOf(e.target.closest('.tile'))
 return i<0?nearest(e.clientX,e.clientY):i
}
function over(i,preview=true){
 if(i===hover)return
 if(hover>=0)buttons[hover].removeAttribute('data-aim')
 surface.querySelectorAll('.routes>g').forEach((r,j)=>r.toggleAttribute('data-near',j===i))
 hover=i
 if(i>=0)buttons[i].setAttribute('data-aim','')
 if(wave&&preview&&chosen<0)sample.select(i)
}
host.addEventListener('pointermove',e=>{
 if(press||e.pointerType==='touch'||e.buttons)return
 const i=buttons.indexOf(e.target.closest('.tile'))
 if(wave&&i>=0)stopCue()
 // Only a real pointer movement can retarget the grid.
 if(i>=0||!wave)over(i)
})
host.addEventListener('pointerleave',()=>over(-1))
function cancel(commit=false){
 if(!press)return
 const {id,i,grip}=press;press=null
 if(grip){
  surface.removeAttribute('data-pulling')
  grip.release(commit===true)
  if(commit===true)cursor=chosen=i
  labels()
 }
 buttons[i].removeAttribute('data-down')
 if(host.hasPointerCapture(id))host.releasePointerCapture(id)
}
host.addEventListener('pointerdown',e=>{
 if(press||!e.isPrimary||e.button!==0)return
 const i=point(e)
 if(i<0)return
 stopCue()
 press={id:e.pointerId,i,x:e.clientX,y:e.clientY}
 if(typeof startPull==='function')startPull(press,buttons[i])
 buttons[i].setAttribute('data-down','')
 host.setPointerCapture(e.pointerId)
})
host.addEventListener('pointerup',e=>{
 if(!press||e.pointerId!==press.id)return
 const p=press
 if(p.pull&&typeof movePull==='function')movePull(e,p)
 if(p.grip){over(-1);cancel(p.part>=.43);return}
 cancel()
 const i=Math.hypot(p.x-e.clientX,p.y-e.clientY)<9?p.i:nearest(e.clientX,e.clientY)
 if(i>=0){over(-1,false);toggle(i)}
})
host.addEventListener('click',e=>{
 if(e.detail!==0||e.pointerType)return
 const i=buttons.indexOf(e.target.closest('.tile'))
 if(i>=0)toggle(i)
})
for(const name of ['pointercancel','lostpointercapture'])host.addEventListener(name,cancel)
window.addEventListener('blur',cancel)
host.addEventListener('keydown',e=>{
 const i=buttons.indexOf(e.target)
 if(e.key==='Escape'&&(chosen!==-1||press)){
  e.preventDefault();e.stopPropagation()
  const held=press
  cancel();over(-1)
  if(!held)select(-1)
  return
 }
 if(press)return
 const axis={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
 if(!axis&&e.key!=='Home'&&e.key!=='End')return
 e.preventDefault()
 let next=e.key==='Home'?0:buttons.length-1
 if(axis){
  const pts=buttons.map(el=>el.getBoundingClientRect()).map(r=>[r.x+r.width*.5,r.y+r.height*.5])
  const [x,y]=pts[i], [a,b]=axis
  let best=Infinity
  pts.forEach(([u,v],j)=>{
   if(i===j)return
   const d=a*(u-x)+b*(v-y),cross=Math.abs(b*(u-x)-a*(v-y))
   const cost=(d>3?d:1000+d)+cross*2.4
   if(cost<best){next=j;best=cost}
  })
 }
 cursor=next;labels()
 buttons[next].focus({preventScroll:true})
})
setTarget()
stopCue()

// Optional positional guides. All coordinates come from the current frame.
const guides=document.createElementNS('http://www.w3.org/2000/svg','svg')
guides.classList.add('routes')
guides.setAttribute('viewBox','0 0 320 240')
guides.setAttribute('aria-hidden','true')
if(title==='Orbit Queue'||title==='Side Rail'||title==='Circle Packing')guides.dataset.track='orbit'
surface.prepend(guides)
const routes=buttons.map(()=>{
 const g=document.createElementNS(guides.namespaceURI,'g')
 const path=document.createElementNS(guides.namespaceURI,'path')
 const pin=document.createElementNS(guides.namespaceURI,'circle')
 pin.setAttribute('r','2.65')
 path.setAttribute('pathLength','100')
 g.append(path,pin);guides.append(g)
 return {g,path,pin}
})
let lastFade
settings.onLayout=(items,key,p,t,exchange)=>{
 // Fade the old routes around their moving anchor, then draw the new set.
 let strength=p
 if(exchange){
  for(let i=0;i<items.length;i++)if(items[i].pose[5]>items[key].pose[5])key=i
  strength=Math.max(0,2*items[key].pose[5]-1)
 }
 const fade=Math.max(0,Math.min(1,(strength-.31)/.6))
 const [x,y]=items[key].pose
 if(fade!==lastFade){
  guides.style.opacity=fade*fade*(3-2*fade)
  lastFade=fade
 }
 if(fade<=0)return
 const n=items.length
 for(let i=0;i<n;i++){
  const {g,path,pin}=routes[i]
  const [a,b,s]=items[i].pose
  g.style.display=i===key?'none':''
  if(i===key)continue
  const dir=a<x?-1:1
  const u=a-dir*(s*.5+7)
  const cx=x+(u-x)*.89
  path.setAttribute('d','M'+x+' '+y+' C'+cx+' '+y+' '+cx+' '+b+' '+u+' '+b)
  const v=Math.min(1,(p-.31)*1.52),q=1-v
  const px=q*q*q*x+3*q*v*cx+v*v*v*u,py=(q*q*q+3*q*q*v)*y+(3*q*v*v+v*v*v)*b
  pin.setAttribute('cx',px);pin.setAttribute('cy',py)
 }
}

// Open a resting tile with a short pull. Once expanded, project the
// gesture onto its corner diagonal so a return gesture can cancel.
function startPull(t,el){
 if(t.i===chosen)return
 const r=host.getBoundingClientRect()
 if(chosen<0){
  t.pull={opening:true,d:Math.max(48,.29*Math.min(r.width,r.height))}
  return
 }
 const b=el.getBoundingClientRect()
 const dx=r.x+r.width/2-b.x-b.width/2,dy=r.y+r.height/2-b.y-b.height/2
 const d=Math.hypot(dx,dy)
 if(d<36)return
 t.pull={dx,dy,d}
}
function movePull(e,t){
 if(!t?.pull||e.pointerId!==t.id)return
 const {dx,dy,d}=t.pull
 const projection=t.pull.opening?Math.hypot(e.clientX-t.x,e.clientY-t.y):((e.clientX-t.x)*dx+(e.clientY-t.y)*dy)/d
 if(!t.grip){
  if(projection<(t.pull.opening?9:6))return
  t.grip=sample.grab(t.i)
  if(!t.grip)return
  buttons[t.i].removeAttribute('data-down')
  surface.setAttribute('data-pulling','')
 }
 t.part=Math.max(0,Math.min(1,(projection-6)/(d-6)))
 t.grip.seek(t.part)
}
surface.setAttribute('data-pull','')
host.addEventListener('pointermove',e=>movePull(e,press))