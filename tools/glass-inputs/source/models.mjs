const fail=error=>({ok:false,error});
const number=n=>String(Math.round(n*1000)/1000);
export const easingPresets={Smooth:[.3,.7,.2,1],Snappy:[.2,.8,.2,1],Linear:[0,0,1,1],Spring:[.34,1.3,.5,1]};
export const easingText=points=>`cubic-bezier(${points.map(number).join(', ')})`;
export function parseEasing(text){
 if(typeof text!=='string')return fail('Enter a cubic-bezier curve.');
 const named=Object.entries(easingPresets).find(([key])=>key.toLowerCase()===text.trim().toLowerCase());
 const raw=named?named[1]:text.trim().match(/^cubic-bezier\(\s*([+-]?(?:\d*\.)?\d+)\s*,\s*([+-]?(?:\d*\.)?\d+)\s*,\s*([+-]?(?:\d*\.)?\d+)\s*,\s*([+-]?(?:\d*\.)?\d+)\s*\)$/i)?.slice(1).map(Number);
 if(!raw||raw.some(n=>!Number.isFinite(n)))return fail('Use cubic-bezier(x1, y1, x2, y2).');
 if(raw[0]<0||raw[0]>1||raw[2]<0||raw[2]>1||raw[1]<-.5||raw[1]>1.5||raw[3]<-.5||raw[3]>1.5)return fail('X: 0–1 · Y: −0.5–1.5.');
 return{ok:true,points:[...raw],css:easingText(raw)};
}
export const shadowText=s=>`${number(s.x)} ${number(s.y)} ${number(s.blur)} ${number(s.spread)} ${s.color.toLowerCase()} / ${number(s.opacity)}%${s.inset?' inset':''}`;
export function shadowValue(s){
 const bounds={x:[-64,64],y:[-64,64],blur:[0,64],spread:[-32,32],opacity:[0,100]};
 for(const [key,[low,high]]of Object.entries(bounds))if(!Number.isFinite(s[key])||s[key]<low||s[key]>high)return fail(`${key}: ${low} to ${high}.`);
 if(!/^#[a-f\d]{6}$/i.test(s.color))return fail('Use a six-digit HEX colour.');
 const color=s.color.toLowerCase(),rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
 const value={x:s.x,y:s.y,blur:s.blur,spread:s.spread,color,opacity:s.opacity,inset:!!s.inset};
 return{ok:true,...value,text:shadowText(value),css:`${s.inset?'inset ':''}${number(s.x)}px ${number(s.y)}px ${number(s.blur)}px ${number(s.spread)}px rgba(${rgb.join(', ')}, ${number(s.opacity/100)})`};
}
export function parseShadow(text){
 if(typeof text!=='string')return fail('Enter a shadow value.');
 const tokens=text.trim().match(/^([+-]?(?:\d*\.)?\d+)(?:px)?\s+([+-]?(?:\d*\.)?\d+)(?:px)?\s+([+-]?(?:\d*\.)?\d+)(?:px)?\s+([+-]?(?:\d*\.)?\d+)(?:px)?\s+(#[a-f\d]{6})\s*\/\s*((?:\d*\.)?\d+)%\s*(inset)?$/i);
 return tokens?shadowValue({x:+tokens[1],y:+tokens[2],blur:+tokens[3],spread:+tokens[4],color:tokens[5],opacity:+tokens[6],inset:!!tokens[7]}):fail('Use X Y Blur Spread #HEX / opacity%.');
}
export function pageText(pages){const spans=[];for(let i=0;i<pages.length;i++){const start=pages[i];let end=start;while(pages[i+1]===end+1)end=pages[++i];spans.push(start===end?String(start):`${start}–${end}`);}return spans.join(', ');}
export function parsePageRange(text,total=24){
 if(typeof text!=='string'||text.length>1024||!Number.isInteger(total)||total<1||total>10000)return fail('Use a valid page count and a short page range.');
 if(!text.trim())return{ok:true,pages:[],text:''};
 const result=new Set();for(const token of text.split(/[,;]/)){
  const match=token.trim().match(/^(\d+)\s*(?:[-–—]\s*(\d+))?$/);if(!match)return fail('Use pages such as 1–4, 7, 10–12.');
  const a=+match[1],b=+(match[2]||match[1]);if(a<1||b>total||a>b)return fail(`Choose pages from 1 to ${total}, in ascending spans.`);
  for(let n=a;n<=b;n++)result.add(n);
 }
 const pages=[...result].sort((a,b)=>a-b);return{ok:true,pages,text:pageText(pages)};
}
export function validEmail(value){
 if(typeof value!=='string'||value.length>254)return false;const parts=value.split('@');if(parts.length!==2||!parts[0]||parts[0].length>64||parts[0].startsWith('.')||parts[0].endsWith('.')||parts[0].includes('..')||/[\s<>,;"()]/u.test(parts[0]))return false;
 const labels=parts[1].split('.');return labels.length>=2&&labels.every(label=>/^[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?$/u.test(label))&&labels.at(-1).length>=2;
}
export function resolveTemplate(text,values){
 const unknown=new Set(),parts=[];let cursor=0;for(const match of text.matchAll(/\{([A-Za-z_][A-Za-z_0-9]*)\}/g)){parts.push({text:text.slice(cursor,match.index)});const known=Object.hasOwn(values,match[1]);if(!known)unknown.add(match[1]);parts.push({text:known?String(values[match[1]]):match[0],variable:match[1],known});cursor=match.index+match[0].length;}parts.push({text:text.slice(cursor)});return{parts,unknown:[...unknown],text:parts.map(p=>p.text).join('')};
}
const localParts=(date,timeZone)=>Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(date).filter(p=>['year','month','day','hour','minute'].includes(p.type)).map(p=>[p.type,+p.value]));
const utc=p=>Date.UTC(p.year,p.month-1,p.day,p.hour||0,p.minute||0);
export function parseSchedule(text,{now=new Date(),timeZone='UTC'}={}){
 if(typeof text!=='string'||!Number.isFinite(+now))return fail('Enter a date and time.');
 let current;try{current=localParts(now,timeZone);}catch{return fail('Choose a valid time zone.');}
 const raw=text.trim().toLowerCase().replace(/,/g,''),absolute=raw.match(/^(\d{4})-(\d{2})-(\d{2})\s+([0-2]?\d):([0-5]\d)$/),relative=raw.match(/^(today|tomorrow|сегодня|завтра)\s+([0-2]?\d):([0-5]\d)$/),weekday=raw.match(/^next\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\s+([0-2]?\d):([0-5]\d)$/);
 let parts;
 if(absolute)parts={year:+absolute[1],month:+absolute[2],day:+absolute[3],hour:+absolute[4],minute:+absolute[5]};
 else if(relative||weekday){let days=relative?(['tomorrow','завтра'].includes(relative[1])?1:0):0;const date=new Date(utc(current));if(weekday){const index=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'].indexOf(weekday[1]);days=(index-date.getUTCDay()+7)%7||7;}date.setUTCDate(date.getUTCDate()+days);const match=relative||weekday;parts={year:date.getUTCFullYear(),month:date.getUTCMonth()+1,day:date.getUTCDate(),hour:+match[2],minute:+match[3]};}
 else return fail('Try tomorrow 09:00 or YYYY-MM-DD HH:mm.');
 const naive=utc(parts),calendar=new Date(naive);
 if(parts.year<2000||parts.year>2100||parts.hour>23||calendar.getUTCFullYear()!==parts.year||calendar.getUTCMonth()+1!==parts.month||calendar.getUTCDate()!==parts.day)return fail('This calendar date or time does not exist.');
 const offsets=new Set([-2,-1,0,1,2].map(day=>{const t=naive+day*86400000;return utc(localParts(new Date(t),timeZone))-t;}));
 const instants=[...offsets].map(offset=>naive-offset).filter(t=>{const p=localParts(new Date(t),timeZone);return ['year','month','day','hour','minute'].every(k=>p[k]===parts[k]);});
 if(!instants.length)return fail('This local time is skipped when the clocks change.');
 if(instants.length>1)return fail('This time occurs twice. Choose an unambiguous time.');
 const instant=instants[0];if(instant<=+now)return fail('Choose a time in the future.');
 const date=new Date(instant),display=new Intl.DateTimeFormat('en-GB',{timeZone,weekday:'short',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset'}).format(date);
 return{ok:true,iso:date.toISOString(),timeZone,display,local:parts};
}
