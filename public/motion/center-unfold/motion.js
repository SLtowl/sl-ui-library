// Center Unfold
// Provide two stacked layers. Call effect.locate(x, y) with normalized coordinates to choose the mask origin.
// const effect = centerUnfold(element)
// effect.to(1) animates forward. effect.to(0) reverses. Call effect.destroy() on removal.

function centerUnfold(host, config){
  if(config !== centerUnfold.defaults) config = {...centerUnfold.defaults, ...config}
  function recipe(a,b,p,w,h,x,y){
    // Two curved edges start at the pointer. The drawing underneath stays intact.
    const cx=(.16+x*.68)*w,cy=(.1+y*.8)*h
    const height=h*(.12+1.32*p),width=w*p*(.24+.72*p)
    const tilt=(x-.5)*.12*h*p*(1-p)
    const top=fixed(cy-height),bottom=fixed(cy+height)
    const left=fixed(cx-1.7*width),right=fixed(cx+1.7*width)
    b.clipPath=p<=0?'inset(50%)':p>=1?'none':
     'path("M'+fixed(cx)+' '+top+
     ' C'+right+' '+fixed(cy-height*.45+tilt)+' '+right+' '+fixed(cy+height*.56+tilt)+' '+fixed(cx)+' '+bottom+
     ' C'+left+' '+fixed(cy+height*.45-tilt)+' '+left+' '+fixed(cy-height*.56-tilt)+' '+fixed(cx)+' '+top+'Z")'
    const drift=smoothStep(part(p,.56,1))
    b.transform='translate('+fixed((.5-x)*2.4*drift)+'%,'+fixed((.5-y)*2.4*drift)+'%) scale('+fixed(1+.032*drift)+')'
   }

  function unit(v){return Math.min(1,Math.max(0,v))}
  function part(p,a,b){return unit((p-a)/(b-a))}
  function smoothStep(n){const p=unit(n);return p*p*(3-2*p)}
  function fixed(v){return Math.round(v*1000)/1000}
  function maskStage(host,o,recipe){
   const [a,b]=host.children
   if(!a||!b)throw Error('Provide two stacked layers.')
   const styles=[a.getAttribute('style'),b.getAttribute('style')]
   const target=host.dataset.panes
   let p=0,x=.5,y=.5,tx=.5,ty=.5,w,h,goal=0,dead=false
   function draw(){
    if(!w||!h)return
    recipe(a.style,b.style,p,w,h,x,y)
   }
   const easing=Object.create(o)
   easing.duration=680
   let motion,immediate=false
   // The reveal clock paints both values while it runs. After it settles
   // pointer tracking takes over. Never rebuild the mask twice on each tick.
   const pointer=layoutDriver(host,[x,y],([u,v])=>{
    x=u;y=v
    if(immediate||!motion?.running)draw()
   },easing,{damped:true,followRate:21})
   motion=layoutDriver(host,[0],([q],width,height)=>{
    p=q;w=width;h=height
    draw();o.onProgress?.(p)
   },o)
   function to(v,mode){
    if(dead||!Number.isFinite(v))return
    goal=unit(v);motion.move([goal],mode)
   }
   function locate(a,b,mode){
    if(dead||!Number.isFinite(a)||!Number.isFinite(b))return
    tx=unit(a);ty=unit(b)
    immediate=mode==='instant'||p===0||!o.enabled
    pointer.move([tx,ty],immediate?'instant':mode||'track')
    immediate=false
   }
   function refresh(){
    if(dead)return
    host.dataset.panes=o.target
    if(!o.enabled){motion.stop();pointer.stop()}
   }
   refresh()
   return {locate,to,refresh,get point(){return [tx,ty]},get goal(){return goal},get position(){return p},
    destroy(){
     if(dead)return
     dead=true;motion.destroy();pointer.destroy()
     if(target===undefined)delete host.dataset.panes
     else host.dataset.panes=target
     ;[a,b].forEach((node,i)=>{
      if(styles[i]==null)node.removeAttribute('style')
      else node.setAttribute('style',styles[i])
     })
    }}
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


  return maskStage(host,config,recipe)
}

centerUnfold.defaults = {
  "enabled": true,
  "duration": 1120,
  "speed": 1,
  "easing": "cubic-bezier(.37,.05,.24,1)",
  "target": "Prints"
}
