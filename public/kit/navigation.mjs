import {beginVisit,viewport} from './visit.mjs'

// A full server document still works at every URL. Inside the library
// Firefox can keep the current surface, font and JS realm for the whole trip.
const route=/^\/(?:(?:catalog|motion|(?:ru\/)?docs(?:\/articles(?:\/[a-z0-9-]+)?)?)\/)?(?:index\.html)?$/
const entry=/^\/(?:catalog-(?:page|fast)|motion\/(?:section|fast)|articles\/(?:docs-enhancement|runtime)|kit\/home-[a-f0-9]+)\.mjs$/
const key=url=>url.pathname.replace(/\/index\.html$/,'/').replace(/^\/ru\/docs\//,'/docs/')
const root=document.documentElement
const cache=new Map()
const hinted=new Set([...document.querySelectorAll('link[rel="modulepreload"]')].map(link=>link.href))
const attached=new Map()
const metadata='meta[name="description"],meta[name="robots"],meta[property^="og:"],meta[name^="twitter:"],link[rel="canonical"],link[rel="alternate"]'
const styles='link[rel="stylesheet"],style:not([data-kit-font])'
const typeface=document.querySelector('style[data-kit-font]')
let current=new URL(location.href),serial=0,preparing=null,scrollTimer

function internal(url){
  return url.origin===location.origin&&route.test(url.pathname)
}
function destination(event){
  const a=event.target.closest?.('a[href]')
  if(!a||a.hasAttribute('download')||(a.target&&a.target!=='_self')||
    a.closest('[hreflang],[data-language],[contenteditable=true]'))return
  const url=new URL(a.href,location.href)
  if(!internal(url)||url.username||url.password)return
  if(url.pathname===location.pathname&&(url.hash||a.getAttribute('href').startsWith('#')))return
  return url
}
function fullURL(node,base){
  return new URL(node.getAttribute('href')||node.getAttribute('src'),base).href
}
function styleKey(node,base){
  return node.tagName==='LINK'?fullURL(node,base):node.textContent
}
// Use an inactive media query while a sheet loads. Never apply the new
// section's selectors to the old page. Keep cascade order stable.
function styleGroup(doc,base){
  const nodes=[...doc.head.querySelectorAll(styles)]
  const id=JSON.stringify(nodes.map(node=>styleKey(node,base)))
  if(attached.has(id))return attached.get(id)
  const ready=[]
  const sheets=nodes.map(node=>{
    const sheet=doc===document?node:document.importNode(node,true)
    if(sheet.tagName==='LINK')sheet.href=fullURL(node,base)
    if(doc!==document){
      sheet.media='not all'
      if(sheet.tagName==='LINK')ready.push(new Promise((ok,fail)=>{
        sheet.onload=ok
        sheet.onerror=()=>fail(Error('Could not prepare '+sheet.href))
      }))
      document.head.insertBefore(sheet,typeface)
    }
    return sheet
  })
  const group={sheets,ready:Promise.all(ready).catch(error=>{
    attached.delete(id)
    for(const sheet of sheets)sheet.remove()
    throw error
  })}
  attached.set(id,group)
  return group
}
let active=styleGroup(document,current)
function activate(next){
  if(next===active)return
  for(const sheet of active.sheets)sheet.media='not all'
  for(const sheet of next.sheets)sheet.media='all'
  active=next
}
async function prepare(url){
  const response=await fetch(url,{mode:'same-origin',redirect:'error'})
  if(!response.ok||!response.headers.get('content-type')?.includes('text/html'))throw Error('Unavailable section')
  const doc=new DOMParser().parseFromString(await response.text(),'text/html')
  const script=doc.head.querySelector('script[data-kit-entrypoint]:not([data-kit-early])')
  if(!script)throw Error('Missing section')
  const src=new URL(script.getAttribute('src'),url)
  if(src.origin!==location.origin||!entry.test(src.pathname))throw Error('Invalid section')
  // A parsed document doesn't run its preload scanner. Start the same
  // static module graph here so touch navigation avoids serial round trips.
  if(url.pathname==='/catalog/'||url.pathname==='/motion/'){
    for(const hint of doc.head.querySelectorAll('link[rel="modulepreload"]')){
      if(hint.media&&!matchMedia(hint.media).matches)continue
      const target=new URL(hint.getAttribute('href'),url)
      if(target.origin!==location.origin||target.href===src.href||hinted.has(target.href))continue
      const link=document.createElement('link')
      link.rel='modulepreload'
      link.href=target.href
      hinted.add(target.href)
      document.head.append(link)
    }
  }
  const group=styleGroup(doc,url)
  for(const node of doc.body.querySelectorAll('script'))node.remove()
  // Resolve against the destination before importing. The displayed view
  // still owns location.href until the last preparation step is done.
  for(const node of doc.body.querySelectorAll('img[src],iframe[src]')){
    if(!node.getAttribute('src').startsWith('data:'))node.setAttribute('src',fullURL(node,url))
  }
  const slots=viewportSlots()
  // Import code, decode the visible stills and fetch CSS concurrently.
  // Keep the actual decoded image nodes for the swap, including in Firefox.
  const view={doc,group,slots}
  const module=import(src.href)
  view.fresh=prepareBody(view)
  const [{mount,warmCatalog}]=await Promise.all([module,group.ready,view.fresh,
    warmPreviews(doc,url,slots.catalog,module)])
  view.mount=mount
  view.warmCatalog=warmCatalog
  return view
}
// Estimate only the fetch budget while the incoming page is detached.
// Each mounted gallery measures the actual first screen before drawing.
function viewportSlots(){
  const {width:innerWidth,height:innerHeight}=viewport
  const columns=innerWidth<=680?1:innerWidth<=1150?2:3
  return {
    catalog:columns*Math.max(1,Math.ceil((innerHeight-204)/228)),
    layout:columns===1 ? Math.max(2,Math.ceil((innerHeight-106)/Math.max(354,Math.min(380,innerWidth))))
                       : Math.max(6,columns*Math.ceil((innerHeight-80)/350))
  }
}
async function warmPreviews(doc,url,slots,module){
  if(url.pathname==='/catalog/'&&!url.search){
    if(doc.querySelector('script[src$="catalog-fast.mjs"]'))return (await module).warmCatalog(slots)
    const rows=import('/site-preview-data.js').then(({loadPreview})=>
      Promise.all(['copy','download','like'].map(id=>loadPreview(id))))
    // Three of the opening slots are the curated samples above.
    const buttons=import('/glass-more/data.mjs').then(({components})=>{
      const count=Math.max(3,slots-3)
      return Promise.all(components.filter(item=>item.category==='buttons').slice(0,count)
        .map(item=>import('/packages/'+item.id+'/buttons.js')))
    })
    await Promise.all([rows,buttons])
  }else if(url.pathname.includes('/articles/')){
    await Promise.all([...doc.querySelectorAll('[data-glass-component]')].map(host=>
      import('/packages/'+host.dataset.glassComponent+'/buttons.js')))
  }
}
// Decode the *actual* image elements that will be displayed. In Firefox
// decoding a separate Image with the same URL still leaves one blank frame.
async function prepareBody(view){
  const body=document.importNode(view.doc.body,true)
  const grid=body.querySelector('#motions')
  if(grid?.firstElementChild){
    // Use the minimum row height to cover partial rows as well. Decode
    // only the active Layout, never frames or images from hidden groups.
    const count=view.slots.layout
    if(count>grid.childElementCount){
      const {extendLayout}=await import('./motion-start.mjs')
      extendLayout(grid,count)
    }
  }
  const images=grid?[...grid.querySelectorAll('img.motion-poster')].slice(0,view.slots.layout):[...body.querySelectorAll('img')].slice(0,6)
  let logo
  if(!body.hasAttribute('data-paper')){
    logo=new Image()
    logo.src='/favicon.svg'
    images.push(logo)
  }
  await Promise.all(images.map(img=>{
    img.loading='eager'
    return img.decode().catch(()=>{})
  }))
  return {body,logo}
}
async function prepared(url){
  const id=url.pathname+url.search
  let pending=cache.get(id)
  if(pending)cache.delete(id)
  else pending=prepare(url).catch(error=>{
    if(cache.get(id)===pending)cache.delete(id)
    throw error
  })
  cache.set(id,pending)
  if(cache.size>7)cache.delete(cache.keys().next().value)
  const view=await pending
  const slots=viewportSlots()
  // The window may have grown between idle warm-up and the actual click.
  if(url.pathname==='/catalog/'&&slots.catalog>view.slots.catalog){
    await warmPreviews(view.doc,url,slots.catalog,view)
    view.slots.catalog=slots.catalog
  }
  if(url.pathname==='/motion/'&&slots.layout>view.slots.layout){
    view.slots.layout=slots.layout
    view.fresh=null
  }
  const fresh=view.fresh??=prepareBody(view)
  const {body,logo}=await fresh
  return {view,body,logo}
}
function prime(event){
  const url=destination(event)
  if(url&&url.href!==location.href&&url.href!==preparing&&!navigator.connection?.saveData)prepared(url).catch(()=>{})
}
function remember(){
  clearTimeout(scrollTimer)
  if(current.pathname===location.pathname&&history.state?.slY!==scrollY){
    history.replaceState({...history.state,slY:scrollY},'')
  }
}
// Reuse the departing landing itself for the brief wipe. Its styles and
// IDs stay outside the live catalog. No screen capture or cloned controls.
function keepLanding(url,restoring){
  const home=document.body
  if(restoring||url.pathname!=='/catalog/'||url.search||url.hash||
     !home.hasAttribute('data-paper')||document.hidden||
     !CSS.supports('mask-image','linear-gradient(#000,transparent)')||
     matchMedia('(prefers-reduced-motion:reduce)').matches)return
  const content=document.createElement('div')
  content.className='leaving-home'
  content.inert=true
  content.setAttribute('aria-hidden','true')
  const shadow=content.attachShadow({mode:'closed'})
  for(const sheet of active.sheets){
    if(sheet.tagName==='STYLE')shadow.append(sheet.cloneNode(true))
  }
  const box=home.getBoundingClientRect()
  content.style.left=box.left+'px'
  content.style.width=box.width+'px'
  return ()=>{
    home.style.top=box.top+'px'
    shadow.append(home)
    document.body.append(content)
    // Match the original home exit without navigating away or leaving
    // the reader waiting in front of an empty document.
    const scene=home.querySelector('.stage main')
    scene?.animate([
      {transform:'translateY(0) scale(1)',opacity:1},
      {transform:'translateY(16vh) scale(.78)',opacity:0}
    ],{duration:420,easing:'cubic-bezier(.6,0,.85,.3)',fill:'forwards'})
    content.addEventListener('animationend',()=>content.remove(),{once:true})
  }
}

function applyDocument(doc,body,group,url){
  for(const attribute of [...root.attributes])root.removeAttribute(attribute.name)
  for(const {name,value} of doc.documentElement.attributes)root.setAttribute(name,value)
  document.title=doc.title
  for(const node of document.head.querySelectorAll(metadata+',link[rel="modulepreload"],link[rel="preload"],script[src]'))node.remove()
  for(const node of doc.head.querySelectorAll(metadata)){
    const item=document.importNode(node,true)
    if(item.tagName==='LINK')item.href=fullURL(node,url)
    document.head.append(item)
  }
  activate(group)
  document.body.replaceWith(body)
}

export async function openSection(target,restoring=false,focusRail=false){
  const url=new URL(target,location.href)
  if(!internal(url)){location.assign(url.href);return}
  const mine=++serial
  preparing=url.href
  try{
    const {view,body,logo}=await prepared(url)
    const {doc,group,mount}=view
    if(mine!==serial)return
    const prev=restoring?current.href:location.href
    const top=restoring?history.state?.slY:0
    view.fresh=null
    const depart=keepLanding(url,restoring)
    if(!restoring)remember()
    const atTop=!scrollY&&!scrollX
    document.dispatchEvent(new Event('sl-view-leave'))
    const next=beginVisit(prev,restoring)
    if(!restoring)history.pushState({slY:0},'',url)
    current=url
    history.scrollRestoration='manual'
    applyDocument(doc,body,group,url)
    depart?.()
    if(restoring)root.dataset.restored=''
    if(!atTop)scrollTo({top:0,left:0,behavior:'instant'})
    next.logo=logo
    const setup=mount(next)
    if(restoring&&Number.isFinite(top))scrollTo({top,behavior:'instant'})
    else if(url.hash){
      let id=url.hash.slice(1)
      try{id=decodeURIComponent(id)}catch{}
      document.getElementById(id)?.scrollIntoView({behavior:'instant'})
    }
    next.show()
    if(focusRail)document.querySelector('.library-rail [aria-current="page"]')?.focus({preventScroll:true})
    document.dispatchEvent(new Event('sl-view-ready'))
    await setup
  }catch(error){
    if(mine!==serial)return
    console.error('Library navigation failed',error)
    // Preserve a usable native path even if the local server was restarted.
    if(restoring||location.href===url.href)location.replace(url)
    else location.assign(url)
  }finally{
    if(mine===serial)preparing=null
  }
}

history.scrollRestoration='manual'
// Warm only the single primary landing action. Search, secondary
// destinations and article demos are fetched on explicit interest.
if(location.pathname==='/'&&!navigator.connection?.saveData){
  const warm=()=>{
    if(document.hidden||preparing||location.pathname!=='/')return
    const link=document.querySelector('.actions .components-link')
    if(link)prepared(new URL(link.href)).catch(()=>{})
  }
  // On touch there is no pointer hover before the primary action.
  // A deferred script already has the parsed link at this point.
  if(matchMedia('(pointer:coarse)').matches&&!/2g|3g/.test(navigator.connection?.effectiveType))warm()
  else if(window.requestIdleCallback)requestIdleCallback(warm,{timeout:1400})
  else setTimeout(warm,500)
}
// Phones have no hover lead time. Prime the adjacent view once, only
// after the visible gallery can be used and only on an unrestricted link.
let spare=0
function adjacent(){
  clearTimeout(spare)
  const net=navigator.connection
  if(!matchMedia('(max-width:680px) and (pointer:coarse)').matches||
      net?.saveData||/2g|3g/.test(net?.effectiveType))return
  const here=location.pathname
  if(here!=='/catalog/'||location.search||cache.has('/motion/'))return
  spare=setTimeout(()=>{
    if(document.hidden||preparing||location.pathname!==here||scrollY>0||cache.has('/motion/'))return
    prepared(new URL('/motion/',location.href)).catch(()=>{})
  },60)
}
addEventListener('load',adjacent,{once:true})
document.addEventListener('sl-view-ready',adjacent)
document.addEventListener('pointerdown',prime,{passive:true})
document.addEventListener('pointerover',prime,{passive:true})
document.addEventListener('focusin',prime)
document.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button||event.altKey||event.shiftKey||event.metaKey||event.ctrlKey)return
  const url=destination(event)
  if(url){
    event.preventDefault()
    if(url.href===location.href&&current.pathname===url.pathname){
      ++serial
      preparing=null
      if(scrollY)scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
      return
    }
    if(preparing!==url.href)openSection(url,false,event.detail===0&&!!event.target.closest('.library-rail'))
  }
})
addEventListener('scroll',()=>{
  clearTimeout(scrollTimer)
  if(current.pathname===location.pathname)scrollTimer=setTimeout(remember,120)
},{passive:true})
document.addEventListener('sl-languagecommit',()=>{current=new URL(location.href)})
addEventListener('popstate',event=>{
  clearTimeout(scrollTimer)
  const url=new URL(location.href)
  if(key(current)===key(url)){
    serial++
    preparing=null
    current=url
    return
  }
  event.stopImmediatePropagation()
  openSection(url,true)
},{capture:true})
