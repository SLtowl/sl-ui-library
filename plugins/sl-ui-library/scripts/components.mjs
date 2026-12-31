import {readFile,lstat,mkdir,writeFile} from 'node:fs/promises';
import {resolve,dirname,basename,parse,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {selectData,updateSettings} from './updates.mjs';
import {auditIntegration,glassIntegrationContract,integrationContract} from './integration.mjs';
import {analyticsSettings} from './analytics.mjs';

const fail=message=>{throw new Error(message);};
const safeFile=name=>/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(name)&&!name.includes('..');
const own=(object,key)=>Object.hasOwn(object,key);
export async function run(args, motionData){
 const [command,...rest]=args;
 if(!command||command==='help')return {userWorkflow:'Install the plugin once, then describe your interface to the agent.',commands:['list [category]','search <query>','inspect <component-id>','palette <variant>','read <variant> <filename>','install <variant> <new-directory> [--palette <mapping.json>]','audit <variant> <rendered-html-file>','updates enable|disable|status','analytics status|enable <host>|disable|send'],network:'Offline by default. Data updates and one optional activation each require explicit consent. Activation configuration may be retrieved from the library website after consent.',overwrites:false};
 if(command==='analytics'){if(rest.length<1||rest.length>2)fail('Usage: analytics status|enable <host>|disable|send');return analyticsSettings(...rest);}
 if(command==='updates'){if(rest.length!==1)fail('Usage: updates enable|disable|status');return updateSettings(rest[0]);}
 const data=motionData??await selectData();
 const catalog=data.catalog;
 if(catalog.schemaVersion!==1)fail('Unsupported catalog schema');
 if(command==='list'){
  if(rest.length>1)fail('Usage: list [category]');
  if(rest[0]&&!catalog.categories.some(c=>c.id===rest[0]))fail('Unknown category');
  return {categories:catalog.categories.map(c=>({...c,count:catalog.components.filter(v=>v.category===c.id).length})),components:catalog.components.filter(c=>!rest[0]||c.category===rest[0]).map(({id,name,category,description,variants})=>({id,name,category,description,variants}))};
 }
 if(command==='search'){
  const terms=rest.join(' ').trim().toLowerCase().split(/\s+/).filter(Boolean);
  if(!terms.length)fail('Usage: search <query>');
  const results=catalog.components.map(c=>{const category=catalog.categories.find(v=>v.id===c.category);return {c,text:[c.id,c.name,c.description,c.category,...c.variants,...c.keywords,...c.motions,category.label,category.description,...category.keywords].join(' ').toLowerCase()};}).filter(({text})=>terms.every(t=>text.includes(t))).map(({c})=>({id:c.id,name:c.name,category:c.category,description:c.description,variants:c.variants}));
  return {query:rest.join(' '),count:results.length,components:results};
 }
 if(command==='inspect'){
  if(rest.length!==1)fail('Usage: inspect <component-id>');
  const component=catalog.components.find(c=>c.id===rest[0])??fail('Unknown component ID');
  return {...component,integration:component.renderedMarkers?glassIntegrationContract:integrationContract};
 }
 if(!['read','install','palette','audit'].includes(command))fail('Unknown command. Run help.');
 if(command==='palette'?rest.length!==1:!(rest.length===2||(command==='install'&&rest.length===4&&rest[2]==='--palette')))fail(`Usage: ${command} <variant> <${command==='read'?'filename':command==='audit'?'rendered-html-file':'new-directory'}>`);
 const [variant,target]=rest;
 const component=catalog.components.find(c=>c.variants.includes(variant))??fail('Unknown variant');
 const bundle=data.bundle;
 if(bundle.schemaVersion!==1||!own(bundle.packages,variant))fail('Invalid source bundle');
 const manifest=bundle.packages[variant];
 function bytes(name){
  const ok=safeFile(name)||(motionData && name.startsWith('-') && safeFile(name.slice(1)));
  if(!ok||!own(manifest,name))fail('Unknown or unsafe file');
  const hash=manifest[name],blob=bundle.blobs[hash];
  if(!blob||!['utf8','base64'].includes(blob.encoding))fail('Invalid source encoding');
  const content=Buffer.from(blob.content,blob.encoding);
  if(createHash('sha256').update(content).digest('hex')!==hash)fail('Source integrity check failed');
  return {content,encoding:blob.encoding};
 }
 // The default designs include CSSOM-serialized colors as well as author hex literals.
 const colorPattern=/#(?:[a-f0-9]{8}|[a-f0-9]{6}|[a-f0-9]{4}|[a-f0-9]{3})(?![a-f0-9\w-])|\brgba?\(\s*\d{1,3}(?:\s*,\s*|\s+)\d{1,3}(?:\s*,\s*|\s+)\d{1,3}(?:\s*[,/]\s*(?:1(?:\.0+)?|0?\.\d+|0))?\s*\)/gi;
 function colorKey(value) {
  if(value[0]==='#')return value.toLowerCase();
  const [red,green,blue,alpha=1]=value.match(/\d*\.?\d+/g).map(Number);
  const channels=[red,green,blue];
  if(channels.some(n=>n>255)||alpha>1)return null;
  if(alpha!==1)channels.push(Math.round(alpha*255));
  return '#'+channels.map(v=>v.toString(16).padStart(2,'0')).join('');
 }
 if(command==='audit'){
  const rendered=await readFile(target,'utf8');
  return {variant,...auditIntegration(bytes('index.html').content.toString('utf8'),rendered,component.renderedMarkers)};
 }
 if(command==='palette'){
  const colors=new Map();
  for(const name of Object.keys(manifest).filter(name=>/\.(css|html|js|mjs|jsx)$/.test(name)))for(const match of bytes(name).content.toString('utf8').matchAll(colorPattern)){
   const key=colorKey(match[0]);if(!key)continue;colors.set(key,[...new Set([...(colors.get(key)??[]),name])]);
  }
  return {variant,colors:[...colors].map(([color,files])=>({color,files})),instructions:'Map only requested palette colors. Keep semantic states, visible focus, icon contrast and alpha. Verify rendered contrast after integration.'};
 }
 if(command==='read'){
  const file=bytes(target);
  return {variant,file:target,encoding:file.encoding,sha256:manifest[target],content:file.content.toString(file.encoding)};
 }
 // Validate all data before touching the destination. Install only to a new leaf.
 const entries=Object.keys(manifest).map(name=>({name,...bytes(name)}));
 let palette;
 if(rest[2]==='--palette'){
  palette=JSON.parse(await readFile(rest[3],'utf8'));
  if(!palette||Array.isArray(palette)||typeof palette!=='object'||!Object.keys(palette).length)fail('Palette must be a nonempty object mapping hex colors to hex colors');
  const normalized={};
  for(const [from,to] of Object.entries(palette)){
   if(!/^#(?:[a-f0-9]{3}|[a-f0-9]{4}|[a-f0-9]{6}|[a-f0-9]{8})$/i.test(from)||typeof to!=='string'||!/^#(?:[a-f0-9]{3}|[a-f0-9]{4}|[a-f0-9]{6}|[a-f0-9]{8})$/i.test(to))fail('Palette accepts hex colors only');
   normalized[from.toLowerCase()]=to;
  }
  const used=new Set();
  for(const entry of entries.filter(e=>/\.(css|html|js|mjs|jsx)$/.test(e.name))){
   entry.content=Buffer.from(entry.content.toString('utf8').replace(colorPattern,value=>{const key=colorKey(value);if(key&&own(normalized,key)){used.add(key);return normalized[key];}return value;}));
  }
  if(Object.keys(normalized).some(key=>!used.has(key)))fail('A mapped color does not exist in this component; inspect palette first');
 }
 const destination=resolve(target),parent=dirname(destination),leaf=basename(destination);
 if(destination===parse(destination).root||leaf.startsWith('.')||/[<>:"|?*\x00-\x1f]/.test(leaf)||/[. ]$/.test(leaf)||/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(leaf))fail('Unsafe destination');
 for(let path=parent;;path=dirname(path)){
  const info=await lstat(path);
  if(info.isSymbolicLink()||!info.isDirectory())fail('Parent must be an existing directory without symlinks');
  if(dirname(path)===path)break;
 }
 await mkdir(destination); // Exclusive: EEXIST is an error, even for an empty directory.
 for(const entry of entries)await writeFile(join(destination,entry.name),entry.content,{flag:'wx'});
 return {installed:true,variant,destination,files:entries.map(e=>e.name),paletteApplied:Boolean(palette),integration:component.renderedMarkers?glassIntegrationContract:integrationContract,next:'Serve the folder over HTTP. Read example.js and Usage notes before connecting real actions. Audit the rendered subtree and verify host-app layout, focus, icons and contrast.'};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{const result=await run(process.argv.slice(2));console.log(JSON.stringify(result,null,2));if(result?.status==='needs-review')process.exitCode=2;}
 catch(error){console.error(JSON.stringify({error:error.code==='EEXIST'?'Destination already exists; nothing was overwritten.':error.message}));process.exitCode=1;}
}
