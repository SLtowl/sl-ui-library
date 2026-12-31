// Code Stream
// Use an empty, sized container. Edit the SVG artwork in recipe() or use your own.
// const effect = codeStream(element)
// effect.to(1) animates forward. effect.to(0) reverses. Call effect.destroy() on removal.

function codeStream(host, config){
  if(config !== codeStream.defaults) config = {...codeStream.defaults, ...config}
  function recipe(g){
    const source=['const view = {','  width: 320,','  height: 240,','  scale: 1','}']
    box(g,24,23,272,193,17,'#16233e')
    path(g,'M69 41V199','#354769',1.15)
    const lines=source.map((s,i)=>{
     const y=60+32*i
     label(g,49,y+4,i+1,13,'#98b2dc')
     const width=[153,128,142,117,33][i]
     const base=box(g,86,y-6,width,12,5,'#304264')
     const code=label(g,86,y+5,source[i],15,['#a1c4ff','#a9e8d7','#a9e8d7','#a9e8d7','#a1c4ff'][i],'start')
     code.style.fontFamily='ui-monospace,Consolas,monospace';code.style.whiteSpace='pre';code.style.letterSpacing='0'
     return {code,base,width,y,prev:-1}
    })
    const caret=path(g,'M0 -9V9','#87baff',1.7)
    const done=check(g,268,188,.65,'#92c7ff')
    const starts=[0,.22,.44,.69,.88,.935]
    return p=>{
     lines.forEach((line,i)=>{
      const {code,base,width,y}=line
      const t=part(p,starts[i],starts[i+1])
      if(t===line.prev)return
      line.prev=t
      const n=Math.round(source[i].length*t)
      attrs(base,{x:86+width*t,width:width*(1-t)})
      show(base,1-part(t,.04,.9))
      write(code,source[i].slice(0,n))
      if(p>=starts[i]&&p<starts[i+1])place(caret,87+9.2*source[i].length*t,y)
     })
     show(caret,part(p,0,.03)*(1-part(p,.875,.935)))
     draw(done,part(p,.91,1))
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
  function check(g,x,y,r=1,paint=blue){
   return path(group(g,x,y),'M'+(-11*r)+' 0L'+(-3*r)+' '+(8*r)+'L'+(12*r)+' '+(-9*r),paint,3.3*r)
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

codeStream.defaults = {
  "enabled": true,
  "duration": 1750,
  "speed": 1,
  "easing": "cubic-bezier(.37,.05,.24,1)"
}
