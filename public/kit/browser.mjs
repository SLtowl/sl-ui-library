import {visit} from './visit.mjs'
const icons={
 buttons:'M6 6h12a4 4 0 0 1 4 4v4a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4v-4a4 4 0 0 1 4-4Z M8 12h8',
 inputs:'M7 5H5a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h2M17 5h2a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-2M10 3h4m-2 0v18m-2 0h4',
 selection:'M8 5.5h8a6.5 6.5 0 0 1 0 13H8a6.5 6.5 0 1 1 0-13Z M19 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 checkboxes:'M8 3h8q5 0 5 5v8q0 5-5 5H8q-5 0-5-5V8q0-5 5-5ZM8 12l3 3 5.5-6',
 sliders:'M2 7h4m6 0h10M2 17h10m6 0h4M12 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM18 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 menus:'M4 6h16M4 12h16M4 18h10',
 navigation:'M21 3 3 10.5l7 2.7L13 21Z',
 overlays:'M9 8V6a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-2M6 8h7a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3Z',
 feedback:'M20 16a2 2 0 0 1-2 1H6a2 2 0 0 1-2-1c2-3 2-4 2-7a6 6 0 0 1 12 0c0 3 0 4 2 7ZM10 20q2 2 4 0',
 'data-display':'M4 20v-7m5 7V4m6 16V8m5 12V6',
 layout:'M4 4h16v16H4ZM4 10h16m-10 0v10',
 text:'M4 8V4h16v4m-8-4v16m-4 0h8',
 numbers:'M10 3 7 21M17 3l-3 18M4 9h17M3 15h17',
 reveal:'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 transform:'M5 3h14v4H5ZM5 17h14v4H5ZM7 7v10M17 7v10',
 scroll:'M6 9V8a6 6 0 0 1 12 0v8a6 6 0 0 1-12 0ZM12 6v4',
 drag:'M3 12h18M12 3v18M6 9l-3 3 3 3m12-6 3 3-3 3M9 6l3-3 3 3M9 18l3 3 3-3',
 loading:'M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2'
}
const svg=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'

// A quick Escape can reverse an opening without first snapping the panel
// fully into view. Never scale an iframe or move the document underneath it.
const dialogMotion=new WeakMap()
export function showDialog(dialog){
  if(dialog.open)return
  document.documentElement.classList.add('modal')
  dialog.showModal()
  const calm=matchMedia('(prefers-reduced-motion:reduce)')
  if(calm.matches||document.documentElement.hasAttribute('data-resuming'))return
  const timing={duration:245,easing:'cubic-bezier(.22,.72,.18,1)'}
  const pane=dialog.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],timing)
  const veil=dialog.animate([{opacity:0},{opacity:1}],{...timing,pseudoElement:'::backdrop'})
  const settle=()=>{if(calm.matches){pane.finish();veil.finish()}}
  visit.on(calm,'change',settle)
  const entry={pane,veil,calm}
  dialogMotion.set(dialog,entry)
  dialog.addEventListener('close',()=>{
    calm.removeEventListener('change',settle)
    pane.cancel()
    veil.cancel()
    clearTimeout(entry.timer)
    if(dialogMotion.get(dialog)===entry)dialogMotion.delete(dialog)
  },{once:true})
}
export function hideDialog(dialog){
  if(!dialog.open)return
  const motion=dialogMotion.get(dialog)
  if(!motion||motion.calm.matches||motion.pane.currentTime<=1){dialog.close();return}
  if(motion.closing)return
  motion.closing=true
  const done=()=>{
    if(dialogMotion.get(dialog)===motion&&dialog.open)dialog.close()
  }
  for(const part of [motion.pane,motion.veil]){
    part.effect.updateTiming({fill:'both'})
    part.playbackRate=-1.48
    part.play()
  }
  motion.pane.finished.then(done,done)
  motion.timer=setTimeout(done,220)
}

// Only an intentional switch changes the cards' opacity. Neither typing,
// scrolling nor replacing a still with its interactive frame replays this.
let entrances=[]
export function revealCategory(cards){
  for(const animation of entrances)animation.cancel()
  entrances=[]
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
  for(let i=0;i<Math.min(6,cards.length);i++){
    entrances.push(cards[i].animate([{opacity:.58},{opacity:1}],{
      duration:340,delay:i*23,fill:'backwards',easing:'cubic-bezier(.22,.72,.18,1)'
    }))
  }
}

