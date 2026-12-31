import {visit} from './visit.mjs'
import {time,ease,stagger} from './timing.mjs'
import {arriving,enter} from './entry.mjs'

const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const $=s=>document.querySelector(s)

// Translate live text once and sweep across just the visible phrases. A
// snapshot of each line keeps changing glyph widths out of layout, clipboard
// text, screen reader output and the scroll anchor.
export function translateGuide(texts,commit){
  const idle={cancel(){},committed:Promise.resolve()}
  if(reduced.matches||document.hidden){commit();return idle}
  const phrases=new Set()
  for(const {node,after} of texts){
    if(!after.trim())continue
    const parent=node.parentElement
    if(parent.closest('code,pre,blockquote,.term,.language,.article-demo,.chat'))continue
    const container=parent.closest('.toc a,.toc b,.guide-menu,.language-button,.article-list a>div,h1,h2,h3,p,li,dt,dd,.guide-links a')
    if(container)phrases.add(container)
  }
  const visible=[]
  for(const el of phrases){
    const rect=el.getBoundingClientRect()
    if(!rect.height||rect.bottom<0||rect.top>innerHeight||rect.height>innerHeight*.55)continue
    if(!visible.some(other=>other.contains(el)))visible.push(el)
    if(visible.length===22)break
  }
  if(!document.startViewTransition||!CSS.supports('view-transition-class:guide-phrase')){
    commit()
    const animations=visible.map(el=>el.animate([{opacity:.46,translate:'0 4px'},{opacity:1,translate:'none'}],
      {duration:time.medium4,easing:ease.settle}))
    return {...idle,cancel(){for(const a of animations)a.cancel()}}
  }
  const root=document.documentElement
  root.setAttribute('data-translating','')
  visible.forEach((el,i)=>{
    el.style.viewTransitionName='guide-phrase-'+i
    el.classList.add('guide-phrase')
  })
  let ended=false
  const work=new AbortController()
  function release(){
    if(ended)return
    ended=true
    work.abort()
    root.removeAttribute('data-translating')
    for(const el of visible){
      el.classList.remove('guide-phrase')
      el.style.removeProperty('view-transition-name')
    }
  }
  const swap=document.startViewTransition(commit)
  const cancel=()=>{if(!ended)swap.skipTransition();release()}
  // The translation may adjust the anchor itself. Interrupt on actual
  // scrolling input instead of treating that adjustment as a gesture.
  reduced.addEventListener('change',cancel,{signal:work.signal})
  for(const type of ['pointerdown','keydown','wheel','touchstart','resize','pagehide']){
    addEventListener(type,cancel,{signal:work.signal,passive:true})
  }
  swap.finished.then(release,release)
  return {cancel,committed:swap.updateCallbackDone}
}

// Measure the actual wrapped rows only when the command changes. The DOM
// always contains the full command. The two effects share the document timeline,
// so a copy during typing, a line wrap or a rapid tab switch is safe.
function rows(cmd){
  const box=cmd.getBoundingClientRect()
  const lines=[]
  const walker=document.createTreeWalker(cmd,NodeFilter.SHOW_TEXT)
  const range=document.createRange()
  while(walker.nextNode()){
    range.selectNodeContents(walker.currentNode)
    for(const r of range.getClientRects()){
      if(!r.width)continue
      const last=lines.at(-1)
      if(last&&Math.abs(last.y-r.top+box.top)<2)last.right=r.right-box.left
      else lines.push({y:r.top-box.top,height:r.height,left:r.left-box.left,right:r.right-box.left})
    }
  }
  return lines
}

