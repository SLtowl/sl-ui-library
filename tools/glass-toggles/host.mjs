import {presentationCSS} from '../glass-presentation.mjs';
import material from './source/shared.css';import toggles from './source/toggles.css';
import {attachScene} from './source/scene.mjs';import {paletteCSS,mountControls} from './source/palette.mjs';
const css=material+'\n'+toggles,instances=new WeakMap(),sheets=new WeakMap();
export function createHost(kind,mountController){
 function font(doc,base,assets={}){if([...doc.fonts].some(face=>face.family.replaceAll('"','').replaceAll("'",'')==='Instrument Sans'))return;const face=new FontFace('Instrument Sans',`url("${assets['instrument-sans-variable.woff2']||new URL('instrument-sans-variable.woff2',base).href}")`,{weight:'400 700',display:'swap'});doc.fonts.add(face);face.load().catch(()=>{});}
 function mount(host,options={},demo=false){
  instances.get(host)?.destroy();const doc=host.ownerDocument,root=host.shadowRoot||host.attachShadow({mode:'open'}),text=options.cssText||css;let cache=sheets.get(doc);if(!cache){cache=new Map();sheets.set(doc,cache);}let sheet=cache.get(text);if(!sheet){sheet=new CSSStyleSheet();sheet.replaceSync(text);cache.set(text,sheet);if(cache.size>16)cache.delete(cache.keys().next().value);}
  root.innerHTML=`<div class="tile" data-kind="${kind}" data-scene="pastel"><div class="blobs" aria-hidden="true"><i></i><i></i><i></i></div><div class="gt-stage"></div><p class="gt-status" role="status" aria-live="polite"></p></div>`;
  const extra=new CSSStyleSheet();extra.replaceSync(presentationCSS+':host{display:block;width:100%;min-width:0}'+(options.catalog?'.tile{border-radius:0}':'')+(!demo?'.tile{min-height:0;contain:layout style;isolation:auto;overflow:visible;background:transparent}.blobs{display:none}.gt-stage{min-height:0;padding:0}.gt-status{position:relative;inset:auto;margin:12px 0 0}':''));root.adoptedStyleSheets=[sheet,extra];
  const tile=root.querySelector('.tile'),assetBase=options.assetBase||new URL('./packages/glass-toggle-'+kind+'/',doc.baseURI);font(doc,assetBase,options.fontAssets);
  const config={...options};for(const key of ['assetBase','fontAssets','cssText','catalog','onSceneChange','scene','controls'])delete config[key];
  const controller=mountController(tile,config),scene=attachScene(tile),boundary=new AbortController();let currentScene=options.scene||'pastel',disposed=false,release=()=>{};scene.setScene(currentScene);
  // Only a disclosure that actually handled Escape owns the event.
  root.addEventListener('keydown',event=>{if(event.key==='Escape'&&event.defaultPrevented)event.stopPropagation();},{signal:boundary.signal});
  const setScene=(value,notify=true)=>{if(disposed)return;scene.setScene(value);currentScene=structuredClone(value);if(notify)options.onSceneChange?.(structuredClone(currentScene));else release.setScene?.(currentScene);};
  if(options.controls??demo){const wrap=doc.createElement('div');wrap.className='palette-host';tile.append(wrap);const palette=wrap.attachShadow({mode:'open'}),ps=new CSSStyleSheet();ps.replaceSync(paletteCSS+presentationCSS);palette.adoptedStyleSheets=[ps];release=mountControls(palette,wrap,setScene,()=>controller.reset(),currentScene);}
  const api={get state(){return structuredClone(controller.state);},get scene(){return structuredClone(currentScene);},reset(){if(!disposed)controller.reset();},setScene,destroy(){if(disposed)return;disposed=true;boundary.abort();release();scene.destroy();controller.destroy();root.replaceChildren();instances.delete(host);}};instances.set(host,api);return api;
 }
 return{mount:(host,options)=>mount(host,options,false),mountPreview:(host,options)=>mount(host,options,true)};
}
