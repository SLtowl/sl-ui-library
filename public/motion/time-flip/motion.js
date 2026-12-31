// const clock = timeFlip(element)
// Times are seconds. Each .to(1) / .to(0) changes only the affected digits.
function timeFlip(host,options=timeFlip.defaults){
 return numberStage(host,options,()=>{
  const parts=n=>[Math.floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':')
  const before=parts(options.from),after=parts(options.to)
  host.dataset.start=before
  host.dataset.end=after
  const row=numberPart(host,'flips')
  const changing=[]
  function face(parent,kind,text){
   const part=numberPart(parent,'leaf '+kind)
   numberPart(part,'face',text)
   return part
  }
  for(let i=0;i<5;i++){
   if(i===2){numberPart(row,'colon');continue}
   const slot=numberPart(row,i>2?'flap seconds':'flap')
   face(slot,'upper',after[i])
   face(slot,'lower',before[i])
   if(before[i]===after[i])continue
   const top=face(slot,'upper fold',before[i])
   const bottom=face(slot,'lower fold',after[i])
   changing.push({top,bottom,front:numberPart(top,'shade'),back:numberPart(bottom,'shade')})
  }
  return p=>{
   changing.forEach((leaf,i)=>{
    const delay=(changing.length-1-i)*.065
    const phase=interval(p,delay,1-i*.065)
    const a=Math.min(1,phase*2),b=Math.min(1,2-2*phase)
    if(a!==leaf.a){
     leaf.a=a
     leaf.top.style.transform='rotateX('+(-90*a)+'deg)'
     leaf.front.style.opacity=a*.16
    }
    if(b!==leaf.b){
     leaf.b=b
     leaf.bottom.style.transform='rotateX('+(90*b)+'deg)'
     leaf.back.style.opacity=b*.16
    }
   })
  }
 })
}

// Each animation accepts any sized host. Set a destination with .to(0) or .to(1).
// After changing the options call .refresh(). Remove observers with .destroy().
function numberStage(host,options,build,initial=0){
 host.classList.add('number-art')
 let goal=initial,position=initial,paint,signature
 function refresh(){
  const key=JSON.stringify([options.from,options.to,options.value,options.target])
  if(key!==signature){
   signature=key
   host.replaceChildren()
   paint=build()
   paint(position)
  }
  if(!options.enabled)driver?.stop()
 }
 let driver
 refresh()
 driver=layoutDriver(host,[initial],([p])=>{position=p;paint(p)},options,{damped:true,followRate:26})
 function to(p,mode){
  if(!Number.isFinite(p))return
  goal=clamp01(p)
  driver.move([goal],mode)
 }
 return {to,refresh,get goal(){return goal},get position(){return position},
  destroy(){driver.destroy();host.replaceChildren();host.classList.remove('number-art')}}
}
function numberPart(parent,name,text){
 const part=document.createElement('span')
 part.className=name
 if(text!=null)part.textContent=text
 parent.append(part)
 return part
}
function clamp01(p){return Math.max(0,Math.min(1,p))}
function interval(p,a,b){return clamp01((p-a)/(b-a))}
function glide(p){return p*p*(3-2*p)}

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

timeFlip.defaults = {
  "enabled": true,
  "duration": 820,
  "speed": 1,
  "easing": "cubic-bezier(.36,.04,.23,1)",
  "from": 779,
  "to": 780
}
