// const dock = snapLayout(canvas, strip)
// dock.snap(0..3) is clockwise from the top. For drags, pass the desired
// centre in canvas pixels to dock.follow(x,y), then snap to its return value.
// Position strip at 50% 50% with translate:-50% -50%.
function snapLayout(canvas,strip,options=snapLayout.defaults){
 const pieces=Array.from(strip.children)
 let side=2,angle=Math.PI,width=0,height=0,inset=0,rotation
 const clamp=(v,r)=>Math.max(-r,Math.min(r,v))
 const driver=layoutDriver(canvas,[angle,1],paint,options,{reference:strip})
 function unwrap(next){
  const difference=next-angle
  angle+=difference-2*Math.PI*Math.round(difference/(2*Math.PI))
  return angle
 }
 function paint(state,w,h,stripWidth,stripHeight){
  const a=state[0],r=state[1],s=Math.min(w,h)
  const sa=Math.sin(a),ca=Math.cos(a),u=sa*r,v=-ca*r
  const tilt=a-Math.PI
  const cos=Math.abs(ca),sin=Math.abs(sa)
  const half=stripWidth/2,depth=stripHeight/2
  width=w;height=h;inset=depth+.078*s
  // Tuck the strip in slightly while rounding the corner.
  const scale=1-.12*Math.sin(2*tilt)**2
  const x=clamp(u*(w/2-inset),Math.max(0,w/2-scale*(half*cos+depth*sin)-2))
  const y=clamp(v*(h/2-inset),Math.max(0,h/2-scale*(half*sin+depth*cos)-2))
  strip.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+tilt+'rad) scale('+scale+')'
  if(tilt!==rotation){
   rotation=tilt
   const upright='rotate('+(-tilt)+'rad)'
   for(const el of pieces)el.style.transform=upright
  }
  options.onMove?.(u,v,s)
 }
 function follow(x,y){
  const w=width,h=height
  const u=(x-w/2)/Math.max(1,w/2-inset)
  const v=(y-h/2)/Math.max(1,h/2-inset)
  const radius=Math.hypot(u,v)
  if(radius>.18){
   unwrap(Math.atan2(u,-v))
   const delta=Math.abs(u)-Math.abs(v)
   if(delta>.055)side=u>0?1:3
   if(delta<-.055)side=v>0?2:0
  }
  driver.move([angle,Math.min(1.12,radius)],'track')
  return side
 }
 function snap(index,mode){
  side=index
  driver.move([unwrap(side*Math.PI/2),1],mode)
 }
 return {follow,snap,stop:driver.stop,destroy:driver.destroy}
}

