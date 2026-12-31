// const total = compactNumber(element)
// Reveal the precise total with total.to(1). Return to the abbreviation with total.to(0).
function compactNumber(host,options=compactNumber.defaults){
 return numberStage(host,options,()=>{
  const places=options.target.split('.')[1]?.length||0
  const full=options.value.toLocaleString('en-US')
  const short=options.value.toLocaleString('en-US',{notation:'compact',
   minimumFractionDigits:places,maximumFractionDigits:places})
  host.dataset.start=short
  host.dataset.end=full
  const line=numberPart(host,'total')
  // One outline, sized in thousandths of an em and aligned to the digit baseline.
  function separator(el){
   const ns='http://www.w3.org/2000/svg'
   const svg=document.createElementNS(ns,'svg')
   svg.setAttribute('viewBox','-140 -864 280 1000')
   const path=document.createElementNS(ns,'path')
   svg.append(path)
   el.append(svg)
   let previous
   return p=>{
    const t=glide(interval(p,.05,.92))
    if(t===previous)return
    previous=t
    // The lower edge sweeps down and left while the round shoulders straighten.
    const top=-145+38*t,bottom=8+178*t
    const left=1-55*t,right=1+74*t,heel=1-98*t,toe=1-11*t
    const radius=76.5*(1-t),handle=.552285*radius
    const upper=top+radius,lower=bottom-radius
    path.setAttribute('d',[
     'M',left,top,'L',right,top,
     'C',right+handle,top,right+radius,upper-handle,right+radius,upper,
     'L',toe+radius,lower,'C',toe+radius,lower+handle,toe+handle,bottom,toe,bottom,
     'L',heel,bottom,'C',heel-handle,bottom,heel-radius,lower+handle,heel-radius,lower,
     'L',left-radius,upper,'C',left-radius,upper-handle,left-handle,top,left,top,'Z'
    ].join(' '))
   }
  }
  function layout(text){
   const slots=Array.from(text,char=>({
    char,advance:/[.,]/.test(char) ? .28 : /[A-Z]/.test(char) ? .93 : .615
   }))
   const width=slots.reduce((sum,s)=>sum+s.advance,0)
   return {slots,width}
  }
  const a=layout(short),b=layout(full)
  let prefix=0
  while(prefix<a.slots.length){
   const x=a.slots[prefix].char,y=b.slots[prefix]?.char
   if(x!==y && !(x==='.'&&y===','))break
   prefix++
  }
  // Rounding can change the integer part (10.0K → 9,999). Anchor both
  // runs to the same mark even if the number of digits on its left changes.
  const dot=short.indexOf('.'),comma=full.indexOf(',')
  const carry=dot>=prefix&&comma>=prefix
  if(carry){
   prefix=0
   b.slots[comma]=a.slots[dot]
  }
  const shared=a.slots.slice(0,prefix)
  const outgoing=a.slots.slice(prefix),incoming=b.slots.slice(prefix)
  for(const slot of new Set([...shared,...outgoing,...incoming])){
   if(slot.char==='.'){
    slot.el=numberPart(line,'digit separator')
    slot.draw=separator(slot.el)
   }else slot.el=numberPart(line,/[A-Z]/.test(slot.char)?'digit suffix':'digit',slot.char)
  }
  function place(slot,x,y,scale,alpha){
   if(alpha===0&&slot.alpha===0)return x+slot.advance*scale
   const left=x+slot.advance*scale/2
   slot.el.style.transform='translate(-50%,-50%) translate('+left+'em,'+y+'em) scale('+scale+')'
   if(slot.alpha!==alpha){
    slot.alpha=alpha
    slot.el.style.opacity=alpha
   }
   return x+slot.advance*scale
  }
  // For a changed leading digit, roll the two lines through one window.
  // The mark stays on the baseline while the digits travel past it.
  if(!prefix)return p=>{
   const t=glide(p),roll=glide(interval(p,.12,.88))
   const units=a.width+(b.width-a.width)*t
   const size=Math.min(1,2.37/units)
   const start=-units*size/2
   const anchor=start+(dot+(comma-dot)*t)*.615*size
   if(carry){
    const mark=a.slots[dot]
    mark.draw(p)
    place(mark,anchor,0,size,1)
   }
   function reveal(run,index,offset){
    let x=carry?anchor-index*.615*size:-run.width*size/2
    // Keep the travel close to the cap height. Leave the comma descender visible.
    const y=offset*.8,alpha=1-glide(interval(Math.abs(offset),.43,.78))
    const crop='inset('+Math.max(0,-y)*100+'% 0 '+Math.max(0,y-.08)*100+'% 0)'
    for(const slot of run.slots){
     if(slot.draw){x=anchor+slot.advance*size;continue}
     const margin=1.37-Math.max(-x,x+slot.advance*size)
     slot.el.style.clipPath=crop
     x=place(slot,x,y*size,size,alpha*glide(interval(margin,0,.15)))
    }
   }
   reveal(a,dot,-roll)
   reveal(b,comma,1-roll)
  }
  const fixed=shared.reduce((total,s)=>total+s.advance,0)
  return p=>{
   // Size the whole line together, including the newly revealed digits.
   const ending=glide(interval(p,.14,1))
   const oldUnits=(a.width-fixed)*(1-glide(interval(p,.18,.56)))
   const newUnits=(b.width-fixed)*ending
   const units=fixed+oldUnits+newUnits
   const size=Math.min(1,2.37/units)
   const oldSpace=oldUnits*size,newSpace=newUnits*size
   let x=-units*size/2
   for(const slot of shared){
    slot.draw?.(p)
    x=place(slot,x,0,size,1)
   }
   const fade=glide(interval(p,0,.24))
   let tail=x
   for(const slot of outgoing)tail=place(slot,tail,-.1*fade,size,1-fade)
   // Unfold the newly available places from the right edge of the prefix.
   x+=oldSpace
   let used=0
   for(const slot of incoming){
    const width=slot.advance*size
    // Only fade in a digit once its full width fits inside the line.
    const room=glide(interval(1.37-x-width,0,.14))
    const alpha=room*glide(interval(newSpace,used+width*.23,used+width))
    x=place(slot,x,(1-alpha)*size*.23,size,alpha)
    used+=width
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

compactNumber.defaults = {
  "enabled": true,
  "duration": 720,
  "speed": 1,
  "easing": "cubic-bezier(.36,.04,.23,1)",
  "value": 1248530,
  "target": "0.0"
}
