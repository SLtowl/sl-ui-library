// Sweep the whole passage with marker.to(1) and marker.to(0).
// marker.select(first, last) highlights an inclusive range of words.
// marker.hit(x, y) uses local pixels. marker.select(-1) restores the full span.
function inkHighlight(host,options=inkHighlight.defaults){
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

 // Host geometry and a single interruptible animation clock.
 function textStage(host,options,build,initial,cyclic=false){
  const signature=()=>JSON.stringify([options.text,options.replacement])
  const previousSize=host.style.fontSize
  let position=initial,draw,width=0,height=0,last=signature(),destroyed=false
  function render([value],w,h){
   if(!draw||width!==w||height!==h){
    width=w;height=h
    host.replaceChildren()
    draw=build(w,h)
   }
   position=value
   draw(value)
   options.onProgress?.(value)
  }
  let goal=initial
  const driver=layoutDriver(host,[initial],render,options,{damped:true,followRate:26})
  function to(value,mode){
   if(destroyed||!Number.isFinite(value))return
   goal=cyclic?value:Math.max(0,Math.min(1,value))
   driver.move([goal],mode)
  }
  function refresh(force=false){
   if(destroyed)return
   const key=signature()
   if(force||last!==key){
    last=key
    draw=null
    driver.stop()
   }else if(!options.enabled)driver.stop()
  }
  // Recheck after a web font arrives, even if the host stayed the same size.
  function ready(){if(!destroyed)refresh(true)}
  document.fonts.addEventListener('loadingdone',ready)
  return {to,refresh,get goal(){return goal},get position(){return position},destroy(){
   if(destroyed)return
   destroyed=true
   document.fonts.removeEventListener('loadingdone',ready)
   driver.destroy()
   host.style.fontSize=previousSize
   host.replaceChildren()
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

 let words=[],strokes=[],span=0,progress=1,left=0,right=1
 let selection=null
 function render(){
  const start=span*left,end=start+span*(right-left)*progress
  for(const row of strokes){
   const x=ramp((start-row.start)/row.width)
   const y=1-ramp((end-row.start)/row.width)
   if(row.a===x&&row.b===y)continue
   row.a=x;row.b=y
   const lo=(row.rtl?y:x)*100,hi=(row.rtl?x:y)*100
   row.stroke.style.clipPath='inset(0 '+hi+'% 0 '+lo+'% round .1em)'
  }
 }
 function bounds(){
  if(!selection||!span)return [0,1]
  const a=words[Math.min(selection[0],words.length-1)],b=words[Math.min(selection[1],words.length-1)]
  return [Math.min(a.start,b.start)/span,Math.max(a.end,b.end)/span]
 }
 let range
 const text=textStage(host,options,(w,h)=>{
  const [sheet]=typeset(host,[[options.text]],Math.min(w*.108,h*.19),{align:'start',centerBlock:true})
  words=sheet.units;strokes=[];span=0
  for(const word of words){
   let row=strokes.at(-1)
   if(!row||word.y-row.y>word.h*.5){
    row={left:word.x,right:word.x+word.w,y:word.y,height:word.h,rtl:sheet.rtl}
    strokes.push(row)
   }
   word.row=row
   row.left=Math.min(row.left,word.x)
   row.right=Math.max(row.right,word.x+word.w)
   glyph(host,word)
  }
  const pad=sheet.size*.14
  for(const row of strokes){
   row.stroke=document.createElement('span')
   row.stroke.className='stroke'
   row.width=row.right-row.left+2*pad
   row.start=span
   span+=row.width
   Object.assign(row.stroke.style,{
    left:row.left-pad+'px',top:row.y+row.height*.16+'px',
    width:row.width+'px',height:row.height*.765+'px'
   })
   host.append(row.stroke)
  }
  for(const word of words){
   const {row,x,w}=word
   word.start=row.start+(row.rtl?row.right-x-w:x-row.left)
   word.end=word.start+w+2*pad
  }
  if(selection&&selection[1]>=words.length)selection=null
  range?.move(bounds(),'instant')
  return p=>{progress=p;render()}
 },1)
 const timing=Object.create(options)
 range=layoutDriver(host,[0,1],([a,b])=>{left=a;right=b;render()},timing)
 function select(first,last=first,mode){
  if(!Number.isInteger(first)||!Number.isInteger(last)||first< -1||first>=words.length||last< -1||last>=words.length)return
  selection=first===-1||last===-1?null:[Math.min(first,last),Math.max(first,last)]
  timing.duration=Math.min(options.duration*.54,450)
  range.move(bounds(),progress>.001?mode:'instant')
 }
 function hit(x,y){
  let distance=Infinity,at=-1
  for(let i=0;i<words.length;i++){
   const w=words[i]
   const dx=Math.max(0,w.x-x,x-w.x-w.w)
   const dy=Math.max(0,w.y-y,y-w.y-w.h)
   const d=dx*dx+dy*dy*4
   if(d<distance){at=i;distance=d}
  }
  return at
 }
 return {select,hit,to:text.to,get position(){return text.position},get goal(){return text.goal},
  get count(){return words.length},get selection(){return selection?.slice()??null},
  refresh(){text.refresh();if(!options.enabled)range.stop()},
  destroy(){range.destroy();text.destroy();words=[];strokes=[]}}
}

inkHighlight.defaults = {
  "enabled": true,
  "duration": 1060,
  "speed": 1,
  "easing": "cubic-bezier(.38,.04,.22,1)",
  "text": "Good design makes the next step obvious.",
  "target": "Lemon"
}
