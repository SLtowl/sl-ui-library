import {menu} from './ui.mjs';
export function selectOnly(root,trigger,list,life,motion,{options,onPick,selected}){
 const id='select-'+crypto.randomUUID(),choices=menu(root,trigger,list,life,motion);let active=0,current=selected;
 trigger.setAttribute('role','combobox');trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-controls',id);list.id=id;list.setAttribute('role','listbox');
 const highlight=()=>{[...list.children].forEach((el,i)=>{el.dataset.active=String(i===active);el.setAttribute('aria-selected',String(options[i].key===current));});if(choices.open)trigger.setAttribute('aria-activedescendant',id+'-'+active);else trigger.removeAttribute('aria-activedescendant');};
 function setSelected(key){current=key;active=Math.max(0,options.findIndex(o=>o.key===key));highlight();}
 const close=(instant=false)=>{choices.close(instant);highlight();};
 const open=()=>{choices.set(true);highlight();};
 const pick=i=>{const option=options[i];if(!option)return;setSelected(option.key);onPick(option);close();trigger.focus();};
 for(const [i,option]of options.entries()){const button=document.createElement('button');button.type='button';button.className='gi-option select-option';button.id=id+'-'+i;button.tabIndex=-1;button.setAttribute('role','option');const title=document.createElement('span'),detail=document.createElement('small');title.textContent=option.label;detail.textContent=option.detail||'';if(option.font)title.style.fontFamily=option.font;button.append(title,detail);life.on(button,'pointerdown',e=>e.preventDefault());life.on(button,'click',()=>pick(i));list.append(button);}
 life.on(trigger,'click',()=>{active=Math.max(0,options.findIndex(o=>o.key===current));highlight();});
 life.on(trigger,'keydown',e=>{if(e.isComposing)return;const key=e.key;if(['ArrowDown','ArrowUp','Home','End'].includes(key)){e.preventDefault();const wasOpen=choices.open;if(!wasOpen)open();if(key==='Home')active=0;else if(key==='End')active=options.length-1;else if(wasOpen)active=(active+(key==='ArrowDown'?1:-1)+options.length)%options.length;highlight();}else if((key==='Enter'||key===' ')&&choices.open){e.preventDefault();pick(active);}else if(key==='Escape'){close();}else if(key==='Tab'){close();}});
 // The same shell dismissal closes the menu. Clear the active descendant when focus leaves.
 life.on(trigger,'blur',()=>trigger.removeAttribute('aria-activedescendant'));life.on(root.ownerDocument,'pointerdown',e=>{if(!e.composedPath().includes(root.querySelector('.gi-shell')))close();});setSelected(selected);return{close,setSelected,get open(){return choices.open;}};
}
