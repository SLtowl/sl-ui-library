import {snap} from './models.mjs';
const paths={speaker:'<path d="M4 9h4l5-4v14l-5-4H4V9Z"/><path class="gs-sound-mid" d="M16 8a6 6 0 0 1 0 8"/><path class="gs-sound-high" d="M19 5a10 10 0 0 1 0 14"/><path class="gs-silent" pathLength="1" d="m3 3 18 18"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>',plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>'};
export const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]||''}</svg>`;
export function frame(root,kind,options={}){
 const abort=new AbortController(),cleanups=[];let alive=true;root.querySelector('.gs-stage').innerHTML='<div class="gs-shell gl gs-'+kind+' gs-head"><span class="lit" aria-hidden="true"></span><div class="gs-content"></div></div>';
 return{root,body:root.querySelector('.gs-content'),on:(target,type,fn,extra={})=>target.addEventListener(type,fn,{...extra,signal:abort.signal}),dispose:fn=>cleanups.push(fn),get alive(){return alive;},status(text){root.querySelector('.gs-status').textContent=text;},emit(value){options.onChange?.(structuredClone(value));root.dispatchEvent(new CustomEvent('sl-slider-change',{bubbles:true,composed:true,detail:structuredClone(value)}));},destroy(){if(!alive)return;alive=false;for(const fn of cleanups)fn();abort.abort();delete root.dataset.drag;delete root.dataset.follow;}};
}
// Keep the short visual follow alive through release, without delaying input values.
export function pointerMotion(ui){
 const win=ui.root.ownerDocument.defaultView;let settle;
 const clear=()=>{win.clearTimeout(settle);settle=undefined;delete ui.root.dataset.drag;delete ui.root.dataset.follow;};
 ui.dispose(clear);
 return{start(){if(!ui.alive)return;win.clearTimeout(settle);settle=undefined;ui.root.dataset.drag='true';ui.root.dataset.follow='true';},stop(){delete ui.root.dataset.drag;win.clearTimeout(settle);if(!ui.alive){clear();return;}if(ui.root.dataset.follow)settle=win.setTimeout(clear,90);}};
}
export function text(ui,tag,className,value){const el=ui.root.ownerDocument.createElement(tag);el.className=className;el.textContent=value;return el;}
export function header(ui,label){const line=text(ui,'div','gs-top',''),title=text(ui,'span','gs-title',label),output=text(ui,'output','gs-value','');line.append(title,output);return{element:line,output};}
export function range(ui,{label,min,max,step=1,value,format=String,onInput}){
 const rail=text(ui,'div','gs-rail',''),input=ui.root.ownerDocument.createElement('input');input.type='range';input.className='gs-native';input.min=min;input.max=max;input.step=step;input.setAttribute('aria-label',label);const track=text(ui,'span','gs-track',''),fill=text(ui,'span','gs-fill',''),knob=text(ui,'span','gs-knob','');for(const el of[track,fill,knob])el.setAttribute('aria-hidden','true');rail.append(input,track,fill,knob);
 const motion=pointerMotion(ui);let current=value,drag;
 function set(next){current=snap(next,min,max,step);input.value=current;input.setAttribute('aria-valuetext',format(current));const p=(current-min)/(max-min);knob.style.left=`calc(${p*100}% - ${28*p}px)`;fill.style.width=`calc(${p*100}% - ${28*p}px)`;}
 ui.on(input,'input',()=>{const value=snap(input.valueAsNumber,min,max,step);set(value);onInput(value);});
 ui.on(input,'pointerdown',event=>{const r=knob.getBoundingClientRect();drag={id:event.pointerId,x:event.clientX,y:event.clientY};if(Math.abs(event.clientX-(r.left+r.width/2))<=14)motion.start();});
 const stop=()=>{drag=undefined;motion.stop();};
 ui.on(ui.root.ownerDocument,'pointermove',event=>{if(drag?.id===event.pointerId&&Math.abs(event.clientX-drag.x)+Math.abs(event.clientY-drag.y)>3)motion.start();},{capture:true});
 ui.on(ui.root.ownerDocument,'pointerup',stop,{capture:true});ui.on(ui.root.ownerDocument,'pointercancel',stop,{capture:true});ui.on(ui.root.ownerDocument.defaultView,'blur',stop);ui.dispose(stop);set(value);
 return{element:rail,input,set,get value(){return current;}};
}
export function scalar(root,kind,options,config){
 const ui=frame(root,kind,options),top=header(ui,config.label);ui.body.append(top.element);let value=snap(options.initial??config.initial,config.min,config.max,config.step??1),control;
 const preview=config.preview?.(ui),format=config.format||String;
 function paint(){control.set(value);top.output.textContent=format(value);config.paint?.(ui,preview,value);ui.status(config.status||'Local preview only');}
 const snapshot=()=>({value,unit:config.unit||'',...(config.snapshot?.(preview)||{})});
 const commit=next=>{const before=value;value=snap(next,config.min,config.max,config.step??1);paint();if(value!==before)ui.emit(snapshot());};
 control=range(ui,{label:config.label,min:config.min,max:config.max,step:config.step??1,value,format,onInput:commit});const row=text(ui,'div','gs-range-row','');row.append(control.element);ui.body.append(row);if(preview)ui.body.append(preview.element);config.controls?.(ui,top,commit,()=>value);
 const reset=()=>{value=snap(options.initial??config.initial,config.min,config.max,config.step??1);paint();};reset();return{reset(){if(ui.alive)reset();},get state(){return structuredClone(snapshot());},destroy(){ui.destroy();}};
}
export function preview(ui,extra=''){return text(ui,'div','gs-preview '+extra,'');}
