import {visit} from './visit.mjs'
import {openGuide,typewriter} from './reading-motion.mjs'
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const ru=()=>document.documentElement.lang==='ru'

// Keep a section chosen in the outline at the same height when changing
// language. Else follow the paragraph, step or format row being read.
export function readingAnchor(root){
  if(scrollY<12)return
  const section=location.hash&&document.getElementById(location.hash.slice(1))
  if(section&&root.contains(section)){
    const top=section.getBoundingClientRect().top
    if(top>=-1&&top<100)return section
  }
  const line=innerHeight*.35
  let best,nearest=Infinity
  for(const el of root.querySelectorAll('main :is(h1,h2,h3,p,pre,.article-list>a,.steps li,.formats>div)')){
    const r=el.getBoundingClientRect()
    if(!r.height||r.bottom<=0||r.top>=innerHeight)continue
    const distance=Math.max(r.top-line,line-r.bottom,0)
    if(distance<nearest){best=el;nearest=distance}
    if(distance===0)break
  }
  return best
}

export function setupGuide(ways){
  const $=s=>document.querySelector(s)
  const tabs=$('#agent .tabs'),buttons=[...tabs.querySelectorAll('[data-t]')]
  const copy=$('#copy'),copyText=$('#copyText'),download=$('#download-zip')
  const cmd=$('#cmd'),commands=$('#cmdBox'),zip=$('#zipBox')
  const typing=typewriter(cmd)
  const plate=tabs.querySelector('.tab-plate')
  let current,resetTimer,serial=0,slide
  function label(){
    const title=ru()?{copy:'Копировать',done:'Скопировано',fail:'Не удалось'}:{copy:'Copy',done:'Copied',fail:'Copy failed'}
    copyText.textContent=title[copy.dataset.state||'copy']
    $('#note').textContent=current==='zip'?
      (ru()?'Для обновления плагина скачайте архив заново.':ways.zip.note):
      (ru()?'В Windows PowerShell 5 уберите && и запускайте команды по одной.':
        'In Windows PowerShell 5, remove && and run the commands separately.')
  }
  function reset(){
    clearTimeout(resetTimer)
    delete copy.dataset.state
    label()
  }
  function position(){
    const active=tabs.querySelector('[aria-selected="true"]')
    plate.style.width=active.offsetWidth+'px'
    plate.style.transform='translateX('+active.offsetLeft+'px)'
  }
  function select(name){
    if(current===name)return
    typing.stop()
    const animate=current&&!reduced.matches&&!document.documentElement.hasAttribute('data-resuming')
    current=name
    ++serial
    for(const b of buttons){
      const on=b.dataset.t===name
      b.setAttribute('aria-selected',String(on))
      b.tabIndex=on?0:-1
    }
    const code=ways[name].cmd
    commands.hidden=copy.hidden=!code
    zip.hidden=download.hidden=!!code
    if(code){
      // Both commands appear atomically. Preserve the original shell command
      // for copying and keep the second prompt out of the selection.
      commands.setAttribute('aria-labelledby','tab-'+name)
      const lines=code.split(' && ')
      cmd.replaceChildren(...lines.map((line,i)=>{
        const text=document.createElement('span')
        const arg=document.createElement('span')
        const split=line.lastIndexOf(' ')+1
        arg.className='argument'
        arg.textContent=line.slice(split)
        text.append(line.slice(0,split),arg,i<lines.length-1?' &&\n':'')
        return text
      }))
    }
    slide?.cancel()
    const panel=code?commands:zip
    if(animate&&code)typing.play()
    if(animate&&!code)slide=panel.animate([{opacity:.2,transform:'translateY(8px)'},{opacity:1,transform:'none'}],
      {duration:340,easing:'cubic-bezier(.22,.72,.18,1)'})
    reset()
    position()
  }
  tabs.addEventListener('click',e=>{
    const b=e.target.closest('[data-t]')
    if(b)select(b.dataset.t)
  })
  tabs.addEventListener('keydown',e=>{
    const i=buttons.indexOf(e.target)
    if(i<0)return
    const n=buttons.length
    const to={Home:0,End:n-1,ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n}[e.key]
    if(!Number.isInteger(to))return
    e.preventDefault()
    buttons[to].focus({preventScroll:true})
    select(buttons[to].dataset.t)
  })
  copy.addEventListener('click',async()=>{
    typing.stop()
    const run=++serial
    clearTimeout(resetTimer)
    let status='done'
    try{await navigator.clipboard.writeText(ways[current].cmd)}
    catch{status='fail'}
    if(run!==serial)return
    copy.dataset.state=status
    if(status==='done')document.dispatchEvent(new Event('guide-copied'))
    label()
    resetTimer=setTimeout(reset,1700)
  })
  select('claude')
  requestAnimationFrame(()=>tabs.classList.add('ready'))
  visit.watch(new ResizeObserver(position)).observe(tabs)
  visit.leave(()=>{clearTimeout(resetTimer);slide?.cancel()})
  visit.on(document,'sl-languagechange',()=>{label();position()})
  // Both messages occupy their final height even before the second is shown.
  $('.chat .reply').hidden=false
  typing.start()
}

