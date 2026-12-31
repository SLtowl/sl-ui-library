// Reuse the same compiled controllers/material as the actual catalog and standalone packages.
export function glassRegistryName(id){
 if(id.startsWith('glass-input-'))return 'SLGlassInputs';
 if(id.startsWith('glass-toggle-'))return 'SLGlassToggles';
 return 'SLGlassMore';
}
export async function mountLibraryComponents(signal){
 const stage=document.querySelector('[data-demo]'),hosts=[...document.querySelectorAll('[data-glass-component]')],instances=new Map();
 await Promise.all(hosts.map(async host=>{
  const id=host.dataset.glassComponent;
  await import('/packages/'+id+'/buttons.js');
  if(signal?.aborted)return;
  const registry=globalThis[glassRegistryName(id)];
  const controller=registry[id].mountPreview(host,{assetBase:new URL('/packages/'+id+'/',location.href),controls:false});
  const height=({states:260,motion:260,palette:260,choice:260,password:360,upload:380,sliders:340,menus:540,tabs:340,typography:360,filters:540,commands:540,pagination:420,confirm:360,numbers:360,labels:360,overlays:340,loading:340,undo:340})[stage?.dataset.demo];
  const layout=new CSSStyleSheet();layout.replaceSync((height?'.tile{height:'+height+'px!important;min-height:0!important;border-radius:0}.gi-stage,.gm-stage,.gn-stage,.gs-stage{min-height:0!important}':'')+'.gt-stage,.gc-stage{height:100%!important;min-height:0!important;padding:32px 16px!important}@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}');
  host.shadowRoot.adoptedStyleSheets=[...host.shadowRoot.adoptedStyleSheets,layout];instances.set(host,controller);
 }));
 const scenes={blue:{stops:['#6f96ff','#a5c9ff','#809af0']},plum:{stops:['#bd8de8','#ecd1ff','#cf9bbf']}};
 function setScene(value){for(const controller of instances.values())controller.setScene(scenes[value]||value);}
 function selectScene(value){
  setScene(value);
  for(const button of stage?.querySelectorAll('[data-glass-scene]')||[])button.setAttribute('aria-pressed',String(button.dataset.glassScene===value));
 }
 for(const button of stage?.querySelectorAll('[data-glass-scene]')||[])button.addEventListener('click',()=>selectScene(button.dataset.glassScene));
 function setCalm(calm){
  for(const host of hosts){
   let style=host.shadowRoot.querySelector('[data-calm-style]');
   if(!style){style=document.createElement('style');style.dataset.calmStyle='';host.shadowRoot.append(style);}
   style.textContent=calm?'*,*::before,*::after{animation:none!important;transition:none!important}':'';
  }
 }
 function resetDemo(){
  for(const controller of instances.values())controller.reset();
  selectScene('pastel');setCalm(false);
  for(const preview of stage?.querySelectorAll('sl-preview')||[])preview.reset();
 }
 function release(){
  for(const controller of instances.values())controller.destroy();
  instances.clear();
 }
 signal?.addEventListener('abort',release,{once:true});
 addEventListener('pagehide',event=>{if(!event.persisted)release();},{signal});
 return {resetDemo,setCalm};
}