// An untouched poster can represent a fresh demo, but not a selection
// someone just made. Reserve up to half of the existing six parked slots
// for recent edits. The lab still saves the state of each evicted frame.
export function createMotionMemory(){
  const edited=new Set()
  function watch(doc,id){
    function remember(e){
      if(e.type==='keydown'&&['Tab','Escape','Shift','Control','Meta','Alt'].includes(e.key))return
      edited.delete(id)
      edited.add(id)
      if(edited.size>3)edited.delete(edited.values().next().value)
    }
    for(const type of ['pointerdown','keydown','click','input']){
      doc.addEventListener(type,remember,{capture:true,passive:true})
    }
  }
  function trim(parked){
    if(parked.size<=6)return
    let oldest
    for(const [card,slot] of parked){
      if(edited.has(card.dataset.id))continue
      if(card.hidden&&!slot.visible){slot.release();return}
      oldest??=slot
    }
    oldest?.release()
  }
  return {watch,trim,has:id=>edited.has(id)}
}

// Only remove the demo's outer paper in the gallery. The settings dialog
// and the downloadable examples keep their own self-contained surfaces.
export function prepareMotionScene(frame){
  const scene=frame.contentDocument?.querySelector('.demo')
  if(!scene)return
  Object.assign(scene.style,{backgroundColor:'transparent',borderColor:'transparent',boxShadow:'none'})
  // The tiles already clip their corners. Keep the outer clip off the
  // same pixel row at fractional gallery scales to avoid a thin seam.
  const mosaic=scene.querySelector('.mosaic .field')
  if(mosaic)mosaic.style.overflowClipMargin='2px'
  return scene
}

function styleMotionGrid(grid){
  // Reuse the preview loader's lifecycle, including frames restored on scroll.
  grid.addEventListener('load',event=>{
    if(event.target.matches('iframe[data-motion]'))prepareMotionScene(event.target)
  },true)
  for(const frame of grid.querySelectorAll('iframe[data-motion]'))prepareMotionScene(frame)
}

export function createBrowser(categories,entries,section){
  const dock=document.querySelector('#dock'), dockScroll=dock.querySelector('.dock-scroll')
  const isMotion=section==='Motion'
  if(isMotion)styleMotionGrid(document.getElementById('motions'))
  document.body.dataset.browser=section
  dock.setAttribute('aria-label',section+' categories')
  const main=document.querySelector('#main')
  const header=document.getElementById('site-header')
  main.before(dock)
  const buttons=categories.map(({id,label},i)=>{
    const b=document.createElement('button')
    b.type='button'
    b.dataset.go=i
    b.setAttribute('aria-label',label)
    b.innerHTML=svg(icons[id]||icons.layout)
    return b
  })
  // A single moving aperture reveals the white strokes exactly where the
  // circle crosses an icon. Only the original buttons can receive input.
  const marker=document.createElement('span')
  marker.className='dock-marker'
  marker.setAttribute('aria-hidden','true')
  marker.hidden=true
  const marks=buttons.map(b=>{
    const mark=document.createElement('span')
    mark.append(b.firstElementChild.cloneNode(true))
    return mark
  })
  const lens=document.createElement('span')
  lens.className='dock-lens'
  const strip=document.createElement('span')
  strip.className='dock-strip'
  strip.append(...marks)
  lens.append(strip)
  marker.append(lens)
  // Two sliding, rounded edges reveal a smaller or larger part of the same
  // row. Keep the native horizontal scroller inside both clips on phones.
  const shell=document.createElement('div')
  shell.className='dock-shell'
  const left=document.createElement('div')
  left.className='dock-left'
  const right=document.createElement('div')
  right.className='dock-right'
  dockScroll.before(shell)
  shell.append(left)
  left.append(right)
  right.append(dockScroll)
  const track=document.createElement('div')
  track.className='dock-track'
  dock.style.setProperty('--total',buttons.length)
  track.append(...buttons,marker)
  dockScroll.replaceChildren(track)
  const hint=categoryHint(dock,dockScroll,track)
  const calm=matchMedia('(prefers-reduced-motion:reduce)')
  let current,previousSlot=-1,visibleCount=0,alignment=0
  function align(animate){
    if(!current||dockScroll.scrollWidth<=dockScroll.clientWidth)return
    const x=current.offsetLeft,w=current.offsetWidth
    if(x<dockScroll.scrollLeft||x+w>dockScroll.scrollLeft+dockScroll.clientWidth){
      dockScroll.scrollTo({left:x+(w-dockScroll.clientWidth)/2,behavior:animate&&!calm.matches?'smooth':'instant'})
    }
  }
  function select(id,available){
    const next=buttons[categories.findIndex(c=>c.id===id)]
    if(isMotion&&visibleCount&&next===current)return
    if(isMotion)main.querySelector('.shelf').dataset.category=id||'results'
    const slide=!!current&&next!==current
    current=next
    buttons.forEach((b,i)=>{
      const hidden=!!available&&!available.has(categories[i].id)
      // Exiting icons are decorative while the edge passes over them.
      b.inert=b.hidden=hidden
      marks[i].classList.toggle('selected-glyph',b===current)
      b.classList.toggle('on',b===current)
      b.setAttribute('aria-pressed',String(b===current))
      b.tabIndex=-1
    })
    // Keep the mask's coordinate space independent of the animated width.
    const visible=buttons.filter(b=>!b.hidden)
    const slot=visible.indexOf(current)
    const resizing=visible.length!==visibleCount
    if(resizing){
      if(visibleCount){
        hint.hide()
        dock.style.setProperty('--resize-time',Math.abs(visibleCount-visible.length)>1?'410ms':'285ms')
        dock.classList.add('resizable')
      }
      visibleCount=visible.length
      dock.style.setProperty('--slots',visibleCount)
    }
    if(slot>=0&&slot!==previousSlot){
      const distance=Math.abs(slot-previousSlot)
      const duration=previousSlot<0?0:340+Math.min(distance,8)*25
      marker.style.setProperty('--travel',resizing&&previousSlot>=0?'var(--resize-time)':duration+'ms')
      marker.style.setProperty('--shift',100*((slot+.5)/buttons.length-.5)+'%')
    }
    previousSlot=slot
    marker.hidden=slot<0
    // One Tab stop, including while a search spans multiple categories.
    const entry=slot>=0?current:visible[0]
    if(entry)entry.tabIndex=0
    // Finish replacing the grid before reading the rail's new dimensions.
    cancelAnimationFrame(alignment)
    // A newly mounted rail starts at its first icon. The observer will
    // measure it after layout, without an extra pre-paint forced layout.
    if(slide||slot>0)alignment=requestAnimationFrame(()=>{hint.place();align(slide)})
  }
  const resize=visit.watch(new ResizeObserver(()=>{align(false);hint.place()}))
  resize.observe(dockScroll)
  dockScroll.addEventListener('keydown',e=>{
    const shown=buttons.filter(b=>!b.hidden)
    const i=shown.indexOf(e.target.closest('button'))
    if(i<0)return
    // Motion already handles horizontal keys and Home/End.
    const keys=isMotion?['ArrowDown','ArrowUp']:['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','End']
    if(!keys.includes(e.key))return
    e.preventDefault()
    const n=shown.length
    const next=e.key==='Home'?0:e.key==='End'?n-1:(i+(/Right|Down/.test(e.key)?1:-1)+n)%n
    shown[next].focus({preventScroll:true})
    shown[next].click()
  })
  // The dock is fixed. Use the grid in normal flow as the scroll destination.
  function categoryStart(){
    if(window.scrollY<=0)return 0
    const inset=header.offsetHeight+parseFloat(getComputedStyle(header).getPropertyValue('--kit-top'))
    const top=main.getBoundingClientRect().top+window.scrollY-inset
    return Math.max(0,Math.min(window.scrollY,Math.round(top)))
  }
  return {dockScroll,select,categoryStart}
}

