import {shell,icon,lifecycle,announce,changed,segments} from './shared.mjs';
export function mount(root,options={}){
 const life=lifecycle(root);let value='off';root.querySelector('.gt-stage').innerHTML=shell('<span class="gt-symbol">'+icon('camera')+'</span><div class="gt-camera-controls"></div>','gt-camera');
 const surface=root.querySelector('.gt-shell'),group=segments(root,{label:'Camera',choices:[{id:'on',label:'On'},{id:'off',label:'Off'}],value,onChange:next=>{value=next;paint();changed(root,options,{enabled:value==='on'});},life});root.querySelector('.gt-camera-controls').append(group.element);
 function paint(){group.set(value);surface.dataset.on=String(value==='on');announce(root,'Camera '+value+' · no camera access');}
 const reset=()=>{value=options.initial?'on':'off';paint();};reset();return{reset,get state(){return{enabled:value==='on'};},destroy(){life.destroy();}};
}
