const scene=document.querySelector('.demo')
const surface=scene.querySelector('.surface')
const host=scene.querySelector('.words')
const settings=inkHighlight.defaults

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

const colors={Lemon:'#ffe68a',Sky:'#c4dcff',Mint:'#aeefce',Lilac:'#dfd1ff'}
const ink=inkHighlight(host)
let resting=0,color=settings.target,clearPreview,drag=null,anchor=-1,cursor=-1
function setTarget(edited){
 surface.ariaLabel='Highlight words. '+settings.text
 host.style.setProperty('--ink',colors[settings.target])
 ink.refresh()
 if(edited==='text')restoreScene(0)
 if(color!==settings.target){
  color=settings.target
  if(!resting){
   choose(1)
   const duration=settings.enabled&&!matchMedia('(prefers-reduced-motion: reduce)').matches
    ? settings.duration/settings.speed : 0
   clearPreview=setTimeout(()=>choose(resting),duration+800)
  }
 }
}
function choose(value,mode){
 clearTimeout(clearPreview)
 ink.to(value,mode)
 surface.ariaPressed=String(Boolean(value))
}
function span(first,last=first,mode){
 anchor=first;cursor=last
 ink.select(first,last,mode)
}
function demonstrate(){resting=1-ink.goal;span(-1);choose(resting)}
function layoutState(){return ink.selection&&resting?[anchor,cursor]:resting}
function restoreScene(value){
 if(Array.isArray(value)){span(value[0],value[1],'instant');resting=1}
 else{span(-1,-1,'instant');resting=value}
 choose(resting,'instant')
}
function hit(e,rect){
 return ink.hit(e.clientX-rect.x,e.clientY-rect.y)
}
surface.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||drag||!ink.count)return
 const rect=host.getBoundingClientRect()
 const index=hit(e,rect)
 drag={id:e.pointerId,start:index,rect,previous:layoutState(),touch:e.pointerType!=='mouse'}
 surface.setPointerCapture(e.pointerId)
})
surface.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return
 const i=hit(e,drag.rect)
 if((drag.last??drag.start)===i)return
 drag.last=i
 span(drag.start,i,'track');choose(1)
})
surface.addEventListener('pointerup',e=>{
 if(!drag||e.pointerId!==drag.id)return
 const {last,start,touch,previous}=drag;drag=null
 const clear=touch&&Array.isArray(previous)&&previous[0]===start&&previous[1]===start&&last==null
 if(clear){resting=0;choose(0);return}
 resting=touch?1:0
 span(start,last??start);choose(1)
})
function cancelDrag(){
 if(!drag)return
 const {id,previous}=drag
 drag=null
 if(surface.hasPointerCapture(id))surface.releasePointerCapture(id)
 restoreScene(previous)
}
for(const name of ['lostpointercapture','pointercancel'])surface.addEventListener(name,e=>{if(e.pointerId===drag?.id)cancelDrag()})
surface.addEventListener('click',e=>{if(!e.detail&&!e.pointerType)demonstrate()})
surface.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&(drag||resting||ink.goal)){
  e.preventDefault();e.stopPropagation();cancelDrag();resting=0;choose(0);return
 }
 const dir={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key]
 if(!ink.count||!dir&&!['Home','End'].includes(e.key))return
 e.preventDefault()
 const last=ink.count-1
 const i=!dir?e.key==='Home'?0:last:cursor<0?dir>0?0:last:Math.max(0,Math.min(last,cursor+dir))
 resting=1;span(e.shiftKey&&anchor>=0?anchor:i,i);choose(1)
})
surface.addEventListener('pointerenter',e=>{
 if(e.pointerType!=='mouse'||drag||resting||e.buttons)return
 span(-1);choose(1)
})
surface.addEventListener('pointerleave',e=>{
 if(e.pointerType==='mouse'&&!drag&&!resting)choose(0)
})
window.addEventListener('blur',()=>{cancelDrag();choose(resting)})
stopCue()
setTarget()
restoreScene(0)
