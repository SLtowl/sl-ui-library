// Decode Type
// Use a sized text host and your own copy. Call effect.select(effect.hit(localX, localY)) or effect.select(-1) to clear.
// const effect = decodeType(element)
// effect.to(1) animates forward. effect.to(0) reverses. Call effect.destroy() on removal.

function decodeType(host, config){
  if(config !== decodeType.defaults) config = {...decodeType.defaults, ...config}
  function recipe(host,o,w,h){
    const [a]=compose(host,[[o.text,.96]],Math.min(.218*w,h*.38))
    const words=a.units.map(u=>({u,node:glyph(host,u)}))
    const range=document.createRange()
    // Keep an intact word for resting frames. Measure all symbols before
    // painting so the decoding pass never shifts adjacent words.
    for(const word of words){
     const {node,u}=word,box=node.getBoundingClientRect()
     const cells=word.cells=[]
     const connected=/[\u0600-\u08ff\u0900-\u0dff]/u.test(u.text)
     const parts=connected?[{segment:u.text,index:0}]:textSegments.segment(u.text)
     for(const {segment,index} of parts){
      range.setStart(node.firstChild,index);range.setEnd(node.firstChild,index+segment.length)
      const r=range.getBoundingClientRect()
      if(r.width>.01)cells.push({x:r.left-box.left,width:r.width,text:segment,connected})
     }
    }
    for(const {node,cells,u} of words){
     const raw=node.firstChild,base=node.appendChild(document.createElement('span'))
     base.append(raw)
     for(const point of cells){
      const el=point.el=node.appendChild(document.createElement('span'))
      el.style.cssText='position:absolute;display:none;top:0;left:'+point.x+'px;width:'+point.width+'px;white-space:pre'
      point.pop=point.width<a.size*.37?'I':'01ZSM72RX'[cells.indexOf(point)%9]
     }
    }
    const draw=(p,f)=>words.forEach(({node,cells},i)=>{
     const q=unit(p*f.weight(i))
     if(q===0||q===1){
      if(node.dataset.rest===String(q))return
      node.dataset.rest=q
      node.firstElementChild.style.visibility=''
      node.style.color=q?'var(--accent)':'inherit'
      for(const {el} of cells)el.style.display='none'
      return
     }
     if(node.dataset.rest!=null){
      node.firstElementChild.style.visibility='hidden'
      delete node.dataset.rest
      for(const {el} of cells)el.style.display='block'
     }
     cells.forEach((cell,j)=>{
      const t=smoothStep(lag(q,j,cells.length,.53))
      if(t===cell.last)return
      cell.last=t
      const {el,text,width,pop,connected}=cell
      const code=!connected&&t>.23&&t<.66
      const ch=code?pop:text
      if(ch!==el.textContent)el.textContent=ch
      const fade=connected?1:1-.63*Math.max(0,1-Math.min(Math.abs(t-.23),Math.abs(t-.66))/.14)
      el.style.opacity=fixed(fade)
      el.style.transform=atPoint(0,-.073*a.size*arc(t))+' scale('+(code?Math.min(.95,width/(a.size*(pop==='I'?.29:.68))):1)+')'
      focusInk(el,smoothStep(part(t,0,.64)))
     })
    })
    draw.wordTiming=true
    return draw
   }

  function unit(v){return Math.min(1,Math.max(0,v))}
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


  // Measure real glyphs in the host font. Layout reads only run when text,
  // available space or font metrics change. No input is parsed as markup.
  const textSegments=new Intl.Segmenter(undefined,{granularity:'grapheme'})
  const sizeHints=new WeakMap()
  function typeset(host,variants,size,{letters=false,align='center',centerBlock=false,tracking=null}={}){
   const {width,height}=host.getBoundingClientRect()
   const sheets=variants.map(([value,ratio=1])=>{
    const box=document.createElement('span')
    box.dir='auto'
    box.className='ruler'
    box.style.width=width*ratio+'px'
    box.style.textAlign=align
    if(tracking!=null)box.style.letterSpacing=tracking+'em'
    const parts=[]
    for(const token of value.match(/\S+|\s+/gu)||[]){
     if(/^\s/u.test(token)){box.append(token);continue}
     const cjk=/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(token)
     let chars=null
     if(letters||token.length>16||cjk){
      chars=/^[!-~]+$/.test(token)?token:Array.from(textSegments.segment(token),s=>s.segment)
     }
     // Break long URLs and unspaced scripts at grapheme boundaries.
     const wrap=chars?.length>16||cjk
     const run=wrap?box:box.appendChild(document.createElement('span'))
     if(wrap||letters){
      for(const ch of chars){
       const span=run.appendChild(document.createElement('span'))
       span.textContent=ch
       parts.push(span)
      }
     }else{
      run.textContent=token
      parts.push(run)
     }
    }
    return {box,parts}
   })
   host.replaceChildren(...sheets.map(sheet=>sheet.box))
   const step=size/256,hint=sizeHints.get(host)
   let low=0,high=257
   function probe(index){
    if(index<=low||index>=high)return
    host.style.fontSize=index*step+'px'
    if(sheets.every(({box})=>box.scrollWidth<=box.clientWidth+1&&box.scrollHeight<=height+1)){
     low=index
     return true
    }
    high=index
    return false
   }
   if(hint?.size===size&&hint.low>0&&hint.low<256){
    // Local edits usually keep the previous size or move just a few steps.
    // Test the upper neighbour first so a hit ends on the measured size.
    if(probe(hint.low+1))probe(Math.min(256,low+3))
    else if(!probe(hint.low))probe(high-3)
   }else probe(256)
   while(high-low>1)probe((low+high)>>1)
   sizeHints.set(host,{size,low})
   size=low*step
   host.style.fontSize=size+'px'
   const layouts=sheets.map(({box,parts})=>{
    const r=box.getBoundingClientRect()
    const x0=(width-r.width)/2-r.left,y0=(height-r.height)/2-r.top
    const units=parts.map(el=>{
     const b=el.getBoundingClientRect()
     return {text:el.textContent,x:b.left+x0,y:b.top+y0,w:b.width,h:b.height,...(tracking!=null?{tracking}:{})}
    })
    if(centerBlock&&units.length){
     const min=Math.min(...units.map(u=>u.x)),max=Math.max(...units.map(u=>u.x+u.w))
     const shift=(width-min-max)/2
     for(const u of units)u.x+=shift
    }
    return {units,size,rtl:getComputedStyle(box).direction==='rtl'}
   })
   host.replaceChildren()
   return layouts
  }
  function glyph(host,unit){
   const el=document.createElement('span')
   el.className='unit'
   el.textContent=unit.text
   el.style.width=unit.w+'px'
   if(unit.tracking!=null)el.style.letterSpacing=unit.tracking+'em'
   el.style.transform=atPoint(unit.x,unit.y)
   host.append(el)
   return el
  }
  function atPoint(x,y){return 'translate3d('+x+'px,'+y+'px,0)'}
  function ramp(t){return Math.min(1,Math.max(0,t))}
  function smooth(t){const p=ramp(t);return p*p*(3-2*p)}


  // Keep hit boxes in type coordinates. Moving letters never move their targets.
  const typeRuns=new WeakMap()
  function compose(host,...args){
   const sheets=typeset(host,...args)
   typeRuns.set(host,sheets[0].units)
   return sheets
  }
  function typeStage(host,o,recipe){
   const prior=Array.from(host.childNodes)
   const hadStyle=host.hasAttribute('style'),size=host.style.getPropertyValue('font-size'),priority=host.style.getPropertyPriority('font-size')
   const reduce=matchMedia('(prefers-reduced-motion: reduce)')
   let W=0,H=0,position=0,goal=0,draw,dead=false,serial=0,changed=0
   const key=()=>JSON.stringify([o.text,o.replacement])
   let signature=key()
   let cells=[],weights=[],base=[],t0=0,index=0,track
   const lens={x:0,y:0,w:0,h:0,i:0,energy:0,weight:i=>weights[i]||0}
   function point(f){
    let x=0,y=0,width=0,height=0,j=0,energy=0
    for(let i=0;i<cells.length;i++){
     const u=cells[i],v=weights[i]=base[i]*(1-f)+(i===index?f:0)
     x+=(u.x+u.w/2)*v;y+=(u.y+u.h/2)*v;width+=u.w*v;height+=u.h*v;j+=i*v
     energy+=Math.abs(base[i]-(i===index?1:0))
    }
    lens.x=x;lens.y=y;lens.w=width;lens.h=height;lens.i=j
    lens.energy=arc(f)*energy*.5
   }
   function render([p],w,h){
    if(!draw||w!==W||h!==H){
     // compose() reads the host bounds before replacing the old glyphs
     // with its rulers. Clearing them first forces an extra empty layout.
     W=w;H=h
     draw=recipe(host,o,w,h)
     cells=typeRuns.get(host)||[]
     index=Math.min(Math.max(0,cells.length-1),index)
     base=cells.map((_,i)=>i===index?1:0);weights=base.slice()
     point(1)
    }
    position=p;draw(p,lens)
    o.onProgress?.(p)
   }
   const driver=layoutDriver(host,[0],render,o)
   const timing=Object.create(o)
   timing.easing='cubic-bezier(.18,.65,.25,1)'
   function steer([v]){
    if(v===changed)return
    changed=v
    if(!draw)return
    point(serial===t0?1:unit((v-t0)/(serial-t0)))
    // The reveal clock already paints every frame until it reaches its goal.
    // During that time only update the lens, avoiding a second DOM pass.
    if(position>0&&position===goal)draw(position,lens)
   }
   function to(v,mode){
    if(dead||!Number.isFinite(v))return
    goal=unit(v);driver.move([goal],mode)
   }
   function select(i,mode){
    if(dead||!Number.isInteger(i))return
    if(i===-1){to(0,mode);return}
    if(i>=cells.length||i<0)return
    if(index!==i||mode==='instant'||(draw?.anchored&&position===0)){
     base=weights.slice()
     t0=changed;serial++;index=i
     if(draw?.anchored||(!track&&(position===0||mode==='instant'||!o.enabled||reduce.matches))){
      // A stationary origin does not need a second clock. A new selection
      // on a completed stroke only changes the next starting point.
      changed=serial
      if(position===0||mode==='instant'||!o.enabled||reduce.matches){
       point(1)
       if(position>0)draw(position,lens)
      }
     }else{
      timing.duration=draw?.wordTiming?o.duration*.84:Math.max(170,Math.min(410,o.duration*.38))
      if(draw?.wordTiming)timing.easing=o.easing
      track??=layoutDriver(host,[changed],steer,timing)
      track.move([serial],position===0?'instant':mode)
     }
    }
    to(1,mode)
   }
   function hit(x,y){
    let best=Infinity,result=-1
    cells.forEach((u,i)=>{
     const dx=Math.max(0,u.x-x,x-u.x-u.w),dy=Math.max(0,u.y-y,y-u.y-u.h)
     const d=dx*dx+dy*dy*4+.001*Math.abs(y-u.y-u.h/2)
     if(d<best){best=d;result=i}
    })
    return result
   }
   function refresh(force=false){
    if(dead)return
    const s=key()
    if(force===true||s!==signature){
     signature=s;draw=null;track?.stop();driver.stop()
    }else if(!o.enabled||reduce.matches){track?.stop();driver.stop()}
   }
   function ready(){refresh(true)}
   document.fonts.addEventListener('loadingdone',ready)
   return {to,refresh,select,hit,get selected(){return goal?index:-1},get index(){return index},
    get followPointer(){return !!draw?.followPointer},
    get boxes(){return cells.map(cell=>({...cell}))},get count(){return cells.length},get goal(){return goal},get position(){return position},
    destroy(){
     if(dead)return
     dead=true;driver.destroy();track?.destroy();typeRuns.delete(host)
     document.fonts.removeEventListener('loadingdone',ready)
     host.replaceChildren(...prior)
     if(size)host.style.setProperty('font-size',size,priority)
     else host.style.removeProperty('font-size')
     if(!hadStyle&&!host.style.length)host.removeAttribute('style')
    }}
  }
  function focusInk(node,t){
   const k=unit(t)
   node.style.color='rgb('+Math.round(23+13*k)+' '+Math.round(30+65*k)+' '+Math.round(44+201*k)+')'
  }
  function spreadStep(p,i,count,f,total=.53){
   const span=Math.max(1,f.i,count-1-f.i)
   return smoothStep(part(p,total*Math.abs(i-f.i)/span,1-total+total*Math.abs(i-f.i)/span))
  }

  return typeStage(host,config,recipe)
}

decodeType.defaults = {
  "enabled": true,
  "duration": 1280,
  "speed": 1,
  "easing": "cubic-bezier(.37,.05,.24,1)",
  "text": "Archive"
}
