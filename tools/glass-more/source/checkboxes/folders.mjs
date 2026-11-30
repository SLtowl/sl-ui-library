import {frame,row,text,finish} from './shared.mjs';import {selection,groupState} from './models.mjs';
const groups=[{id:'brand',name:'Brand',items:[['logo','Logo.svg'],['colours','Colours.json']]},{id:'content',name:'Content',items:[['brief','Brief.md'],['notes','Notes.txt']]}],ids=groups.flatMap(g=>g.items.map(([id])=>id));
export function mount(root,options={}){
 const ui=frame(root,'gc-folders',options);let model;const parents=[],children=[];
 for(const group of groups){const members=group.items.map(([id])=>id),parent=row(ui,{id:group.id,label:group.name+' folder',graphic:'folder',onChange:value=>{model.all(members,value);paint();ui.emit(snapshot());}});parent.text.textContent=group.name;parents.push({parent,members});ui.body.append(parent.element);const list=text(ui,'div','gc-children','');for(const[id,label]of group.items){const child=row(ui,{id,label,onChange:value=>{model.set(id,value);paint();ui.emit(snapshot());}});children.push({child,id});list.append(child.element);}ui.body.append(list);}
 const snapshot=()=>({selected:model.values,folders:Object.fromEntries(parents.map(({parent,members})=>[parent.input.value,groupState(members,model.values)]))});
 function paint(){for(const{parent,members}of parents){const state=groupState(members,model.values);parent.set(state.checked,state.mixed);}children.forEach(({child,id})=>child.set(model.has(id)));ui.status(model.size+' of 4 sample files · folders stay independent');}
 const reset=()=>{model=selection(ids);paint();};reset();return finish(ui,reset,snapshot);
}
