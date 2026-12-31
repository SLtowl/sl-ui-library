// Fold Back
// Use effect.select(handleIndex, progress) to move one object. effect.hit(x, y) picks a handle in 320 by 240 art coordinates.
// const effect = foldBack(element)
// effect.to(1) animates forward. effect.to(0) reverses. Call effect.destroy() on removal.

function foldBack(host, config){
  if(config !== foldBack.defaults) config = {...foldBack.defaults, ...config}
  function recipe(g){
    const marks=[[60,34,46,'Top left corner'],[260,34,46,'Top right corner'],[60,206,46,'Bottom left corner'],[260,206,46,'Bottom right corner']]
    const page=group(g)
    frameMask(g,page,50,24,220,192,17)
    box(page,50,24,220,192,17,sky)
    const art=group(page,160,120)
    for(let i=0;i<14;i++)place(box(art,-6,-81,12,63,6,blue),0,0,1,i*360/14)
    const cuts=[],folds=[]
    let parent=page
    for(let i=0;i<4;i++){
     const id='paper-'+Math.random().toString(36).slice(2)
     cuts.push(svg(svg(g,'clipPath',{id}),'path',{fill:paper}))
     parent=attrs(group(parent),{'clip-path':'url(#'+id+')'})
    }
    box(parent,50,24,220,192,17,ink)
    for(let i=0;i<9;i++)ring(parent,160+i*.62,117-i*1.4,13+8*i,2.5,i%2?'#8fb0ff':paper)
    for(let i=0;i<4;i++){
     const shade=path(page,'','#758cc5',0,'#092354')
     show(shade,.15)
     const face=path(page,'',paper,1,edge)
     const mark=path(page,'',paper,2)
     folds.push({shade,face,mark})
    }
    return {marks,initial:3,exclusive:true,
     hit:(x,y,v)=>v.some(a=>a>.95)?v.indexOf(Math.max(...v)):(x<160?0:1)+(y<120?0:2),
     tap:(i,x,y,p)=>p>.48?0:1,
     move:(i,x,y,d)=>d.start+((x-d.x)*(i%2?-1:1)+(y-d.y)*(i>=2?-1:1))/262,
     paint(v,f){
      const total=Math.max(...v)
      place(art,160,120,.93+.07*total,23*total)
      for(let i=0;i<4;i++){
       const sx=i%2?-1:1,sy=i>=2?-1:1
       const x=i%2?270:50,y=i>=2?216:24
       const point=(u,w)=>[x+sx*u,y+sy*w]
       const t=v[i],a=22+404*t
       put(cuts[i],'d',points([point(a+300,-300),point(880,-300),point(880,880),point(-300,880),point(-300,a+300)],true))
       const {shade,face,mark}=folds[i]
       const depth=Math.min(a,22+15*arc(t))
       const leaf=offset=>points([point(0,a),point(depth+offset,a+offset),point(a+offset,depth+offset),point(a,0)],true)
       put(shade,'d',leaf(4));put(face,'d',leaf(0))
       show(shade,.12*(1-part(total,.91,1)))
       show(face,1-part(total-t,.08,.32))
       put(mark,'d',points([point(14,23),point(23,23),point(23,14)]))
       show(mark,part(total,.84,1))
      }
     }}
   }

  function unit(v){return Math.min(1,Math.max(0,v))}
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

foldBack.defaults = {
  "enabled": true,
  "duration": 1150,
  "speed": 1,
  "easing": "cubic-bezier(.37,.05,.24,1)"
}
