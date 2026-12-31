// The browser owns both painting and hit testing. No element follows the
// pointer. All three tips are at (2, 2) CSS pixels, even on the pressed pose.
const fine='(hover:hover) and (pointer:fine) and (forced-colors:none)'
const actions='a[href],button:not(:disabled),summary,[role=link],[role=button],[role=tab],[role=option],[role=checkbox],[role=switch],[role=radio],label[for],input:is([type=button],[type=submit],[type=checkbox],[type=radio],[type=color],[type=range])'
const fields='textarea,input:is(:not([type]),[type=text],[type=search],[type=email],[type=url],[type=tel],[type=password],[type=number]),[contenteditable]:not([contenteditable=false])'
const base=`
 :root{
  --site-arrow-cursor:url("/kit/pointer-arrow.svg") 2 2,auto;
  --site-action-cursor:url("/kit/pointer-action.svg") 2 2,pointer;
  --site-pressed-cursor:url("/kit/pointer-press.svg") 2 2,pointer;
  cursor:var(--site-arrow-cursor)
 }
`
const press=`@media (prefers-reduced-motion:no-preference){
  :is(${actions},.art .unit,.art .hit,.find .erase):active{--site-action-cursor:var(--site-pressed-cursor)}
 }`
export const sitePointer=`@media ${fine}{${base}
 :root .art{cursor:var(--site-arrow-cursor)}
 :root :where(${actions},.art .unit,.art .hit,.find .erase){cursor:var(--site-action-cursor)!important}
 :root :is(${fields},#sheet-code,#sheet-title,.card .foot b,.docs pre,.docs code){cursor:text}
 :root .art .control .hit{cursor:grab!important}
 :root .art .control:is([data-dragging],:active) .hit{cursor:grabbing!important}
 :root :is(:disabled,[aria-disabled=true]){cursor:not-allowed!important}
 :root :is([aria-busy=true]:is(button,[role=button]),.example-button[aria-disabled=true]){cursor:progress!important}
 ${press}
}`

