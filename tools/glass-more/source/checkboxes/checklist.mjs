import {frame,row,heading,text,finish} from './shared.mjs';import {selection} from './models.mjs';
const items=[['layout','Check layout'],['copy','Review copy'],['interaction','Try interactions']];
export function mount(root,options={}){
 const ui=frame(root,'gc-checklist',options);let model;ui.body.append(heading(ui,'Ready for review'));
 const choices=items.map(([id,label])=>{const choice=row(ui,{id,label,onChange:value=>{model.set(id,value);paint();ui.emit(snapshot());}});ui.body.append(choice.element);return choice;});
 const progress=text(ui,'div','gc-progress',''),meter=text(ui,'span','gc-meter',''),fill=text(ui,'span','gc-meter-fill',''),count=text(ui,'span','gc-count','0 / 3');meter.setAttribute('role','progressbar');meter.setAttribute('aria-label','Checklist completion');meter.setAttribute('aria-valuemin','0');meter.setAttribute('aria-valuemax','3');meter.append(fill);progress.append(meter,count);ui.body.append(progress);
 const snapshot=()=>({selected:model.values,completed:model.size,total:items.length});
 function paint(){choices.forEach((choice,i)=>choice.set(model.has(items[i][0])));fill.style.width=(model.size/items.length*100)+'%';meter.setAttribute('aria-valuenow',model.size);count.textContent=model.size+' / 3';ui.status(model.size===3?'All three steps checked':'Check each step at your own pace');}
 const reset=()=>{model=selection(items.map(([id])=>id));paint();};reset();return finish(ui,reset,snapshot);
}
