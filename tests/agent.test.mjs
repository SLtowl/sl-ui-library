import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,lstat,symlink,mkdir,readdir,cp,writeFile} from 'node:fs/promises';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {run} from '../plugins/sl-ui-library/scripts/library.mjs';
import {selectData,updateSettings} from '../plugins/sl-ui-library/scripts/updates.mjs';
import {installPlugin} from '../install.mjs';
import {downloadCounts} from '../scripts/download-counts.mjs';
import {components,categories} from '../public/catalog-data.js';
import {components as glassInputs} from '../public/glass-inputs/data.mjs';
import {components as glassToggles} from '../public/glass-toggles/data.mjs';
import {components as glassMore} from '../public/glass-more/data.mjs';
import {assertCatalogContract,expectedCount,expectedVariants} from './catalog-contract.mjs';
const root=new URL('../',import.meta.url);
const glass=[...glassInputs,...glassToggles,...glassMore];
const pluginComponents=[...components,...glass];
test('discovery, reserved categories and invalid input',async()=>{
 assertCatalogContract();
 const list=await run(['list']);assert.equal(list.components.length,expectedCount+90);
 assert.deepEqual(list.components.map(c=>c.id).sort(),pluginComponents.map(c=>c.id).sort());
 for(const category of categories)assert.equal((await run(['list',category.id])).components.length,pluginComponents.filter(c=>c.category===category.id).length);
 assert.deepEqual((await run(['search','glass'])).components.filter(c=>c.id.startsWith('glass-')).map(c=>c.id).sort(),glass.map(c=>c.id).sort());
 assert.ok((await run(['search','PAIR','buttons'])).components.some(c=>c.id==='matte-save-cancel'));
 assert.ok((await run(['search','calendar'])).components.some(c=>c.id==='matte-calendar-display'));
 assert.ok((await run(['search','reconnect'])).components.some(c=>c.id==='matte-connection-feedback'));
 assert.ok((await run(['search','dialog'])).components.some(c=>c.id==='matte-modal-overlay'));
 assert.ok((await run(['search','navigation'])).count>0);
 assert.ok((await run(['inspect','matte-modal-overlay'])).files['modal-overlay'].includes('genie.js'));
 await assert.rejects(()=>run(['inspect','missing']));
 await assert.rejects(()=>run(['read','../../private','index.html']));
 await assert.rejects(()=>run(['read','modal-overlay','../catalog.json']));
 await assert.rejects(()=>run(['search']));
});
test('every component input and finished export matches its reviewed bytes',async()=>{
 const bundle=JSON.parse(await readFile(new URL('plugins/sl-ui-library/assets/source-bundle.json',root)));
 const receipts=JSON.parse(await readFile(new URL('tools/exports/receipts.json',root)));
 const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
 const signature=obj=>sha(JSON.stringify(Object.keys(obj).sort().map(k=>[k,obj[k]])));
 const finishes=['glass-like','glass-copy','glass-download'];
 assert.equal(Object.keys(bundle.packages).length,expectedVariants+90+finishes.length);
 assert.deepEqual(Object.keys(bundle.packages).sort(),[...pluginComponents.flatMap(c=>c.variants),...finishes].sort());
 const inputs = new Set();
 for(const [variant,files] of Object.entries(bundle.packages)){
  const input=finishes.includes(variant)?variant.slice(6):variant;
  const folder=new URL('public/packages/'+input+'/',root);
  const raw={};
  for(const name of await readdir(folder)){
   raw[name]=sha(await readFile(new URL(name,folder)));
   assert.ok(Object.hasOwn(files,name),variant+'/'+name);
  }
  inputs.add(input);
  assert.equal(signature(raw),receipts[variant].input,variant+' input');
  assert.equal(signature(files),receipts[variant].output,variant+' finished theme');
  for(const [name,hash] of Object.entries(files)){
   const blob=bundle.blobs[hash];
   assert.equal(sha(Buffer.from(blob.content,blob.encoding)),hash,variant+'/'+name);
   if(!finishes.includes(variant)&&!['buttons.css','react-controller.mjs','index.html','buttons.js'].includes(name)){
    assert.equal(hash,raw[name],variant+'/'+name);
   }
  }
 }
 assert.equal(inputs.size,expectedVariants+90);
 const code=await run(['read','modal-overlay','genie.js']);assert.match(code.content,/createGenie/);
});
test('install preserves bytes and never overwrites',async()=>{
 const temp=await mkdtemp(join(tmpdir(),'sl-ui-agent-'));
 const dest=join(temp,'dialog');
 const result=await run(['install','modal-overlay',dest]);assert.equal(result.installed,true);
 assert.deepEqual(await readFile(join(dest,'genie.js')),await readFile(new URL('public/packages/modal-overlay/genie.js',root)));
 const before=await readFile(join(dest,'index.html'));
 await assert.rejects(()=>run(['install','modal-overlay',dest]),{code:'EEXIST'});
 assert.deepEqual(await readFile(join(dest,'index.html')),before);
 await assert.rejects(()=>run(['install','modal-overlay',join(temp,'.git')]));
 await assert.rejects(()=>run(['install','modal-overlay',join(temp,'missing','dialog')]));
 await assert.rejects(()=>run(['install','no-such-variant',join(temp,'bad')]));
 assert.deepEqual((await readdir(temp)).sort(),['dialog']);
});
test('Feedback exports contain independent controllers, examples and licenses',async()=>{
 const list=(await run(['list','feedback'])).components.filter(c=>c.variants[0].endsWith('-feedback'));
 assert.equal(list.length,10);
 const temp=await mkdtemp(join(tmpdir(),'sl-ui-feedback-'));
 for(const component of list){
  const info=await run(['inspect',component.id]);
  const variant=component.variants[0];
  for(const name of ['index.html','buttons.css','buttons.js','preview.js','example.js','LICENSE','OFL.txt'])assert.ok(info.files[variant].includes(name),variant+' missing '+name);
  const result=await run(['install',variant,join(temp,variant)]);assert.equal(result.installed,true);
  assert.match(await readFile(join(temp,variant,'buttons.js'),'utf8'),/window\.MatteFeedback/);
  assert.match(await readFile(join(temp,variant,'preview.js'),'utf8'),/Preview-only adapter/);
  assert.match(await readFile(join(temp,variant,'LICENSE'),'utf8'),/MIT License/);
 }
 const map=join(temp,'palette.json');await writeFile(map,JSON.stringify({'#f8f9fb':'#24213b','#414d5b':'#ded4fa'}));
 const themed=await run(['install','linear-feedback',join(temp,'violet-progress'),'--palette',map]);assert.equal(themed.paletteApplied,true);
 const css=await readFile(join(temp,'violet-progress','buttons.css'),'utf8');
 assert.match(css,/--fb-ink:\s*#24213b/);assert.match(css,/--fb-accent:\s*#ded4fa/);
});
test('Data display exports are complete and support palette adaptation',async()=>{
 const list=(await run(['list','data-display'])).components.filter(c=>c.variants[0].endsWith('-display'));
 assert.equal(list.length,10);
 const temp=await mkdtemp(join(tmpdir(),'sl-ui-data-display-'));
 for(const component of list){
  const info=await run(['inspect',component.id]),variant=component.variants[0];
  for(const name of ['index.html','buttons.css','buttons.js','example.js','LICENSE','OFL.txt'])assert.ok(info.files[variant].includes(name),variant+' missing '+name);
  assert.equal((await run(['install',variant,join(temp,variant)])).installed,true);
  assert.match(await readFile(join(temp,variant,'buttons.js'),'utf8'),/window\.MatteDataDisplay/);
  assert.match(await readFile(join(temp,variant,'example.js'),'utf8'),/MatteDataDisplay\.mount/);
 }
 const map=join(temp,'palette.json');await writeFile(map,JSON.stringify({'#f8f9fb':'#24213b','#414d5b':'#ded4fa'}));
 assert.equal((await run(['install','bar-display',join(temp,'violet-bar'),'--palette',map])).paletteApplied,true);
 const css=await readFile(join(temp,'violet-bar','buttons.css'),'utf8');assert.match(css,/--dd-ink:\s*#24213b/);assert.match(css,/--dd-accent:\s*#ded4fa/);
});
test('symlink destination parent is rejected',async()=>{
 const temp=await mkdtemp(join(tmpdir(),'sl-ui-symlink-')),target=join(temp,'real'),link=join(temp,'linked');
 await mkdir(target);await symlink(target,link,process.platform==='win32'?'junction':'dir');
 assert.equal((await lstat(link)).isSymbolicLink(),true);
 await assert.rejects(()=>run(['install','like',join(link,'button')]),/symlink/);
 assert.deepEqual(await readdir(target),[]);
});
test('copied plugin works without its source repository',async()=>{
 const temp=await mkdtemp(join(tmpdir(),'sl-ui-portable-')),plugin=join(temp,'sl-ui-library');
 await cp(new URL('plugins/sl-ui-library/',root),plugin,{recursive:true});
 const {stdout}=await promisify(execFile)(process.execPath,[join(plugin,'scripts','library.mjs'),'list'],{cwd:temp});
 assert.equal(JSON.parse(stdout).components.length,expectedCount+90);
 const {stdout:installed}=await promisify(execFile)(process.execPath,[join(plugin,'scripts','library.mjs'),'install','like',join(temp,'like')],{cwd:temp});
 assert.equal(JSON.parse(installed).installed,true);
});
test('palette exports validated colors without changing the library',async()=>{
 const temp=await mkdtemp(join(tmpdir(),'sl-ui-palette-'));
 const palette=await run(['palette','like']);assert.ok(palette.colors.some(v=>v.color==='#f8f9fb'));
 const map=join(temp,'palette.json');await writeFile(map,JSON.stringify({'#f8f9fb':'#24213b'}));
 const result=await run(['install','like',join(temp,'violet'),'--palette',map]);assert.equal(result.paletteApplied,true);
 assert.match(await readFile(join(temp,'violet','buttons.css'),'utf8'),/--like-ink: #24213b/);
 assert.match(await readFile(new URL('public/packages/like/buttons.css',root),'utf8'),/--like-ink: #222222/);
 await writeFile(map,JSON.stringify({'#222222':'red; background:url(https://invalid)'}));
 await assert.rejects(()=>run(['install','like',join(temp,'invalid'),'--palette',map]),/hex colors/);
 await assert.rejects(()=>lstat(join(temp,'invalid')),{code:'ENOENT'});
 await writeFile(map,JSON.stringify({'#123abc':'#fff'}));
 await assert.rejects(()=>run(['install','like',join(temp,'absent'),'--palette',map]),/does not exist/);
});
test('one-command installer plans safely and delegates only to Codex CLI',async()=>{
 const dry=await installPlugin(['--dry-run'],()=>{throw new Error('Unexpected host mutation');});assert.equal(dry.commands.length,2);
 const calls=[];
 const result=await installPlugin([],async(exe,args)=>{calls.push({exe,args});return {stdout:JSON.stringify({marketplaces:[]})};});
 assert.equal(result.installed,true);assert.equal(calls.length,3);assert.ok(calls.every(c=>c.exe==='codex'));
 assert.equal(dry.commands[1].args[2],'sl-ui-library@sl-ui-library');
 const same=await installPlugin([],async()=>({stdout:JSON.stringify({marketplaces:[{name:'sl-ui-library',root:dry.commands[0].args[3]}]})}));assert.equal(same.installed,true);
 await assert.rejects(()=>installPlugin([],async()=>({stdout:JSON.stringify({marketplaces:[{name:'sl-ui-library',path:'/different'}]})})),/already exists/);
 await assert.rejects(()=>installPlugin(['--force']));
});
test('unpublished or unapproved updates make no network requests',async()=>{
 const cache=await mkdtemp(join(tmpdir(),'sl-ui-update-'));
 const bundled={catalog:{schemaVersion:1,version:'1.0.0'},bundle:{}};
 const fetcher=()=>{throw new Error('No network expected');};
 assert.equal(await selectData({cache,bundled,policy:{published:false},fetcher}),bundled);
 assert.equal(await selectData({cache,bundled,policy:{published:true},fetcher}),bundled);
 await assert.rejects(()=>updateSettings('enable',{cache,policy:{published:false}}),/not published/);
 assert.equal((await readdir(cache)).length,0);
});
test('opt-in updates verify hashes, refresh once daily and fall back offline',async()=>{
 const cache=await mkdtemp(join(tmpdir(),'sl-ui-update-live-'));
 const originalCatalog=JSON.parse(await readFile(new URL('plugins/sl-ui-library/assets/catalog.json',root)));
 const bundle=JSON.parse(await readFile(new URL('plugins/sl-ui-library/assets/source-bundle.json',root)));
 const bundled={catalog:originalCatalog,bundle};
 const nextVersion=originalCatalog.version.replace(/\d+$/,patch=>String(Number(patch)+1));
 const catalog={...originalCatalog,version:nextVersion};
 const base='https://raw.githubusercontent.com/SLtowl/sl-ui-library/';
 const policy={published:true,feed:base+'main/plugin-channel.json',intervalHours:24};
 await updateSettings('enable',{cache,policy});
 const catalogBytes=Buffer.from(JSON.stringify(catalog)),bundleBytes=Buffer.from(JSON.stringify(bundle));
 const manifest={schemaVersion:1,version:nextVersion,catalog:{url:base+'a'.repeat(40)+'/catalog.json',sha256:createHash('sha256').update(catalogBytes).digest('hex')},bundle:{url:base+'a'.repeat(40)+'/bundle.json',sha256:createHash('sha256').update(bundleBytes).digest('hex')}};
 let requests=0;
 const fetcher=async url=>{requests++;return new Response(url===policy.feed?JSON.stringify(manifest):url.endsWith('/catalog.json')?catalogBytes:bundleBytes);};
 const updated=await selectData({cache,policy,bundled,fetcher,now:1e9});assert.equal(updated.catalog.version,nextVersion);assert.equal(requests,3);
 await selectData({cache,policy,bundled,fetcher,now:1e9+1000});assert.equal(requests,3);
 const offline=await selectData({cache,policy,bundled,fetcher:async()=>{throw new Error('Offline');},now:1e9+86400001});assert.equal(offline.catalog.version,nextVersion);
 await updateSettings('disable',{cache,policy});assert.equal((await selectData({cache,policy,bundled,fetcher})).catalog.version,originalCatalog.version);
});
test('invalid remote hashes and untrusted update URLs cannot replace bundled data',async()=>{
 const cache=await mkdtemp(join(tmpdir(),'sl-ui-update-bad-'));
 const bundled={catalog:JSON.parse(await readFile(new URL('plugins/sl-ui-library/assets/catalog.json',root))),bundle:JSON.parse(await readFile(new URL('plugins/sl-ui-library/assets/source-bundle.json',root)))};
 const base='https://raw.githubusercontent.com/SLtowl/sl-ui-library/';
 const policy={published:true,feed:base+'main/plugin-channel.json',intervalHours:24};await updateSettings('enable',{cache,policy});
 const manifest={schemaVersion:1,version:'9.0.0',catalog:{url:'https://evil.invalid/catalog',sha256:'a'.repeat(64)}};
 let requests=0;
 const value=await selectData({cache,policy,bundled,fetcher:async()=>{requests++;return new Response(JSON.stringify(manifest));}});
 assert.equal(requests,1);assert.equal(value,bundled);
 const cache2=await mkdtemp(join(tmpdir(),'sl-ui-update-hash-'));await updateSettings('enable',{cache:cache2,policy});
 manifest.catalog.url=base+'a'.repeat(40)+'/catalog.json';
 const hashValue=await selectData({cache:cache2,policy,bundled,fetcher:async url=>new Response(url===policy.feed?JSON.stringify(manifest):'{}')});assert.equal(hashValue,bundled);
});
test('download report is read-only, paginated and does not return its credential',async()=>{
 const paths=[];
 const report=await downloadCounts({token:'test-secret',fetcher:async(url,options)=>{
  paths.push(url);assert.equal(options.headers.Authorization,'Bearer test-secret');assert.equal(options.redirect,'error');
  return new Response(JSON.stringify(url.includes('/assets?')?[{name:'plugin.zip',download_count:17}]:[{id:1,tag_name:'v1.0.0'}]));
 }});
 assert.equal(report.total,17);assert.equal(paths.length,2);assert.ok(!JSON.stringify(report).includes('test-secret'));
 await assert.rejects(()=>downloadCounts({token:''}),/GH_TOKEN/);
});
