export const validText=(value,max=64)=>typeof value==='string'&&value.trim().length>0&&value.length<=max;
export const validIndex=(value,length)=>Number.isInteger(value)&&value>=0&&value<length;
export const clamp=(value,min,max)=>Math.min(Math.max(value,min),Math.max(min,max));
export const filterActions=(actions,query)=>actions.map((label,index)=>({label,index})).filter(item=>item.label.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
export const defaultActions=['New project','Open collection','Rename draft','View activity','Show shortcuts'];
export const defaultPages=[
 'Start with one clear action. Give it room, then keep every state legible. A quiet surface should still show what can change.',
 'Motion explains the change. Keep the glass still, move the content gently, and let a fast reversal continue from where it is.',
 'Finish with the details. Test the keyboard, narrow layouts and every background. Keep editable text literal and the result easy to undo.',
];
