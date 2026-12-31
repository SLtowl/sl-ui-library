// Review-only finishes. Keep each original controller, focus handling and demo limits.
import {configurePreviewCursor} from './pointer.mjs'
const exportTools=()=>import('/experiments/library-shell/site-catalog-export.mjs')

const scenes={
 'glass-generate':'radial-gradient(ellipse 70% 130% at 94% 77%,#ffbfa6,transparent 74%),radial-gradient(ellipse 52% 89% at 55% 32%,#b396f7,transparent 88%),radial-gradient(ellipse 73% 95% at 23% 43%,#739eff,transparent 79%),#f6e8f8',
 'glass-share':'radial-gradient(ellipse 60% 104% at 85% 60%,#b1f3df,transparent 86%),radial-gradient(ellipse 62% 124% at 25% 37%,#77bdff,transparent 87%),#e4f8fc',
 'glass-record':'radial-gradient(ellipse 61% 100% at 30% 56%,#b295fb,transparent 88%),radial-gradient(ellipse 63% 100% at 86% 64%,#ffd4e4,transparent 98%),#f2deff',
 'matte-copy':'radial-gradient(ellipse 56% 120% at 64% 38%,#a6cfff,transparent 89%),radial-gradient(ellipse 65% 90% at 22% 58%,#c5b5fd,transparent 92%),#f3eefc',
 'matte-download':'radial-gradient(ellipse 55% 100% at 80% 52%,#a0dff8,transparent 88%),radial-gradient(ellipse 64% 92% at 25% 35%,#aceddc,transparent 92%),#e6fbfa',
 'matte-like':'radial-gradient(ellipse 64% 103% at 77% 48%,#ffcec1,transparent 85%),radial-gradient(ellipse 54% 110% at 26% 52%,#f5c6df,transparent 95%),#fff1f1'
}
// Keep the first six art-directed swatches. Vary the remaining gradients
// in catalog order, so filtering and opening the sheet never reshuffle them.
const featured=new Set(Object.keys(scenes))
const nativeButtons=new Set()
// One resting size for the whole shelf. Expanded layers keep their measured widths.
const buttonWidth=184
const restingButton=`box-sizing:border-box;width:${buttonWidth}px;height:52px;
 font:570 17px/1.15 "Instrument Sans",sans-serif;letter-spacing:-.02em`
