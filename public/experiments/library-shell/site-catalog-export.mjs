import {validPalette} from './save-custom-color.mjs';
const paletteTransform = () => import('./site-palette-export.mjs');
const base=new URL('../../',import.meta.url),decoder=new TextDecoder('utf-8',{fatal:true}),encoder=new TextEncoder();
const sourceFiles=new Set(['index.html','buttons.css','example.js','Component.jsx','NextClient.jsx']),sourceCache=new Map();
// Show one small source file without downloading fonts and framework support
// files first. Cache only completed public source, bounded across components.
export async function loadPaletteSource(component,palette,file,{signal}={}){
 if(component?.collection==='glass')return(await import(component.id.startsWith('glass-toggle-')?'../../glass-toggles/runtime.mjs':component.id.startsWith('glass-input-')?'../../glass-inputs/runtime.mjs':'../../glass-more/runtime.mjs')).loadSource(component,file,{signal});
 if(!validPalette(palette))throw Error('Unknown palette');
 const variant=component?.variants?.[0];
 if(typeof variant!=='string'||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(variant)||!sourceFiles.has(file))throw Error('Source file unavailable');
 signal?.throwIfAborted();const key=variant+'/'+file;
 const type=file.endsWith('.html')?'html':file.endsWith('.css')?'css':file.endsWith('.js')?'javascript':null;
 const transform=type ? paletteTransform() : null;
 let text=sourceCache.get(key);
 if(text===undefined){
  const [response]=await Promise.all([fetch(new URL('packages/'+key,base),{signal}),transform]);
  if(!response.ok)throw Error(`Source unavailable (${response.status})`);
  text=decoder.decode(await response.arrayBuffer());signal?.throwIfAborted();
  sourceCache.set(key,text);if(sourceCache.size>32)sourceCache.delete(sourceCache.keys().next().value);
 }else{sourceCache.delete(key);sourceCache.set(key,text);}
 if(!transform)return text;
 const {paletteExportSource}=await transform;
 signal?.throwIfAborted();
 return paletteExportSource(text,{type,variant,palette});
}
export async function loadPalettePackage(component,palette,{signal}={}){
 if(component?.collection==='glass')return(await import(component.id.startsWith('glass-toggle-')?'../../glass-toggles/runtime.mjs':component.id.startsWith('glass-input-')?'../../glass-inputs/runtime.mjs':'../../glass-more/runtime.mjs')).loadPackage(component,{signal});
 if(!validPalette(palette))throw Error('Unknown palette');
 const variant=component?.variants?.[0],rawDownload=component?.downloads?.[variant],download=typeof rawDownload==='string'?rawDownload.replace(/^\.\//,''):rawDownload;
 if(typeof download!=='string'||!/^downloads\/[\w.-]+\.zip$/.test(download))throw Error('Component archive unavailable');
 signal?.throwIfAborted();
 const [response,{readZip,writeZip},{paletteExportSource}]=await Promise.all([
  fetch(new URL(download,base),{signal}),
  import('./catalog-zip.mjs'),
  paletteTransform(),
 ]);
 if(!response.ok)throw Error(`Archive unavailable (${response.status})`);
 const bytes=new Uint8Array(await response.arrayBuffer()),files=await readZip(bytes,{signal});
 let changed=palette!=='black';
 for(const [name,data] of files){
  signal?.throwIfAborted();
  if(/\.css$/i.test(name)){const original=decoder.decode(data),next=paletteExportSource(original,{type:'css',variant,palette});changed||=next!==original;files.set(name,encoder.encode(next));}
  else if(/\.(?:m?js)$/i.test(name)){
   // Nested native shadow roots ship their sheets inside controller bundles.
   // Theme those CSS literals too, preserving JavaScript and dynamic values.
   const text=decoder.decode(data),next=paletteExportSource(text,{type:'javascript',variant,palette});
   changed||=next!==text;files.set(name,encoder.encode(next));
  }
  else if(/\.html?$/i.test(name)){
   // Only style elements are CSS. Script contents and literal user text stay intact.
   const text=decoder.decode(data),next=paletteExportSource(text,{type:'html',variant,palette});changed||=next!==text;files.set(name,encoder.encode(next));
  }
 }
 signal?.throwIfAborted();
 return {files,source(file){if(!files.has(file))throw Error(`File absent from archive: ${file}`);return decoder.decode(files.get(file));},blob:changed?writeZip(files):new Blob([bytes],{type:'application/zip'}),filename:`${download.split('/').pop().slice(0,-4)}-${palette.replace('#','')}.zip`};
}
