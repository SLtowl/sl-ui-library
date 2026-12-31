// Line Journey
// Use effect.select(chapter) for a destination. For free scrolling, pass normalized progress to effect.to(value, "track").
// const effect = lineJourney(element)
// effect.to(1) animates forward. effect.to(0) reverses. Call effect.destroy() on removal.

function lineJourney(host, config){
  if(config !== lineJourney.defaults) config = {...lineJourney.defaults, ...config}
  function recipe(g){
    const d='M44 194C123 229 154 141 84 127C15 113 68 29 137 58S150 200 226 177C279 161 295 88 250 42'
    path(g,d,sky,14)
    const ribbon=path(g,d,blue,4)
    const length=ribbon.getTotalLength()
    const station=['Start','Bend','Bridge','Ridge','Finish']
    const marks=station.map((s,i)=>{
     const pt=ribbon.getPointAtLength(i*length/4)
     return [pt.x,pt.y,39,s]
    })
    const pins=marks.map(([x,y])=>stroke(circle(g,x,y,7,paper),blue,2.2))
    const arrow=group(g)
    stroke(circle(arrow,0,0,15,blue),paper,3)
    path(arrow,'M-4 -5L6 0 -4 5 -1 0Z',paper,1.6,paper)
    const center=label(g,160,211,'',13,line)
    const sample=series(181,i=>ribbon.getPointAtLength(length*i/180))
    const angle=sample.map((pt,i)=>{
     const a=sample[Math.max(0,i-1)],b=sample[Math.min(180,i+1)]
     return Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI
    })
    return {marks,seek(x,y){
     if(marks.some(m=>Math.hypot(m[0]-x,m[1]-y)<19))return
     let index=-1,dist=23
     for(let i=0;i<sample.length;i++){
      const d=Math.hypot(sample[i].x-x,sample[i].y-y)
      if(d<dist){index=i;dist=d}
     }
     if(index>=0)return index/180
    },paint(p){
     const t=p*180,i=Math.min(179,Math.floor(t)),q=t-i
     const a=sample[i],b=sample[i+1]
     const ang=angle[i]+q*((angle[i+1]-angle[i]+540)%360-180)
     draw(ribbon,p)
     place(arrow,mix(a.x,b.x,q),mix(a.y,b.y,q),1,ang)
     pins.forEach((el,j)=>put(el,'fill',tint(smoothStep((4*p-j)*4),[255,255,255])))
     write(center,Math.round(100*p)+'%')
    }}
   }

  function unit(v){return Math.min(1,Math.max(0,v))}
  function mix(a,b,p){return a+(b-a)*p}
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
  function stroke(node,color=blue,width=3){return attrs(node,{stroke:color,'stroke-width':width})}
  function path(g,d,color=blue,width=3,fill='none'){return stroke(svg(g,'path',{d,fill}),color,width)}
  function draw(node,p){
   put(node,'pathLength','1')
   put(node,'stroke-dasharray',fixed(unit(p))+' 1.01')
   show(node,p*40)
   return node
  }
  function label(g,x,y,text,size=15,color=ink,anchor='middle'){
   const node=svg(g,'text',{x,y,fill:color,'font-size':size,'text-anchor':anchor})
   node.textContent=text
   return node
  }
  function write(node,value){if(node.textContent!==String(value))node.textContent=value}
  function tint(k,lo=[224,234,251],hi=[36,95,245]){
   const t=unit(k)
   const r=Math.round(mix(lo[0],hi[0],t)),g=Math.round(mix(lo[1],hi[1],t)),b=Math.round(mix(lo[2],hi[2],t))
   return 'rgb('+r+' '+g+' '+b+')'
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

lineJourney.defaults = {
  "enabled": true,
  "duration": 1510,
  "speed": 1,
  "easing": "cubic-bezier(.37,.05,.24,1)"
}
