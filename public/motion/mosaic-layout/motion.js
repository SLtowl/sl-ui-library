// const mosaic = mosaicLayout(container)
// mosaic.to(0) for rows, .to(1) for a grid, .to(2) for columns.
// Pass a fractional position and 'track' to scrub between arrangements.
// .select(index) focuses one tile in the current arrangement. Pass -1 to clear.
// Stack six children at the center of a fixed-size container.
function mosaicLayout(container,options=mosaicLayout.defaults){
 const tiles=Array.from(container.children)
 if(tiles.length!==6)throw new RangeError('Mosaic needs six items')
 // A tile never spans more than 54% of the width or 68% of the height.
 // Use a smaller backing surface for media with a known crop.
 const [sx,sy]=options.tileBox||[1,1]
 if(options.tileBox)for(const tile of tiles){
  tile.style.width=sx*100+'%'
  tile.style.height=sy*100+'%'
 }
 let position=1
 let chosen=-1,layout=position
 const target=i=>Array.from({length:6},(_,j)=>i===j?1:0)
 const driver=layoutDriver(container,[position,...target(-1)],paint,options,{damped:true,followRate:24})
 // Soften the turn at the grid, without stopping the entire group.
 function bend(x){return x<=0?0:x*(1-(1-x)**4)}
 function paint([value,...focus],w,h){
  position=value
  const t=value-1,rows=bend(-t),columns=bend(t)
  const amount=focus.reduce((a,b)=>a+b,0)
  // Shared seams keep a constant gutter on either side, including when
  // an in-flight row animation is interrupted by a new focus.
  const cuts=[0,0,0]
  let below=0
  for(let i=0;i<6;i++){
   cuts[i%3]+=focus[i]
   if(i<3)below+=focus[i]
  }
  const gap=Math.min(9,w*.021,h*.04)
  const inset=1/3-.047*t
  // Both rows share each vertical seam before horizontal seams can split.
  // The same rule works in reverse, including a reversal during a drag.
  for(let i=0;i<6;i++){
   const bottom=i>=3,col=i%3
   const skew=(bottom?-1:1)*rows*.153
   const seam1=(inset+skew)*(1-amount)+.24*amount+.28*cuts[0]
   const seam2=(1-inset+skew)*(1-amount)+.76*amount-.28*cuts[2]
   const left=col===0?0:col===1?seam1:seam2
   const right=col===2?1:col===0?seam1:seam2
   const cut=(.5+.035*t+columns*(col===1?-.21:.14))*(1-amount)+.355*amount+.29*below
   const top=bottom?cut:0,end=bottom?1:cut
   const width=(right-left)*(w+gap)-gap
   const height=(end-top)*(h+gap)-gap
   const x=(left+right-1)*(w+gap)/2
   const y=(top+end-1)*(h+gap)/2
   const style=tiles[i].style
   const radius=Math.min(15,w*.038,width*.23,height*.23)
   style.transform='translate3d('+x+'px,'+y+'px,0)'
   style.clipPath='inset('+(h*sy-height)/2+'px '+(w*sx-width)/2+'px round '+radius+'px)'
   options.onTile?.(tiles[i],width,height,w,h,i)
  }
  options.onPosition?.(value)
 }
 return {
  get position(){return position},
  get selected(){return chosen},
  to(value,mode){
   if(!Number.isFinite(value))return
   chosen=-1;layout=Math.max(0,Math.min(2,value))
   driver.move([layout,...target(-1)],mode)
  },
  select(index,mode){
   if(!Number.isInteger(index)||index< -1||index>=6)return
   chosen=index
   driver.move([layout,...target(index)],mode)
  },
  stop:driver.stop,destroy:driver.destroy
 }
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

mosaicLayout.defaults = {
  "enabled": true,
  "duration": 740,
  "speed": 1,
  "easing": "cubic-bezier(.36,.1,.25,1)",
  "target": "Photos"
}
