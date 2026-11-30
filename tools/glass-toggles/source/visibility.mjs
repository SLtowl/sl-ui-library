import {shell,lifecycle,announce,changed,segments} from './shared.mjs';
export function mount(root,options={}){
 const life=lifecycle(root);let value='private';root.querySelector('.gt-stage').innerHTML=shell('<div class="gt-access-controls"></div><p class="gt-explanation"></p>','gt-visibility');const explanation=root.querySelector('.gt-explanation');
 const group=segments(root,{label:'Visibility',choices:[{id:'public',label:'Public',graphic:'globe'},{id:'private',label:'Private',graphic:'lock'}],value,onChange:next=>{value=next;paint();changed(root,options,{value});},life});root.querySelector('.gt-access-controls').append(group.element);
 function paint(){group.set(value);explanation.textContent=value==='public'?'Anyone with the link':'Only you';announce(root,'Preview access only · nothing is shared');}
 const reset=()=>{value=options.initial==='public'?'public':'private';paint();};reset();return{reset,get state(){return{value};},destroy(){life.destroy();}};
}
