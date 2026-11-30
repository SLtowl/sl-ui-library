// Authoring only. Normal site builds use the verified checked-in bundles.
import {mkdir,writeFile,readFile} from 'node:fs/promises';import {createRequire} from 'node:module';import {resolve} from 'node:path';import {createHash} from 'node:crypto';import {inputs} from './inventory.mjs';
const here=import.meta.dirname,require=createRequire(import.meta.url),esbuildPath=process.env.ESBUILD_PACKAGE||resolve(here,'../../../../site-local/.local/21st-transfer/node_modules/esbuild');const{build}=require(esbuildPath);
await mkdir(resolve(here,'bundles'),{recursive:true});
// Exact adaptation hooks only: retain the reviewed picker/CSS and seed/sync its
// private scene when a catalogue card, code window or export shares a scene.
await mkdir(resolve(here,'derived'),{recursive:true});let palette=await readFile(resolve(here,'source/palette.mjs'),'utf8');
for(const[from,to]of [
 ['function mountControls(shadow,host,onScene,onReset){',"function mountControls(shadow,host,onScene,onReset,initialScene='pastel'){"],
 ['return ()=>{releasePicker();group.remove();};',"const release=()=>{releasePicker();group.remove();};release.setScene=value=>{if(value&&typeof value==='object'){customs.set(id,{stops:[...value.stops],solid:!!value.solid,sel:0});scenes.set(id,'custom');host.dataset.palette=value.stops[0];hexField.value=value.stops[0];}else{scenes.set(id,value);host.dataset.palette=value;}group._sync();};release.setScene(initialScene);return release;"],
 ]){if(palette.split(from).length!==2)throw Error('Unexpected reviewed picker grammar');palette=palette.replace(from,to);}
await writeFile(resolve(here,'derived/palette.mjs'),palette);
for(const{kind,id}of inputs){const entry=`import {createHost} from './host.mjs';import {mount${kind==='attachments'?',mountPreview':''}} from './source/${kind}.mjs';globalThis.SLGlassInputs??={};globalThis.SLGlassInputs[${JSON.stringify(id)}]=createHost(${JSON.stringify(kind)},mount,${kind==='attachments'?'mountPreview':'undefined'});`;
 await build({absWorkingDir:here,stdin:{contents:entry,resolveDir:here,sourcefile:'entry-'+kind+'.mjs'},outfile:resolve(here,'bundles',id+'.js'),bundle:true,format:'iife',platform:'browser',target:['chrome110','firefox115'],loader:{'.css':'text'},charset:'utf8',legalComments:'none',logLevel:'silent'});
}
const receipts=JSON.parse(await readFile(resolve(here,'source-receipts.json'),'utf8')),hash=b=>createHash('sha256').update(b).digest('hex');for(const[file,expected]of Object.entries(receipts.files)){if(hash(await readFile(resolve(here,file)))!==expected)throw Error('Reviewed source changed: '+file);}
const compiled={presentation:hash(await readFile(resolve(here,'../glass-presentation.mjs'))),sourceReceipts:hash(await readFile(resolve(here,'source-receipts.json'))),host:hash(await readFile(resolve(here,'host.mjs'))),inventory:hash(await readFile(resolve(here,'inventory.mjs'))),compiler:hash(await readFile(resolve(here,'compile.mjs'))),paletteAdapter:hash(await readFile(resolve(here,'derived/palette.mjs'))),bundles:{}};for(const{id}of inputs)compiled.bundles[id]=hash(await readFile(resolve(here,'bundles',id+'.js')));await writeFile(resolve(here,'compiled-receipts.json'),JSON.stringify(compiled,null,2)+'\n');console.log('Compiled ten original Glass Input controllers.');
