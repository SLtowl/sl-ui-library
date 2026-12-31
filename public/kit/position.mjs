// Save one reading position in this tab, once on exit. Leave link navigation,
// fragments and the browser's back/forward cache to the browser.
const root=document.documentElement
const key='sl-review-place-v1'
const route=()=>location.pathname+location.search+location.hash
const reload=performance.getEntriesByType('navigation')[0]?.type==='reload'
const $=s=>document.querySelector(s)
function snapshot(){
  const y=scrollY
  const page={route:route(),y,width:innerWidth,height:root.scrollHeight,
    end:y>0&&Math.abs(y+innerHeight-root.scrollHeight)<2}
  // An anchor helps on a differently sized screen. Never store form values,
  // pasted samples, clipboard contents or even the text of a heading.
  if(y>0){
    const list=$('#reading')?.querySelectorAll('section[id]')||
      document.querySelectorAll('#main .card[data-id]:not([hidden])')
    const line=Math.min(innerHeight*.35,260)
    for(const item of list){
      const r=item.getBoundingClientRect()
      if(r.height&&r.bottom>line){
        page.anchor={id:item.dataset.id||item.id,top:r.top}
        break
      }
    }
  }
  page.agent=$('#agent [data-t][aria-selected=true]')?.dataset.t
  if($('#reading [data-demo] [data-tab="code"][aria-selected=true]')){
    page.articleCode=true
    page.articleComponent=$('#reading [data-component-tab][aria-selected=true]')?.dataset.componentTab
  }
  const sheet=$('#sheet[open]')
  if(sheet?.dataset.id){
    page.sheet={id:sheet.dataset.id,settings:sheet.classList.contains('adjusting'),
      file:$('#sheet-tabs [aria-selected=true]')?.dataset.file,
      offset:sheet.scrollTop,code:$('#sheet-code')?.scrollTop,left:$('#sheet-code')?.scrollLeft,
      panel:sheet.querySelector('.adjust-panel')?.scrollTop}
  }
  return page
}
let storage
function read(){
  let saved=history.state?.slPlace
  try{
    const tab=sessionStorage
    const entry=tab.getItem(key)
    // Consume this tab's previous snapshot. Some privacy modes allow
    // reading sessionStorage but reject even a one-byte write.
    tab.setItem(key,'0')
    tab.removeItem(key)
    storage=tab
    if(entry)saved=JSON.parse(entry)
  }catch{}
  if(reload&&saved?.route===route()&&Number.isFinite(saved.y))return saved
}
const page=read()
function save(){
  const place=snapshot()
  if(storage){
    try{storage.setItem(key,JSON.stringify(place));return}catch{}
  }
  try{history.replaceState({...history.state,slPlace:place},'')}catch{}
}
addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
if(!storage){
  // Replacing history at pagehide can be too late for the upcoming reload.
  // Only browsers without session storage need a debounced local fallback.
  let pending
  const later=()=>{clearTimeout(pending);pending=setTimeout(save,85)}
  for(const type of ['scroll','click','keyup','close']){
    document.addEventListener(type,later,{capture:true,passive:true})
  }
  addEventListener('pagehide',()=>clearTimeout(pending))
}

