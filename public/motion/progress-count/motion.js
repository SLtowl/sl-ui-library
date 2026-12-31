// const progress = progressCount(element)
// progress.to(1) animates to the end. progress.to(0.5) goes halfway.
// progress.seek(percent) targets an absolute reading anywhere on the circle.
function progressCount(host,options=progressCount.defaults){
 const ringMotion=numberStage(host,options,()=>{
  const figure=numberPart(host,'progress-count')
  const svg=(parent,name,attrs)=>{
   const el=document.createElementNS('http://www.w3.org/2000/svg',name)
   for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v)
   parent.append(el)
   return el
  }
  const ring=svg(figure,'svg',{viewBox:'0 0 240 240'})
  const radius=102,total=2*Math.PI*radius
  const circle={cx:120,cy:120,r:radius,'stroke-width':12}
  svg(ring,'circle',{...circle,stroke:'#eaf0f9'})
  const arc=svg(ring,'circle',{...circle,stroke:'var(--accent)','stroke-linecap':'round',
   'stroke-dasharray':total,transform:'rotate(-90 120 120)'})
  // All forty static ticks share a single path.
  let ticks=''
  for(let i=0;i<40;i++){
   const a=i*Math.PI/20,s=Math.sin(a),c=Math.cos(a),length=i%5?3:7
   ticks+='M'+(120+88*s)+' '+(120-88*c)+'l'+(-length*s)+' '+length*c
  }
  svg(ring,'path',{d:ticks,'stroke-width':1.7,'stroke-linecap':'round',stroke:'#cad5e8'})
  const dot=svg(ring,'circle',{cx:120,cy:18,r:2.7,fill:'white'})
  const label=numberPart(figure,'percent')
  const number=numberPart(label,'amount').appendChild(document.createTextNode(''))
  numberPart(label,'suffix','%')
  let prev,alpha
  return p=>{
   const n=p*100
   arc.setAttribute('stroke-dashoffset',total*(1-n/100))
   if(alpha!==Math.min(1,n)){
    alpha=Math.min(1,n)
    arc.style.opacity=dot.style.opacity=String(alpha)
   }
   dot.setAttribute('transform','rotate('+n*3.6+' 120 120)')
   if(Math.round(n)!==prev)number.data=String(prev=Math.round(n))
  }
 },options.from/100)
 let logical=0
 function normalized(x){
  return options.to===options.from?logical:(x*100-options.from)/(options.to-options.from)
 }
 function seek(percent,mode){
  if(!Number.isFinite(percent))return
  ringMotion.to(percent/100,mode)
 }
 return {
  to(p,mode){
   if(!Number.isFinite(p))return
   logical=clamp01(p)
   seek(options.from+(options.to-options.from)*logical,mode)
  },
  seek,refresh:ringMotion.refresh,destroy:ringMotion.destroy,
  get position(){return normalized(ringMotion.position)},
  get goal(){return normalized(ringMotion.goal)},
  get percent(){return ringMotion.goal*100}
 }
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

progressCount.defaults = {
  "enabled": true,
  "duration": 1280,
  "speed": 1,
  "easing": "cubic-bezier(.22,.52,.25,1)",
  "from": 12,
  "to": 84
}
