import {initialEntry} from '/kit/cde9d5f96f5c608158b5/visit.mjs'
import {mountReviewHeader} from './site-shell/review-header.mjs';
import './packages/search-input/buttons.js';
import {components as baseComponents,categories} from './site-catalog-data.js';
import {components as glassInputs,isGlass as isGlassInput,createPreview as createInputPreview} from './glass-inputs/runtime.mjs';
import {components as glassToggles,isGlass as isGlassToggle,createPreview as createTogglePreview} from './glass-toggles/runtime.mjs';
import {components as glassMore,isGlass as isGlassMore,createPreview as createMorePreview} from './glass-more/runtime.mjs';
import {loadPalettePackage,loadPaletteSource,finishSample,finishGlass,isSample} from '/kit/cde9d5f96f5c608158b5/finish.mjs';
import SIZES from './site-shell/sizes.mjs';
import {createCatalog,previewQueue,previewBounds} from '/kit/cde9d5f96f5c608158b5/catalog.mjs';
import {showDialog,hideDialog} from '/kit/cde9d5f96f5c608158b5/browser.mjs';
// The packed entry contains IDs, collection names and labels for the
// whole catalog. Load the extra data once, preserving objects already
// used by the grid, selection, keyboard navigation and search.
let details, loading
function loadDetails(){
  return loading??=import('./catalog-details.mjs').then(module=>{
    const data=new Map(module.components.map(c=>[c.id,c]))
    for(const c of baseComponents)Object.assign(c,data.get(c.id))
    return details=module
  }).catch(error=>{loading=null;throw error})
}
export async function warmCatalog(slots){
  if(slots<=3)return
  const tasks=[]
  const api=await loadDetails()
  for(const id of ['copy','download','like'].slice(0,slots-3))tasks.push(api.loadPreview(id))
  await Promise.all(tasks)
}
export function mount(visit){
  const params=new URLSearchParams(location.search)
  // Only search needs the descriptions and keywords to lay out its rows.
  // Restore the grid immediately even while a linked editor is loading.
  if(!details&&params.get('q')?.trim()){
    return loadDetails().then(()=>{if(!visit.signal.aborted)mount(visit)})
  }
  if(!details)loadDetails().catch(()=>{})





mountReviewHeader({current:'Components',catalogSearch:true});






const isGlass=id=>isGlassInput(id)||isGlassToggle(id)||isGlassMore(id);
const createPreview=c=>isGlassMore(c.id)?createMorePreview(c):isGlassToggle(c.id)?createTogglePreview(c):createInputPreview(c);
const components=[...baseComponents,...glassInputs,...glassToggles,...glassMore];


const PEEK=new URLSearchParams(location.search).has('peek');if(PEEK)document.documentElement.classList.add('peek');

const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)'),byId=new Map(components.map(c=>[c.id,c]));
const FORMATS=[['HTML','index.html'],['CSS','buttons.css'],['JavaScript','example.js'],['React','Component.jsx'],['Next.js','NextClient.jsx']];
// The selected presentation follows into the card. Code and ZIP follow the packaged source.
const OWN_VERSIONS={'matte-save-cancel':[['pair','Save & Cancel'],['save','Save'],['save-icon','Icon']],'matte-copy':[['copy-text','Text'],['copy','Icon + text'],['copy-icon','Icon']],'matte-like':[['like','Icon + text'],['like-icon','Icon']]};
const versionsOf=c=>OWN_VERSIONS[c.id]||c.versions||[];
const chosen=new Map(),variantOf=c=>chosen.get(c.id)||c.variants[0];
function exportComponent(component) {
  let variant=variantOf(component);
  while(variant && !component.variants.includes(variant)) variant=details.previewBase(variant);
  return {...component,variants:[variant || component.variants[0]]};
}
const palettes=new Map(components.filter(c=>c.collection==='product').map(c=>[c.id,'white'])),state={q:params.get('q')||'',file:'index.html',cat:params.get('cat')||'popular',coll:params.get('coll')||''};
const hay=new Map()
function indexSearch(){
  if(hay.size)return
  for(const c of components)hay.set(c.id,[c.name,c.description,...(c.keywords||[]),...(c.motions||[])].join(' ').toLowerCase())
}
const words=()=>state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
function fitPreview(frame, stage, id, box=stage) {
  if (id.startsWith('product-') && stage.classList.contains('big')) {
    frame.dataset.previewSizing = 'content';
    return;
  }
  const size = previewBounds(id,SIZES[id]);
  if (!size) return;
  const reserved = stage.classList.contains('big') && matchMedia('(hover:none),(max-width:600px)').matches ? 44 : 0;
  const zoom = Math.min(1, (box.clientHeight-reserved-24-(reserved&&versionsOf(byId.get(id)).length>1?52:0))/size[1], (box.clientWidth-20)/Math.min(size[0],690));
  frame.style.zoom = zoom < .995 ? Math.max(.5, zoom).toFixed(3) : '';
}

