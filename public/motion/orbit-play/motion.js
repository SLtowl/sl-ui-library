// Orbit Play
// Use effect.select(index), effect.toggle(index), or effect.clear(). Coordinates in the artwork are 320 by 240.
// const effect = orbitPlay(element)
// effect.to(1) animates forward. effect.to(0) reverses. Call effect.destroy() on removal.

function orbitPlay(host, config){
  if(config !== orbitPlay.defaults) config = {...orbitPlay.defaults, ...config}
  function recipe(g){
    const marks=series(3,i=>[65+95*i,112,85,['Pulse','Wave','Echo'][i],125])
    const faces=marks.map(([x,y,,name],i)=>{
     const base=group(g,x,y-3)
     ring(base,0,0,33,3.8,soft)
     const trail=ring(base,0,0,33,3.8,blue)
     const disk=circle(base,0,0,31,blue)
     const dots=series(3,j=>stroke(circle(base,0,0,4.7,[blue,'#719eff','#aac6ff'][j]),paper,1.5))
     const triangle=path(base,'',paper,3,paper)
     const t=label(g,x,y+61,name,14,line)
     return {trail,disk,dots,triangle,t}
    })
    return {marks,multiple:true,paint(v){
     faces.forEach((entry,i)=>{
      if(entry.prev===v[i])return
      entry.prev=v[i]
      const {trail,disk,dots,triangle,t}=entry
      const p=v[i],lap=part(p,0,.75),fill=smoothStep(part(p,.46,.82)),seal=smoothStep(part(p,.67,.96))
      draw(trail,lap)
      put(t,'fill',tint(p,[85,105,137]))
      put(disk,'r',33.3*fill)
      const nodes=dots.map((n,j)=>{
       const r=33-20*smoothStep(part(p,.41+j*.042,.94))
       const swirl=[1,-1,1][i],turns=i===2?2:1
       const phase=j/3-.25*(1-lap)+i*(1-lap)/9
       const a=(phase+swirl*lap*turns+.048*Math.sin(i+j*2)*arc(lap))*TAU
       const pos=route(1.8*fill,0,r,a)
       show(place(n,...pos,1-.72*seal),1-seal)
       return pos
      })
      put(triangle,'d',points(nodes,true))
      show(triangle,seal)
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
  function focusStage(host,o,recipe){
   const prior=Array.from(host.childNodes)
   host.replaceChildren()
   const art=recipe(canvas(host),o,host)
   let marks=art.marks
   if(!marks?.length)throw Error('Provide selectable targets')
   const n=marks.length,rotary=Number.isFinite(art.neutral)
   let index=art.initial??0,alive=true,goal=0,position=0,skin=o.target
   let aims=Array(n).fill(0),live=aims.slice()
   let focus={x:0,y:0,i:0,p:0,turn:0}
   const values=aims.slice()
   const paint=data=>{
    if(rotary)focus.bearing=data[n+1]
    const q=position=data[0]
    live=values
    let s=0,x=0,y=0,j=0,largest=0
    for(let i=0;i<n;i++){
     const v=values[i]=data[i+1];s+=v;x+=marks[i][0]*v;y+=marks[i][1]*v;j+=i*v
     largest=Math.max(v,largest)
    }
    focus.x=s>0?x/s:marks[index][0];focus.y=s>0?y/s:marks[index][1]
    focus.index=index
    focus.i=s>0?j/s:index
    focus.p=unit(s);focus.turn=s>0?unit((1-largest/s)*2):0
    if(art.sequence)live=art.sequence(focus)
    art.paint(live,focus)
    o.onProgress?.(q)
   }
   const timing=Object.create(o)
   const driver=layoutDriver(host,rotary?[0,...live,art.neutral]:[0,...live],paint,timing,{independent:!!art.multiple})
   function move(mode){
    const vector=[goal,...aims]
    if(rotary){
     // Keep a continuous angle, even on the seam or a third quick turn.
     const delta=goal?index-art.neutral:0
     const bearing=art.neutral+(delta-n*Math.round(delta/n))*goal
     const current=focus.bearing??art.neutral
     vector.push(bearing+n*Math.round((current-bearing)/n))
    }
    driver.move(vector,mode)
   }
   function apply(i,v,mode,exclusive){
    if(!alive||!Number.isInteger(i)||i<0||i>=n||!Number.isFinite(v))return
    const changed=i!==index
    const active=aims.some(value=>value>0)
    if(exclusive)aims.fill(0)
    index=i;aims[i]=unit(v);goal=aims[i]
    timing.duration=o.duration*(changed&&active&&!art.multiple ? art.transfer??.68 : 1)
    move(mode)
   }
   function clear(mode){
    if(!alive)return
    aims.fill(0);goal=0;timing.duration=o.duration*.78
    move(mode)
   }
   function restore(state,mode='instant'){
    if(!alive)return
    if(!Array.isArray(state)){apply(art.initial??0,state?1:0,mode,true);return}
    if(state.length!==n+1||!state.every(Number.isFinite))return
    index=Math.max(0,Math.min(n-1,Math.round(state[0])))
    aims=state.slice(1).map(unit)
    goal=aims[index];move(mode)
   }
   function hit(x,y,radius=0){
    if(art.hit)return art.hit(x,y)
    if(art.overlay){
     const pick=art.overlay(x,y)
     if(pick>=0)return pick
    }
    let result=-1,best=Infinity
    for(let i=0;i<n;i++){
     const [cx,cy,size,,height=size]=marks[i]
     const dx=Math.abs(x-cx),dy=Math.abs(y-cy)
     if(dx>size/2+radius||dy>height/2+radius)continue
     const cost=dx*dx+dy*dy
     if(cost<best){result=i;best=cost}
    }
    return result
   }
   return {
    to(v,mode){apply(index,v,mode,true)},
    select(i,mode){if(i===-1)clear(mode);else apply(i,1,mode,!art.multiple)},
    toggle(i,mode){
     if(art.sequence&&goal>.5&&Number.isInteger(i)&&i>=0&&i<n)clear(mode)
     else apply(i,aims[i]>.5?0:1,mode,!art.multiple)
    },
    hit,restore,clear,get controls(){return art},get index(){return index},
    get position(){return position},get goal(){return goal},get selected(){return goal>0?index:-1},
    get state(){return [index,...aims]},get values(){return live.slice()},
    refresh(){
     if(!alive)return
     if(skin!==o.target){
      skin=o.target
      art.destroy?.();host.replaceChildren()
      Object.assign(art,recipe(canvas(host),o,host))
      marks=art.marks
      paint(rotary?[position,...live,focus.bearing]:[position,...live])
     }
     if(!o.enabled)driver.stop()
    },
    destroy(){
     if(!alive)return
     alive=false;driver.destroy();art.destroy?.()
     host.replaceChildren(...prior)
    }}
  }
  function tint(k,lo=[224,234,251],hi=[36,95,245]){
   const t=unit(k)
   const r=Math.round(mix(lo[0],hi[0],t)),g=Math.round(mix(lo[1],hi[1],t)),b=Math.round(mix(lo[2],hi[2],t))
   return 'rgb('+r+' '+g+' '+b+')'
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


  return focusStage(host,config,recipe)
}

orbitPlay.defaults = {
  "enabled": true,
  "duration": 1490,
  "speed": 1,
  "easing": "cubic-bezier(.37,.05,.24,1)"
}