const pastels=[
  ['#eae5ff','#9aafff','#ffbdd7','#d6b7fc'],
  ['#ddf3ff','#88c9ff','#a9efdb','#c5d5ff'],
  ['#ffeaf1','#ffbcba','#cab7ff','#f8d3a9'],
  ['#eceaff','#b0a1ff','#9de3ff','#dac4ff'],
  ['#fff0f0','#ffb0d5','#ffd2ac','#e6c5fa'],
  ['#e5f6ff','#95ebdf','#a8b7ff','#b5dbfe'],
  ['#efe6ff','#b4baff','#ffccad','#e4aaff'],
  ['#f6eaff','#c9a5ff','#ffbdd9','#f8d7e5'],
  ['#ebedff','#87b7ff','#c9b0fb','#a9e0ff'],
  ['#e0faf6','#9ce9d6','#a7d6ff','#d5c4ff'],
  ['#ffedf5','#ffbeb6','#abaaff','#f2cdfc'],
  ['#e6edff','#99afff','#95e5f0','#c5ccff']
]
export function prepareScenes(components){
  let n=0
  for(const c of components){
    if(c.collection!=='glass')continue
    if(c.category==='buttons')nativeButtons.add(c.id)
    if(featured.has(c.id))continue
    const [base,left,right,accent]=pastels[n%pastels.length]
    const x=15+n*7%21,y=25+n*13%49
    scenes[c.id]=`radial-gradient(ellipse 64% 104% at ${x}% ${y}%,${left},transparent 90%),`+
      `radial-gradient(ellipse 62% 104% at ${100-x}% ${100-y}%,${right},transparent 88%),`+
      `radial-gradient(ellipse 60% 86% at ${45+n%17}% ${n%2?92:8}%,${accent},transparent 94%),${base}`
    n++
  }
}
export const isSample=id=>id.startsWith('matte-')&&featured.has(id)
export function paintStage(card,id,buttonShelf){
  if(!Object.hasOwn(scenes,id))return
  if(buttonShelf)card.dataset.swatch=''
  card.firstElementChild.style.background=scenes[id]
}
const sheen='linear-gradient(150deg,#ffffff6b,#ffffff32 45%,#ffffff73)'
const light='inset 0 1.6px 1px #ffffffeb,inset 0 0 0 1px #ffffff91,inset 0 -3px 7px #ffffff42,0 14px 22px -5px #30337d42,0 4px 8px #5245700a'
const paths={
 'glass-generate':'M12 2C10.6 9 9 10.6 2 12c7 1.4 8.6 3 10 10 1.4-7 3-8.6 10-10-7-1.4-8.6-3-10-10Z',
 'glass-share':'M12 15V2m-5 5 5-5 5 5M5 11H3v10h18V11h-2'
}
function sceneStyle(id){
  return `
.tile[data-scene=pastel]:not([data-solid="1"]){background:${scenes[id]}}
.tile[data-scene=pastel]:not([data-solid="1"]) .blobs{display:none}
`
}
// Use the same artwork in the live shadow tree and portable CSS. A tab
// opened directly on Motion blocks data URLs for image masks.
const mark=path=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg>'
function previewStyle(host,id){
  const path=paths[id]
  const label=path&&nativeButtons.has(id)&&host.shadowRoot?.querySelector('.mx.gl>.ly[data-k="a"]>.tx')
  if(label&&!label.querySelector('.kit-mark')){
    // Only the two fixed library paths above can reach this markup.
    label.insertAdjacentHTML('afterbegin',mark(path).replace('<svg ','<svg class="kit-mark" aria-hidden="true" '))
  }
  return nativeStyle(id,!!label)
}
function nativeStyle(id,inline=false){
  const backdrop=sceneStyle(id)
  if(!nativeButtons.has(id))return backdrop
  const path=paths[id]
  const mask=path&&!inline?'url("data:image/svg+xml,'+encodeURIComponent(mark(path))+'")':''
  const button=backdrop+`
.tile[data-scene=pastel]:not([data-solid="1"]){--ink:#0c0c17}
.tile[data-scene=pastel] .mx.gl{background:${sheen};box-shadow:${light}}
.mx.gl:has(>.ly.on[data-k="a"]){height:52px;border-radius:26px}
.mx.gl>.ly[data-k="a"]{${restingButton};padding:0}
.mx.gl>.ly[data-k="a"]>.tx{
 width:100%;height:100%;border-radius:inherit;justify-content:center;padding:0 10px;
 font:inherit;gap:10px;letter-spacing:inherit
}
`
  if(inline)return button+`
.mx.gl>.ly[data-k="a"]>.tx>.kit-mark{
 display:block;flex:none;width:1.15em;height:1.15em;stroke:currentColor;pointer-events:none
}
`
  if(!path&&id!=='glass-record')return button
  return button+`
.mx.gl>.ly[data-k="a"]>.tx::before{
 content:"";display:block;flex:none;
 ${path?'width:1.15em;height:1.15em;background:currentColor;mask:'+mask+' center/contain no-repeat':
 'width:.72em;height:.72em;border-radius:50%;background:radial-gradient(circle at 38% 24%,#ff8885,#ff423f 52%,#db2325);box-shadow:0 2px 4px #a6393f30'}
}
`
}
function sampleStyle(id){
  const k=id.slice(6)
  return `
/* SL UI Glass finish */
@media (forced-colors:none){
 button.sl-${k}{
  --${k}-text:#0b0c14;--${k}-ink:#ffffff18;--${k}-hover:#ffffff42;
  --${k}-feedback:#ffffff26;--${k}-active:#ffffff2c;--${k}-focus:#1949ff;
  color:var(--${k}-text);border-radius:50px;${restingButton}
 }
 button.sl-${k} .sl-${k}__surface{border-radius:inherit;background-image:${sheen};box-shadow:${light};backdrop-filter:blur(12px)}
 button.sl-${k} .sl-${k}__icon{left:calc(50% - ${k==='download'?'3.3em':'2.03em'});width:1.16em;height:1.16em}
 button.sl-${k} .sl-${k}__label{margin:0;left:.78em}
}
`
}
const sheets=new Map()
function attach(host,id,css){
  const root=host.shadowRoot
  if(!root)return
  if(!sheets.has(id)){
    const s=new CSSStyleSheet()
    s.replaceSync(css)
    sheets.set(id,s)
  }
  const s=sheets.get(id)
  if(!root.adoptedStyleSheets.includes(s))root.adoptedStyleSheets=[...root.adoptedStyleSheets,s]
  configurePreviewCursor(host)
}
export function finishGlass(host,id,grid){
  if(!Object.hasOwn(scenes,id))return
  if(nativeButtons.has(id)){
    host.dataset.kitRest=buttonWidth+'px'
    if(!grid)host.dataset.kitButton=''
  }
  if(grid){
    host.dataset.fillPreview=''
    host.style.setProperty('--sl-glass-preview-height','100%')
  }
  host.addEventListener('previewloaded',()=>{
    if(host.closest('.card'))host.dataset.inCard=''
    const shell=nativeButtons.has(id)?`
    .mx.gl.ready{transition:width .54s var(--ease),height .34s var(--ease),scale .17s,border-radius .32s}
    :host([data-sizing]) .mx.gl{transition:none}
    @media(prefers-reduced-motion:reduce){.mx.gl.ready{transition:none}}
    `:''
    attach(host,id,previewStyle(host,id)+shell+`
    :host([data-in-card]:not([data-fill-preview])) .tile{min-height:340px}
    :host([data-in-card]) .tile{border-radius:0}
    @media(hover:hover){.palette-host{opacity:0;transition:opacity .2s}
    :host([data-sizing]) .palette-host{transition:none}:host(:is(:hover,:focus-within)) .palette-host{opacity:1}}
    @media(prefers-reduced-motion:reduce){.palette-host{transition:none}}
    `)
    if(!nativeButtons.has(id))return
    // The resting width is already known. Only expanded states need a read.
    const active=host.shadowRoot?.querySelector('.mx.gl>.ly.on')
    if(!active)return
    if(grid)active.parentElement.part.add('kit-control')
    host.dataset.sizing=''
    active.parentElement.style.width=(active.dataset.k==='a'?buttonWidth:active.offsetWidth)+'px'
    requestAnimationFrame(()=>requestAnimationFrame(()=>delete host.dataset.sizing))
  },{once:true})
}

