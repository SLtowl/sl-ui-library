import {shell,switchControl,setSwitch,lifecycle,announce,changed} from './shared.mjs';
export function mount(root,options={}){
 const life=lifecycle(root),media=root.ownerDocument.defaultView.matchMedia('(prefers-reduced-motion: reduce)');let enabled=false,end=false;
 root.querySelector('.gt-stage').innerHTML=shell(switchControl('Reduce motion','motion')+'<div class="gt-motion-demo"><div class="gt-motion-rail" aria-hidden="true"><span class="gt-motion-dot"></span></div><button class="gt-demo-button" type="button">Preview</button></div>','gt-motion');
 const surface=root.querySelector('.gt-shell'),button=root.querySelector('[role=switch]'),rail=root.querySelector('.gt-motion-rail'),preview=root.querySelector('.gt-demo-button'),snapshot=()=>({enabled,effective:enabled||media.matches,end});
 function paint(){setSwitch(button,enabled);surface.dataset.effectiveReduced=String(enabled||media.matches);rail.dataset.end=String(end);announce(root,media.matches?'System reduced motion respected':enabled?'Motion reduced · sample only':'Smooth motion · sample only');}
 life.on(button,'click',()=>{enabled=!enabled;paint();changed(root,options,snapshot());});life.on(preview,'click',()=>{end=!end;paint();changed(root,options,snapshot());});life.on(media,'change',()=>{paint();changed(root,options,snapshot());});
 const reset=()=>{enabled=!!options.initial;end=false;paint();};reset();return{reset,get state(){return snapshot();},destroy(){life.destroy();}};
}
