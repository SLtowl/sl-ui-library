// const tree = branchLayout(container)
// First child = root. Each subsequent group contains a parent and its leaves.
// tree.show(1) opens the second branch. tree.show(1, 2) isolates its third leaf.
function branchLayout(container,options=branchLayout.defaults){
 const [root,...groups]=Array.from(container.children)
 // One transparent drawing surface for the connectors. The buttons stay in
 // the DOM and keep their focus, hit testing and native keyboard behavior.
 const links=document.createElement('canvas')
 links.setAttribute('aria-hidden','true')
 const ctx=links.getContext('2d')
 container.prepend(links)
 const accent=getComputedStyle(container).getPropertyValue('--blue').trim()||'#245ff5'
 const nodes=groups.map(group=>Array.from(group.children,el=>({el})))
 const step=(i,count)=>count<2?0:i/(count-1)-.5
 function place(el,x,y,scale=1){
  el.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+scale+')'
 }
 function link(x,y,u,v,alpha,highlight){
  if(!alpha)return
  const middle=(y+v)/2
  ctx.beginPath()
  ctx.moveTo(x,y)
  ctx.bezierCurveTo(x,middle,u,middle,u,v)
  ctx.lineWidth=1.7+.3*highlight
  ctx.strokeStyle='#d9e1ee'
  ctx.globalAlpha=alpha
  if(highlight<1)ctx.stroke()
  if(highlight>0){
   ctx.strokeStyle=accent
   ctx.globalAlpha=alpha*highlight
   ctx.stroke()
  }
 }
 function coords(branch,leaf){
  return [Number(leaf>=0),...nodes.map((_,i)=>Number(i===branch)),
   ...nodes.flatMap((row,i)=>row.slice(1).map((_,j)=>Number(i===branch&&leaf===j)))]
 }
 let width,height,folded,dpr
 function paint(state,w,h){
  const top=-.34*h,closed=state[0],resized=width!==w||height!==h
  if(resized||dpr!==devicePixelRatio){
   width=w;height=h;dpr=devicePixelRatio
   links.width=Math.ceil(w*dpr)
   links.height=Math.ceil(h*dpr)
   ctx.setTransform(links.width/w,0,0,links.height/h,links.width/2,links.height/2)
   place(root,0,top)
  }
  ctx.clearRect(-w/2,-h/2,w,h)
  let k=1+nodes.length
  for(let i=0;i<nodes.length;i++){
   const row=nodes[i],parent=row[0],open=state[i+1]
   const fold=closed*(1-open)
   const x=step(i,nodes.length)*w*.69*(1-closed)
   const y=top*fold
   const opacity=Math.max(0,1-fold*1.7)
   link(0,top,x,y,opacity,open)
   if(resized||closed!==folded||parent.fold!==fold){
    place(parent.el,x,y,1-fold*.75)
    parent.el.style.opacity=String(opacity)
    parent.fold=fold
   }
   for(let j=1;j<row.length;j++){
    const child=row[j]
    const highlight=state[k++]
    const visible=Math.min(1,open*(1-closed)+highlight)
    if(!resized&&!visible&&child.visible===0)continue
    const t=visible*visible*(3-2*visible)
    const edge=step(j-1,row.length-1)*w*.69*(1-closed)
    const u=x+(edge-x)*t
    const v=y+(-top-y)*visible
    link(x,y,u,v,visible,highlight)
    if(!resized&&visible===child.visible&&closed===folded&&y===child.y)continue
    child.visible=visible
    child.y=y
    const alpha=Math.max(0,Math.min(1,(visible-.46)/.43))
    if(child.alpha!==alpha){
     child.alpha=alpha
     child.el.style.opacity=String(alpha)
    }
    if(alpha)place(child.el,u,v,.32+.68*visible)
   }
  }
  folded=closed
 }
 const driver=layoutDriver(container,coords(0,-1),paint,options)
 function show(branch,leaf=-1,mode){
  driver.move(coords(branch,leaf),mode)
 }
 return {show,stop:driver.stop,destroy(){driver.destroy();links.remove()}}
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

branchLayout.defaults = {
  "enabled": true,
  "duration": 490,
  "speed": 1,
  "easing": "cubic-bezier(.25,.06,.17,1)",
  "target": "Icons"
}
