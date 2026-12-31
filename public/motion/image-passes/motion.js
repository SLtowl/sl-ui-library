// Image Passes
// Use an empty, sized container. Edit the SVG artwork in recipe() or use your own.
// const effect = imagePasses(element)
// effect.to(1) animates forward. effect.to(0) reverses. Call effect.destroy() on removal.

function imagePasses(host, config){
  if(config !== imagePasses.defaults) config = {...imagePasses.defaults, ...config}
  function recipe(g){
    const frame=group(g)
    frameMask(g,frame,21,26,278,188,19)
    box(frame,21,26,278,188,0,'#fdd6ad')
    circle(frame,224,74,27,'#fff8dc')
    path(frame,'M20 83L52 54 78 89 128 37 170 92 212 108 260 75 302 96V172H20Z',sky,0,'#af8ab3')
    path(frame,'M33 74L52 54 69 78 51 69Z M99 67L128 37 154 72 127 54 116 65 117 57Z',paper,0,'#fff3da')
    path(frame,'M17 126L86 71 155 119 177 86 230 129 278 87 308 122V169H17Z',blue,0,'#615e9a')
    path(frame,'M18 102L66 132 119 141 198 135 263 129 304 96V214H18Z',blue,0,'#244373')
    box(frame,16,149,288,70,0,'#76a5b9')
    series(16,j=>box(frame,36+73*j%213,154+23*j%56,6+13*j%30,2.2,1.1,j%4?'#bddce0':'#34668e'))
    path(frame,'M8 147Q64 149 86 169L119 186 17 194Z M312 129Q279 133 265 154L228 173 311 184Z',blue,0,'#213958')
    for(const x of [26,35,43,50,62,252,273,281,291,298]){
     const y=x<100?148+Math.round((x-25)*.48):164-(x-252)*.55
     path(frame,'M'+x+' '+y+'l6 -'+(29+x%14)+' 6 '+(29+x%14)+'Z',blue,0,'#213958')
    }
    const tones=[
     ['#fdd6ad','#e5aba8','#ac91bc','#81679d'],['#ffdab5','#ddafb0','#aa92b7','#615e9a'],['#ffdaab','#ffe6b7','#f2b9aa','#927ca9'],
     ['#374579','#27395d','#223759','#5f90a2'],['#565993','#48718d','#79a4b5','#91b8c6'],['#4d507e','#213958','#4d7c88','#78a6b6']]
    // One wave crosses the entire image. Skip tiles outside its moving front.
    const tiles=series(96,i=>{
     const col=i%12,row=Math.floor(i/12)
     const cx=21+(col+.5)*278/12,cy=26+(row+.5)*188/8
     const palette=tones[Math.floor(col/4)+3*Math.floor(row/4)]
     const tone=palette[Math.min(3,row%4+((col%4+row%4)%3===2?1:0))]
     const n=box(frame,-11.95,-12.1,23.9,24.2,0,tone)
     return {n,cx,cy,at:Math.hypot(cx-224,cy-74)/239*.60,prev:-1}
    })
    return p=>{
     for(const tile of tiles){
      const {n,cx,cy,at}=tile
      const t=smoothStep(part(p,at,at+.40))
      if(tile.prev===t)continue
      tile.prev=t
      place(n,cx,cy,1-.62*t)
      show(n,1-t)
     }
    }
   }

  function stage(host,options,build,initial=0){
   let goal=initial,value=initial,draw,key,width,height,gone=false
   const original=Array.from(host.childNodes)
   const labels=options.from==null?[]:['data-start','data-end'].map(key=>[key,host.getAttribute(key)])
   function signature(){
    const {target,text,replacement,from,to}=options
    return JSON.stringify([target,text,replacement,from,to])
   }
   function paint([p],w,h){
    if(gone)return
    if(!draw||width!==w||height!==h){
     width=w;height=h;key=signature()
     host.replaceChildren()
     draw=build(w,h)
    }
    value=p
    draw(p)
    options.onProgress?.(p)
   }
   const driver=layoutDriver(host,[initial],paint,options,{damped:true,followRate:29})
   function to(next,mode){
    if(gone||!Number.isFinite(next))return
    goal=unit(next)
    driver.move([goal],mode)
   }
   function refresh(){
    if(gone)return
    if(key!==signature()){draw=null;driver.stop()}
    else if(!options.enabled)driver.stop()
   }
   return {to,refresh,get goal(){return goal},get position(){return value},
    destroy(){
     if(gone)return
     gone=true;driver.destroy();host.replaceChildren(...original);draw=null
     for(const [key,v] of labels)v==null?host.removeAttribute(key):host.setAttribute(key,v)
    }}
  }
  function unit(v){return Math.min(1,Math.max(0,v))}
  function part(p,a,b){return unit((p-a)/(b-a))}
  function smoothStep(n){const p=unit(n);return p*p*(3-2*p)}
  function series(n,make){return Array.from({length:n},(_,i)=>make(i))}
  function fixed(v){return Math.round(v*1000)/1000}
  const ink='#171e2c',blue='#245ff5',line='#556989',muted='#93a4bf',edge='#d9e2f1',soft='#f1f5fa',sky='#e6efff',paper='#fff'
  const painted=Symbol('svg attributes')
  function put(node,key,value){
   const previous=node[painted]??=Object.create(null)
   if(previous[key]===value)return
   previous[key]=value
   node.setAttribute(key,value)
  }
  function attrs(node,values){
   for(const key in values)if(Object.hasOwn(values,key))put(node,key,values[key])
   return node
  }
  function svg(parent,name,values={}){
   const node=document.createElementNS('http://www.w3.org/2000/svg',name)
   parent.append(node)
   return attrs(node,values)
  }
  function canvas(host){
   const node=svg(host,'svg',{viewBox:'0 0 320 240','aria-hidden':'true',width:'100%',height:'100%',fill:'none',stroke:'none','stroke-linecap':'round','stroke-linejoin':'round'})
   node.style.display='block'
   return node
  }
  function group(parent,x=0,y=0){return place(svg(parent,'g'),x,y)}
  function place(node,x=0,y=0,scale=1,angle=0){
   put(node,'transform','translate('+fixed(x)+' '+fixed(y)+') rotate('+fixed(angle)+') scale('+fixed(scale)+')')
   return node
  }
  function show(node,alpha){put(node,'opacity',fixed(unit(alpha)));return node}
  function circle(g,cx,cy,r,fill=blue){return svg(g,'circle',{cx,cy,r,fill})}
  function box(g,x,y,width,height,rx=6,fill=soft){return svg(g,'rect',{x,y,width,height,rx,fill})}
  function stroke(node,color=blue,width=3){return attrs(node,{stroke:color,'stroke-width':width})}
  function path(g,d,color=blue,width=3,fill='none'){return stroke(svg(g,'path',{d,fill}),color,width)}
  function draw(node,p){
   put(node,'pathLength','1')
   put(node,'stroke-dasharray',fixed(unit(p))+' 1.01')
   show(node,p*40)
   return node
  }
  function frameMask(g,node,x,y,width,height,rx){
   const id='window-'+Math.random().toString(36).slice(2)
   const area=box(svg(g,'clipPath',{id}),x,y,width,height,rx)
   put(node,'clip-path','url(#'+id+')')
   return area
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


  return stage(host,config,(w,h)=>{const g=canvas(host);return recipe(g,config,host,w,h)})
}

imagePasses.defaults = {
  "enabled": true,
  "duration": 1550,
  "speed": 1,
  "easing": "cubic-bezier(.37,.05,.24,1)"
}