// Mount visible previews and the next row. Keep their controllers while scrolling.
const previewsInView=previewQueue(wakeCard);
function wakeCard(card,box) {
  if (!card.isConnected || card.querySelector('sl-preview,sl-glass-input,sl-glass-toggle,sl-glass-extra')) return;
  previewsInView.unobserve(card);
  const component = byId.get(card.dataset.id);
  const stage = card.querySelector('.stage');
  if(isGlass(component.id)){const host=createPreview(component);finishGlass(host,component.id,card.hasAttribute("data-swatch"));stage.append(host);return;}
  if(!details){
    loadDetails().then(()=>{
      if(!visit.signal.aborted&&card.isConnected)wakeCard(card)
    })
    return
  }
  const frame = document.createElement('sl-preview');
  frame.setAttribute('variant', card.hasAttribute('data-swatch')?component.id.slice(6):variantOf(component));
  frame.setAttribute('aria-label', component.name + ' interactive preview');
  if(!card.hasAttribute("data-swatch"))fitPreview(frame, stage, component.id, box);
  stage.append(frame);if(card.hasAttribute("data-swatch")){finishSample(frame,component.id);return}
  const palette = palettes.get(component.id) || 'white';
  details.setPreviewPalette(frame, palette);
  const controls = details.paletteControls(frame, component.name, value => palettes.set(component.id, value));
  for (const button of controls.children) {
    if (button.dataset.palette) button.setAttribute('aria-pressed', String(button.dataset.palette === palette));
  }
  card.append(controls);
}

function makeCard(c){const card=document.createElement('article');card.className='card';card.dataset.id=c.id;card.tabIndex=0;
  card.innerHTML=`<div class="stage"></div><div class="foot"><b title="${c.name}">${c.name}</b><button class="open" type="button" data-open aria-label="Open ${c.name} code">Open code</button></div>`;return card}


const {buildComponents,jumpTo,categoryStart}=createCatalog({components,categories,sizes:SIZES,makeCard,previewsInView,state,words,hay,build,saveUrl,peek:PEEK,moveKnob});
function moveSectionKnob(instant){const knob=$('#secKnob'),b=document.querySelector('.sections [aria-current]');if(!knob||!b)return;if(instant)knob.style.transition='none';knob.style.width=b.offsetWidth+'px';knob.style.transform=`translateX(${b.offsetLeft}px)`;if(instant){knob.offsetWidth;knob.style.transition=''}}
function build(initial=false){
  if(state.q.trim()){
    if(!details){
      loadDetails().then(()=>{if(!visit.signal.aborted&&state.q.trim())build(initial)})
      return
    }
    indexSearch()
  }
  previewsInView.disconnect();
  buildComponents(initial && document.documentElement.classList.contains('enter'));

}
function saveUrl(push){if(visit.signal.aborted)return;const p=new URLSearchParams();if(!state.q&&state.cat&&state.cat!=='buttons')p.set('cat',state.cat);if(!state.q&&state.coll)p.set('coll',state.coll);if(state.q)p.set('q',state.q);if(sheet.dataset.id)p.set('open',sheet.dataset.id);history[push?'pushState':'replaceState'](null,'',location.pathname+(p.size?'?'+p:''))}


