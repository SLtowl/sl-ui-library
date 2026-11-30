import {shell,lifecycle,announce,changed,segments} from './shared.mjs';
export function mount(root,options={}){
 const life=lifecycle(root),media=root.ownerDocument.defaultView.matchMedia('(prefers-color-scheme: dark)');let value='system';
 root.querySelector('.gt-stage').innerHTML=shell('<div class="gt-theme-controls"></div><div class="gt-theme-preview" aria-label="Theme example"><i></i><i></i><i></i></div>','gt-theme');
 const preview=root.querySelector('.gt-theme-preview'),group=segments(root,{label:'Theme',choices:[{id:'light',label:'Light',graphic:'sun'},{id:'system',label:'System',graphic:'system'},{id:'dark',label:'Dark',graphic:'moon'}],value,onChange:next=>{value=next;paint();changed(root,options,snapshot());},life});root.querySelector('.gt-theme-controls').append(group.element);
 const effective=()=>value==='system'?(media.matches?'dark':'light'):value,snapshot=()=>({value,effective:effective()});
 function paint(){group.set(value);preview.dataset.theme=effective();announce(root,(value==='system'?'System · ':'')+(effective()==='dark'?'Dark':'Light')+' preview');}
 life.on(media,'change',()=>{if(value==='system'){paint();changed(root,options,snapshot());}});
 const reset=()=>{value=['light','system','dark'].includes(options.initial)?options.initial:'system';paint();};reset();return{reset,get state(){return snapshot();},destroy(){life.destroy();}};
}