export function typewriter(cmd){
  const wrapper=cmd.parentElement
  const active=new Set()
  function stop(){
    for(const a of active)a.cancel()
    active.clear()
    wrapper.classList.remove('writing')
  }
  function play(initial=false){
    stop()
    if(reduced.matches||document.documentElement.hasAttribute('data-resuming')||document.hidden)return
    const lines=rows(cmd)
    if(!lines.length)return
    const text=[],cursor=[]
    const px=n=>n.toFixed(2)+'px'
    const duration=initial?time.extra4:time.extra1
    const cell=document.createRange()
    cell.setStart(cmd.firstElementChild.firstChild,0)
    cell.setEnd(cmd.firstElementChild.firstChild,1)
    const unit=cell.getBoundingClientRect().width||parseFloat(getComputedStyle(cmd).fontSize)*.6
    const length=lines.reduce((n,r)=>n+r.right-r.left,0)
    let consumed=0
    lines.forEach((line,i)=>{
      const {y,height,left,right}=line
      const top=px(i?(lines[i-1].y+lines[i-1].height+y)/2:0)
      const bottom=lines[i+1]?px((y+height+lines[i+1].y)/2):'100%'
      const steps=Math.max(1,Math.round((right-left)/unit))
      for(const x of [left,right]){
        if(x===right)consumed+=right-left
        const offset=Math.min(1,consumed/length)
        const easing='steps('+steps+',end)'
        text.push({offset,easing,clipPath:'polygon(0 0,100% 0,100% '+top+','+
          px(x)+' '+top+','+px(x)+' '+bottom+',0 '+bottom+')'})
        // A second clip keeps the caret on the exact same step without
        // moving an absolutely positioned box or triggering layout per key.
        cursor.push({offset,easing,clipPath:'inset('+px(y+.06*height)+
          ' calc(100% - '+px(x+3)+') calc(100% - '+px(y+.95*height)+') '+px(x+1)+')'})
      }
    })
    wrapper.classList.add('writing')
    const timing={duration,delay:initial?time.medium4:0,fill:'backwards'}
    const effect=cmd.animate(text,timing)
    active.add(effect)
    // A sibling of .typed stays out of the language switcher's text map.
    const caret=wrapper.querySelector('.command-caret')
    let last=effect
    if(caret){
      active.add(caret.animate(cursor,{...timing,fill:'both'}))
      // Let the last character register, then blink twice and rest.
      last=caret.animate([{opacity:1},{opacity:1,offset:.38},{opacity:0,offset:.58},{opacity:0}],
        {delay:timing.delay+duration,duration:time.long3,iterations:2,fill:'forwards'})
      active.add(last)
    }
    last.onfinish=()=>{if(active.has(last))stop()}
  }
  function start(){
    if(!arriving())return
    const box=cmd.getBoundingClientRect()
    if(box.top<innerHeight&&box.bottom>0){play(true);return}
    const io=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){
        io.disconnect()
        if(!active.size)play()
      }
    })
    visit.watch(io).observe(wrapper)
    wrapper.addEventListener('focusin',()=>io.disconnect(),{once:true})
  }
  wrapper.addEventListener('pointerdown',stop)
  visit.on(document,'sl-languagechange',stop)
  visit.on(document,'copy',stop)
  visit.on(reduced,'change',stop)
  visit.on(window,'resize',stop)
  visit.on(window,'pagehide',stop)
  visit.leave(stop)
  return {start,play,stop}
}

function animateChat(chat){
  chat.classList.add('answering')
  const you=chat.querySelector('.you'),reply=chat.querySelector('.reply')
  enter(you,{translate:'10px 8px'},0,time.long2)
  enter(reply,{translate:'-8px 9px'},time.extra4+time.short3,time.long2)
  chat.querySelector('.typing').addEventListener('animationend',event=>{
    if(event.target===event.currentTarget)chat.classList.remove('answering')
  })
}

// The outline follows the active section. Article tabs use the same
// highlight horizontally, including after the translation changes width.
function guideIndicator(group,vertical){
  const attr=vertical?'aria-current':'aria-selected'
  let previous,incoming
  const move=()=>{
    const link=group.querySelector('['+attr+'="true"]')
    if(!link||!link.offsetHeight)return
    group.style.setProperty('--guide-y',link.offsetTop+'px')
    group.style.setProperty('--guide-h',link.offsetHeight+'px')
    if(!vertical){
      group.style.setProperty('--guide-x',link.offsetLeft+'px')
      group.style.setProperty('--guide-w',link.offsetWidth+'px')
      if(previous&&previous!==link){
        incoming?.cancel()
        const dir=previous.offsetLeft<link.offsetLeft?1:-1
        const panel=document.getElementById(link.getAttribute('aria-controls'))
        incoming=enter(panel,{opacity:.48,translate:(dir*12)+'px 0'},0,time.medium4)
      }
    }
    previous=link
    group.classList.add('tracked')
  }
  visit.watch(new MutationObserver(move)).observe(group,{subtree:true,attributes:true,attributeFilter:[attr]})
  const resize=visit.watch(new ResizeObserver(move))
  resize.observe(group)
  for(const link of group.querySelectorAll('a,button'))resize.observe(link)
  move()
}