// Code sheet
const sheet=$('#sheet'),big=$('#sheet-big'),tabsEl=$('#sheet-tabs'),code=$('#sheet-code'),copyBtn=$('#sheet-copy'),zipBtn=$('#sheet-zip');
const sourceNote=$('#sheet-source-note');
let sheetSource=null,shown=0,opened=0,stopGlassFit=()=>{};
function updateExport(component) {
  const source=exportComponent(component);
  if(isSample(component.id)&&state.coll==='glass'&&!state.q.trim()){
        source.kitSample=true;source.variants=[component.id.slice(6)];
      }
      sheetSource.component=source;
  if (sourceNote) sourceNote.hidden=source.variants[0]===variantOf(component);
}


function moveKnob(instant){const knob=tabsEl.querySelector('.tabs-knob'),b=tabsEl.querySelector('[aria-selected=true]');if(!knob||!b)return;if(instant)knob.style.transition='none';knob.style.width=b.offsetWidth+'px';knob.style.transform=`translateX(${b.offsetLeft}px)`;if(instant){knob.offsetWidth;knob.style.transition=''}}
function drawTabs(list,current){const knob=document.createElement('span');knob.className='tabs-knob';tabsEl.replaceChildren(knob,...list.map(([label,file])=>{const b=document.createElement('button');b.type='button';b.role='tab';b.textContent=label;b.dataset.file=file;b.setAttribute('aria-selected',String(file===current));return b}))}
// A small colouring pass, one expression for all five formats. The text itself is unchanged, so Copy gives the exact source.
const TOKENS=/(<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|(<\/?[a-zA-Z][\w:-]*|\/?>)|\b(import|export|default|from|const|let|var|function|return|if|else|for|while|new|class|async|await|this|true|false|null|undefined)\b|([\w-]+(?==["'{]|\s*:\s))|(#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em|ms|s|%|vh|vw|deg)?)/g,TOKEN_CLASS=['c','s','t','k','a','n'];
const esc=t=>t.replace(/[&<>]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[m]);
function paintCode(text){if(text.length>240000){code.textContent=text;return}let html='',at=0;for(const m of text.matchAll(TOKENS)){const kind=m.slice(1).findIndex(Boolean);if(kind<0)continue;html+=esc(text.slice(at,m.index))+`<span class="${TOKEN_CLASS[kind]}">${esc(m[0])}</span>`;at=m.index+m[0].length}code.innerHTML=html+esc(text.slice(at))}
function showSource(file,instant){const mine=++shown;for(const b of tabsEl.querySelectorAll('button'))b.setAttribute('aria-selected',String(b.dataset.file===file));moveKnob(instant);copyBtn.disabled=true;const slow=setTimeout(()=>{if(mine===shown)code.textContent='Preparing source…'},200);Promise.resolve(sheetSource.load(file)).then(text=>{clearTimeout(slow);if(mine!==shown)return;paintCode(text);code.scrollTop=0;copyBtn.disabled=false;if(!calm.matches)code.animate([{opacity:0},{opacity:1}],{duration:260,easing:'ease-out'})}).catch(()=>{clearTimeout(slow);if(mine===shown)code.textContent='Could not load this file. Please try again.'})}
function openComponent(c){
  if(!details){
    loadDetails().then(()=>{if(!visit.signal.aborted)openComponent(c)})
    return
  }
  setFx(copyBtn);setFx(zipBtn);const mine=++opened;sheet.dataset.id=c.id;$('#sheet-title').textContent=c.name;$('#sheet-desc').textContent=c.description||'';stopGlassFit();big.className='big';big.replaceChildren();code.textContent='';
  sheetSource={load:file=>loadPaletteSource(sheetSource.component,palettes.get(c.id)||'white',file),current:state.file};
  updateExport(c);
  drawTabs(FORMATS,state.file);showDialog(sheet);showSource(state.file,true);saveUrl();
  // Let the dialog start rendering before mounting its live preview.
  requestAnimationFrame(()=>{if(mine!==opened||!sheet.open)return;mountBig(c,true)});
}
// The live preview in the window, with palette dots and, when the component has them, its versions.
function mountBig(c,first){
  stopGlassFit();big.replaceChildren();
  big.parentElement.querySelector('.glass-modal-toolbar')?.remove();
  if(isGlass(c.id)){const toolbar=document.createElement('div'),close=document.createElement('button');toolbar.className='glass-modal-toolbar';close.type='button';close.className='x';close.setAttribute('aria-label','Close');close.innerHTML=$('#sheet-close').innerHTML;close.addEventListener('click',()=>hideDialog(sheet));toolbar.append(close);big.before(toolbar);const preview=createPreview(c);preview.dataset.fillPreview='';finishGlass(preview,c.id,false);big.append(preview);const fit=()=>{const height=Math.round(big.clientHeight);if(preview.isConnected&&height>0)preview.style.setProperty('--sl-glass-preview-height',height+'px');};const observer=new ResizeObserver(fit);observer.observe(big);preview.addEventListener('previewloaded',fit);fit();stopGlassFit=()=>{observer.disconnect();preview.removeEventListener('previewloaded',fit);};return;}
  const f=document.createElement('sl-preview');f.setAttribute('variant',sheetSource.component.kitSample?c.id.slice(6):variantOf(c));f.setAttribute('aria-label',`${c.name} interactive preview`);f.addEventListener('previewloaded',()=>fitPreview(f,big,c.id));big.append(f);if(sheetSource.component.kitSample){finishSample(f,c.id);return}const p=palettes.get(c.id)||'white';details.setPreviewPalette(f,p);fitPreview(f,big,c.id);if(!calm.matches)f.animate([{opacity:0},{opacity:1}],{duration:first?380:260,easing:'ease-out'});
  const ctl=details.paletteControls(f,c.name,v=>{palettes.set(c.id,v);const small=document.querySelector(`.card[data-id="${c.id}"] sl-preview`);if(small)details.setPreviewPalette(small,v);showSource(sheetSource.current)});for(const b of ctl.children)if(b.dataset.palette)b.setAttribute('aria-pressed',String(b.dataset.palette===p));big.append(ctl);
  const list=versionsOf(c);if(list.length<2)return;
  const group=document.createElement('div');group.className='versions';group.setAttribute('role','group');group.setAttribute('aria-label',`${c.name} version`);
  group.innerHTML=list.map(([v,label])=>`<button type="button" data-version="${v}" aria-pressed="${v===variantOf(c)}">${label}</button>`).join('');
  group.addEventListener('click',e=>{const b=e.target.closest('[data-version]');if(!b||b.dataset.version===variantOf(c))return;chosen.set(c.id,b.dataset.version);
    // Swap the window preview and the card preview, then the code and the ZIP follow.
    updateExport(c);mountBig(c,false);showSource(sheetSource.current);
    const card=document.querySelector(`.card[data-id="${c.id}"]`),old=card?.querySelector('sl-preview');if(old){old.remove();card.querySelector('.palette-controls')?.remove();wakeCard(card)}});
  big.append(group);
}
sheet.addEventListener('close',()=>{stopGlassFit();document.documentElement.classList.remove('modal');big.replaceChildren();sheet.dataset.id='';saveUrl()});
visit.on(document,'glassscenechange',event=>{if(sheet.open&&sheetSource?.component?.id===event.detail.id)showSource(sheetSource.current);});
$('#help').addEventListener('close',()=>document.documentElement.classList.remove('modal'));
// A click on the backdrop closes the dialog, and Escape leaves as softly as a click.
for(const d of [sheet,$('#help')]){d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hideDialog(d)});d.addEventListener('cancel',e=>{e.preventDefault();hideDialog(d)})}
$('#sheet-close').addEventListener('click',()=>hideDialog(sheet));$('#help-close').addEventListener('click',()=>hideDialog($('#help')));$('#how')?.addEventListener('click',()=>showDialog($('#help')));
tabsEl.addEventListener('click',e=>{const b=e.target.closest('[data-file]');if(!b)return;sheetSource.current=b.dataset.file;if(sheetSource.component)state.file=b.dataset.file;showSource(b.dataset.file)});
function setFx(b,state,back){clearTimeout(b._t);if(state)b.dataset.state=state;else delete b.dataset.state;if(back)b._t=setTimeout(()=>setFx(b),back)}
copyBtn.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(code.textContent);setFx(copyBtn,'done',1800)}catch{setFx(copyBtn,'fail',1500)}});
zipBtn.addEventListener('click',async()=>{if(zipBtn.dataset.state==='busy')return;const c=sheetSource.component;setFx(zipBtn,'busy');try{const pack=await loadPalettePackage(c,palettes.get(c.id)||'white'),url=URL.createObjectURL(pack.blob),a=document.createElement('a');a.href=url;a.download=pack.filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);setFx(zipBtn,'done',1900)}catch{setFx(zipBtn,'fail',1500)}});


