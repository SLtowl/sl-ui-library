export function selection(ids,initial=[],limit=Infinity){
 const allowed=new Set(ids);let selected=new Set();
 const valid=id=>{if(!allowed.has(id))throw TypeError('Unknown choice: '+id);};
 for(const id of initial){valid(id);selected.add(id);}if(selected.size>limit)throw RangeError('Selection exceeds limit');
 return{set(id,value){valid(id);if(value&&!selected.has(id)&&selected.size>=limit)return false;if(value)selected.add(id);else selected.delete(id);return true;},all(group,value){group.forEach(valid);const next=new Set(selected);for(const id of group){if(value)next.add(id);else next.delete(id);}if(next.size>limit)return false;selected=next;return true;},has:id=>selected.has(id),get values(){return ids.filter(id=>selected.has(id));},get size(){return selected.size;}};
}
export function groupState(ids,values){const selected=new Set(values),count=ids.filter(id=>selected.has(id)).length;return{checked:ids.length>0&&count===ids.length,mixed:count>0&&count<ids.length,count};}
export function permissionChange(values,id,enabled){if(!['view','edit','invite'].includes(id))throw TypeError('Unknown permission');const result=new Set(values);if(enabled){result.add(id);if(id!=='view')result.add('view');}else{result.delete(id);if(id==='view'){result.delete('edit');result.delete('invite');}}return['view','edit','invite'].filter(value=>result.has(value));}
export const extras=[{id:'backup',name:'Daily backup',cents:500},{id:'support',name:'Priority support',cents:900},{id:'history',name:'Version history',cents:800}];
export const totalCents=values=>1200+extras.filter(extra=>values.includes(extra.id)).reduce((sum,extra)=>sum+extra.cents,0);
export const money=cents=>'$'+(cents/100).toFixed(2);
export const sampleTasks=[{title:'Review landing page',open:true,mine:true,starred:false},{title:'Update icons',open:false,mine:true,starred:true},{title:'Write notes',open:true,mine:false,starred:true},{title:'Check mobile',open:true,mine:true,starred:true}];
export const filterTasks=(values,tasks=sampleTasks)=>tasks.filter(task=>values.every(key=>task[key]===true));
