import {lifecycle,shell,status} from './shared.mjs';import {createMotion} from './motion.mjs';
export function setup(root,markup,className=''){
 root.querySelector('.gi-stage').innerHTML=shell(markup,className);const life=lifecycle(root),motion=createMotion(root);let destroyed=false;
 return{life,motion,emit(value,onChange,message,error=false){if(message!==undefined)status(root,message,error);onChange?.(value);life.emit(value);},api(state,reset,cleanup){return{reset(){if(!destroyed)reset();},get state(){return state();},destroy(){if(destroyed)return;destroyed=true;cleanup?.();motion.destroy();life.destroy();}};}};
}
export function menu(root,button,content,life,motion){
 const panel=motion.panel(content),set=(open,instant=false)=>{panel.set(open,instant);button.setAttribute('aria-expanded',String(open));};button.setAttribute('aria-expanded','false');
 life.on(button,'click',()=>set(!panel.open));life.on(root,'keydown',e=>{if(e.key==='Escape'&&!e.isComposing&&panel.open){set(false);button.focus();}});
 dismiss(root,life,()=>set(false));return{set,close:(instant=false)=>set(false,instant),get open(){return panel.open;}};
}
export function dismiss(root,life,close){
 life.on(root,'focusout',e=>{if(e.relatedTarget&&!root.querySelector('.gi-shell').contains(e.relatedTarget))close();});
 life.on(root.ownerDocument,'pointerdown',e=>{if(!e.composedPath().includes(root.querySelector('.gi-shell')))close();});
}
export function picker(root,input,list,life,motion,{getOptions,onPick}){
 const panel=motion.panel(list),id='pick-'+crypto.randomUUID();let options=[],active=0,composing=false;list.id=id;list.setAttribute('role','listbox');input.setAttribute('role','combobox');input.setAttribute('aria-controls',id);input.setAttribute('aria-autocomplete','list');input.setAttribute('aria-expanded','false');
 const close=(instant=false)=>{panel.set(false,instant);input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');};
 const highlight=()=>{for(const [i,b]of [...list.children].entries())b.setAttribute('aria-selected',String(i===active));if(panel.open&&options[active])input.setAttribute('aria-activedescendant',id+'-'+active);};
 const refresh=()=>{options=getOptions(input.value);active=0;list.replaceChildren();for(const [i,option]of options.entries()){const b=document.createElement('button');b.type='button';b.className='gi-option';b.dataset.index=i;b.id=id+'-'+i;b.tabIndex=-1;b.setAttribute('role','option');const label=document.createElement('span'),detail=document.createElement('small');label.textContent=option.label;detail.textContent=option.detail||'';if(option.font)label.style.fontFamily=option.font;b.append(label,detail);list.append(b);}panel.set(options.length>0);input.setAttribute('aria-expanded',String(panel.open));highlight();};
 const pick=i=>{if(!options[i])return;onPick(options[i]);close();input.focus();};
 life.on(list,'pointerdown',e=>{if(e.target.closest('[role=option]'))e.preventDefault();});life.on(list,'click',e=>{const b=e.target.closest('[data-index]');if(b)pick(+b.dataset.index);});
 life.on(input,'focus',refresh);life.on(input,'input',()=>{if(!composing)refresh();});life.on(input,'compositionstart',()=>composing=true);life.on(input,'compositionend',()=>{composing=false;refresh();});
 life.on(input,'keydown',e=>{if(e.isComposing||composing)return;if(e.key==='Escape'){close();return;}if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!panel.open)refresh();else if(options.length){active=(active+(e.key==='ArrowDown'?1:-1)+options.length)%options.length;highlight();}}else if(e.key==='Enter'&&panel.open&&options[active]){e.preventDefault();e.stopImmediatePropagation();pick(active);}});
 dismiss(root,life,()=>close());return{refresh,close,get open(){return panel.open;}};
}
export function composition(root,className=''){
 const stage=root.querySelector('.gi-stage'),group=document.createElement('div');group.className='value-composition '+className;stage.firstElementChild.before(group);group.append(root.querySelector('.gi-shell'));const preview=document.createElement('div');preview.className='value-preview';group.append(preview);return{group,preview};
}
