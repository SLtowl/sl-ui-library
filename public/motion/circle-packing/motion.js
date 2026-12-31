// Circle Packing
// Pass a sized container with 7 direct children to arrange.
// Call effect.select(index) with a zero-based index. Use -1 to close.
// const effect = circlePacking(element)
// effect.to(1) animates forward. effect.to(0) reverses. Call effect.destroy() on removal.

function circlePacking(host, config){
  if(config !== circlePacking.defaults) config = {...circlePacking.defaults, ...config}
  function recipe(i,n,p,k){
    const theta=(i-1)*Math.PI/3
    const r=66
    if(i===k){
     const t=smoothStep(part(p,.12,.8)),span=i?1:0
     return [160+span*(r*Math.cos(theta)*(1-t)-Math.sin(theta)*32*arc(t)),
      120+span*(r*Math.sin(theta)*(1-t)+Math.cos(theta)*32*arc(t)),
      51+26*smoothStep(part(p,.55,1))-15*arc(t),-10*arc(p),10,p]
    }
    const slot=i===0?k-1:i-1,base=slot*Math.PI/3
    const t=smoothStep(lag(p,(slot+6-k)%6,6,.13)),a=base+Math.PI/6*smoothStep(part(t,.45,1))
    const out=smoothStep(part(p,0,.52)),d=r+43*out
    if(i===0){
     const s=smoothStep(part(p,.12,.84))
     return [160+d*Math.cos(a)*s+Math.sin(base)*33*arc(s),120+d*Math.sin(a)*s*.86-Math.cos(base)*33*arc(s),51-9*s-16*arc(s)]
    }
    return [160+Math.cos(a)*d,120+Math.sin(a)*(66+28*out),51-9*t-8*arc(t)]
   }

  function unit(v){return Math.min(1,Math.max(0,v))}
  function mix(a,b,p){return a+(b-a)*p}
  function part(p,a,b){return unit((p-a)/(b-a))}
  function smoothStep(n){const p=unit(n);return p*p*(3-2*p)}
  function arc(p){return Math.sin(p*Math.PI)}
  function fixed(v){return Math.round(v*1000)/1000}
  function lag(p,index,n,portion=.43){return unit((p-portion*index/Math.max(1,n-1))/(1-portion))}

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


  // Centers, side, turn, z order, emphasis, opacity and aspect in a 320 × 240 stage.
  // Select a real child by index. Changing direction never rebuilds the DOM.
  function tileStage(host,options,recipe,count,pathMode){
   const tiles=Array.from(host.children)
   if(tiles.length!==count)throw Error('This layout expects '+count+' direct children.')
   const saved=['data-medium','data-ready'].map(key=>[key,host.getAttribute(key)])
   const prev=host.style.position,hasStyle=host.hasAttribute('style')
   const ownsPosition=getComputedStyle(host).position==='static'
   if(ownsPosition)host.style.position='relative'
   const items=tiles.map(el=>{
    const style=el.getAttribute('style'),hot=el.getAttribute('data-hot')
    Object.assign(el.style,{position:'absolute',left:'50%',top:'50%',width:'64px',height:'64px',
      margin:'-32px 0 0 -32px',transformOrigin:'50% 50%'})
    return {el,style,hot,pose:null,previous:null,ratio:1}
   })
   const mid=Math.floor(count/2),orbit=pathMode===1,wave=pathMode===2
   let path=null
   let dead=false,key=mid,p=0,goal=0,serial=0,start=0,from=0,clock=0,turn=0,fromTurn=0,endTurn=0
   function pose(i,v,angle){
    const [x,y,r,a=0,z=1,tint=0,alpha=1,span=1]=recipe(i,count,v,key,angle)
    return [x,y,r,a,z,Number(tint),alpha,span]
   }
   // Plan exchanges once, directly from the positions that are on screen.
   // The solver smooths neighbouring time samples, then preserves edge clearance
   // and a gutter. The animation itself only interpolates the resulting path.
   const steps=18
   let tracks,samples
   function exchange(){
    // Keep one workspace per stage, allocated only on the first handoff.
    // Two private columns hold the rotated half-extents plus clearance.
    if(!tracks){
     tracks=items.map(()=>Array.from({length:steps+1},()=>Array(10).fill(0)))
     samples=Array.from({length:steps+1},(_,k)=>{
      const t=k/steps
      return {q:smoothStep(t),curve:arc(t),start:1-smoothStep(part(t,0,.43)),end:smoothStep(part(t,.58,1))}
     })
    }
    for(let i=0;i<count;i++){
     const a=items[i].pose,track=tracks[i]
     const b=pose(i,goal,endTurn),dx=b[0]-a[0],dy=b[1]-a[1],dist=Math.hypot(dx,dy)
     const bend=dist?Math.min(49,dist*.38)/dist:0
     const w=a[2]*a[7],z=b[2]*b[7]
     const compact=dist<.05?a[2]:Math.min(45,Math.max(34,(a[2]+b[2])*.44))
     track[0]=a;track[steps]=b
     for(let k=1;k<steps;k++){
      const {q,curve,start,end}=samples[k],bow=curve*bend
      const h=start*a[2]+end*b[2]+(1-start-end)*compact
      const width=dist<.05?mix(w,z,q):start*w+end*z+(1-start-end)*compact
      const angle=mix(a[3],b[3],q)+dx*bow*.15
      const frame=track[k],aspect=width/h,radians=angle*Math.PI/180
      const c=Math.abs(Math.cos(radians)),s=Math.abs(Math.sin(radians))
      frame[0]=mix(a[0],b[0],q)-dy*bow
      frame[1]=mix(a[1],b[1],q)+dx*bow
      frame[2]=h;frame[3]=angle;frame[4]=b[4]
      frame[5]=mix(a[5],b[5],q);frame[6]=1;frame[7]=aspect
      frame[8]=(aspect*h*c+h*s)*.5+2
      frame[9]=(h*c+aspect*h*s)*.5+2
     }
    }
    // Resolve crossing paths in pairs. Reserve a continuous lane along the
    // normal of the *relative* path instead of crossing centers at one instant.
    for(let round=0;round<5;round++){
     let changed=false
     for(let i=0;i<count;i++)for(let j=0;j<i;j++){
      const a=tracks[i],b=tracks[j]
      let at=0,penetration=0
      for(let k=1;k<steps;k++){
       const u=a[k],v=b[k],x=u[8]+v[8]-Math.abs(u[0]-v[0])
       if(x<=penetration)continue
       const p=Math.min(x,u[9]+v[9]-Math.abs(u[1]-v[1]))
       if(p>penetration){penetration=p;at=k}
      }
      if(penetration<.6)continue
      changed=true
      const left=Math.max(0,at-2),right=Math.min(steps,at+2)
      const dx=a[at][0]-b[at][0],dy=a[at][1]-b[at][1]
      const nx=b[right][1]-b[left][1]-a[right][1]+a[left][1]
      const ny=a[right][0]-a[left][0]-b[right][0]+b[left][0]
      const length=Math.hypot(nx,ny)||1
      const scale=(dx*nx+dy*ny>=0?1:-1)*.57*penetration/length
      for(let k=1;k<steps;k++){
       const impulse=scale*smoothStep(1-Math.abs(k-at)/(k<at?at:steps-at))
       a[k][0]+=nx*impulse;a[k][1]+=ny*impulse
       b[k][0]-=nx*impulse;b[k][1]-=ny*impulse
      }
     }
     if(!changed)break
    }
    for(let round=0;round<7;round++){
     for(let l=1;l<steps;l++){
      const k=round%2?steps-l:l
      for(let i=0;i<count;i++){
       const track=tracks[i],a=track[k]
       for(let n=0;n<2;n++){
        a[n]+=((track[k-1][n]+track[k+1][n])*.5-a[n])*.52
       }
       for(let j=0;j<i;j++){
        const b=tracks[j][k],x=a[8]+b[8]-Math.abs(a[0]-b[0])
        if(x<=0)continue
        const y=a[9]+b[9]-Math.abs(a[1]-b[1])
        if(y<=0)continue
        const axis=x<y?0:1
        const amount=(a[axis]>=b[axis]?1:-1)*Math.min(x,y)*.5
        a[axis]+=amount;b[axis]-=amount
       }
      }
      for(let i=0;i<count;i++){
       const a=tracks[i][k],x=a[8],y=a[9]
       a[0]=Math.max(x,Math.min(320-x,a[0]))
       a[1]=Math.max(y,Math.min(240-y,a[1]))
      }
     }
    }
    return (i,t)=>{
     const u=t*steps,k=Math.min(steps-1,Math.floor(u))
     const a=tracks[i][k],b=tracks[i][k+1]
     const c=tracks[i][Math.max(0,k-1)],d=tracks[i][Math.min(steps,k+2)]
     const p=u-k,q=1-p,ease=smoothStep(p),weight=.5*p*q
     const out=[]
     for(let j=0;j<8;j++)out[j]=j===4?b[4]:mix(a[j],b[j],ease)+weight*((b[j]-c[j])*q-(d[j]-a[j])*p)
     return out
    }
   }
   function render([time],width,height){
    clock=time
    const t=time===serial?1:unit((time-start)/(serial-start))
    p=t===1?goal:mix(from,goal,t)
    turn=t===1?endTurn:mix(fromTurn,endTurn,t)
    const k=Math.min(width/320,height/240)
    if(t===1){path=null;if(wave)for(const b of items)b.previous=null}
    for(let i=0;i<count;i++){
     const b=items[i],v=path?path(i,t):pose(i,p,turn)
     if(wave&&b.previous&&t<1){
      const fade=smoothStep(part(t,0,.43))
      for(let j=0;j<v.length;j++)if(j!==4)v[j]=mix(b.previous[j],v[j],fade)
     }
     const [x,y,s,a,z,lit,alpha,ratio]=v,el=b.el
     b.pose=v
     const tx=fixed((x-160)*k),ty=fixed((y-120)*k),angle=fixed(a),scale=fixed(s*k/64)
     if(tx!==b.x||ty!==b.y||angle!==b.angle||scale!==b.scale){
      el.style.transform='translate3d('+tx+'px,'+ty+'px,0) rotate('+angle+'deg) scale('+scale+')'
      b.x=tx;b.y=ty;b.angle=angle;b.scale=scale
     }
     if(b.ratio!==ratio){
      el.style.width=fixed(64*ratio)+'px';el.style.marginLeft=fixed(-32*ratio)+'px'
      b.ratio=ratio
     }
     const depth=Math.round(z)+(i===key&&p>0?100:0)
     if(b.depth!==depth){el.style.zIndex=depth;b.depth=depth}
     const heat=fixed(unit(lit))
     if(b.heat!==heat){
      el.style.setProperty('--lit',heat)
      if(b.heat===undefined||(b.heat>.64)!==(heat>.64))el.toggleAttribute('data-hot',heat>.64)
      b.heat=heat
     }
     const opacity=fixed(unit(alpha))
     if(b.opacity!==opacity){el.style.opacity=opacity;b.opacity=opacity}
    }
    options.onProgress?.(p)
    options.onLayout?.(items,key,p,t,path!=null)
   }
   const timing=Object.create(options)
   const driver=layoutDriver(host,[0],render,timing)
   function go(i,v,mode){
    if(dead||!Number.isInteger(i)||i<0||i>=count||!Number.isFinite(v))return
    const next=unit(v)
    const pulse=wave&&mode==='pulse'&&next===1
    if(!pulse&&i===key&&next===goal&&(mode!=='instant'||p===next&&clock===serial))return
    const changing=key!==i
    key=i;from=p;goal=next;start=clock;fromTurn=turn
    endTurn=next===0?Math.round(turn/count)*count:i+Math.round((turn-i)/count)*count
    if(mode==='instant')endTurn=i*next
    serial++
    const handoff=!!((changing||pulse)&&p>0||path)&&mode!=='instant'&&options.enabled
    path=null
    if(wave&&(changing||pulse)&&next===1)from=0
    if(handoff&&!orbit&&!wave&&items[0].pose)path=exchange()
    if(wave)for(const b of items)b.previous=handoff||b.previous&&p>0&&mode!=='instant'?b.pose:null
    timing.duration=options.duration*(handoff?(orbit ? .84:wave?1:.89):Math.max(.44,Math.sqrt(Math.abs(goal-from))))
    driver.move([serial],mode)
   }
   function refresh(){
    if(dead)return
    host.dataset.medium=options.target
    if(!options.enabled)driver.stop()
   }
   refresh()
   return {
    get position(){return p},get goal(){return goal},get selected(){return goal>0?key:-1},
    select(i,mode){if(i===-1)go(key,0,mode);else go(i,1,mode)},
    to(v,mode){go(key,v,mode)},refresh,
    // A drag temporarily takes over the same path as a click. No second
    // layout, reparenting or screenshot is needed to finish or turn back.
    grab(i){
     if(dead||!Number.isInteger(i)||i<0||i>=count||(i===key&&goal>0))return
     const original=goal>0?key:-1
     const still=!options.enabled||matchMedia('(prefers-reduced-motion: reduce)').matches
     if(!still)go(i,1)
     const session=serial
     let held=true
     return {
      seek(progress){
       if(!held||still||dead||session!==serial||!Number.isFinite(progress))return
       if(!options.enabled||clock===serial)return
       driver.move([mix(start,serial,unit(progress)*.985)],'track')
      },
      release(accept=true){
       if(!held||dead||session!==serial)return
       held=false
       if(still){if(accept)go(i,1,'instant');return}
       if(!accept){
        if(original<0)go(i,0)
        else go(original,1)
        return
       }
       timing.duration=options.duration*Math.max(.21,.78*Math.sqrt(unit((serial-clock)/(serial-start))))
       driver.move([serial])
      }
     }
    },
    destroy(){
     if(dead)return
     dead=true;driver.destroy()
     if(ownsPosition)host.style.position=prev
     if(!hasStyle&&!host.style.length)host.removeAttribute('style')
     for(const [key,v] of saved)v==null?host.removeAttribute(key):host.setAttribute(key,v)
     for(const {el,hot,style} of items){
      if(hot==null)el.removeAttribute('data-hot')
      else el.setAttribute('data-hot',hot)
      if(style==null)el.removeAttribute('style')
      else el.setAttribute('style',style)
     }
    }}
  }

  return tileStage(host,config,recipe,7,0)
}

circlePacking.defaults = {
  "enabled": true,
  "duration": 890,
  "speed": 1,
  "easing": "cubic-bezier(.37,.05,.24,1)",
  "target": "Objects"
}