// Tween a small set of layout coordinates together. Interruptions start
// from the last painted values, including a reversal during a release.
function layoutDriver(host,initial,paint,options,{damped=false,reference,followRate=12,independent=false}={}){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 // Each tween has fixed dimensions. Reuse the buffers, including on reversal.
 const current=initial.slice(),origin=initial.slice(),guide=initial.slice()
 // A second checkbox, loader, or reaction has its own start time.
 const since=independent?initial.map(()=>0):null
 const spans=independent?initial.map(()=>0):null
 let target=initial,frame=0,start=0,length=0,ease,easing,following=false,last=0
 let width=0,height=0,itemWidth=0,itemHeight=0
 function draw(){if(width&&height)paint(current,width,height,itemWidth,itemHeight)}
 function measure(){
  // Read untransformed geometry together, only when the layout changes.
  const w=host.clientWidth,h=host.clientHeight
  // A hidden category has no box. Retain the last useful measurement.
  if(!w||!h){if(frame)stop();return}
  const iw=reference?.offsetWidth||0,ih=reference?.offsetHeight||0
  if(width===w&&height===h&&itemWidth===iw&&itemHeight===ih)return
  width=w;height=h;itemWidth=iw;itemHeight=ih
  draw()
 }
 function curve(value){
  if(value==='linear')return t=>t
  const [a,b,c,d]=value.slice(13,-1).split(',').map(Number)
  const cubic=(t,x,y)=>3*t*(1-t)*((1-t)*x+t*y)+t*t*t
  return x=>{
   let low=0,high=1
   for(let i=0;i<14;i++){
    const t=(low+high)/2
    if(cubic(t,a,c)<x)low=t
    else high=t
   }
   return cubic((low+high)/2,b,d)
  }
 }
 function stop(){
  cancelAnimationFrame(frame)
  frame=0
  for(let i=0;i<current.length;i++)current[i]=target[i]
  draw()
 }
 // Follow with critical damping. Cap the lead on long sweeps so a single
 // frame cannot flash through the entire strip. Keep velocity on retarget.
 function follow(dt){
  const step=damped?Math.min(dt,48)*followRate*options.speed/options.duration:dt/32
  const decay=Math.exp(-step)
  let settled=true
  for(let i=0;i<current.length;i++){
   const end=target[i]
   if(damped){
    const goal=guide[i]+Math.max(-.8,Math.min(.8,end-guide[i]))
    const distance=guide[i]-goal
    guide[i]=goal+distance*decay
    current[i]=goal+(current[i]-goal+distance*step)*decay
   }else current[i]=end+(current[i]-end)*decay
   if(Math.abs(end-current[i])>=.0005||(damped&&Math.abs(end-guide[i])>=.0005))settled=false
  }
  return settled
 }
 function tick(time){
  if(reduce.matches||!options.enabled)return stop()
  if(following){
   const settled=follow(Math.max(1,time-last))
   last=time
   if(settled)return stop()
  }else if(independent){
   let settled=true
   for(let i=0;i<current.length;i++){
    if(current[i]===target[i])continue
    const k=spans[i]>0?(time-since[i])/spans[i]:1
    if(k>=1){current[i]=target[i];continue}
    current[i]=origin[i]+(target[i]-origin[i])*ease(Math.max(0,k))
    settled=false
   }
   if(settled)return stop()
  }else{
   const progress=Math.max(0,(time-start)/length)
   if(progress>=1)return stop()
   const p=ease(progress)
   for(let i=0;i<current.length;i++)current[i]=origin[i]+(target[i]-origin[i])*p
  }
  draw()
  frame=requestAnimationFrame(tick)
 }
 function move(next,mode='move'){
  const instant=mode==='instant'||reduce.matches||!options.enabled
  if((!instant||!frame)&&next.every((n,i)=>n===target[i]))return
  if(instant){target=next;stop();return}
  if(independent){
   const now=performance.now()
   for(let i=0;i<current.length;i++){
    if(target[i]===next[i])continue
    origin[i]=current[i]
    since[i]=now
    spans[i]=options.duration/options.speed*Math.max(.25,Math.sqrt(Math.abs(next[i]-current[i])))
   }
  }
  target=next
  if(mode==='track'&&(!following||!frame)){
   last=performance.now()-(damped?0:12)
   if(damped)for(let i=0;i<current.length;i++)guide[i]=current[i]
  }
  following=mode==='track'
  if(!following){
   if(!independent)for(let i=0;i<current.length;i++)origin[i]=current[i]
   length=options.duration/options.speed
   if(easing!==options.easing){
    easing=options.easing
    ease=curve(easing)
   }
   start=performance.now()
  }
  if(!frame)frame=requestAnimationFrame(tick)
 }
 const observer=new ResizeObserver(measure)
 observer.observe(host)
 if(reference)observer.observe(reference,{box:'border-box'})
 reduce.addEventListener('change',stop)
 measure()
 return {move,stop,measure,get running(){return !!frame},destroy(){
  cancelAnimationFrame(frame)
  observer.disconnect()
  reduce.removeEventListener('change',stop)
 }}
}

snapLayout.defaults = {
  "enabled": true,
  "duration": 510,
  "speed": 1,
  "easing": "cubic-bezier(.25,.06,.17,1)",
  "target": "Icons"
}
