// Sheet Detents
// Use effect.select(handleIndex, progress) to move one object. effect.hit(x, y) picks a handle in 320 by 240 art coordinates.
// const effect = sheetDetents(element)
// effect.to(1) animates forward. effect.to(0) reverses. Call effect.destroy() on removal.

function sheetDetents(host, config){
  if(config !== sheetDetents.defaults) config = {...sheetDetents.defaults, ...config}
  function recipe(g){
    const marks=[[144,183,218,'Set sheet height',41]]
    const pane=group(g)
    frameMask(g,pane,27,14,236,212,20)
    box(pane,27,14,236,212,20,sky)
    const panel=group(pane)
    stroke(box(panel,27,0,236,216,19,paper),edge,1.4)
    const bar=box(panel,121,11,48,5,3,muted)
    const rows=['Sunburst','Nightfall','Terrain','Transit'].map((s,i)=>{
     const el=group(panel,44,48+i*39)
     if(i)bubble(el,18,0,32,icons[[2,5,3,0][i]],blue,sky)
     label(el,48,5,s,15,ink,'start')
     path(el,'M186 -4L190 0 186 4',muted,1.8)
     return el
    })
    const cover=group(pane)
    const tile=box(cover,-16,-16,32,32,32*.29,sky)
    const sun=group(cover)
    circle(sun,0,0,11,blue)
    for(let i=0;i<8;i++)place(path(sun,'M0 -19V-30',blue,6),0,0,1,i*45)
    path(g,'M284 38V190',edge,2)
    const pegs=series(3,i=>stroke(circle(g,284,190-76*i,5,paper),muted,1.8))
    const slider=stroke(circle(g,284,190,8,blue),paper,3)
    return {marks,values:[.5],attach(i,x){return x<260},
     tap(i,x,y,p){return x>259?unit((190-y)/152):p>.8?0:p+.5},
     paint([p],f){
      const y=180-153*p
      // Clear the grip before crossing the edge. From the middle stop onward
      // the entire icon travels with the row, including on the way back.
      const shrink=smoothStep(part(p,0,.38))
      const x=mix(145,62,smoothStep(part(p,0,.34)))
      const cy=mix(97,y+48,smoothStep(part(p,.08,.5)))
      place(cover,x,cy)
      place(tile,0,0,mix(2.65,1,shrink))
      place(sun,0,0,mix(1,.28,shrink),90*shrink)
      marks[0][1]=y+16
      place(panel,0,y)
      attrs(bar,{width:48+12*f.lift,x:121-6*f.lift})
      rows.forEach((el,i)=>show(el,i?part(p,.17+i*.165,.39+i*.15):smoothStep(part(p,.26,.48))))
      put(slider,'cy',190-152*p)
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
  function bubble(g,x,y,s,icon,fg=blue,bg=sky){
   const stamp=group(g,x,y)
   box(stamp,-s/2,-s/2,s,s,s*.29,bg)
   const size=s*.54
   const face=place(group(stamp),-size/2,-size/2,size/24)
   path(face,icon,fg,1.75)
   return stamp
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

sheetDetents.defaults = {
  "enabled": true,
  "duration": 760,
  "speed": 1,
  "easing": "cubic-bezier(.37,.05,.24,1)"
}
