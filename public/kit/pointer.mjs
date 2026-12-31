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
// original CSS cascade, media queries and all native drag, edit, busy and
// resize cursors. Only replace explicit arrow and link declarations in the
// rendered demo. Neither the displayed source nor its download is modified.
const seenSheets=new WeakSet(), bound=new WeakSet()
function pointRules(rules){
  for(const rule of rules){
    if(rule.cssRules?.length)pointRules(rule.cssRules)
    const style=rule.style
    if(!style)continue
    const id=style.cursor==='pointer'?'action':style.cursor==='default'?'arrow':null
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
      :where(${fields}){cursor:text}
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
if(typeof document!=='undefined'){
  // A browser may load CSS cursors only on first use. Decode the tiny
  // alternate poses once, before the first hover or press.
  if(matchMedia(fine).matches){
    const warm=name=>{
      const image=new Image()
      image.src='/kit/pointer-'+name+'.svg'
      image.decode().catch(()=>{})
    }
    warm('arrow')
    warm('action')
    if(matchMedia('(prefers-reduced-motion:no-preference)').matches)warm('press')
  }
  document.addEventListener('previewloaded',event=>configurePreviewCursor(event.target),true)
  document.addEventListener('load',onLoad,true)
  for(const frame of document.querySelectorAll('iframe[data-motion]'))frameLoaded(frame)
}
