import {frame,row,text,finish} from './shared.mjs';import {selection,groupState} from './models.mjs';
const items=[['cover','Cover.png'],['brief','Brief.pdf'],['notes','Notes.md']],ids=items.map(([id])=>id);
export function mount(root,options={}){
 const ui=frame(root,'gc-files',options);let model;const master=row(ui,{id:'all',label:'Select all files',onChange:value=>{model.all(ids,value);paint();ui.emit(snapshot());}});ui.body.append(master.element,text(ui,'div','gc-rule',''));
 const choices=items.map(([id,label])=>{const choice=row(ui,{id,label,graphic:'file',onChange:value=>{model.set(id,value);paint();ui.emit(snapshot());}});ui.body.append(choice.element);return choice;});
 const snapshot=()=>({selected:model.values,...groupState(ids,model.values)});
 function paint(){const state=groupState(ids,model.values);master.set(state.checked,state.mixed);choices.forEach((choice,i)=>choice.set(model.has(ids[i])));ui.status(model.size+' of 3 sample files selected');}
 const reset=()=>{model=selection(ids);paint();};reset();return finish(ui,reset,snapshot);
}
