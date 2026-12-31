import {visit} from './visit.mjs'
import {time,ease,stagger} from './timing.mjs'

const calm=matchMedia('(prefers-reduced-motion:reduce)')
const root=document.documentElement
const navigationType=performance.getEntriesByType('navigation')[0]?.type
// A restored page should already be readable on its first frame.
export const arriving=() => !calm.matches && !document.hidden &&
  (visit.from?!visit.restoring:navigationType!=='back_forward') && !root.hasAttribute('data-restored') &&
  !location.hash && !new URLSearchParams(location.search).has('open')

const playing=new Set()
export function enter(node,from,delay=0,duration=time.long4,easing=ease.enter){
  if(!node||calm.matches)return
  const to={opacity:1}
  if(from.translate)to.translate='0px 0px'
  if(from.rotate)to.rotate='0deg'
  if(from.scale)to.scale='1'
  if(from.clipPath)to.clipPath='inset(0 round 0)'

  const a=node.animate([{opacity:0,...from},to],{duration,delay,easing,fill:'backwards'})
  playing.add(a)
  a.onfinish=a.oncancel=()=>playing.delete(a)
  return a
}
function finish(){
  for(const a of playing)a.cancel()
  playing.clear()
}
calm.addEventListener('change',finish)
addEventListener('pagehide',finish)
document.addEventListener('sl-view-leave',finish)
document.addEventListener('focusin',event=>{
  for(const motion of playing){
    if(motion.effect.target?.contains(event.target))motion.cancel()
  }
})

// A return via the logo or Back can play at the top of the landing.
// A restored reading position, reload or hash jump must stay put.
export function openLanding(){
  if(calm.matches||document.hidden||scrollY>1||location.hash||
     (!visit.from&&!arriving()))return false
  const rise='cubic-bezier(.3,1.35,.6,1)'
  const show=(selector,translate,delay,scale,duration=750)=>{
    enter(document.querySelector(selector),{translate,scale},delay,duration,rise)
  }
  show('.corner .id','-60px 0',0,1,700)
  show('.corner .social','60px 0',120,1,700)
  show('.copy h1','0 60px',0,.9)
  show('.copy p','0 60px',90,.9)
  // Keep the two links in separate hit areas even on an immediate click.
  show('.copy .actions','0 14px',180,.86)
  show('.copy .docs','-16px 0',270,1,500)

  return true
}

// The original catalog had two independent beats: covers 90ms apart
// and cards in reading order 70ms apart. Don't merge rows on a wide grid.
function firstScreen(landing){
  const rows=document.querySelectorAll('.covers button,#main .card:not([hidden])')
  const cells=[]
  let covers=0,cards=0
  for(const node of rows){
    if(node.getBoundingClientRect().top>=innerHeight)break
    const step=node.matches('.card')
      ? (landing?350:covers?140:0)+Math.min(cards++,12)*70
      : (landing?210:0)+covers++*90
    cells.push({node,step})
  }
  return cells
}

function interrupt(stop,landing){
  const work=new AbortController()
  // Keep the pressed control under the pointer through release. A click
  // already has its target, so ending the entrance then cannot steal it.
  const events=['click','keydown','pagehide']
  // Motion keeps fixed preview bounds. Removing its animated
  // surfaces on wheel forces a full repaint on the first scrolling frame.
  const stopOnScroll=landing||!document.querySelector('#motions')
  if(stopOnScroll)events.push('wheel','touchmove')
  if(landing)events.push('resize')
  for(const type of events){
    addEventListener(type,stop,{once:true,passive:true,capture:true,signal:work.signal})
  }
  // Programmatic centering in the horizontal category dock can fire
  // before the first paint. Only page movement should end this sequence.
  if(stopOnScroll)document.addEventListener('scroll',()=>{if(scrollY>1)stop()},{passive:true,signal:work.signal})
  calm.addEventListener('change',stop,{signal:work.signal})
  function expire(){
    // A long press can outlive the rest of the wave. Wait for release
    // instead of moving the hit target when the cleanup timer fires.
    if(!document.querySelector('[data-entering]:active,#dock:active,#site-header:active,.rail-links:active')){
      stop()
      return
    }
    for(const type of ['pointerup','pointercancel','blur']){
      addEventListener(type,stop,{once:true,passive:true,signal:work.signal})
    }
  }
  return {release:()=>work.abort(),expire}
}


// Read all bounds first, then animate real nodes. This path is identical
// for a bookmark, a landing button and a link from another library.
function catalog(previous){
  const landing=document.querySelector('.leaving-home')
  const active=document.querySelector('.library-rail [aria-current]')
  const marker=active?.querySelector('.rail-selection')
  const peer=!!(previous&&marker)
  const cells=firstScreen(landing)
  if(peer){
    const a=active.getBoundingClientRect(),b=previous.getBoundingClientRect()
    marker.style.setProperty('--from-x',(b.left-a.left)+'px')
    marker.style.setProperty('--from-y',(b.top-a.top)+'px')
  }
  root.dataset.kitEntry=peer?'peer':landing?'home':'fresh'
  let lastStep=0
  for(const {node:cell,step} of cells){
    lastStep=Math.max(lastStep,step)
    cell.style.setProperty('--step',step+'ms')
    cell.toggleAttribute('data-entering',true)
  }
  // A cold compositor may not present the first frame until well after
  // the DOM is ready. Hold only the entrance clock, never the content.
  let timer,paint
  const {release,expire}=interrupt(end,landing)
  visit.leave(end)
  function start(){
    paint?.disconnect()
    clearTimeout(timer)
    root.removeAttribute('data-kit-priming')
    // The name and the inner pop end 900ms after their own card. The
    // original home dock arrives last (1050ms + 800ms).
    timer=setTimeout(expire,Math.max(lastStep+900,peer?480:landing?1850:1480)+100)
  }
  if(window.PerformanceObserver?.supportedEntryTypes?.includes('paint')&&
      !performance.getEntriesByName('first-contentful-paint','paint').length){
    root.setAttribute('data-kit-priming','')
    paint=new PerformanceObserver(list=>{
      if(list.getEntriesByName('first-contentful-paint').length)start()
    })
    paint.observe({type:'paint',buffered:true})
    timer=setTimeout(start,1600)
  }else start()
  function end(){
    paint?.disconnect()
    root.removeAttribute('data-kit-priming')
    clearTimeout(timer)
    release()
    delete root.dataset.kitEntry
    landing?.remove()
    for(const {node:cell} of cells){
      cell.removeAttribute('data-entering')
      cell.style.removeProperty('--step')
    }
    marker?.style.removeProperty('--from-x')
    marker?.style.removeProperty('--from-y')
  }
}

export function openPage(){
  if(visit.opened)return
  if(document.hidden){
    visit.on(document,'visibilitychange',openPage,{once:true})
    return
  }
  visit.opened=true
  if(!arriving()||scrollY>1)return
  const from=visit.from||window.navigation?.activation?.from?.url||document.referrer
  const prior=from&&new URL(from)
  const internal=prior?.origin===location.origin&&prior.pathname!=='/'&&(!!visit.from||navigationType==='navigate')
  if(document.body.dataset.browser){
    const links=document.querySelectorAll('.library-rail a:not([aria-current])')
    const previous=internal&&[...links].find(a=>a.pathname===prior.pathname)
    catalog(previous)
  }else if(!internal){
    enter(document.querySelector('.brand-slot'),{opacity:.64,translate:'0 -10px'},0,time.long2)
    enter(document.querySelector('.tg-slot'),{opacity:.64,translate:'0 -10px'},stagger.small,time.long2)
  }
}
