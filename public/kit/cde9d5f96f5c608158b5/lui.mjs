import {visit as page} from './visit.mjs'
import {time,ease} from './timing.mjs'
import {arriving} from './entry.mjs'

// The ledge drawing is deliberately cropped. On the first catch, extend
// the approved dome and reuse its face, highlights and finger artwork.
// Keep this SVG detached while the lightweight dock sprite is running.
function standingLui(source){
  const art=source.content.querySelector('svg').cloneNode(true)
  art.classList.add('lui-full')
  art.setAttribute('viewBox','0 0 100 120')
  art.setAttribute('aria-hidden','true')
  const pose=art.querySelector('.peek')
  const head=pose.querySelector('.head')
  const suit=head.querySelector('path')
  // Anchor the shading to the original 70 × 72 dome. A gradient tied
  // to its changing bounding box would flash dark at the moment of capture.
  const light=art.querySelector('#sl-peek-suit').cloneNode(true)
  light.id='lui-body-light'
  light.setAttribute('gradientUnits','userSpaceOnUse')
  light.setAttribute('gradientTransform','translate(15 22) scale(70 72)')
  art.querySelector('defs').append(light)
  suit.setAttribute('fill','url(#lui-body-light)')
  suit.classList.add('lui-belly')
  suit.setAttribute('d',
    'M15 65C15 38 26 22 50 22S85 38 85 65C85 76 81 85 75 90C69 96 61 99 50 99S31 96 25 90C19 85 15 76 15 65Z')
  // Build the mirrored limbs in the same local coordinate system as the
  // unmodified eyes. Extend the feet behind the body, hands in front.
  const pair=part=>part+'<g transform="translate(100 0) scale(-1 1)">'+part+'</g>'
  pose.innerHTML=pair(`<g class="lui-boot">
    <path d="M26 80Q26 92 20 97C12 108 24 112 36 110Q45 109 45 102L44 85Z" fill="url(#sl-peek-suit)"/>
    <path d="M19 102Q26 93 37 98C46 102 47 110 34 111Q14 113 19 102" fill="url(#sl-peek-mitt)"/>
    <path d="M23 102Q26 99 31 99" stroke="#c7e2ff" stroke-width="1.5" opacity=".6" stroke-linecap="round"/>
  </g>`)+ '<g class="lui-suit"></g>'+pair(`<g class="lui-arm">
    <path class="lui-sleeve" d="M21 62Q10 58 6 71L5 79Q9 89 19 83L27 72Q29 65 21 62Z" fill="url(#sl-peek-suit)"/>
    <use href="#sl-peek-finger" transform="translate(13 79) rotate(18) scale(.98)"/>
  </g>`)
  pose.querySelector('.lui-suit').append(head)
  return art
}

