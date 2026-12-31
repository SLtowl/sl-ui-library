// const price = priceRoll(element)
// price.to(1) rolls to the second price. price.to(0) reverses the same reels.
function priceRoll(host,options=priceRoll.defaults){
 return numberStage(host,options,()=>{
  const format=n=>n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
  const a=format(options.from),b=format(options.to)
  host.dataset.start=options.target+a
  host.dataset.end=options.target+b
  const count=Math.max(a.length,b.length)
  const old=a.padStart(count),next=b.padStart(count)
  const direction=options.to>=options.from?1:-1
  const row=numberPart(host,'price')
  const sign=numberPart(row,'currency')
  numberPart(sign,'symbol',options.target)
  let width=.46,leftA=0,leftB=0
  const reels=[],leading=[]
  for(let i=0;i<count;i++){
   const from=old[i],to=next[i],small=i>=count-3
   const punct=/[.,]/.test(from+to)
   const advance=(punct ? .29 : .615)*(small ? .54 : 1)
   width+=advance
   if(from===' ')leftA+=advance
   if(to===' ')leftB+=advance
   const slot=numberPart(row,'price-slot'+(small?' cents':'')+(punct?' separator':''))
   if(from===to){slot.textContent=from;continue}
   if(from===' '||to===' '){
    slot.textContent=from===' '?to:from
    slot.style.transformOrigin='right center'
    leading.push({slot,right:width-.46,advance})
    continue
   }
   const strip=numberPart(slot,'strip')
   const steps=(10+direction*(Number(to)-Number(from)))%10
   for(let j=0;j<=steps;j++){
    const step=direction>0?j:steps-j
    const digit=step===0?from:step===steps?to:(10+Number(from)+direction*step)%10
    numberPart(strip,'glyph',digit)
   }
   reels.push({strip,steps,delay:.14*(count-1-i)/count})
  }
  row.style.fontSize='min('+90/width+'cqw, 46cqh)'
  return p=>{
   const align=glide(p)
   const pad=leftA+(leftB-leftA)*align
   if(leading.length){
    row.style.transform='translateX('+(-.5*pad)+'em)'
    sign.style.transform='translateX('+pad+'em)'
   }
   for(const digit of leading){
    const {slot,right,advance}=digit
    const exposure=clamp01((right-pad)/advance)
    if(digit.last===exposure)continue
    digit.last=exposure
    slot.style.transform='scale('+exposure+')'
    slot.style.opacity=glide(interval(exposure,.24,1))
   }
   for(const {strip,steps,delay} of reels){
    const t=interval(p,delay,1)
    strip.style.transform='translate3d(0,'+(-1.14*steps*(direction>0?t:1-t))+'em,0)'
   }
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

priceRoll.defaults = {
  "enabled": true,
  "duration": 940,
  "speed": 1,
  "easing": "cubic-bezier(.36,.04,.23,1)",
  "from": 29,
  "to": 149.5,
  "target": "$"
}