// Demo styles are local to each ShadowRoot or browsing context. Keep the
// original CSS cascade, media queries and native busy or resize shapes.
// Only adjust the rendered demo. Source panels and downloads stay intact.
const roles=new Map([['pointer','action'],['default','arrow'],['text','text'],['grab','grab'],['grabbing','held']])
const seenSheets=new WeakSet(), bound=new WeakSet()
function pointRules(rules){
  for(const rule of rules){
    if(rule.cssRules?.length)pointRules(rule.cssRules)
    const style=rule.style
    if(!style)continue
    const id=roles.get(style.cursor)
    if(id)style.setProperty('cursor','var(--site-'+id+'-cursor,'+style.cursor+')',style.getPropertyPriority('cursor'))
  }
}
function applyRules(root){
  for(const sheet of [...root.styleSheets,...root.adoptedStyleSheets]){
    if(seenSheets.has(sheet))continue
    seenSheets.add(sheet)
    // Cross-origin stylesheets are deliberately left to their owner.
    try{pointRules(sheet.cssRules)}catch(error){if(error.name!=='SecurityError')throw error}
  }
}
function frameLoaded(frame){
  const doc=frame.contentDocument
  if(!doc?.head||bound.has(doc)||!matchMedia(fine).matches)return
  bound.add(doc)
  applyRules(doc)
  const style=doc.createElement('style')
  style.dataset.kitPointer=''
  style.textContent=`@media ${fine}{${base}${press}}`
  doc.head.append(style)
  gestures(doc)
}
let previewStyle
export function configurePreviewCursor(host){
  const root=host?.shadowRoot
  if(!root||!matchMedia(fine).matches)return
  applyRules(root)
  if(!previewStyle){
    previewStyle=new CSSStyleSheet()
    previewStyle.replaceSync(`@media ${fine}{
      :host{cursor:var(--site-arrow-cursor,auto)}
      :where(${actions}){cursor:var(--site-action-cursor,pointer)}
      :where(${fields}){cursor:var(--site-text-cursor,text)}
      ${press}
    }`)
  }
  if(!root.adoptedStyleSheets.includes(previewStyle))root.adoptedStyleSheets.push(previewStyle)
  if(!bound.has(root)){
    bound.add(root)
    root.addEventListener('load',onLoad,true)
    for(const frame of root.querySelectorAll('iframe'))frameLoaded(frame)
  }
}
function onLoad({target}){
  if(target.localName==='iframe'&&(target.getRootNode()!==document||target.hasAttribute('data-motion')))frameLoaded(target)
}
// Native cursor artwork. No DOM pointer follows the mouse. Only the poses
// change, so page load, scroll and dragging cannot introduce tracking lag.
const silhouette='M2 2Q2 1.33 2.56 1.8L15.4 12.54Q16.07 13.12 15.23 13.18L10.16 13.51L13.01 19.46Q13.32 20.13 12.68 20.44L10.37 21.54Q9.72 21.84 9.4 21.18L6.55 15.19L3.08 18.82Q2.47 19.46 2.45 18.61Z'
export function arrow(size,light,dark,scale=1){
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
<defs>
  <linearGradient id="ink" x2=".3" y2="1">
    <stop stop-color="${light}"/>
    <stop offset="1" stop-color="${dark}"/>
  </linearGradient>
  <path id="shape" d="${silhouette}"/>
</defs>
<g transform="translate(2 2) scale(${scale}) translate(-2 -2)" stroke-linejoin="round" paint-order="stroke">
  <use href="#shape" fill="#101b32" stroke="#101b32" stroke-width="2.8" opacity=".2" transform="translate(0 .7)"/>
  <use href="#shape" fill="url(#ink)" stroke="#fff" stroke-width="2.1"/>
</g>
</svg>`
}

// Finger offsets from the reviewed Classic study. All poses keep the palm
// centered on the same physical grab point, including during reversal.
const openHand=[
  'M11.2 21.5',
  'L7.9 10.7C6.6 6.45 12.7 4.45 14.12 8.94L16.4 16.3',
  'L15.55 6.32C15.15 1.7 21.87 1.1 22.18 5.87L22.86 15.54',
  'L23.43 8C23.78 3.52 30.1 3.95 29.86 8.47L29.23 17.03',
  'L30.75 12.42C32.04 8.57 37.72 10.42 36.68 14.42L33.7 26.1',
  'C32.24 31.88 28.21 36.56 21.43 36.56C15.71 36.56 12.48 34.71 9.7 30.83',
  'L3.68 22.44C1.29 19.1 4.69 15.62 8.02 18.34C9.39 19.46 10.19 20.48 11.2 21.5Z',
  'M11.2 21.5C11.55 21.83 12.13 22.52 12.48 23.21C12.8 23.84 12.92 24.21 13.01 24.85'
]
const closedHand=[
  'M8.1 17.9',
  'L8.1 14.95C8.1 10.86 14.2 10.86 14.2 14.95L14.2 17.79',
  'L14.2 13.42C14.2 9.03 20.82 9.03 20.82 13.42L20.82 18.18',
  'L20.82 14.12C20.82 9.85 27.33 9.85 27.33 14.12L27.33 19.33',
  'L27.33 16.42C27.33 12.35 33.4 12.35 33.4 16.42L33.4 23.01',
  'C33.4 29.67 29.37 33.05 21.62 33.05C15.82 33.05 12.36 31.57 9.46 27.78',
  'L6.36 23.71C4.92 21.82 5.02 19.91 6.2 18.79C6.74 18.27 7.47 18 8.1 17.9Z',
  'M8.1 17.9C10.3 17.55 13.16 17.74 15.51 17.98C19.94 18.44 19.38 23.21 14.14 23.08'
]
// The small finger folds first. The thumb and its crease sweep across last.
// Offsets vanish at both ends so a reversed press retraces the same contour.
const handParts=openHand.map((d,i)=>{
  const open=d.match(/[\d.]+/g).map(Number)
  const closed=closedHand[i].match(/[\d.]+/g).map(Number)
  const lead=[-.82,-.32,0,.32,.64,0,-.82,-.82][i]
  return {commands:d.split(/[\d.]+/g),open,closed,lead}
})
function grip(press,curl=1){
  let d=''
  for(const {commands,open,closed,lead} of handParts){
    const t=press+lead*curl*press*(1-press)
    d+=commands[0]
    for(let j=0;j<open.length;j++){
      const value=open[j]+(closed[j]-open[j])*t
      d+=value.toFixed(2)+commands[j+1]
    }
  }
  return d
}
function imageCursor(svg,hotspot,fallback){
  return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'") '+hotspot+' '+hotspot+','+fallback
}
function handCursor(t){
  const path='<path d="'+grip(t)+'" fill="white" stroke="#151c2a" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>'
  return imageCursor('<svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 40 40">'+path+'</svg>',13,t<.5?'grab':'grabbing')
}
function textCursor(t){
  const y=4-t*1.45,w=3.85-t*1.15
  const d='M12 '+(y+1.45)+'V'+(24-y-1.45)+
    'M'+(12-w)+' '+y+'Q12 '+y+' 12 '+(y+1.5)+'Q12 '+y+' '+(12+w)+' '+y+
    'M'+(12-w)+' '+(24-y)+'Q12 '+(24-y)+' 12 '+(22.5-y)+'Q12 '+(24-y)+' '+(12+w)+' '+(24-y)
  const ink='rgb('+Math.round(23+6*t)+','+Math.round(32+38*t)+','+Math.round(48+148*t)+')'
  return imageCursor('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke-linejoin="round" stroke-linecap="round">'+
    '<path d="'+d+'" stroke="white" stroke-width="3.45"/><path d="'+d+'" stroke="'+ink+'" stroke-width="1.7"/></svg>',12,'text')
}
const types={
  arrow:{down:104,up:155,steps:6},
  action:{down:104,up:155,steps:6},
  grab:{down:144,up:185,steps:9},
  text:{down:105,up:145,steps:6}
}
const resting={grab:handCursor(0),held:handCursor(1),text:textCursor(0)}
const poses=new Map()
function frames(kind){
  if(poses.has(kind))return poses.get(kind)
  const {steps}=types[kind]
  const list=Array.from({length:steps+1},(_,i)=>{
    const t=i/steps
    let cursor
    if(kind==='grab')cursor=i===0?resting.grab:i===steps?resting.held:handCursor(t)
    else if(kind==='text')cursor=i===0?resting.text:textCursor(t)
    else{
      const link=kind==='action'
      cursor=imageCursor(arrow(28,link?'#27354c':'#252b39',link?'#0a1426':'#0b0f17',+(1+.14*t).toFixed(4)),2,link?'pointer':'auto')
    }
    // The CSS variables also reach nested icons and pseudo-elements.
    const frame={cursor,['--site-'+kind+'-cursor']:cursor}
    if(kind==='grab')frame['--site-held-cursor']=cursor
    if(kind==='action')frame['--site-pressed-cursor']=cursor
    return frame
  })
  poses.set(kind,list)
  return list
}
const face='.lui-figure:is(.scurry,.catchable,.carried:not(.returning))'
const selectable=fields+',.art .find,#sheet-code,#sheet-title,.card .foot b,.docs pre,.docs code'
// Keep the server's small inline fallback useful before this module is ready.
// Constructed styles survive the swaps between Home, the grids and Docs.
function enhancedCSS(){
  return '@media '+fine+'{'+
    ':root{--site-grab-cursor:'+resting.grab+';--site-held-cursor:'+resting.held+';--site-text-cursor:'+resting.text+';--site-pressed-cursor:url("/kit/pointer-action.svg") 2 2,pointer}'+
    ':root :is('+selectable+'){cursor:var(--site-text-cursor)}'+
    ':root :is('+selectable+')::selection{background:#dbe5f5;color:#182c4c;text-shadow:none}'+
    ':root .art .control,:root .art .control .hit,'+face+','+face+'::after{cursor:var(--site-grab-cursor)!important}'+
    ':root .art .control:is([data-dragging],:active),:root .art .control:is([data-dragging],:active) .hit,.lui-figure.carried:not(.returning),.lui-figure.carried:not(.returning)::after{cursor:var(--site-held-cursor)!important}'+
    '}'
}
function gestures(doc){
  const win=doc.defaultView
  if(!win?.CSSStyleSheet?.prototype.replaceSync||!doc.adoptedStyleSheets||!win.Element.prototype.animate)return
  const sheet=new win.CSSStyleSheet()
  sheet.replaceSync(enhancedCSS())
  doc.adoptedStyleSheets=[...doc.adoptedStyleSheets,sheet]
  const enabled=win.matchMedia(fine+' and (prefers-reduced-motion:no-preference)')
  let active
  function stop(){
    active?.motion.cancel()
    active=null
  }
  function down(e){
    if(!enabled.matches||!e.isPrimary||e.button!==0||e.pointerType!=='mouse')return
    const path=e.composedPath(),el=path[0]
    if(!el?.matches)return
    // A second press on the same target picks up a returning pose.
    if(active?.releasing&&path.includes(active.motion.effect.target)&&
       (active.kind!=='arrow'||active.motion.effect.target===el)){
      const {motion}=active
      active.releasing=false
      active.id=e.pointerId
      motion.onfinish=null
      if(motion.playState!=='finished'||motion.currentTime===0){
        motion.playbackRate=1
        motion.play()
      }
      return
    }
    stop()
    const lui=el.closest(face)
    const value=win.getComputedStyle(el).cursor
    let kind
    if(lui||/(^|,\s*)grab(?:bing)?$/.test(value))kind='grab'
    else if(/(^|,\s*)text$/.test(value))kind='text'
    else if(/pointer-(action|press)\.svg/.test(value))kind='action'
    else if(value.includes('pointer-arrow.svg'))kind='arrow'
    else return
    let node=el
    if(kind==='grab'){
      node=lui||el.closest('.art .control')||el
      // Most handles capture on the parent even when a child received down.
      while(!lui&&node.parentElement&&win.getComputedStyle(node.parentElement).cursor===value)
        node=node.parentElement
    }
    if(kind==='text')node=el.closest(selectable)||el
    if(kind==='action')node=el.closest(actions)||el
    const {down:duration,up}=types[kind]
    // Browsers interpolate cursor images discretely. The animation clock
    // selects the cached profiles and the native pointer owns positioning.
    const motion=node.animate(frames(kind),{
      duration,easing:'cubic-bezier(.28,.05,.34,1)',fill:'both'
    })
    active={motion,kind,id:e.pointerId,rate:duration/up}
    motion.oncancel=()=>{if(active?.motion===motion)active=null}
  }
  function release(e){
    if(!active||active.id!==e.pointerId||active.releasing)return
    const state=active
    state.releasing=true
    const {motion,kind,rate}=state
    function reverse(){
      if(active!==state)return
      motion.onfinish=()=>{if(active===state)stop()}
      motion.playbackRate=-rate
      motion.play()
    }
    // Even a short tap gets one full enlargement. A hand or a selection
    // can reverse immediately from the pose already on screen.
    const tap=kind==='action'||kind==='arrow'
    if(tap&&motion.playState!=='finished')motion.onfinish=reverse
    else if(!tap&&!motion.currentTime)stop()
    else reverse()
  }
  doc.addEventListener('pointerdown',down,true)
  doc.addEventListener('pointerup',release,true)
  doc.addEventListener('lostpointercapture',release,true)
  doc.addEventListener('pointerout',e=>{
    if(active&&!e.relatedTarget&&!e.target.hasPointerCapture?.(e.pointerId))release(e)
  },true)
  for(const event of ['pointercancel','visibilitychange','dragstart','sl-view-leave'])
    doc.addEventListener(event,stop,true)
  win.addEventListener('blur',stop)
  win.addEventListener('pagehide',stop)
  enabled.addEventListener('change',stop)
}

if(typeof document!=='undefined'){
  gestures(document)
  // A browser may load CSS cursors only on first use. Decode the tiny
  // alternate poses once, before the first hover or press.
  if(matchMedia(fine).matches){
    const warm=src=>{
      const image=new Image()
      image.src=src
      image.decode().catch(()=>{})
    }
    warm('/kit/pointer-arrow.svg')
    warm('/kit/pointer-action.svg')
    if(matchMedia('(prefers-reduced-motion:no-preference)').matches){
      // These tiny SVGs are local data URLs, shared by all mounted previews.
      for(const kind of Object.keys(types)){
        for(const frame of frames(kind))warm(frame.cursor.split('"')[1])
      }
    }
  }
  document.addEventListener('previewloaded',event=>configurePreviewCursor(event.target),true)
  document.addEventListener('load',onLoad,true)
  for(const frame of document.querySelectorAll('iframe[data-motion]'))frameLoaded(frame)
}