// Avoid replaying a sheet's opening animation while restoring it.
// Abort immediately if the user scrolls or starts another interaction.
if(page&&(page.y>0||location.hash||page.sheet||page.articleCode||page.agent&&page.agent!=='claude')){
  const old=history.scrollRestoration
  history.scrollRestoration='manual'
  // The page should keep skipping its entrance after the temporary
  // scroll guard lifts. Otherwise the landing animation starts one frame late.
  root.dataset.restored=''
  root.dataset.resuming=''
  // The article runtime loads its live demos asynchronously. Restore
  // the original pair of tab panels before it measures those examples.
  if(page.articleCode&&$('#reading [data-demo] #code-panel')){
    function choose(selector,key,value){
      const tabs=[...document.querySelectorAll('#reading [data-demo] '+selector)]
      if(!tabs.some(button=>button.dataset[key]===value))return
      for(const button of tabs){
        const selected=button.dataset[key]===value
        button.setAttribute('aria-selected',String(selected))
        button.tabIndex=selected?0:-1
        const panel=document.getElementById(button.getAttribute('aria-controls'))
        if(panel)panel.hidden=!selected
      }
    }
    choose('[data-tab]','tab','code')
    if(page.articleComponent)choose('[data-component-tab]','componentTab',page.articleComponent)
  }
  const controller=new AbortController()
  const {signal}=controller
  let observer,timer,frame=0
  function finish(){
    if(signal.aborted)return
    controller.abort()
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    observer?.disconnect()
    history.scrollRestoration=old
    delete root.dataset.resuming
  }
  for(const type of ['wheel','touchstart','pointerdown','keydown']){
    addEventListener(type,e=>{if(e.isTrusted)finish()},{passive:true,capture:true,signal})
  }
  function place(){
    if(signal.aborted)return
    const {anchor}=page
    let top=page.end?root.scrollHeight-innerHeight:page.y
    if(anchor&&!page.end&&(page.width!==innerWidth||page.height!==root.scrollHeight)){
      const el=$('#reading')?document.getElementById(anchor.id):
        $('#main .card[data-id="'+CSS.escape(anchor.id)+'"]:not([hidden])')
      if(el)top=scrollY+el.getBoundingClientRect().top-anchor.top
    }
    if(Math.abs(scrollY-top)>.5)scrollTo({top,behavior:'instant'})
  }
  // A restored Motion grid can be ready before its editor.
  document.addEventListener('sl-grid-resume',place,{once:true,signal})
  // The source viewer enables Copy only after painting the selected file
  // and resetting its scroll. A slow request can outlive the page restore.
  function restoreSource(dialog,tab,saved){
    const code=$('#sheet-code'),copy=$('#sheet-copy')
    if(!code||!copy)return
    const pending=new MutationObserver(restore)
    function stop(){
      pending.disconnect()
      dialog.removeEventListener('close',stop)
    }
    function restore(){
      if(!dialog.open||tab.getAttribute('aria-selected')!=='true')return stop()
      if(copy.disabled)return
      stop()
      code.scrollTo({top:saved.code,left:saved.left,behavior:'instant'})
    }
    dialog.addEventListener('close',stop,{once:true})
    pending.observe(copy,{attributes:true,attributeFilter:['disabled']})
    pending.observe(tab,{attributes:true,attributeFilter:['aria-selected']})
    restore()
  }
  function openSheet(){
    const saved=page.sheet
    if(!saved)return
    const dialog=$('#sheet')
    if(!dialog)return
    // Components handles its public ?open= URL. Motion restores its own viewer.
    if(!dialog.open&&$('#motions')){
      document.dispatchEvent(new CustomEvent('sl-restore-motion',{detail:saved}))
    }
    if(!dialog.open||dialog.dataset.id!==saved.id)return
    if(!saved.settings&&saved.file){
      const tab=$('#sheet-tabs [data-file="'+CSS.escape(saved.file)+'"]')
      if(tab?.getAttribute('aria-selected')==='false')tab.click()
      if(tab&&(saved.code||saved.left))restoreSource(dialog,tab,saved)
    }
    const panel=dialog.querySelector('.adjust-panel')
    function positionPanel(){
      dialog.scrollTop=saved.offset
      if(panel&&saved.panel)panel.scrollTop=saved.panel
    }
    positionPanel()
    if(saved.offset||saved.panel)document.fonts.ready.then(()=>{if(!signal.aborted)positionPanel()})
  }
  addEventListener('DOMContentLoaded',()=>{
    if(page.agent){
      const tab=$('#agent [data-t="'+CSS.escape(page.agent)+'"]')
      if(tab?.getAttribute('aria-selected')==='false')tab.click()
    }
    place()
    openSheet()
    // The lightweight catalog can paint before its optional source viewer
    // or search index is ready. Restore a deferred tab only on this visit.
    if(location.pathname==='/catalog/'&&!$('#sheet[open]')&&
        (page.sheet||!$('#main .card'))){
      document.addEventListener('sl-catalog-ready',()=>{
        place()
        openSheet()
        if(!page.sheet)document.fonts.ready.then(()=>{place();finish()})
      },{once:true,signal})
    }
    timer=setTimeout(finish,2400)
    const main=$('#reading')||$('#main')||$('main')
    if(main){
      observer=new ResizeObserver(place)
      observer.observe(main)
    }
  },{once:true,signal})
  addEventListener('pageshow',()=>{
    place()
    frame=requestAnimationFrame(()=>{
      place()
      // End the layout guard promptly. A lazy source load may still be in flight.
      delete root.dataset.resuming
      if(!page.sheet&&(location.pathname!=='/catalog/'||$('#main .card'))){
        document.fonts.ready.then(()=>{place();finish()})
      }
    })
  },{once:true,signal})
  addEventListener('pagehide',finish,{once:true,signal})
  document.addEventListener('sl-view-leave',finish,{once:true,signal})
}