visit.on(document,'click',e=>{const t=e.target;
  const open=t.closest('[data-open]');if(open){openComponent(byId.get(open.closest('.card').dataset.id));return}

  const go=t.closest('[data-go]');if(go)jumpTo(+go.dataset.go);
});
visit.on(window,'popstate',()=>{const p=new URLSearchParams(location.search);state.q=p.get('q')||'';state.coll=p.get('coll')||'';state.cat=p.get('cat')||'buttons';search.value=state.q;build()});

// The library's own search field, with its flying label and suggestions.
const search=$('#q'),field=window.MatteSearchInput.mount($('#search-field'),{items:components.map(c=>c.name)});
        // A click on an empty search field should not draw a second panel.
        // Keep typing and explicit ArrowDown suggestions from the controller.
        function quietEmpty(){
          if(search.value.trim())return
          field.close()
          $('#search-help').textContent='Search the component library.'
        }
        for(const type of ['focus','input','compositionend'])search.addEventListener(type,quietEmpty)
      
let typing;search.addEventListener('input',()=>{clearTimeout(typing);typing=setTimeout(()=>{if(state.q===search.value)return;const top=categoryStart();state.q=search.value;build();saveUrl();scrollTo({top,behavior:'instant'})},140)});
$('#finder').addEventListener('submit',e=>{e.preventDefault();field.close?.()});
visit.on(document,'keydown',e=>{const f=!!e.target.matches?.('input,textarea');if(e.key==='/'&&!f&&!document.querySelector('dialog[open]')){e.preventDefault();search.focus();search.select();return}if(e.key==='Escape'&&f)search.blur();if(e.key==='Enter'&&e.target.classList?.contains('card'))openComponent(byId.get(e.target.dataset.id))});

