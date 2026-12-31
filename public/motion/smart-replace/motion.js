// const swap = smartReplace(element)
// swap.to(1) shows the replacement. swap.to(0) returns to the original.
function smartReplace(host,options=smartReplace.defaults){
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

 // Match in reading order, including repeated words.
 function matches(a,b){
  const grid=Array.from({length:a.length+1},()=>new Uint16Array(b.length+1))
  for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--){
   grid[i][j]=a[i].text===b[j].text?grid[i+1][j+1]+1:Math.max(grid[i+1][j],grid[i][j+1])
  }
  const pairs=new Map()
  for(let i=0,j=0;i<a.length&&j<b.length;){
   if(a[i].text===b[j].text)pairs.set(i++,j++)
   else if(grid[i+1][j]>grid[i][j+1])i++
   else j++
  }
  return pairs
 }
 return textStage(host,options,(w,h)=>{
  const [first,second]=typeset(host,[[options.text],[options.replacement]],Math.min(.177*w,.365*h))
  const a=first.units,b=second.units,common=matches(a,b)
  // Keep the most stable matches first. If two paths would cross, the
  // travelling word rolls away and reappears instead of covering its neighbour.
  const kept=[],changed=[],moving=new Map(),matched=new Set(common.values())
  const ordered=(u,v)=>u.x+u.w<=v.x+.1
  const above=(u,v)=>u.y+u.h<=v.y+.1
  const apart=(u,v)=>ordered(u.from,v.from)&&ordered(u.to,v.to)
                    ||above(u.from,v.from)&&above(u.to,v.to)
  const candidates=Array.from(common,([i,j])=>{
   const from=a[i],to=b[j]
   return {i,j,from,to,travel:Math.hypot(from.x-to.x,from.y-to.y)}
  }).sort((u,v)=>u.travel-v.travel)
  for(const pair of candidates){
   if(kept.every(other=>apart(pair,other)||apart(other,pair))){
    kept.push(pair)
    moving.set(pair.i,pair)
   }
  }
  function add(unit,entering,accent){
   const el=glyph(host,unit)
   if(accent)el.classList.add('changed')
   changed.push({unit,el,entering})
  }
  a.forEach((unit,i)=>{
   if(moving.has(i))moving.get(i).el=glyph(host,unit)
   else add(unit,false,!common.has(i))
  })
  const anchors=new Set(kept.map(pair=>pair.j))
  b.forEach((unit,i)=>{if(!anchors.has(i))add(unit,true,!matched.has(i))})
  // Aligned lines share one rolling seam. When words change rows, clear
  // space before the anchors travel and refill it after they arrive.
  const fixed=kept.every(pair=>pair.travel<.5)
  const roll=fixed&&a.length&&b.length&&Math.abs(a[0].y-b[0].y)<.5
  const wipe=fixed&&!roll&&a.length&&b.length
  const top=wipe?Math.min(a[0].y,b[0].y):0
  const bottom=wipe?Math.max(...[...a,...b].map(unit=>unit.y+unit.h)):h
  const edge=fixed?1:.28
  const mask=(entering,clip)=>'inset('+(entering?'0 -.12em '+clip:clip+' -.12em 0')+' -.12em)'
  let lastMove
  return p=>{
   const move=fixed?p:smooth((p-edge)/(1-2*edge))
   if(lastMove!==move)for(const {from,to,el} of kept){
    el.style.transform=atPoint(from.x+(to.x-from.x)*move,from.y+(to.y-from.y)*move)
   }
   lastMove=move
   for(const change of changed){
    const {unit,el,entering}=change
    if(roll){
     const dy=entering?1-p:-p
     const clipped=Math.abs(dy)*100+'%'
     el.style.transform=atPoint(unit.x,unit.y+dy*unit.h)
     el.style.clipPath=mask(entering,clipped)
     el.style.opacity=1-.38*Math.abs(dy)
     continue
    }
    if(wipe){
     // A single cut travels down the text, including unequal line counts.
     const cut=ramp((top+p*(bottom-top)-unit.y)/unit.h)
     const amount=entering?cut:1-cut
     if(change.last===amount)continue
     change.last=amount
     const hidden=100*(1-amount)+'%'
     el.style.clipPath=mask(entering,hidden)
     el.style.opacity=.42+.58*amount
     continue
    }
    const visible=smooth(1-(entering?1-p:p)/edge)
    if(change.last===visible)continue
    change.last=visible
    const shift=(1-visible)*.22
    const clip=shift*100+'%'
    el.style.clipPath=mask(entering,clip)
    el.style.opacity=visible
    el.style.transform=atPoint(unit.x,unit.y+(entering?1:-1)*unit.h*shift)
   }
  }
 },0)
}

smartReplace.defaults = {
  "enabled": true,
  "duration": 670,
  "speed": 1,
  "easing": "cubic-bezier(.38,.04,.22,1)",
  "text": "Make it simple.",
  "replacement": "Make it memorable."
}
