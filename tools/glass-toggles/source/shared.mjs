const paths={
 wifi:'<path class="gt-arc a3" d="M3 8a15 15 0 0 1 18 0"/><path class="gt-arc a2" d="M6 12a10 10 0 0 1 12 0"/><path class="gt-arc a1" d="M9 16a5 5 0 0 1 6 0"/><circle cx="12" cy="20" r=".7" fill="currentColor" stroke="none"/>',
 bell:'<path d="M6 9a6 6 0 0 1 12 0c0 7 3 7 3 8H3c0-1 3-1 3-8ZM10 21h4"/><path class="gt-bell-ray" d="M3 5 2 7M21 5l1 2"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>',
 moon:'<path d="M20.5 13.5A8.5 8.5 0 0 1 10.5 3a9 9 0 1 0 10 10.5Z"/>',
 system:'<rect x="3" y="4" width="18" height="13" rx="3"/><path d="M8 21h8M12 17v4"/>',
 mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M9 22h6"/><path class="gt-slash" pathLength="1" d="m3 3 18 18"/>',
 camera:'<rect x="3" y="6" width="12" height="13" rx="3"/><path d="m15 10 6-4v14l-6-4"/><path class="gt-slash" pathLength="1" d="m3 3 18 18"/>',
 focus:'<path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3M21 16v3a2 2 0 0 1-2 2h-3"/><circle cx="12" cy="12" r="3"/>',
 globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
 file:'<path d="M6 3h9l4 4v14H6V3ZM14 3v5h5M9 12h7M9 16h4"/><path class="gt-saved-check" pathLength="1" d="m14 18 2 2 4-5"/>',
 subtitles:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 11h3M13 11h4M7 15h10"/>',
 motion:'<circle cx="16" cy="12" r="5"/><path class="gt-speed" d="M3 7h4M2 12h4M3 17h4"/>',
 check:'<path d="m5 12 4.5 4.5L19 7"/>',
};
export const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]||''}</svg>`;
export const shell=(content,extra='')=>`<div class="gt-shell gl ${extra} gt-head"><span class="lit" aria-hidden="true"></span>${content}</div>`;
export function lifecycle(root){const abort=new AbortController();let alive=true;return{on:(el,type,fn)=>el.addEventListener(type,fn,{signal:abort.signal}),get alive(){return alive;},destroy(){alive=false;abort.abort();}};}
export function announce(root,text){root.querySelector('.gt-status').textContent=text;}
export function changed(root,options,value){const snapshot=structuredClone(value);options.onChange?.(snapshot);root.dispatchEvent(new CustomEvent('sl-toggle-change',{bubbles:true,composed:true,detail:structuredClone(value)}));}
export function switchControl(name,graphic,extra=''){
 return `<button class="gt-switch ${extra}" role="switch" type="button" aria-checked="false" aria-label="${name}"><span class="gt-symbol">${icon(graphic)}</span><span class="gt-label">${name}</span><span class="gt-track" aria-hidden="true"><span class="gt-thumb"></span></span></button>`;
}
export function setSwitch(button,value){button.setAttribute('aria-checked',String(value));button.closest('.gt-shell').dataset.on=String(value);}
export function segments(root,{label,choices,value,onChange,life}){
 const group=root.ownerDocument.createElement('div');group.className='gt-segments';group.setAttribute('role','radiogroup');group.setAttribute('aria-label',label);group.innerHTML='<span class="gt-selection" aria-hidden="true"></span>';group.style.setProperty('--count',choices.length);
 let selected=value;
 const buttons=choices.map(({id,label,graphic})=>{const b=root.ownerDocument.createElement('button');b.type='button';b.className='gt-segment';b.setAttribute('role','radio');b.dataset.value=id;if(graphic)b.innerHTML=icon(graphic);const span=root.ownerDocument.createElement('span');span.textContent=label;b.append(span);group.append(b);life.on(b,'click',()=>{set(id);onChange(id);});return b;});
 function set(next){const index=choices.findIndex(c=>c.id===next);if(index<0)throw TypeError('Unknown selection');selected=next;group.style.setProperty('--index',index);buttons.forEach((b,i)=>{b.setAttribute('aria-checked',String(i===index));b.tabIndex=i===index?0:-1;});}
 life.on(group,'keydown',event=>{if(!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','Home','End'].includes(event.key))return;event.preventDefault();const i=choices.findIndex(c=>c.id===selected),index=event.key==='Home'?0:event.key==='End'?choices.length-1:(i+(['ArrowLeft','ArrowUp'].includes(event.key)?-1:1)+buttons.length)%buttons.length;set(choices[index].id);buttons[index].focus();onChange(selected);});set(value);
 return{element:group,set,get value(){return selected;}};
}
export function panel(root,content,life){
 const wrap=root.ownerDocument.createElement('div');wrap.className='gt-disclosure';content.before(wrap);wrap.append(content);content.hidden=false;let opened=false;
 const measure=()=>{if(life.alive)wrap.style.height=(opened?content.getBoundingClientRect().height:0)+'px';};
 const observer=new ResizeObserver(measure);observer.observe(content);
 function set(value,instant=false){opened=!!value;if(instant)wrap.dataset.instant='';wrap.dataset.open=String(opened);wrap.inert=!opened;wrap.setAttribute('aria-hidden',String(!opened));measure();if(instant){void wrap.offsetHeight;delete wrap.dataset.instant;}}
 set(false,true);return{set,get open(){return opened;},destroy(){observer.disconnect();}};
}
