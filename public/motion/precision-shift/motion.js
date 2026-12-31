// Precision Shift
// Use effect.select(value) to choose a reading, or an array of cell weights in a multi-select chart.
// const effect = precisionShift(element)
// effect.to(1) animates forward. effect.to(0) reverses. Call effect.destroy() on removal.

function precisionShift(host, config){
  if(config !== precisionShift.defaults) config = {...precisionShift.defaults, ...config}
  function recipe(g,o){
    const digits=n=>Math.round(n*100).toString().padStart(6,'0')
    const placeValues=[1000,100,10,1,.1,.01]
    const clipId='reels-'+Math.random().toString(36).slice(2)
    box(svg(svg(g,'defs'),'clipPath',{id:clipId}),0,83,320,74,0)
    const cells=series(6,i=>{
     const x=39+46*i+(i>3?12:0),fg=i>3?blue:ink
     box(g,x-20,83,40,74,10,i>3?sky:soft)
     const reel=attrs(group(g),{'clip-path':'url(#'+clipId+')'})
     const rows=series(3,()=>label(reel,x,0,'',41,fg))
     for(const dir of [-1,1])path(g,points([[x-5,120+dir*50],[x,120+dir*55],[x+5,120+dir*50]]),muted,1.75)
     return {x,rows}
    })
    circle(g,206,144,3.7,ink)
    const targets=cells.flatMap(({x},i)=>[-1,1].map(dir=>[x,120+dir*50,32,(dir<0?'Add ':'Subtract ')+placeValues[i]]))
    const cents=v=>Math.round(Math.max(0,Math.min(9999.99,v))*100)/100
    return {describe:v=>v.toFixed(2),targets,clamp:cents,
     pressed:()=>false,
     hit(x,y){
      if(y<45||y>195||x<14||x>306)return -1
      const i=cells.findIndex(c=>Math.abs(c.x-x)<24)
      return i<0?-1:i*2+(y>120?1:0)
     },
     input(i,v,t){if(t.done)return;t.done=true;return cents(v+placeValues[i>>1]*(i%2?-1:1))},
     paint(v,t,a,b){
      const A=digits(a),B=digits(b)
      cells.forEach(({x,rows},i)=>{
       const q=smoothStep(lag(t,5-i,6,.37))
       const d=Number(B[i])-Number(A[i])
       const steps=d===0?0:b>a?(d+10)%10:-((-d+10)%10)
       const offset=Number(A[i])+steps*q
       const active=i<3&&Math.floor(mix(a,b,q)/placeValues[i])===0
       rows.forEach((node,j)=>{
        const digit=Math.round(offset)+j-1,dy=digit-offset,distance=Math.abs(dy)
        write(node,(digit+20)%10)
        put(node,'y',134+dy*38)
        show(node,unit(1.09-distance*1.15)*(active ? .25 : 1))
       })
      })
     }}
   }

  function unit(v){return Math.min(1,Math.max(0,v))}
  function mix(a,b,p){return a+(b-a)*p}
  function smoothStep(n){const p=unit(n);return p*p*(3-2*p)}
  function series(n,make){return Array.from({length:n},(_,i)=>make(i))}
  function fixed(v){return Math.round(v*1000)/1000}
  function lag(p,index,n,portion=.43){return unit((p-portion*index/Math.max(1,n-1))/(1-portion))}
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
  function write(node,value){if(node.textContent!==String(value))node.textContent=value}
  function points(list,close=false){
   let d='M'
   for(let i=0;i<list.length;i++){
    const p=list[i]
    d+=(i?'L':'')+fixed(p[0])+' '+fixed(p[1])
   }
   return close?d+'Z':d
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


  // A value may be one reading or a vector of independent cell weights.
  // Preset playback and live input share the same clock and painted state.
  function measureStage(host,o,recipe){
   const elements=Array.from(host.childNodes)
   const saved=['data-start','data-end'].map(k=>[k,host.getAttribute(k)])
   const key=()=>JSON.stringify([o.from,o.to,o.target])
   let signature=key(),disposed=false,frame,first,last,live,goal=0,progress=0
   let start,end,preset=true
   const array=v=>Array.isArray(v)?v.slice():[v]
   const clone=v=>v.length===1?v[0]:v.slice()
   const reading=v=>frame.read?frame.read(v):clone(v)
   function build(){
    host.replaceChildren()
    frame=recipe(canvas(host),o,host)
    first=array(frame.start??o.from)
    last=array(frame.end??o.to)
    start=first;end=last;live=first.slice()
   }
   build()
   function render([p,...next]){
    progress=p
    const t=preset?p:unit((next[pivot]-start[pivot])/(end[pivot]-start[pivot]||1))
    if(preset&&frame.at)next=frame.at(p)
    live=next
    frame.paint(clone(live),t,clone(start),clone(end))
    o.onProgress?.(p)
   }
   let pivot=0
   const timing=Object.create(o)
   const driver=layoutDriver(host,[0,...first],render,timing,frame.follow)
   function to(v,mode){
    if(disposed||!Number.isFinite(v))return
    const direct=!preset
    goal=unit(v)
    const values=first.map((a,i)=>mix(a,last[i],goal))
    if(direct&&mode!=='instant'&&(goal===0||goal===1)){
     move(frame.at?frame.at(goal):reading(values),mode,goal);return
    }
    preset=true;start=first;end=last
    timing.duration=o.duration
    driver.move([goal,...values],mode)
    if(direct&&mode==='instant')driver.stop()
   }
   function move(raw,mode,next=1){
    if(disposed||raw==null)return
    const data=frame.project?frame.project(raw,mode==='track'&&!preset?end:live):array(raw)
    if(data.length!==first.length||!data.every(Number.isFinite))return
    goal=unit(next)
    const bounded=frame.clamp?data.map((x,i)=>frame.clamp(x,i)):data
    if(mode!=='instant'&&!preset&&end.every((v,i)=>bounded[i]===v))return
    start=live.slice();end=bounded
    if(preset&&frame.at)driver.move([progress,...live],'instant')
    preset=false
    pivot=0
    for(let i=1;i<end.length;i++)if(Math.abs(end[i]-start[i])>Math.abs(end[pivot]-start[pivot]))pivot=i
    timing.duration=o.duration*(frame.pace?.(start,end)??.64)
    driver.move([goal,...end],mode)
   }
   function refresh(){
    if(disposed)return
    if(key()!==signature){
     signature=key();build();preset=true
     const point=goal
     to(point,'instant');driver.stop()
    }else if(!o.enabled)driver.stop()
   }
   return {to,select:move,refresh,get position(){return progress},get goal(){return goal},
    get value(){return reading(live)},get selected(){return preset?reading(frame.at?frame.at(goal):first.map((v,i)=>mix(v,last[i],goal))):reading(end)},
    get controls(){return frame},
    destroy(){
     if(disposed)return
     disposed=true;driver.destroy();host.replaceChildren(...elements)
     for(const [k,v] of saved)v==null?host.removeAttribute(k):host.setAttribute(k,v)
    }}
  }
  function selectionModel(n,o,paint,pick,labels,targets){
   const at=p=>series(n,i=>smoothStep(mix(o.from,o.to,p)-i))
   return {
    start:at(0),end:at(1),at,paint,clamp:unit,pace:()=>.44,
    hit:pick,targets,
    describe:v=>labels(v.filter(b=>b>.5).length),
    input(i,v,t){
     if(i<0||i>=n||!Number.isInteger(i))return
     if(t.fill===undefined)t.fill=v[i]>=.5?0:1
     if(v[i]===t.fill)return
     v[i]=t.fill
     return v
    }
   }
  }
  function scaleInk(t,c1=[231,238,251],c2=[36,95,245]){
   return 'rgb('+c1.map((v,i)=>Math.round(mix(v,c2[i],unit(t)))).join(' ')+')'
  }

  return measureStage(host,config,recipe)
}

precisionShift.defaults = {
  "enabled": true,
  "duration": 880,
  "speed": 1,
  "easing": "cubic-bezier(.37,.05,.24,1)",
  "from": 19.95,
  "to": 120.25
}