// Use the top layer so a long article outline can scroll without clipping
// the menu. Keep real links for modified clicks, history and no-script use.
function mountLanguages(rail,closeOutline){
  const box=rail.querySelector('.guide-language')
  const button=box?.querySelector('.language-button')
  const panel=box?.querySelector('.language')
  if(!button||!panel?.showPopover)return
  const items=Array.from(panel.querySelectorAll('a[data-language]'))
  const open=()=>panel.matches(':popover-open')
  function close(){
    if(open())panel.hidePopover()
  }
  function position(){
    const r=button.getBoundingClientRect()
    const w=Math.min(innerWidth-20,Math.max(182,r.width))
    const left=r.left>innerWidth/2?r.right-w:r.left
    panel.style.setProperty('--picker-width',w+'px')
    const h=panel.offsetHeight||94
    const above=r.bottom+h+14>innerHeight&&r.top>innerHeight-r.bottom
    panel.style.left=Math.max(10,Math.min(innerWidth-w-10,left))+'px'
    panel.style.top=Math.max(8,Math.min(innerHeight-h-8,above?r.top-h-7:r.bottom+7))+'px'
    panel.style.setProperty('--picker-offset',above?'5px':'-5px')
    panel.style.transformOrigin=above?'center bottom':'center top'
  }
  panel.addEventListener('beforetoggle',event=>{
    const opening=event.newState==='open'
    button.setAttribute('aria-expanded',String(opening))
    if(!opening)return
    closeOutline()
    position()
    requestAnimationFrame(()=>{if(open())position()})
  })
  box.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||!items.length)return
    const index=items.indexOf(event.target)
    const key=event.key
    if(!['ArrowDown','ArrowUp','Home','End'].includes(key))return
    if(!open()&&(key==='Home'||key==='End'))return
    event.preventDefault()
    if(!open())panel.showPopover()
    const last=items.length-1
    const next=key==='Home'?0:key==='End'?last:key==='ArrowDown'?
      (index+1)%items.length:(index<=0?last:index-1)
    items[next].focus({preventScroll:true})
  })
  panel.addEventListener('click',event=>{
    if(!event.target.closest('a')||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
    close()
    button.focus({preventScroll:true})
  })
  box.addEventListener('focusout',event=>{
    if(event.relatedTarget&&!box.contains(event.relatedTarget))close()
  })
  for(const event of ['resize','pagehide','scroll'])visit.on(window,event,close,{passive:true})
  rail.addEventListener('scroll',close,{passive:true})
}

export function mountGuideMenu(){
  visit.ready(openGuide)
  const menu=document.querySelector('.guide-menu'),rail=menu?.closest('.guide-rail')
  if(!rail)return
  const narrow=matchMedia('(max-width:900px)')
  const close=()=>menu.setAttribute('aria-expanded','false')
  const open=()=>menu.getAttribute('aria-expanded')==='true'
  mountLanguages(rail,close)
  menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',String(!open())))
  visit.on(document,'click',event=>{
    if(open()&&(!rail.contains(event.target)||event.target.closest('a')))close()
  })
  rail.addEventListener('focusout',event=>{
    if(open()&&!rail.contains(event.relatedTarget))close()
  })
  visit.on(document,'keydown',e=>{
    if(e.key==='Escape'&&open()){
      close()
      menu.focus({preventScroll:true})
    }
  })
  visit.on(narrow,'change',close)
  // On a phone, transfer focus when the outline closes around a chosen link.
  rail.querySelector('.toc').addEventListener('click',event=>{
    const a=event.target.closest('a[href^="#"]')
    if(!a||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
    const target=document.getElementById(a.hash.slice(1))
    if(!open()||!target)return
    target.setAttribute('tabindex','-1')
    target.focus({preventScroll:true})
  })
}