// Articles mount the original package controllers directly. Use only the
// pastel backdrop here, leaving the downloadable button and its code intact.
export function finishGuideExamples(hosts){
  const samples=hosts.map(host=>({id:host.dataset.glassComponent,collection:'glass'}))
  prepareScenes(samples)
  for(const [i,host] of hosts.entries()){
    const {id}=samples[i]
    if(host.shadowRoot)attach(host,'article:'+id,sceneStyle(id))
  }
}
export function finishSample(host,id){
  host.style.zoom=''
  const apply=()=>{
    host.shadowRoot?.querySelector('button.sl-'+id.slice(6))?.part.add('kit-control')
    attach(host,id,sampleStyle(id)+`
      :host{background:${scenes[id]}}
      .stage{background:transparent}
      .download-feedback{position:absolute;bottom:7px;opacity:0;transition:opacity .2s}
      :host(:where(:hover,:focus-within)) .download-feedback,.stage:has([aria-busy=true]) .download-feedback{opacity:1}
    `)
  }
  if(host.dataset.ready)apply()
  else host.addEventListener('previewloaded',apply,{once:true})
}
function finishCSS(c){
  if(c.kitSample)return sampleStyle(c.id)
  if(c.id.startsWith('glass-')&&Object.hasOwn(scenes,c.id))return nativeStyle(c.id)
  return ''
}
// Apply the same changes to the code viewer and the local archive.
async function finishFile(c,name,text,css){
  if(name==='buttons.css')return text+css
  if(!c.kitSample)return text
  if(name==='index.html')return text.replace('<title>Matte ','<title>Glass ')
    .replace('</style>','body:not(.embedded){background:'+scenes[c.id]+'}\n</style>')
  if(name==='react-controller.mjs'){
    // The React/Next adapter bundles CSS inside its shadow root. The theme
    // transformer may remove comments, so locate the actual CSS declaration.
    const start=text.indexOf('--'+c.id.slice(6)+'-unit:')
    const end=text.indexOf('`',start)
    if(start<0||end<start)throw Error('Missing embedded button styles')
    return text.slice(0,end)+css+text.slice(end)
  }
  return text
}
export async function loadPaletteSource(c,palette,file){
  const {loadPaletteSource:originalSource}=await exportTools()
  const text=await originalSource(c,c.kitSample?'white':palette,file)
  return finishFile(c,file,text,finishCSS(c))
}
export async function loadPalettePackage(c,palette){
  const {loadPalettePackage:originalPackage}=await exportTools()
  const pack=await originalPackage(c,c.kitSample?'white':palette)
  const css=finishCSS(c)
  const product=c.collection==='product'
  if(!css&&!product)return pack
  const decode=new TextDecoder(),encode=new TextEncoder()
  const change=product?['index.html','example.js']:
    c.kitSample?['index.html','buttons.css','react-controller.mjs']:['buttons.css']
  for(const name of change){
    const next=await finishFile(c,name,decode.decode(pack.files.get(name)),css)
    pack.files.set(name,encode.encode(next))
  }
  const filename=c.kitSample?'glass-'+c.id.slice(6)+'.zip':pack.filename
  const {writeZip}=await import('/experiments/library-shell/catalog-zip.mjs')
  return {...pack,filename,blob:writeZip(pack.files)}
}
