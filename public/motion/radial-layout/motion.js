// const ring = radialLayout(container)
// ring.set(true) spreads the children. ring.set(false, 2) keeps item 2 in the middle.
// Use a square positioned container. Give its children the same size and centre
// them with left:50%; top:50%; translate:-50% -50%. The icons remain upright.
function radialLayout(container, options=radialLayout.defaults){
 const items=Array.from(container.children)
 const count=items.length
 if(count<2)throw Error('Add at least two items to the ring.')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const original=items.map(el=>[el.style.transform,el.style.opacity])
 const distance=100/(1.66*Math.sin(Math.PI/count))
 const running=new Map()
 let expanded=false,selected=-1

 // Matching transform functions let the browser move along an arc and
 // counter-rotate the content, without recomputing layout while it moves.
 function keyframe([angle,radius,scale,opacity]){
  return {transform:'rotate('+angle+'deg) translateY('+(-radius)+'%) rotate('+(-angle)+'deg) scale('+scale+')',opacity}
 }
 function pose(i,open,pick,sign){
  const angle=i*360/count
  if(open)return [angle,distance,1,1]
  return [angle-sign*Math.min(20,200/count),0,i===pick?1.2:.04,i===pick?1:0]
 }
 function mix(a,b,t){return a.map((x,k)=>x+(b[k]-x)*t)}
 function sample(el){
  const run=running.get(el)
  if(!run)return null
  const p=run.player.effect.getComputedTiming().progress??(run.player.playState==='finished'?1:0)
  const {start,end,mid,offset}=run
  if(!mid)return mix(start,end,p)
  return p<offset?mix(start,mid,p/offset):mix(mid,end,(p-offset)/(1-offset))
 }
 function cancelAll(){
  for(const {player} of running.values())player.cancel()
  running.clear()
 }
 function set(open,pick=selected,animate=true,tracking=false){
  const {direction,delay,speed,duration,easing,enabled}=options
  const motion=animate&&enabled&&!reduce.matches
  // Snapshot the whole ring before canceling any players. All items reverse
  // from the same instant, even between the final frame and its finish event.
  const poses=motion&&running.size?items.map(sample):null
  cancelAll()
  const split=direction==='Split'
  const last=split?Math.floor(count/2):count-1
  const ranks=items.map((_,i)=>split?Math.min(i,count-i):direction==='Reverse'?(count-i)%count:i)
  const launch=pick<0?0:ranks[pick]
  items.forEach((el,i)=>{
   const sign=direction==='Reverse'?-1:1
   const end=pose(i,open,pick,sign)
   const final=keyframe(end)
   Object.assign(el.style,final)
   if(!motion)return
   const inFlight=poses?.[i]
   const start=inFlight||pose(i,expanded,selected,sign)
   const fraction=Math.abs(end[1]-start[1])/distance
   if(fraction<.001)return
   const rank=open?ranks[i]:last-ranks[i]
   // On selection, the other items retract behind the chosen item.
   const order=pick>=0&&!split?(rank-(open?launch:last-launch)+count)%count:rank
   // Leave a clear channel for the selected item at the centre. Sample
   // this extra keyframe on interruption as well, including its opacity.
   const offset=(distance/2-start[1])/(end[1]-start[1])
   const frames=[keyframe(start)]
   let mid=null
   if(pick>=0&&offset>0&&offset<1){
    mid=mix(start,end,offset)
    mid[2]=i===pick?.80:.26
    mid[3]=i===pick?1:0
    frames.push({...keyframe(mid),offset})
   }
   frames.push(final)
   // During a drag every slot should be ready at the same time.
   const player=el.animate(frames,{
    duration:tracking?Math.min(210,duration/speed):duration*Math.sqrt(fraction)/speed,
    delay:tracking||inFlight||i===pick?0:order*delay/speed,
    easing,fill:'backwards'
   })
   running.set(el,{start,end,mid,offset,player})
   player.onfinish=()=>{if(running.get(el)?.player===player)running.delete(el)}
  })
  expanded=open
  selected=pick
 }
 function stop(){set(expanded,selected,false)}
 reduce.addEventListener('change',stop)
 stop()
 return {set,stop,get open(){return expanded},destroy(){
  reduce.removeEventListener('change',stop)
  cancelAll()
  items.forEach((el,i)=>{
   el.style.transform=original[i][0]
   el.style.opacity=original[i][1]
  })
 }}
}

radialLayout.defaults = {
  "enabled": true,
  "duration": 460,
  "speed": 1,
  "easing": "cubic-bezier(.25,.06,.17,1)",
  "target": "Icons",
  "delay": 25,
  "direction": "Clockwise"
}
