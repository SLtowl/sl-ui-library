// Curve Scrub
// Use effect.select(handleIndex, progress) to move one object. effect.hit(x, y) picks a handle in 320 by 240 art coordinates.
// const effect = curveScrub(element)
// effect.to(1) animates forward. effect.to(0) reverses. Call effect.destroy() on removal.

function curveScrub(host, config){
  if(config !== curveScrub.defaults) config = {...curveScrub.defaults, ...config}
  function recipe(g){
    const marks=[[116,87,43,'Blue series'],[204,153,43,'Orange series']]
    const colors=[blue,'#db713e']
    const value=(x,i)=>i?.19+.14*x+.092*Math.cos(14*x)+.068*Math.sin(26*x):.65+.13*x+.104*Math.sin(x*9.4-.65)+.061*Math.cos(x*18)
    const dot=(x,i)=>[36+248*x,203-154*value(x,i)]
    for(const y of [48,87,126,165,204])put(path(g,'M36 '+y+'H284',edge,1.25),'stroke-dasharray','4 6')
    const lines=colors.map((c,i)=>{
     const track=series(100,j=>dot(j/99,i))
     path(g,points(track),i?'#f6d7c7':'#bcd0fb',3)
     const active=group(g)
     path(active,points(track),c,3.3)
     const mask=frameMask(g,active,0,0,0,240,0)
     const guide=path(g,'',c,1.35)
     const pin=group(g)
     const glow=circle(pin,0,0,13,c);show(glow,.12)
     stroke(circle(pin,0,0,6,c),paper,2.5)
     const badge=group(g)
     box(badge,-25,-14,50,28,10,i?'#b44812':blue)
     const data=label(badge,0,5,'',14,paper)
     return {pin,badge,data,guide,mask}
    })
    return {marks,values:[.35,.67],
     hit(x,y){
      const p=unit((x-36)/248)
      if(Math.hypot(x-marks[0][0],y-marks[0][1])<22)return 0
      if(Math.hypot(x-marks[1][0],y-marks[1][1])<22)return 1
      return y>(dot(p,0)[1]+dot(p,1)[1])/2?1:0
     },
     label:(p,i)=>Math.round(value(p,i)*100)+' percent at '+Math.round(p*100)+' percent of the time range',
     paint(v,f){
      lines.forEach(({pin,badge,data,guide,mask},i)=>{
       const p=v[i],[x,y]=dot(p,i)
       marks[i][0]=x;marks[i][1]=y
       put(mask,'width',x)
       const base=i?220:23
       put(guide,'d','M'+x+' '+base+'V'+y)
       show(guide,.47)
       place(badge,x,base)
       place(pin,x,y,1+(f.index===i?f.lift*.18:0))
       write(data,Math.round(value(p,i)*100)+'%')
      })
     }}
   }

  function unit(v){return Math.min(1,Math.max(0,v))}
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
  function write(node,value){if(node.textContent!==String(value))node.textContent=value}
  function points(list,close=false){
   let d='M'
   for(let i=0;i<list.length;i++){
    const p=list[i]
    d+=(i?'L':'')+fixed(p[0])+' '+fixed(p[1])
   }
   return close?d+'Z':d
  }
  function frameMask(g,node,x,y,width,height,rx){
   const id='window-'+Math.random().toString(36).slice(2)
   const area=box(svg(g,'clipPath',{id}),x,y,width,height,rx)
   put(node,'clip-path','url(#'+id+')')
   return area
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

curveScrub.defaults = {
  "enabled": true,
  "duration": 720,
  "speed": 1,
  "easing": "cubic-bezier(.37,.05,.24,1)"
}
