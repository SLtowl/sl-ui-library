const fail=error=>({ok:false,error});
export function parseLink(text){
 if(typeof text!=='string'||text.length>2048)return fail('Use a link up to 2048 characters.');const raw=text.trim();if(!raw)return fail('Enter a website link.');
 if(/[\s\u0000-\u001f\u007f]/u.test(raw))return fail('Remove spaces from the link.');
 try{const url=new URL(/^[a-z][a-z\d+.-]*:/i.test(raw)?raw:'https://'+raw);if(!['http:','https:'].includes(url.protocol)||url.username||url.password||(!url.hostname.includes('.')&&url.hostname!=='localhost'&&!url.hostname.includes(':')))return fail('Use an HTTP or HTTPS website link, without credentials.');return{ok:true,url:url.href,host:url.host,path:url.pathname+url.search+url.hash};}catch{return fail('Enter a complete website link.');}
}
export const currencies=[{key:'RUB',label:'Russian rouble',symbol:'₽'},{key:'USD',label:'US dollar',symbol:'$'},{key:'EUR',label:'Euro',symbol:'€'}];
export function parseAmount(text){
 if(typeof text!=='string'||text.length>20||! /^(?:\d+(?:[.,]\d{0,2})?|[.,]\d{1,2})$/.test(text.trim()))return fail('Use an amount with up to two decimal places.');
 const [whole='0',fraction='']=text.trim().replace(',','.').split('.'),minor=Number(whole||0)*100+Number(fraction.padEnd(2,'0'));return Number.isSafeInteger(minor)&&minor<=99999999999?{ok:true,minor,text:(minor/100).toFixed(2)}:fail('Amount: 0 to 999,999,999.99.');
}
export function passwordRules(text){return{length:text.length>=12,lowercase:/[\p{Ll}]/u.test(text),uppercase:/[\p{Lu}]/u.test(text),digit:/\d/.test(text),symbol:/[^\p{L}\p{N}\s]/u.test(text)};}
export const fileLimits={count:5,each:20*1024*1024,total:40*1024*1024};
export const fileKey=file=>JSON.stringify([file.name,file.size,file.lastModified,file.type]);
export function acceptFiles(existing,incoming){const files=[...existing],errors=[];let total=files.reduce((n,f)=>n+f.size,0);for(const file of incoming){const name=String(file.name);if(files.some(f=>fileKey(f)===fileKey(file)))continue;let error;if(!Number.isSafeInteger(file.size)||file.size<0)error='Invalid file size';else if(files.length>=fileLimits.count)error='Up to five files';else if(file.size>fileLimits.each)error='Each file must be 20 MB or smaller';else if(total+file.size>fileLimits.total)error='Up to 40 MB in total';if(error){errors.push(name+': '+error);continue;}files.push(file);total+=file.size;}return{files,errors,total};}
export function fileSize(size){return size<1024?size+' B':size<1024*1024?(size/1024).toFixed(1)+' KB':(size/(1024*1024)).toFixed(1)+' MB';}