// One character per document. Only the approved SVG moves between the book
// and the lines in the margins. All its hosts are outside the tab order.
export function mountLui(){
  const source=document.getElementById('lui-art')
  const book=document.querySelector('.guide-lui[data-lui-slot]')
  const rail=document.getElementById('dock')
  const edges=[...document.querySelectorAll('.lui-ledge')]
  if(!source||(!book&&!rail&&!edges.length))return
  const calm=matchMedia('(prefers-reduced-motion:reduce)')
  const body=document.createElement('span')
  body.className='lui-figure'
  body.setAttribute('aria-hidden','true')
  // On the dock, moving the original vector paths would ask the GPU to
  // rasterize several gradients and clips for the first time mid-scroll.
  // Reuse one transparent capture, with separate eyes and paws in motion.
  const dockArt=rail&&!book
  if(dockArt){
    body.innerHTML='<span class="peek lui-print" data-mascot="Lui"><span class="lui-edge"><span class="head">'+
      '<span class="lid"><span class="pupil"></span></span></span></span>'+
      '<span class="mitt"></span><span class="mitt"></span></span>'
    if(!calm.matches){
      const image=new Image()
      image.fetchPriority='low'
      image.src='/kit/lui-dock.webp'
      image.decode().catch(()=>{})
    }
  }else{
    body.append(source.content.cloneNode(true))
    for(const paw of body.querySelectorAll('svg .peek>use')){
      const sleeve=document.createElementNS(paw.namespaceURI,'g')
      sleeve.classList.add('mitt')
      paw.before(sleeve)
      sleeve.append(paw)
    }
  }
  const eyes=body.querySelectorAll('.pupil')
  const lids=body.querySelectorAll('.lid')
  let host,shown=false,moving=0,hideTimer,nextVisit=0,blinkTimer,happyTimer
  let box,x,y,tracking=false,ducked=false,pose,grip,peekTimer,standing
  function look(u=0,v=0){
    const move=dockArt&&!grip
      ? 'translate('+u.toFixed(1)+'%,'+(v*100/90).toFixed(1)+'%)'
      : 'translate('+u.toFixed(1)+'px,'+v.toFixed(1)+'px)'
    for(const pupil of grip?.eyes||eyes)if(pupil.style.transform!==move)pupil.style.transform=move
  }
  function blink(){
    if(!shown||calm.matches||document.hidden)return
    for(const lid of lids)lid.animate([{transform:'scaleY(1)'},{transform:'scaleY(.065)',offset:.43},{transform:'scaleY(1)'}],
      {duration:time.short4,easing:ease.glide})
    if(host===book)blinkTimer=setTimeout(blink,5300+Math.random()*2500)
  }
  function happy(){
    if(!shown||calm.matches)return
    clearTimeout(happyTimer)
    // The light dock sprite has open eyes only. Mount the two original
    // smile strokes on the first catch, never during the initial scroll.
    if(dockArt&&!body.querySelector('.laugh')){
      const eyes=source.content.querySelector('svg').cloneNode(false)
      eyes.append(source.content.querySelector('.laugh').cloneNode(true))
      body.querySelector('.head').append(eyes)
    }
    body.classList.add('happy')
    happyTimer=setTimeout(()=>body.classList.remove('happy'),time.extra1)
  }
  function follow(){
    moving=0
    if(!shown||calm.matches||!host||grip)return
    if(!box||host!==book)box=body.getBoundingClientRect()
    const dx=x-(box.left+box.width*.5),dy=y-(box.top+box.height*.52)
    const distance=Math.hypot(dx,dy)
    const n=Math.max(85,distance)
    look(3.5*dx/n,3*dy/n)
    const duck=host===book&&distance<box.width*(ducked ? .83 : .54)
    if(duck!==ducked){
      ducked=duck
      body.classList.toggle('shy',duck)
    }
  }
  function move(e){
    if(!shown||grip||e.pointerType==='touch'||calm.matches)return
    x=e.clientX;y=e.clientY
    if(!moving)moving=requestAnimationFrame(follow)
  }
  function onLeave(e){
    if(e.pointerType!=='touch'&&!grip)rest()
  }
  function rest(){
    ducked=false
    body.classList.remove('shy','happy')
    look()
  }
  function reset(){
    putBack()
    clearTimeout(peekTimer)
    clearTimeout(hideTimer)
    clearTimeout(happyTimer)
    clearTimeout(blinkTimer)
    pose?.cancel()
    pose=null
    cancelAnimationFrame(moving)
    moving=0
    box=null
    if(tracking){
      removeEventListener('pointermove',move)
      document.removeEventListener('pointerleave',onLeave)
      tracking=false
    }
    shown=false
    rest()
    body.classList.remove('peeking','leaving','scurry','catchable')
  }
  function dismiss(){
    if(!shown||host===book)return
    putBack()
    // Preserve the current pose if a scroll interrupts the peek before
    // his head has cleared the ledge.
    const head=body.querySelector('.head')
    if(pose)body.style.transform=getComputedStyle(body).transform
    head.style.transform=getComputedStyle(head).transform
    reset()
    body.classList.add('leaving')
    hideTimer=setTimeout(()=>{body.remove();host=null},time.medium2)
  }
  function arrive(slot,animate=true){
    reset()
    body.style.transform=''
    body.querySelector('.head').style.transform=''
    host=slot
    slot.replaceChildren(body)
    if(calm.matches||document.hidden)return
    shown=true
    tracking=true
    addEventListener('pointermove',move,{passive:true})
    document.addEventListener('pointerleave',onLeave)
    if(animate)body.classList.add('peeking')
    blinkTimer=setTimeout(blink,slot===book?1850:1040)
  }

  // Only the dome above the ledge is a handle. Lift the same character
  // into viewport coordinates while held, clear of sticky/overflow parents.
  // The empty slot is absolutely positioned and never changes page layout.
  function putBack(){
    if(!grip)return
    const {id,rest,flight,peek}=grip
    clearTimeout(grip.settle)
    grip=null
    flight?.cancel()
    if(body.hasPointerCapture(id))body.releasePointerCapture(id)
    body.classList.remove('carried','held','returning')
    body.style.removeProperty('--land-in')
    standing.style.removeProperty('--lean')
    body.style.width=''
    body.style.transform=rest
    body.replaceChildren(peek)
    host.append(body)
    box=null
  }
  const at=(x,y)=>'translate3d('+x+'px,'+y+'px,0)'
  function grab(e){
    if(!body.matches('.scurry,.catchable')||grip||!shown||!e.isPrimary||e.button!==0||calm.matches)return
    e.preventDefault()
    const r=body.getBoundingClientRect()
    const dx=e.clientX-r.left,dy=e.clientY-r.top
    standing??=standingLui(source)
    // A catch can interrupt a step. Transfer its current bob and gaze
    // from the small dock sprite (CSS pixels) or guide artwork (SVG units).
    const unit=dockArt?100/r.width:1
    function snapshot(part){
      const value=getComputedStyle(body.querySelector(part)).transform
      const matrix=value==='none'?new DOMMatrix():new DOMMatrix(value)
      matrix.e*=unit
      matrix.f*=unit
      return matrix
    }
    const step=snapshot('.peek'),rise=snapshot('.head'),gaze=snapshot('.pupil'),blink=snapshot('.lid').d
    grip={id:e.pointerId,r,dx,dy,rest:getComputedStyle(body).transform,
      peek:body.firstElementChild,eyes:standing.querySelectorAll('.pupil'),
      left:r.left,top:r.top,last:e.timeStamp,vx:0,vy:0}
    pose?.cancel()
    pose=null
    clearTimeout(hideTimer)
    clearTimeout(blinkTimer)
    body.classList.remove('peeking','scurry','catchable')
    body.classList.add('carried')
    body.style.width=r.width+'px'
    body.style.transform=at(r.left,r.top)
    standing.style.transformOrigin=dx+'px '+dy+'px'
    body.replaceChildren(standing)
    document.body.append(body)
    body.setPointerCapture(e.pointerId)
    look(gaze.e,gaze.f)
    const offset=step.multiply(rise)
    if(!offset.isIdentity)standing.querySelector('.peek').animate(
      [{transform:offset.toString()},{transform:'none'}],{duration:time.short4,easing:ease.settle})
    if(blink<.995)for(const lid of standing.querySelectorAll('.lid')){
      lid.animate([{transform:'scaleY('+blink+')'},{transform:'none'}],{duration:time.short2,easing:ease.settle})
    }
    look(0,1.5)
  }
  function carry(e){
    if(!grip||grip.flight||e.pointerId!==grip.id)return
    const {r,dx,dy}=grip
    // A tap gets a smile. Only a real pull lets go of the ledge.
    if(!grip.lifted&&Math.hypot(e.clientX-dx-r.left,e.clientY-dy-r.top)>4){
      grip.lifted=true
      body.classList.add('held')
    }
    const pad=r.width*.24
    const left=Math.max(pad,Math.min(innerWidth-r.width-pad,e.clientX-dx))
    const top=Math.max(0,Math.min(innerHeight-r.width*1.42,e.clientY-dy))
    // The grip follows the pointer exactly. Only the lean and gaze trail
    // the gesture, with a short velocity filter rather than a direction flip.
    const dt=Math.max(4,e.timeStamp-grip.last)
    const follow=1-Math.exp(-dt/48)
    grip.vx+=(Math.tanh((left-grip.left)/dt)-grip.vx)*follow
    grip.vy+=(Math.tanh((top-grip.top)/dt)-grip.vy)*follow
    grip.last=e.timeStamp
    grip.left=left
    grip.top=top
    body.style.transform=at(left,top)
    standing.style.setProperty('--lean',(-grip.vx*7).toFixed(2)+'deg')
    look(grip.vx*3,grip.vy*2)
    clearTimeout(grip.settle)
    grip.settle=setTimeout(()=>{
      grip.vx=grip.vy=0
      standing.style.removeProperty('--lean')
      look()
    },115)
  }
  function drop(e){
    if(!grip||grip.flight||e.pointerId!==grip.id)return
    clearTimeout(grip.settle)
    const {r,left,top}=grip
    const dx=r.left-left,dy=r.top-top
    const distance=Math.hypot(dx,dy)
    const duration=grip.lifted?Math.min(620,320+Math.sqrt(distance)*11):time.short3
    // Sample one shallow arc for the compositor. The top edge limits
    // the rise so a catch near a corner stays entirely in the viewport.
    const rise=Math.min(1.1*r.width,distance*.2,top,r.top)
    const keys=Array.from({length:17},(_,i)=>{
      const t=i/16
      return {transform:at(left+dx*t,top+dy*t-4*rise*t*(1-t))}
    })
    const flight=body.animate(keys,{duration,easing:'cubic-bezier(.34,0,.27,1)',fill:'both'})
    grip.flight=flight
    standing.style.removeProperty('--lean')
    body.style.setProperty('--land-in',Math.max(0,duration-310)+'ms')
    body.classList.remove('held')
    body.classList.add('returning')
    look(0,1)
    flight.onfinish=()=>{
      if(grip?.flight!==flight)return
      putBack()
      body.classList.add('catchable')
      happy()
      hideTimer=setTimeout(dismiss,1250)
    }
  }
  body.addEventListener('pointerdown',grab)
  body.addEventListener('pointermove',carry,{passive:true})
  for(const type of ['pointerup','pointercancel','lostpointercapture'])body.addEventListener(type,drop)
  body.addEventListener('pointerenter',()=>{if(!grip&&shown)pose?.pause()})
  body.addEventListener('pointerleave',()=>{if(!grip&&shown)pose?.play()})
  function release(){if(grip)drop({pointerId:grip.id})}
  page.on(document,'keydown',e=>{if(e.key==='Escape')release()})
  page.on(window,'scroll',()=>{if(grip)dismiss()},{passive:true})
  page.on(window,'blur',release)

  // A quick shuffle along the ledge. The eyes lead and the paws alternate.
  function visit(slot,direction=1){
    if(calm.matches||document.hidden||shown||document.querySelector('dialog[open]'))return
    const span=Math.min(slot.clientWidth*.36,148)*direction
    if(Math.abs(span)<30)return
    nextVisit=performance.now()+18000
    slot.dataset.side=direction<0?'left':'right'
    arrive(slot)
    body.classList.add('scurry')
    const a=-span/2,b=span/2
    const key=(distance,offset)=>({transform:'translateX('+distance+'px)',offset,easing:ease.glide})
    pose=body.animate([key(a,0),key(a,.31),key(b,.55),key(b,1)],{duration:4200,fill:'both'})
    look(3*direction,1)
    pose.onfinish=dismiss
  }
  if(rail){
    const slot=document.createElement('span')
    slot.className='lui-ledge'
    slot.setAttribute('aria-hidden','true')
    rail.prepend(slot)
    let ticket,frame,turn=1
    function cancelVisit(){
      clearTimeout(ticket)
      cancelAnimationFrame(frame)
    }
    function schedule(wait){
      cancelVisit()
      if(calm.matches||performance.now()<nextVisit||document.hidden)return
      ticket=setTimeout(()=>{
        // Consume pending scroll events before introducing a new layer.
        frame=requestAnimationFrame(()=>{
          if(!rail.matches(':hover,:focus-within')&&!rail.querySelector('.dock-hint.shown'))visit(slot,turn*=-1)
        })
      },wait)
    }
    if(arriving())schedule(1100)
    rail.addEventListener('pointerover',e=>{if(!grip&&!body.contains(e.target))dismiss()})
    rail.addEventListener('focusin',dismiss)
    rail.addEventListener('click',()=>schedule(1350))
    document.getElementById('sheet')?.addEventListener('close',()=>schedule(1250))
    page.on(window,'scroll',()=>{
      cancelVisit()
      if(shown)dismiss()
    },{passive:true})
    page.on(document,'pointerdown',e=>{if(!body.contains(e.target)&&!grip)dismiss()},{passive:true,capture:true})
    page.on(document,'keydown',()=>{if(!grip)dismiss()})
    page.leave(cancelVisit)
    page.on(window,'pagehide',cancelVisit)
  }
  let bookVisible=false
  function shelve(){
    if(bookVisible)arrive(book,false)
    else{reset();body.remove();host=null}
  }
  if(book){
    const r=book.getBoundingClientRect()
    bookVisible=r.bottom>80&&r.top<innerHeight
    if(bookVisible)arrive(book,arriving())
    else book.replaceChildren(body)
    book.addEventListener('animationend',()=>{box=null})
    page.on(document,'sl-languagecommit',()=>{box=null})
    // A tap plays the same hide-and-peek on a touch screen. The artwork
    // itself stays decorative and doesn't intercept selection or scrolling.
    page.on(document,'pointerdown',e=>{
      if(host!==book||!shown||e.pointerType==='mouse'||calm.matches)return
      const r=body.getBoundingClientRect()
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return
      body.classList.add('shy')
      clearTimeout(peekTimer)
      peekTimer=setTimeout(rest,1050)
    },{passive:true})
    page.on(document,'guide-copied',happy)
    page.on(window,'scroll',()=>{box=null},{passive:true})
  }
  if(book||edges.length){
    const seen=new WeakSet(),visible=new Set()
    // One scroll can take the book out of view AND bring a ledge in.
    // Resolve all intersections before deciding where the single SVG goes.
    let initial=true
    const observer=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries){
        if(isIntersecting)visible.add(target)
        else visible.delete(target)
      }
      if(bookVisible!==visible.has(book)){
        bookVisible=visible.has(book)
        shelve()
      }
      if(shown&&!bookVisible&&!visible.has(host))dismiss()
      if(!bookVisible&&!shown&&(!initial||arriving())){
        const slot=edges.find(edge=>visible.has(edge)&&!seen.has(edge))
        if(slot){
          visit(slot,edges.indexOf(slot)%2?-1:1)
          if(shown)seen.add(slot)
        }
      }
      initial=false
    },{rootMargin:'-80px 0px -12% 0px'})
    page.watch(observer)
    if(book)observer.observe(book)
    for(const slot of edges)observer.observe(slot)
  }
  page.on(window,'resize',()=>{box=null;if(grip)dismiss()},{passive:true})
  page.on(calm,'change',shelve)
  page.on(document,'visibilitychange',shelve)
  page.leave(reset)
  page.on(window,'pagehide',reset)
  page.on(window,'pageshow',e=>{if(e.persisted)shelve()})
}
