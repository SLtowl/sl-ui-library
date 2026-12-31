// Sticky Pages
// Use effect.select(chapter) for a destination. For free scrolling, pass normalized progress to effect.to(value, "track").
// const effect = stickyPages(element)
// effect.to(1) animates forward. effect.to(0) reverses. Call effect.destroy() on removal.

function stickyPages(host, config){
  if(config !== stickyPages.defaults) config = {...stickyPages.defaults, ...config}
  function recipe(g){
    const names=['Sketch','Refine','Ship']
    const marks=names.map(name=>[159,0,251,name,42])
    const stack=group(g)
    frameMask(g,stack,31,12,256,215,17)
    const sheets=names.map((text,i)=>{
     const layer=group(stack)
     const shade=[soft,sky,blue][i],tone=[line,blue,paper][i]
     stroke(box(layer,-126,0,252,162,17,shade),i===2?blue:edge,1)
     const h=label(layer,-107,28,text,19,i===2?paper:ink,'start')
     const chevron=path(layer,'M-5 -2L0 3L5 -2',tone,2.15)
     const bands=series(7,j=>path(layer,'',tone,2.3))
     return {layer,chevron,h,bands}
    })
    return {marks,paint(p){
     const t=p*2
     const positions=[14,125-68*smoothStep(t),177-77*smoothStep(t-1),226]
     sheets.forEach(({layer,chevron,h,bands},i)=>{
      const active=smoothStep(1-Math.abs(i-t))
      const y=positions[i],height=positions[i+1]-y-2
      marks[i][1]=y+height/2;marks[i][4]=height
      place(layer,159,y)
      place(chevron,102,22,1,-180*active)
      bands.forEach((el,j)=>{
       const r=57+j*7,k=14*active
       const d='M-106 '+r+'C-44 '+(r-k-18)+' -29 '+(r+35-k)+' 9 '+(r+j-3)+'S64 '+(r-17-k)+' 107 '+(r-4)
       put(el,'d',d)
       show(el,.27+.73*active)
      })
     })
    }}
   }

  function unit(v){return Math.min(1,Math.max(0,v))}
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
  function box(g,x,y,width,height,rx=6,fill=soft){return svg(g,'rect',{x,y,width,height,rx,fill})}
  function stroke(node,color=blue,width=3){return attrs(node,{stroke:color,'stroke-width':width})}
  function path(g,d,color=blue,width=3,fill='none'){return stroke(svg(g,'path',{d,fill}),color,width)}
  function label(g,x,y,text,size=15,color=ink,anchor='middle'){
   const node=svg(g,'text',{x,y,fill:color,'font-size':size,'text-anchor':anchor})
   node.textContent=text
   return node
  }
  function chapterStage(host,options,recipe){
   const prior=Array.from(host.childNodes)
   host.replaceChildren()
   const drawing=recipe(canvas(host),options)
   const {marks,paint}=drawing
   const clamp=unit
   const stops=marks.map((m,i)=>m[5]??i/(marks.length-1))
   let current=0,target=0,gone=false
   const timing=Object.create(options)
   const driver=layoutDriver(host,[0],([p])=>{
    current=p
    paint(p)
    options.onProgress?.(p)
   },timing,{damped:true,followRate:67})
   function to(value,mode){
    if(gone||!Number.isFinite(value))return
    target=clamp(value)
    timing.duration=mode==='track'?Math.min(1280,Math.max(720,options.duration)):
     options.duration*(.38+.62*Math.sqrt(Math.abs(target-current)))
    driver.move([target],mode)
   }
   function select(i,mode){
    if(!gone&&Number.isInteger(i)&&stops[i]!=null)to(stops[i],mode)
   }
   function nearest(p){
    let idx=0
    for(let i=1;i<stops.length;i++)if(Math.abs(p-stops[i])<Math.abs(p-stops[idx]))idx=i
    return idx
   }
   function hit(x,y){
    if(drawing.seek){
     const progress=drawing.seek(x,y,current)
     if(Number.isFinite(progress))return unit(progress)
    }
    let dest=-1,best=Infinity
    for(let i=0;i<marks.length;i++){
     const [cx,cy,w,,h=w]=marks[i]
     if(Math.abs(x-cx)>w/2||Math.abs(y-cy)>h/2)continue
     const d=(x-cx)**2+(y-cy)**2
     if(d<best){dest=stops[i];best=d}
    }
    return dest
   }
   return {to,select,nearest,hit,marks,stops,
    get goal(){return target},get position(){return current},get selected(){return nearest(current)},
    refresh(){if(!gone&&!options.enabled)driver.stop()},
    destroy(){
     if(gone)return
     gone=true;driver.destroy();drawing.destroy?.();host.replaceChildren(...prior)
    }}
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


  return chapterStage(host,config,recipe)
}

stickyPages.defaults = {
  "enabled": true,
  "duration": 1380,
  "speed": 1,
  "easing": "cubic-bezier(.37,.05,.24,1)"
}
