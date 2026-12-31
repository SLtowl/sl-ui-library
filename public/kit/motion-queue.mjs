import {visit,viewport} from './visit.mjs'
// Motion has a still and a live layer in the same slot. Drawing a still,
// starting a document and responding to a real gesture have different costs.
// Only speculative documents go through this queue.
export function createMotionQueue({
  catalogById,posters,near,pendingMount,sheet,
  mountPreview,parkPreview,unpark,ensureBar,quiet
}){
  // Layout already has a live Radial scene and the open poses of its
  // neighbours in the HTML. None of these poses has an intro to play.
  // A timer alone merely moves the first-scroll hitch to a later gesture.
  const restored=visit.restoring||document.documentElement.hasAttribute('data-restored')
  let firstView=!restored&&!!document.querySelector('#motions iframe[data-motion]')
  let lastY=restored?scrollY:0,lastScroll=-Infinity,lastSwitch=-Infinity
  let frame=0,alarm=0,previous=0,starting,lastCue=-Infinity,hover=0
  let after=performance.now()+740
  const scrolling=period=>performance.now()-lastScroll<period
  const paused=()=>firstView||!pendingMount.size||document.hidden||sheet.open
  function resume(){
    if(!firstView)return
    firstView=false
    requestBatch()
  }

  // A wheel gesture can reach a child document before the parent receives
  // its first scroll event. These listeners never cancel a native gesture.
  function coast(){
    if(hover)cancelHover()
    const now=performance.now()
    const until=now+320
    if(now-lastCue>80){lastCue=now;quiet(until+80)}
    lastScroll=now
    after=Math.max(after,until)
  }
  function wheel(e){if(e.deltaY&&!e.ctrlKey)coast()}
  function watchInput(doc){
    const signal=doc===document?visit.signal:undefined
    doc.addEventListener('wheel',wheel,{signal,passive:true,capture:true})
    doc.addEventListener('touchmove',coast,{signal,passive:true,capture:true})
    // Prepare the next demos before Tab reaches them, including when
    // the keyboard is still navigating the first embedded scene.
    doc.addEventListener('keydown',e=>{if(e.key==='Tab')resume()},{signal,capture:true})
  }
  function track(){
    const y=scrollY
    if(y!==lastY){coast();resume()}
    lastY=y
  }
  watchInput(document)
  // Sample before the header changes its floating style. Reading scrollY
  // after a class change would force style recalculation during input.
  visit.on(window,'scroll',track,{passive:true,capture:true})
  visit.on(document,'visibilitychange',requestBatch)
  // On narrow screens the first live example and nearby stills take
  // priority. Fill the rest of the *current* result in small batches,
  // without mounting demos. Another category cancels the old work.
  let stillTimer=0
  function scheduleStills(){
    clearTimeout(stillTimer)
    const net=navigator.connection
    if(viewport.width>680||document.hidden||net?.saveData||/2g|3g/.test(net?.effectiveType))return
    stillTimer=setTimeout(()=>{
      const list=document.querySelectorAll('#motions .card:not([hidden]) img.motion-poster[loading="lazy"]')
      let i=0
      function batch(){
        if(document.hidden)return
        const end=Math.min(i+6,list.length)
        while(i<end){
          const img=list[i++]
          if(!img.complete&&img.isConnected)img.loading='eager'
        }
        if(i<list.length)stillTimer=setTimeout(batch,120)
      }
      batch()
    },420)
  }
  scheduleStills()
  visit.on(document,'visibilitychange',scheduleStills)
  function navigate(now){
    scheduleStills()
    firstView=false
    cancelHover()
    after=now+(now-lastSwitch<850?550:240)
    lastSwitch=now
    clearTimeout(alarm)
    cancelAnimationFrame(frame)
    previous=alarm=frame=0
    requestBatch()
  }
  function jumped(){lastY=scrollY}

  function requestBatch(){
    if(frame||alarm||paused())return
    const wait=after-performance.now()
    if(wait>1)alarm=setTimeout(()=>{alarm=0;requestBatch()},wait)
    else frame=requestAnimationFrame(drain)
  }
  function drain(stamp){
    frame=0
    if(paused())return
    // Observers can fire before the scroll event, even with a trackpad.
    track()
    const now=performance.now()
    if(now<after){previous=0;requestBatch();return}
    // Yield a paint before parsing an iframe. A delayed frame is a poor
    // time to start work. Limit the extra wait on low-refresh displays.
    if(!previous||((stamp-previous>37||now-stamp>30)&&now-after<300)){
      previous=stamp
      frame=requestAnimationFrame(drain)
      return
    }
    previous=0
    if(starting&&near.has(starting.card)&&now<starting.until&&starting.card.querySelector('iframe[data-booting]')){
      after=now+48
      requestBatch()
      return
    }
    starting=null
    // Rank just the few half-visible candidates once the viewport is
    // still. Old observer coordinates go stale after a resize or a filter.
    const height=innerHeight
    let best,area=0
    for(const card of pendingMount){
      if(card.hidden||!near.has(card)){pendingMount.delete(card);continue}
      const r=card.getBoundingClientRect()
      const visible=Math.min(r.bottom,height)-Math.max(0,r.top)
      if(visible<=0){pendingMount.delete(card);continue}
      if(visible>area){area=visible;best=card}
    }
    if(!best)return
    mountPreview(catalogById.get(best.dataset.id),best)
    starting={card:best,until:now+750}
    after=now+(lastScroll===-Infinity&&lastSwitch===-Infinity?135:80)
    requestBatch()
  }

  // Crossing multiple posters on the way to a wheel gesture isn't a
  // request to open all of them. Only delay speculative pointer travel on
  // the first screen. A press, keyboard focus or toolbar action bypasses it.
  function cancelHover(){
    clearTimeout(hover)
    hover=0
  }
  function bindStage(c,card,stage){
    stage.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse'||e.buttons||e.target!==stage||hover||
        !(e.movementX||e.movementY)||scrolling(100)||stage.querySelector('iframe'))return
      if(!firstView){mountPreview(c,card);return}
      hover=setTimeout(()=>{
        hover=0
        if(!sheet.open&&!document.hidden&&!card.hidden&&stage.matches(':hover'))mountPreview(c,card)
      },75)
    },{passive:true})
    stage.addEventListener('pointerleave',cancelHover)
    stage.addEventListener('pointerdown',e=>{
      cancelHover()
      // Touch scrolling also starts with pointerdown. Wait for a real tap.
      if(e.target!==stage||e.pointerType==='touch'||!e.isPrimary||e.button!==0)return
      // A live document may replace the poster between down and up.
      if(e.isTrusted&&!stage.querySelector('iframe:not([data-booting])'))stage.setPointerCapture(e.pointerId)
      mountPreview(c,card)
    })
    stage.addEventListener('click',e=>{
      if(e.target!==stage)return
      const f=stage.querySelector('iframe')||mountPreview(c,card)
      // Map the early click to the unscaled document behind the poster.
      const r=f.getBoundingClientRect()
      if(!r.width||!r.height)return
      const x=(e.clientX-r.left)*f.clientWidth/r.width
      const y=(e.clientY-r.top)*f.clientHeight/r.height
      if(x<0||y<0||x>=f.clientWidth||y>=f.clientHeight)return
      if(f.hasAttribute('data-booting'))f.pendingTap=[x,y]
      else f.contentDocument?.elementFromPoint(x,y)?.closest('button,[role="button"]')?.click()
    })
  }

  // For a broad search
  // warm only the controls and decoders within a few screens of the reader.
  function warmCard(card){
    const img=card.querySelector('.motion-poster')
    if(img){
      if(img.loading==='lazy')img.loading='eager'
      if(!img.hidden)img.decode().catch(()=>{
        // Only replace genuinely broken stills. Decode can also be
        // cancelled by a category switch or a successful live mount.
        if(card.hidden||img.hidden||!img.isConnected||img.naturalWidth||!img.complete)return
        if(near.has(card))mountPreview(catalogById.get(card.dataset.id),card)
      })
    }
    ensureBar(catalogById.get(card.dataset.id),card)
  }
  const ahead=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting||target.hidden)continue
      ahead.unobserve(target)
      warmCard(target)
    }
  },{rootMargin:viewport.width<=680?'780px 0px':'1850px 0px'})
  const visiblePart=.5
  const windowed=new IntersectionObserver(entries=>{
    for(const {target:card,isIntersecting,intersectionRatio} of entries){
      const c=catalogById.get(card.dataset.id)
      if(card.hidden||!isIntersecting){
        near.delete(card)
        parkPreview(c,card)
        continue
      }
      near.add(card)
      const img=card.querySelector('.motion-poster')
      if(!posters[c.id]||(img?.complete&&!img.naturalWidth))mountPreview(c,card)
      else if(card.querySelector('iframe'))unpark(card)
      else if(intersectionRatio>=visiblePart){
        pendingMount.add(card)
      }else pendingMount.delete(card)
    }
    requestBatch()
  },{threshold:[0,visiblePart]})
  visit.leave(()=>{
    clearTimeout(stillTimer)
    ahead.disconnect()
    windowed.disconnect()
    cancelHover()
    clearTimeout(alarm)
    cancelAnimationFrame(frame)
  })
  return {requestBatch,watchInput,bindStage,scrolling,navigate,jumped,warmCard,ahead,windowed}
}
