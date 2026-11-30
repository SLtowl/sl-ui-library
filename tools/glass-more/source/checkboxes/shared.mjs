const paths={file:'<path d="M6 3h9l4 4v14H6V3ZM14 3v5h5M9 12h6M9 16h4"/>',folder:'<path d="M3 7V5a2 2 0 0 1 2-2h5l3 4h6a2 2 0 0 1 2 2v10H3V7Z"/>',check:'<path d="m5 12 4.5 4.5L19 7"/>'};
export const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]||''}</svg>`;
export function frame(root,name,options={}){
 const abort=new AbortController();let alive=true;
 root.querySelector('.gc-stage').innerHTML='<div class="gc-shell gl '+name+' gc-head"><span class="lit" aria-hidden="true"></span><div class="gc-content"></div></div>';
 const body=root.querySelector('.gc-content');body.setAttribute('role','group');body.setAttribute('aria-label',name.replace('gc-','')+' choices');
 return{root,body,on:(el,type,fn)=>el.addEventListener(type,fn,{signal:abort.signal}),status(text){root.querySelector('.gc-status').textContent=text;},emit(value){const snapshot=structuredClone(value);options.onChange?.(snapshot);root.dispatchEvent(new CustomEvent('sl-checkbox-change',{bubbles:true,composed:true,detail:structuredClone(value)}));},get alive(){return alive;},destroy(){if(!alive)return;alive=false;abort.abort();}};
}
export function row(ui,{id,label,onChange,graphic,extra='',suffix}){
 const doc=ui.root.ownerDocument,wrap=doc.createElement('label');wrap.className='gc-option '+extra;const input=doc.createElement('input');input.type='checkbox';input.value=id;input.setAttribute('aria-label',label);
 const box=doc.createElement('span');box.className='gc-box';box.setAttribute('aria-hidden','true');box.innerHTML='<svg viewBox="0 0 24 24"><path class="gc-tick" pathLength="1" d="m5 12 4.5 4.5L19 7"/><path class="gc-minus" pathLength="1" d="M6 12h12"/></svg>';wrap.append(input,box);
 if(graphic){const glyph=doc.createElement('span');glyph.className='gc-icon';glyph.innerHTML=icon(graphic);wrap.append(glyph);}
 const text=doc.createElement('span');text.className='gc-text';text.textContent=label;wrap.append(text);if(suffix){const value=doc.createElement('span');value.className='gc-suffix';value.textContent=suffix;wrap.append(value);}
 ui.on(input,'change',()=>onChange(input.checked));return{element:wrap,input,text,set(checked,mixed=false){input.checked=!!checked;input.indeterminate=!!mixed;},disable(value){input.disabled=!!value;wrap.dataset.disabled=String(!!value);}};
}
export function text(ui,tag,className,value){const el=ui.root.ownerDocument.createElement(tag);el.className=className;el.textContent=value;return el;}
export function heading(ui,label,right=''){const line=text(ui,'div','gc-heading','');line.append(text(ui,'span','',label));if(right)line.append(text(ui,'span','gc-muted',right));return line;}
export function finish(ui,reset,state){return{reset(){if(ui.alive)reset();},get state(){return structuredClone(state());},destroy(){ui.destroy();}};}
