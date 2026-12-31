import {visit} from './visit.mjs'
import {openPage} from './entry.mjs'
import {mountLui} from './lui.mjs'
import {destinations,symbol} from './destinations.mjs'

// Shared by the catalog, Motion and every reading page. Only the center
// column is optional. The search box never depends on the width of a label.
export function enhanceHeader(header,current){
  const form=header.querySelector('#finder')
  const brand=header.querySelector('.brand')
  const logo=visit.logo||new Image()
  if(!logo.src)logo.src='/favicon.svg'
  logo.width=34;logo.height=34;logo.alt=''
  brand.prepend(logo)
  const docs=header.querySelector('.sec-link')
  docs.setAttribute('aria-label','Docs & plugin setup')
  if(current==='Docs')docs.setAttribute('aria-current','page')
  docs.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5Q7 2 2 4.5v15Q7 17 12 20q5-3 10-.5v-15Q17 2 12 5v15"/><path class="book-page" d="M12 5.5q3-2.7 8-2.7v14.5q-4 0-8 2.7Z"/></svg><span aria-hidden="true">Docs &amp; plugin setup</span>'
  const tools=header.querySelector('.tg-slot')
  tools.prepend(docs,tools.querySelector('.tg-gh'))
  const slot=document.createElement('div')
  slot.className='brand-slot'
  const rail=header.querySelector('.sections')
  slot.append(brand)
  header.prepend(slot,rail)
  header.append(tools)
  if(current==='Docs')rail.remove()
  else setupSections(rail,current)
  header.toggleAttribute('data-searchless',!form)
  if(form)enhanceFinder(header,form,current)
  visit.ready(()=>{
    openPage()
    mountLui()
  })
}

// The same links sit beside the grid on wide screens and in the first
// header row on phones. Names are always available to assistive technology.
function setupSections(nav,current){
  nav.className='library-rail'
  nav.setAttribute('aria-label','Library sections')
  nav.innerHTML='<div class="rail-links">'+destinations.map(d=>
    '<a href="'+d.path+'" data-view="'+d.id+'" aria-label="'+d.name+'"'+
      (current===d.name?' aria-current="page"':'')+'>'+
      (current===d.name?'<i class="rail-selection" aria-hidden="true"></i>':'')+
      symbol(d)+'<span class="rail-hint" aria-hidden="true">'+d.name+'</span></a>'
  ).join('')+'</div>'
  const links=Array.from(nav.querySelectorAll('a'))
  function dismiss(){nav.setAttribute('data-dismissed','')}
  function allow(){nav.removeAttribute('data-dismissed')}
  for(const link of links){
    link.addEventListener('pointerenter',allow)
    link.addEventListener('focus',allow)
    link.addEventListener('click',dismiss)
  }
  nav.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return
    const i=links.indexOf(event.target)
    if(i<0)return
    const last=links.length-1
    let next
    switch(event.key){
      case 'Home': next=0; break
      case 'End': next=last; break
      case 'ArrowDown': case 'ArrowRight': next=i===last?0:i+1; break
      case 'ArrowUp': case 'ArrowLeft': next=i===0?last:i-1; break
      default: return
    }
    event.preventDefault()
    links[next].focus({preventScroll:true})
  })
  visit.on(document,'keydown',event=>{
    if(event.key==='Escape'&&nav.matches(':hover,:focus-within'))dismiss()
  })
}

// Only a searchable section mounts the field, listeners and slash shortcut.
function enhanceFinder(header,form,current){
  const q=form.querySelector('#q')
  const finderSlot=document.createElement('div')
  finderSlot.className='finder-slot'
  form.replaceWith(finderSlot)
  finderSlot.append(form)
  floatSearch(header)
  form.querySelector('.sl-field__leading').classList.replace('sl-field__leading','finder-lens')
  form.querySelector('.sl-field__label').textContent=current==='Motion'?'Search animations':'Search components'
  q.setAttribute('aria-keyshortcuts','/')
  if(current!=='Components'){
    visit.on(document,'keydown',e=>{
      if(document.querySelector('dialog[open]')||e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return
      if(e.key==='Escape'&&e.target===q){q.blur();return}
      if(e.key!=='/'||e.target.isContentEditable||e.target.closest('input,textarea,select'))return
      e.preventDefault();q.focus();q.select()
    })
  }
}

// A scroll changes the surface around the same centered input.
function floatSearch(header){
  let floating=false
  function update(){
    const next=window.scrollY>(floating?8:36)
    if(next===floating)return
    floating=next
    header.classList.toggle('floating',next)
  }
  visit.on(window,'scroll',update,{passive:true})
  visit.on(window,'pageshow',update)
  // The new page starts at the top. On reload position.mjs can restore
  // a scroll offset. Read it with the other completed header measurements.
  visit.ready(update)
}