export function openGuide(){
  const toc=$('.guide-rail .toc')
  if(toc)guideIndicator(toc,true)
  for(const group of document.querySelectorAll('.docs .demo-tabs'))guideIndicator(group,false)
  const first=arriving()
  const lift='cubic-bezier(.22,1,.36,1)'
  if(first){
    // The original Docs page used a long deceleration without the
    // catalog bounce. Let the title lead the text and outline.
    enter($('.guide-rail'),{translate:'-40px 0'},220,700,lift)
    enter($('.guide-cover'),{opacity:.32,translate:'0 34px'},0,750,lift)
    enter($('.guide-cover h1'),{translate:'0 34px'},140,750,lift)
    const book=$('.book-art')
    book?.classList.add('opening')
    enter(book,{translate:'32px 16px',rotate:'14deg',scale:'.78'},190,780,'cubic-bezier(.25,1.09,.45,1)')
    enter($('.guide-cover .lead'),{translate:'0 34px'},220,750,lift)
    enter($('.docs article h1'),{translate:'0 34px'},140,750,lift)
    enter($('.docs article .lead'),{translate:'0 34px'},220,750,lift)
  }
  if(reduced.matches)return
  // Play on first approach only, leaving the final layout selectable and
  // readable if observation is unavailable or the user jumps directly to it.
  const nodes=document.querySelectorAll([
    '.docs main>section>h2','.docs article>section>h2',
    '.docs .term','.docs .chat','.docs .steps','.docs .formats',
    '.docs .article-list a','.docs article .article-demo','.docs article .code-example:not(.article-demo *)'
  ].join(','))
  const used=new WeakSet()
  function play(node,wait){
    if(used.has(node)||reduced.matches)return
    used.add(node)
    if(node.matches('.chat')){animateChat(node);return}
    if(node.matches('.steps,.formats')){
      node.classList.add('sequenced')
      Array.from(node.children).forEach((el,i)=>{
        enter(el,{translate:node.matches('.steps')?'0 12px':'-13px 0'},wait+i*stagger.row,time.long2)
      })
      return
    }
    if(node.matches('.article-list a')){
      // Keep each link on its own line, including the shorter archive link.
      enter(node,{translate:'-16px 0'},wait,750,lift)
      return
    }
    enter(node,{opacity:.4,translate:'0 14px'},wait,time.long2)
    if(node.matches('h2')&&node.nextElementSibling?.matches('p')){
      enter(node.nextElementSibling,{translate:'0 10px'},wait+stagger.card,time.long2)
    }
  }
  const observer=new IntersectionObserver(entries=>{
    let order=0
    for(const item of entries){
      if(!item.isIntersecting)continue
      if(item.target.matches('.chat')&&item.intersectionRatio<.35)continue
      observer.unobserve(item.target)
      if(item.boundingClientRect.top<60||document.hidden)continue
      play(item.target,Math.min(3,order++)*stagger.card)
    }
  },{rootMargin:'0px 0px -36px 0px',threshold:[0,.35]})
  const {signal}=visit
  visit.watch(observer)
  function watch(){
    if(signal.aborted||reduced.matches)return
    let order=0
    for(const node of nodes){
      const bounds=node.getBoundingClientRect()
      if(bounds.bottom<=0)continue
      // Wait until there is room to actually see the typing indicator.
      const inset=node.matches('.chat')?bounds.height*.35:0
      if(bounds.top+inset<innerHeight-36){
        if(first){
          const delay=node.matches('.article-list a')
            ? 300+Math.min(8,order)*80
            : 360+Math.min(4,order)*stagger.card
          play(node,delay)
          order++
        }
      }else if(first||bounds.top+inset>=innerHeight)observer.observe(node)
    }
  }
  // On a fragment jump the browser can position the article after
  // DOMContentLoaded. Observe from the real reading position, not the cover.
  if(first)watch()
  else if(document.readyState==='complete')requestAnimationFrame(watch)
  else visit.on(window,'pageshow',()=>requestAnimationFrame(watch),{once:true})
  visit.on(reduced,'change',()=>{
    if(reduced.matches){
      observer.disconnect()
      $('.chat')?.classList.remove('answering')
    }
  })
}
