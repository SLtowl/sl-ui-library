import {controls,optionsFor,curves,speeds,directions,boundedText,durationRange} from './library.mjs'

export function createStudio(){
const values = new Map()
function get(id){
  if (!values.has(id)) values.set(id,optionsFor(id))
  return values.get(id)
}
function query(id){
  return '?'+new URLSearchParams(get(id)).toString()
}
const symbols = {
 replay:'<path d="M3 4v6h6"/><path d="M3.5 10a8.6 8.6 0 1 1 1.9 7.8"/>',
 settings:'<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
 close:'<path d="M6 6l12 12M18 6 6 18"/>'
}
const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true">'+symbols[name]+'</svg>'
const sheet=document.querySelector('#sheet')
const panel=document.createElement('section')
panel.className='adjust-panel'
panel.setAttribute('aria-label','Motion settings')
const side=sheet.querySelector('.side')
const pane=document.createElement('div')
pane.className='motion-pane'
side.before(pane)
pane.append(side,panel)

// One fixed viewport. Only the active surface participates in focus navigation.
function setPane(settings){
 sheet.classList.toggle('adjusting',settings)
 side.inert=settings
 panel.inert=!settings
 const adjust=sheet.querySelector('.motion-bar [title="Motion settings"]')
 if(adjust)adjust.inert=settings
}

// Release controls and their handlers when the dialog's iframe goes away.
function clearSettings(){
 panel.replaceChildren()
}

function replay(frame){
 // A toolbar can receive the first action before its document has loaded.
 // Collapse repeated early presses to one replay of the latest settings.
 if(!frame.dataset.ready){
  if(!frame.pendingReplay){
   frame.pendingReplay=true
   frame.addEventListener('load',()=>{
    delete frame.pendingReplay
    if(frame.isConnected&&frame.dataset.ready)replay(frame)
   },{once:true})
  }
  return
 }
 const w=frame.contentWindow, doc=frame.contentDocument
 if (!w||!doc) return
 if(w.replayLayout){w.replayLayout();return}
 switch(frame.dataset.motion){
  case 'list': doc.querySelector('#sort')?.click();break
  case 'gallery':{
   const filters=[...doc.querySelectorAll('.filters button')]
   filters[(filters.findIndex(b=>b.ariaPressed==='true')+1)%3]?.click()
   break
  }
  case 'grid-switch':doc.querySelector('.views button[aria-pressed=false]')?.click();break
  case 'push-aside':w.replayAside?.();break
  case 'focus-grid':w.replayFocus?.();break
  case 'staggered-layout':w.replayWave?.();break
 }
}
function sync(frame,resizing=false,reveal=false,edited){
 const id=frame.dataset.motion, w=frame.contentWindow
 const defaults=w?.[controls[id].fn]?.defaults
 if(!defaults)return
 const opts=get(id)
 frame.contentDocument.querySelector('.demo')?.toggleAttribute('data-motion-off',!opts.enabled)
 // A new card has just mounted with these same defaults. Only a saved
 // override or an actual edit needs a second layout and label update.
 if(frame.dataset.ready||Object.keys(opts).some(key=>defaults[key]!==opts[key])){
  Object.assign(defaults,opts)
  w.setTarget?.(edited)
  w.syncAside?.(resizing,reveal)
 }
 const doc=frame.contentDocument
 doc.documentElement.style.setProperty('--ui-duration',opts.enabled?Math.round(340/opts.speed)+'ms':'0ms')
 doc.documentElement.style.setProperty('--ui-ease',opts.easing)
 if(!opts.enabled) {
  for(const a of doc.getAnimations()) if(a.playState==='running')a.finish()
  w.stopWave?.()
 }
}
// Inputs stay in sync immediately. Rebuild the card behind a modal once,
// when it becomes interactive again, rather than typesetting each key twice.
const pending=new WeakSet()
function flushPreview(frame){
 if(frame&&pending.delete(frame))sync(frame)
}
function apply(id,patch,frame,play=true){
 const keys=Object.keys(patch)
 const previous=get(id)
 // A textarea has already been limited by grapheme in read(). Re-segmenting
 // both strings for every input (and every slider tick) was redundant.
 const direct=!play&&keys.length===1&&controls[id].copy&&Object.hasOwn(controls[id].copy,keys[0])
 const next=direct?{...previous,...patch}:optionsFor(id,{...previous,...patch})
 if(!play&&keys.every(k=>next[k]===previous[k]))return
 values.set(id,next)
 const spec=controls[id]
 const editing=sheet.open&&sheet.contains(frame)&&(spec.copy||spec.fields||frame.contentWindow?.settlePreview)
 const reveal=id==='push-aside' && keys.length===1 && ('side' in patch || 'width' in patch)
 for(const f of document.querySelectorAll('iframe[data-motion="'+id+'"]')){
  if(editing&&f!==frame){
   const defaults=f.contentWindow?.[spec.fn]?.defaults
   if(defaults)Object.assign(defaults,get(id))
   pending.add(f)
  }else sync(f,'width' in patch && !play,reveal && frame===f,play?undefined:keys[0])
 }
 if('speed' in patch)for(const b of document.querySelectorAll('[data-speed-for="'+id+'"]'))b.textContent=get(id).speed+'×'
 const swappingContent=(id==='focus-grid'||frame.contentWindow?.replayLayout) && keys.length===1 && 'target' in patch
 if(play && !reveal && !swappingContent)replay(frame)
}
function toolbar(frame,openSettings){
 return playbackBar(frame.dataset.motion,frame.title,()=>frame,openSettings)
}
function playbackBar(id,title,resolve,openSettings){
 const bar=document.createElement('div')
 bar.className='motion-bar'
 bar.setAttribute('role','group')
 bar.ariaLabel=title+' playback'
 bar.innerHTML='<button title="Replay" aria-label="Replay">'+icon('replay')+'</button>'+
  '<button title="Change playback speed" aria-label="Change playback speed" data-speed-for="'+id+'">'+get(id).speed+'×</button>'+
  '<button aria-label="Motion settings" title="Motion settings">'+icon('settings')+'</button>'
 const [again,rate,adjust]=bar.children
 again.onclick=()=>{
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const svg=again.querySelector('svg')
   svg.getAnimations().forEach(a=>a.cancel())
   svg.animate([{rotate:'0deg'},{rotate:'-360deg'}],{duration:450,easing:'ease-out'})
  }
  replay(resolve())
 }
 rate.onclick=()=>{
  const cycle=[1,.5,.25,1.5]
  apply(id,{speed:cycle[(cycle.indexOf(get(id).speed)+1)%cycle.length]},resolve())
  if(sheet.open)panel.querySelectorAll('[data-setting=speed] button').forEach(b=>b.ariaPressed=String(+b.dataset.value===get(id).speed))
 }
 adjust.onclick=openSettings
 return bar
}
function showSettings(frame,toCode,close){
 const id=frame.dataset.motion
 const spec=controls[id]
 setPane(true)
 panel.innerHTML='<header><div class="motion-title" data-setting="enabled"><h3>Motion</h3></div><button class="x" aria-label="Close">'+icon('close')+'</button></header>'+
  '<div class="adjust-fields"></div><footer><button class="act">Reset</button><button class="act">Open code</button></footer>'
 const fields=panel.querySelector('.adjust-fields')
 panel.querySelector('.x').onclick=close
 panel.querySelector('footer button').onclick=()=>{
  apply(id,optionsFor(id),frame)
  showSettings(frame,toCode,close)
  panel.querySelector('footer button').focus({preventScroll:true})
 }
 panel.querySelector('footer button:last-child').onclick=toCode
 function group(label,key){
  const wrap=document.createElement('div')
  wrap.dataset.setting=key
  const caption=document.createElement('span')
  caption.textContent=label
  wrap.append(caption)
  fields.append(wrap)
  return wrap
 }
 function segment(label,key,options){
  const wrap=group(label,key)
  const row=document.createElement('div')
  row.className='motion-options'
  row.setAttribute('role','group')
  row.ariaLabel=label
  for(const [name,value] of options){
   const choice=document.createElement('button')
   choice.dataset.value=value
   choice.textContent=name
   if(key==='easing'){
    const graph=document.createElementNS('http://www.w3.org/2000/svg','svg')
    graph.setAttribute('viewBox','0 0 44 24')
    graph.setAttribute('aria-hidden','true')
    const line=document.createElementNS(graph.namespaceURI,'path')
    let path='M2 21 L42 3'
    if(value!=='linear'){
     const [ax,ay,bx,by]=value.slice(13,-1).split(',').map(Number)
     path='M2 21 C'+[2+ax*40,21-ay*18,2+bx*40,21-by*18,42,3].join(' ')
    }
    line.setAttribute('d',path)
    graph.append(line)
    choice.prepend(graph)
   }
   choice.ariaPressed=String(value===get(id)[key])
   choice.onclick=()=>{
    for (const b of row.children)b.ariaPressed=String(b===choice)
    apply(id,{[key]:value},frame)
   }
   row.append(choice)
  }
  wrap.append(row)
 }
 function range(label,key,min,max,step,unit=' ms'){
  const wrap=group(label,key)
  const out=document.createElement('output')
  const field=document.createElement('input')
  field.type='range'
  field.ariaLabel=label
  Object.assign(field,{min,max,step,value:get(id)[key]})
  function read(){
   out.value=field.value+unit
   field.setAttribute('aria-valuetext',out.value)
   field.style.setProperty('--pct',100*(+field.value-min)/(max-min)+'%')
  }
  read()
  // Dragging a range can dispatch many input events in a single frame.
  // Keep the first response immediate and commit the final value on change.
  let batch=0
  function render(){
   read()
   apply(id,{[key]:+field.value},frame,false)
  }
  field.oninput=()=>{
   if(batch)return
   render()
   batch=requestAnimationFrame(()=>{
    batch=0
    if(field.isConnected&&+field.value!==get(id)[key])render()
   })
  }
  field.onchange=()=>{
   cancelAnimationFrame(batch);batch=0
   if(+field.value!==get(id)[key])render()
   if(key!=='width')replay(frame)
  }
  wrap.append(out,field)
 }
 const row=panel.querySelector('.motion-title')
 const toggle=document.createElement('button')
 toggle.setAttribute('role','switch')
 toggle.ariaLabel='Motion'
 toggle.ariaChecked=String(get(id).enabled)
 toggle.onclick=()=>{
  const enabled=!get(id).enabled
  toggle.ariaChecked=String(enabled)
  apply(id,{enabled},frame)
 }
 row.append(toggle)
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){
  row.querySelector('h3').textContent='Reduced motion'
  toggle.disabled=true
  toggle.ariaChecked='false'
  toggle.title='Motion is reduced in your system settings'
 }
 if(spec.fields){
  const pair=document.createElement('div')
  pair.className='number-fields'
  fields.append(pair)
  for(const [key,format] of Object.entries(spec.fields)){
   const label=document.createElement('label')
   label.dataset.setting=key
   const title=document.createElement('span')
   title.textContent=format.label
   const input=document.createElement('input')
   input.type='text'
   input.autocomplete='off'
   input.inputMode=format.clock?'numeric':format.min<0?'text':format.decimals?'decimal':'numeric'
   input.ariaLabel=format.label
   input.maxLength=20
   const hint=document.createElement('small')
   hint.id='motion-hint-'+key
   input.setAttribute('aria-describedby',hint.id)
   const time=n=>[Math.floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':')
   function restore(){
    const value=get(id)[key]
    input.value=format.clock?time(value):value.toFixed(format.decimals||0)
    input.ariaInvalid='false'
    hint.textContent=format.clock?'mm:ss':''
   }
   function edit(){
    const raw=input.value.trim().replace('−','-')
    let n=NaN
    if(format.clock){
     const parts=/^(\d{1,2}):(\d{1,2})$/.exec(raw)||/^(\d{0,2})(\d{2})$/.exec(raw.padStart(2,'0'))
     if(raw&&parts&&+parts[2]<60)n=60*Number(parts[1])+Number(parts[2])
    }else{
     const s=raw.replace(/[\s\u202f]+/gu,'').replace(/,(?=\d{3}(?:,|\.|$))/g,'').replace(',','.')
     if((format.decimals?/^-?\d+(?:\.\d{0,2})?$/:/^-?\d+$/).test(s))n=Number(s)
    }
    const valid=Number.isFinite(n)&&n>=format.min&&n<=format.max
    input.ariaInvalid=String(!valid)
    hint.textContent=format.clock?'mm:ss':valid?'':format.min+' – '+format.max
    if(valid)apply(id,{[key]:n},frame,false)
   }
   restore()
   input.oninput=e=>{if(!e.isComposing)edit()}
   input.oncompositionend=edit
   input.onblur=restore
   input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();input.blur()}}
   label.append(title,hint,input)
   pair.append(label)
  }
 }
 if(spec.copy){
  for(const key of Object.keys(spec.copy)){
   const label=spec.copy.replacement?(key==='text'?'First text':'Second text'):'Text'
   const wrap=group(label,key)
   const count=document.createElement('span')
   count.className='length'
   const field=document.createElement('textarea')
   field.rows=2
   field.dir='auto'
   field.ariaLabel=label
   field.value=get(id)[key]
   field.placeholder=spec.copy[key]
   field.spellcheck=false
   function read(){
    const limited=boundedText(field.value,spec.limit)
    if(limited.text!==field.value)field.value=limited.text
    count.textContent=limited.count+' / '+spec.limit
   }
   function edit(e){
    if(e.isComposing)return
    read()
    apply(id,{[key]:field.value},frame,false)
   }
   field.oninput=edit
   field.addEventListener('compositionend',edit)
   wrap.append(count,field)
   read()
  }
 }
 segment('Speed','speed',speeds.map(v=>[v+'×',v]))
 range('Duration','duration',durationRange.min,durationRange.max,durationRange.step)
 segment('Easing','easing',Object.entries(spec.curves??curves))
 if(spec.sides){
  segment('Panel side','side',spec.sides.map(x=>[x,x]))
  range('Panel width','width',36,52,1,'%')
 }
 if(spec.targets)segment(spec.targetLabel??(id==='ink-highlight'?'Ink color':id==='focus-grid'||spec.targets.includes('Objects')?'Content':'Target'),'target',spec.targets.map(x=>[x,x]))
 if(spec.delay!=null){
  segment('Direction','direction',(spec.directions??directions).map(x=>[x,x]))
  range('Stagger delay','delay',0,150,5)
 }
}

return {query,setPane,clearSettings,sync,flushPreview,toolbar,playbackBar,showSettings}
}