// A single tooltip outside the horizontal scroller avoids clipped labels.
function categoryHint(dock,rail,track){
  const tip=document.createElement('span')
  tip.className='dock-hint'
  tip.setAttribute('aria-hidden','true')
  dock.append(tip)
  let target,timer
  function hide(){
    clearTimeout(timer)
    target=null
    tip.classList.remove('shown')
  }
  function place(){
    if(!target)return
    if(target.hidden){hide();return}
    const x=target.offsetLeft+target.offsetWidth/2-rail.scrollLeft
    // On a short row, the invisible part of the shell is not usable space.
    const width=Math.min(rail.clientWidth,track.offsetWidth)
    // Home/End can focus a button before the rail has scrolled it into view.
    if(x<0||x>width){tip.classList.remove('shown');return}
    const margin=tip.offsetWidth/2
    const left=Math.max(margin,Math.min(width-margin,x))
    tip.classList.add('shown')
    tip.style.setProperty('--hint-x',left+'px')
    tip.style.setProperty('--arrow',Math.max(12,Math.min(2*margin-12,margin+x-left))+'px')
  }
  function show(button){
    clearTimeout(timer)
    if(target===button&&tip.classList.contains('shown'))return
    target=button
    tip.textContent=button.getAttribute('aria-label')
    place()
  }
  rail.addEventListener('pointerover',e=>{
    const b=e.target.closest('button')
    if(b&&e.pointerType!=='touch')show(b)
  })
  rail.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')hide()})
  rail.addEventListener('focusin',e=>{if(e.target.matches('button:focus-visible'))show(e.target)})
  rail.addEventListener('focusout',hide)
  rail.addEventListener('keydown',e=>{if(e.key==='Escape')hide()})
  rail.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(!b||!e.detail)return
    show(b)
    if(e.pointerType==='touch'||!matchMedia('(hover:hover)').matches)timer=setTimeout(hide,1100)
  })
  rail.addEventListener('scroll',place,{passive:true})
  return {place,hide}
}