// Keyboard focus can reach a card before the intersection callback runs.
visit.on(document,'focusin',event=>{
  const card=event.target.closest('.card');
  if(card)wakeCard(card);
});

search.value=state.q;build(true);moveSectionKnob(true);document.fonts.ready.then(()=>{moveSectionKnob(true)});
visit.on(window,'pageshow',e=>{if(e.persisted)document.documentElement.classList.remove('going')});
let resizing;visit.on(window,'resize',()=>{clearTimeout(resizing);resizing=setTimeout(()=>{moveSectionKnob(true);if(sheet.open&&sheetSource?.component){const f=big.querySelector('sl-preview');if(f)fitPreview(f,big,sheetSource.component.id)}for(const s of document.querySelectorAll('.shelf'))for(const c of s.querySelectorAll('.card')){const f=c.querySelector('sl-preview');if(f&&!c.hasAttribute("data-swatch"))fitPreview(f,c.querySelector('.stage'),c.dataset.id)}},180)},{passive:true});
const deep=byId.get(params.get('open')||params.get('component'))
function catalogReady(){
  if(visit.signal.aborted)return
  if(deep)openComponent(deep)
  if(!visit.from)document.dispatchEvent(new Event('sl-catalog-ready'))
}
if(deep&&!details)loadDetails().then(catalogReady)
else catalogReady()

if(!visit.from){
      // A 302 from a retired gallery inherits the old hash. Drop only an
      // unmatched fragment carried through a redirect, never a direct link.
      if(location.hash && !location.search && performance.getEntriesByType('navigation')[0]?.redirectCount &&
         !document.getElementById(location.hash.slice(1))){
        history.replaceState(history.state,'',location.pathname)
      }
      visit.show()
    }
    visit.leave(()=>{
      field.destroy()
      opened++
      shown++
      clearTimeout(typing)
      clearTimeout(resizing)
      stopGlassFit()
    })
}
initialEntry(import.meta.url,mount)
