export const validIndex=(value,length)=>Number.isInteger(value)&&value>=0&&value<length;
export const folders={
 '/':[{name:'Projects',folder:true},{name:'Archive',folder:true}],
 '/Projects':[{name:'Website',folder:true},{name:'Mobile',folder:true}],
 '/Projects/Website':[{name:'Assets',folder:true},{name:'Brief.fig',folder:false}],
 '/Projects/Website/Assets':[{name:'Cover.png',folder:false},{name:'Logo.svg',folder:false}],
 '/Projects/Mobile':[{name:'Screens.fig',folder:false}],
 '/Archive':[{name:'Notes.md',folder:false}],
};
export const parentPath=path=>path==='/'?'/':path.slice(0,path.lastIndexOf('/'))||'/';
export const childPath=(path,name)=>(path==='/'?'':path)+'/'+name;
export function visitHistory(state,route){if(!['Home','Library','Saved'].includes(route))return false;if(state.entries[state.cursor]===route)return false;state.entries=state.entries.slice(0,state.cursor+1);state.entries.push(route);state.cursor=state.entries.length-1;return true;}
export function moveHistory(state,delta){const next=state.cursor+delta;if(!validIndex(next,state.entries.length))return false;state.cursor=next;return true;}
