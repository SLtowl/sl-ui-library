// Compact Header
// Use effect.select(chapter) for a destination. For free scrolling, pass normalized progress to effect.to(value, "track").
// const effect = compactHeader(element)
// effect.to(1) animates forward. effect.to(0) reverses. Call effect.destroy() on removal.

function compactHeader(host, config){
  if(config !== compactHeader.defaults) config = {...compactHeader.defaults, ...config}
  function recipe(g){
    const list=['Blue hour','Nocturne','Daybreak']
    const marks=[[160,60,230,'Open album',108,0],...list.map((s,i)=>[159,145+36*i,264,s,35,.48+i*.26])]
    const active=box(g,27,0,264,35,11,sky)
    const rows=list.map((name,i)=>{
     const row=group(g)
     const title=label(row,-91,5,name,15,line,'start')
     const number=label(row,-112,4,'0'+(i+1),12,muted)
     const eq=series(4,j=>box(row,-120+j*4.5,-3,2.7,6,1.3,blue))
     const time=label(row,114,4,['3:42','2:57','4:16'][i],13,muted,'end')
     return {row,title,number,eq,time}
    })
    const cover=group(g)
    box(cover,-36,-36,72,72,17,'#17284e')
    const moon=circle(cover,0,0,17,paper)
    const eclipse=circle(cover,7,-7,15,'#17284e')
    const shine=path(place(group(cover),5,-20,.62),icons[2],paper,1,paper)
    const name=label(g,0,0,'Night sky',23,ink)
    const sep=path(g,'M29 70H287',edge,1.5)
    const status=group(g,258,35)
    path(status,'M-7 -7V7M2 -7V7',blue,4.5)
    return {marks,paint(p){
     const enter=smoothStep(part(p,0,.48))
     const t=unit((p-.48)/.52)*2
     const cx=160-108*enter,cy=52-17*enter
     place(cover,cx,cy,1-.43*enter,-10*arc(enter))
     put(eclipse,'cx',7-13*t);put(eclipse,'cy',-7-10*Math.sin(Math.PI*t))
     place(shine,5+4*t,-20,.61+.2*arc(t/2),-24*t)
     place(name,160-37*enter,115-73*enter,1-.22*enter)
     show(status,enter);show(sep,enter)
     const base=145-43*enter,gap=36+14*enter
     marks[0][1]=mix(64,35,enter);marks[0][4]=mix(118,52,enter)
     attrs(active,{y:base+t*gap-gap*.47,height:gap*.94})
     show(active,enter)
     rows.forEach(({row,title,number,eq,time},i)=>{
      const y=base+gap*i
      marks[i+1][1]=y;marks[i+1][4]=gap-.5
      place(row,159,y)
      const a=enter*smoothStep(1-Math.abs(i-t))
      put(title,'fill',tint(a,[85,105,137]))
      put(time,'fill',tint(a,[100,118,149]))
      show(number,1-a)
      eq.forEach((el,j)=>{
       const h=6+10*(.5+.5*Math.sin((j*1.4+17*p)*2))
       attrs(el,{height:h,y:-h/2});show(el,a)
      })
     })
    }}
   }

  function unit(v){return Math.min(1,Math.max(0,v))}
  function mix(a,b,p){return a+(b-a)*p}
  function part(p,a,b){return unit((p-a)/(b-a))}
  function smoothStep(n){const p=unit(n);return p*p*(3-2*p)}
  function arc(p){return Math.sin(p*Math.PI)}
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
  function label(g,x,y,text,size=15,color=ink,anchor='middle'){
   const node=svg(g,'text',{x,y,fill:color,'font-size':size,'text-anchor':anchor})
   node.textContent=text
   return node
  }
  const icons=[
   'M12 3 22 8.5 12 14 2 8.5 12 3 M2.5 13 12 18 21.5 13 M2.5 17 12 22 21.5 17',
   'M12 20.5 4.1 13a5.6 5.6 0 0 1 7.9-8 5.6 5.6 0 0 1 7.9 8Z',
   'M12 2.8C13.4 9.6 14.4 10.6 21.2 12 14.4 13.4 13.4 14.4 12 21.2 10.6 14.4 9.6 13.4 2.8 12 9.6 10.6 10.6 9.6 12 2.8Z',
   'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0M3 12h18M8 12a4 9 0 1 1 8 0 4 9 0 1 1-8 0',
   'm12 2.7 3.04 6.15 6.8.99-4.92 4.8 1.16 6.77L12 18.2l-6.08 3.21 1.16-6.77-4.92-4.8 6.8-.99Z',
   'M20.9 14A9 9 0 0 1 10 3.1 9.05 9.05 0 1 0 20.9 14Z',
   'M5 20.5V5.7A2.7 2.7 0 0 1 7.7 3h8.6A2.7 2.7 0 0 1 19 5.7v14.8L12 16Z',
   'M5 5h14q3 0 3 3v8q0 3-3 3H5q-3 0-3-3V8q0-3 3-3ZM2.8 6.4 12 13l9.2-6.6',
   'M5 7h2L9 4h6l2 3h2q3 0 3 3v7q0 3-3 3H5q-3 0-3-3v-7q0-3 3-3Zm3.5 6a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0',
   'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0M12 7v5l3 2',
   'm12 2 9 5v10l-9 5-9-5V7Zm-9 5 9 5 9-5m-9 5v10M7.5 4.5l9 5',
   'M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0V5l11-2v13a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
  ]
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

compactHeader.defaults = {
  "enabled": true,
  "duration": 1060,
  "speed": 1,
  "easing": "cubic-bezier(.37,.05,.24,1)"
}
