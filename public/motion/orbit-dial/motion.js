// Orbit Dial
// Use effect.select(handleIndex, progress) to move one object. effect.hit(x, y) picks a handle in 320 by 240 art coordinates.
// const effect = orbitDial(element)
// effect.to(1) animates forward. effect.to(0) reverses. Call effect.destroy() on removal.

function orbitDial(host, config){
  if(config !== orbitDial.defaults) config = {...orbitDial.defaults, ...config}
  function recipe(g){
    const marks=[[160,48,32,'Set angle']]
    const ticks=series(72,i=>{
     const a=TAU*i/72-Math.PI/2,r=i%9===0?85:i%3===0?89:94
     const el=path(g,points([route(160,120,r,a),route(160,120,99,a)]),edge,i%3?1.75:3)
     return {el,base:i%3===0?[123,149,192]:[219,228,244],prev:-1}
    })
    const ring1=ring(g,160,120,72,9,soft)
    const trail=ring(g,160,120,72,9,'#a6c1ff')
    const handle=group(g)
    stroke(circle(handle,0,0,14,blue),paper,3.3)
    path(handle,'M-5 0H5M-3 -4L-6 0 -3 4M3 -4L6 0 3 4',paper,1.6)
    const pointer=path(g,'',blue,2.7)
    const value=label(g,160,132,'',35)
    return {marks,label:p=>Math.round(360*p)+' degrees',paint([p],f){
     const angle=(p-.25)*TAU
     const [x,y]=route(160,120,72,angle)
     marks[0][0]=x;marks[0][1]=y
     place(handle,x,y,1+.1*f.lift,360*p)
     draw(trail,p)
     put(pointer,'d',points([route(160,120,49,angle),route(160,120,55,angle)]))
     const k=p*72
     ticks.forEach((tick,i)=>{
      const r=Math.min(Math.abs(i-k),72-Math.abs(i-k))
      const amount=Math.max(unit(1-r/3),.67*unit(k-i))
      if(tick.prev===amount)return
      tick.prev=amount
      put(tick.el,'stroke',tint(amount,tick.base))
     })
     write(value,Math.round(p*360)+'°')
    }}
   }

  function unit(v){return Math.min(1,Math.max(0,v))}
  function mix(a,b,p){return a+(b-a)*p}
  function smoothStep(n){const p=unit(n);return p*p*(3-2*p)}
  function arc(p){return Math.sin(p*Math.PI)}
  function series(n,make){return Array.from({length:n},(_,i)=>make(i))}
  function fixed(v){return Math.round(v*1000)/1000}
  const ink='#171e2c',blue='#245ff5',line='#556989',muted='#93a4bf',edge='#d9e2f1',soft='#f1f5fa',sky='#e6efff',paper='#fff'
  const TAU=2*Math.PI
  // Avoid marking every SVG node dirty when a single tick or cell changes.
  // Only recipe-owned nodes use these attributes. Retain the original
  // numeric values so an idle cell does not touch SVG or format a string.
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
  function route(cx,cy,r,angle){return [cx+Math.cos(angle)*r,cy+Math.sin(angle)*r]}
  function points(list,close=false){
   let d='M'
   for(let i=0;i<list.length;i++){
    const p=list[i]
    d+=(i?'L':'')+fixed(p[0])+' '+fixed(p[1])
   }
   return close?d+'Z':d
  }
  function ring(g,x,y,r,width,paint=blue){
   const track=stroke(circle(g,x,y,r,'none'),paint,width)
   put(track,'transform','rotate(-90 '+x+' '+y+')')
   return track
  }
  function tint(k,lo=[224,234,251],hi=[36,95,245]){
   const t=unit(k)
   const r=Math.round(mix(lo[0],hi[0],t)),g=Math.round(mix(lo[1],hi[1],t)),b=Math.round(mix(lo[2],hi[2],t))
   return 'rgb('+r+' '+g+' '+b+')'
  }
  function handleStage(host,options,recipe){
   const prior=Array.from(host.childNodes)
   host.replaceChildren()
   const art=recipe(canvas(host),options)
   const n=art.marks.length
   let index=art.initial??0
   const initial=art.values??Array(n).fill(0)
   let goals=initial.slice(),live=goals.slice(),goal=goals[index],pos=goal
   let origin=live.slice(),active=false,gone=false,lift=0
   const timing=Object.create(options)
   const driver=layoutDriver(host,[pos,0,0,...live],data=>{
    pos=data[0];lift=data[1]
    for(let i=0;i<n;i++)live[i]=data[i+3]
    const travel=Math.abs(goals[index]-origin[index])
    const u=travel>.00001?unit(Math.abs(live[index]-origin[index])/travel):0
    const jump=travel>.03?arc(u):0
    art.paint(live,{index,p:pos,lift:Math.max(lift,jump),turn:data[2],active,origin})
    options.onProgress?.(pos)
   },timing,{damped:true,followRate:52})
   function valid(i){return Number.isInteger(i)&&i>=0&&i<n}
   function select(i,value,mode='move',hold=0,turn=0){
    if(gone||!valid(i)||!Number.isFinite(value))return
    const previous=index
    active=hold>0;index=i
    const v=unit(value)
    if(mode!=='instant'||!active)origin=live.slice()
    if(art.sort){
     // Preserve the relative order of every untouched item. Only the two
     // neighbours either side of the insertion point can move at once.
     const others=series(n,j=>j).filter(j=>j!==i).sort((a,b)=>goals[a]-goals[b])
     const t=v*(n-1)
     others.forEach((id,j)=>goals[id]=(j+smoothStep((j+.83-t)/.66))/(n-1))
    }else if(art.exclusive)goals.fill(0)
    goals[i]=v
    art.constrain?.(goals,i)
    goal=goals[i]
    timing.duration=options.duration*(.39+.61*Math.sqrt(Math.max(hold,lift,Math.abs(goal-live[i]))))
    const vector=[goal,unit(hold),turn,...goals]
    driver.move(vector,mode)
    if(previous!==i&&!active&&live.every((a,k)=>a===goals[k]))driver.stop()
   }
   function restore(state,mode='instant'){
    if(gone)return
    if(!Array.isArray(state)||state.length!==n+1||!valid(state[0])||!state.every(Number.isFinite))return
    index=state[0];active=false
    origin=live.slice();goals=state.slice(1).map(unit)
    goal=goals[index]
    timing.duration=options.duration*.56
    driver.move([goal,0,0,...goals],mode)
   }
   function hit(x,y){
    if(art.hit)return art.hit(x,y,live)
    if(n===1)return 0
    let best=Infinity,id=-1
    art.marks.forEach(([u,v,w,,h=w],i)=>{
     const d=Math.hypot(x-u,y-v)
     if(Math.abs(x-u)>w/2+5||Math.abs(y-v)>h/2+5||d>=best)return
     best=d;id=i
    })
    return id
   }
   return {hit,select,restore,to(p,mode){select(index,p,mode)},
    get controls(){return art},get selected(){return index},
    get state(){return [index,...goals]},get original(){return [art.initial??0,...initial]},
    get position(){return pos},get goal(){return goal},get values(){return live.slice()},
    refresh(){if(gone)return;art.refresh?.();if(!options.enabled)driver.stop()},
    destroy(){
     if(gone)return
     gone=true;driver.destroy();art.destroy?.();host.replaceChildren(...prior)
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


  return handleStage(host,config,recipe)
}

orbitDial.defaults = {
  "enabled": true,
  "duration": 760,
  "speed": 1,
  "easing": "cubic-bezier(.37,.05,.24,1)"
}
