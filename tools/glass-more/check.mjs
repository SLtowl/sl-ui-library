import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {createRequire} from 'node:module';
import {components} from './inventory.mjs';
const root=resolve(import.meta.dirname,'../..'),lab=resolve(root,'../../site-local'),out=join(root,'.local/glass-all-site-qa');
process.env.PLAYWRIGHT_BROWSERS_PATH=join(lab,'.local/glass-motion-qa/browsers');
const {chromium,firefox}=createRequire(join(lab,'.local/glass-motion-qa/package.json'))('playwright');
await mkdir(out,{recursive:true});
const report={checks:[],failures:[],errors:[],assets:[]},check=(name,ok)=>{report.checks.push(name);if(!ok)report.failures.push(name);};
const base='http://127.0.0.1:4321',cats={buttons:10,inputs:10,selection:10,checkboxes:10,sliders:11,menus:10};
for(const engine of ['chromium','firefox']){
 const browser=await(engine==='chromium'?chromium:firefox).launch({headless:true,...(engine==='chromium'?{channel:'chrome'}:{})});
 try{
  for(const width of [320,800,1440]){
   const page=await browser.newPage({viewport:{width,height:1000},reducedMotion:'reduce'}),prefix=engine+' '+width+' ';
   page.on('pageerror',error=>report.errors.push(prefix+error.message));
   page.on('response',r=>{if(r.status()>=400)report.assets.push(prefix+r.status()+' '+r.url());});
   for(const [category,count] of Object.entries(cats)){
    await page.goto(`${base}/catalog/?cat=${category}&coll=glass`);
    await page.locator('.card').first().waitFor();
    check(prefix+category+' count',await page.locator('.card').count()===count);
    const ids=engine==='chromium'&&width===800?components.filter(c=>c.category===category).map(c=>c.id):[await page.locator('.card').first().getAttribute('data-id')];
    for(const id of ids){
     const card=page.locator(`.card[data-id="${id}"]`),host=card.locator('sl-glass-extra,sl-glass-input,sl-glass-toggle');
     await card.scrollIntoViewIfNeeded();
     // Existing Inputs/Toggles use their own tag names; require a mounted native shadow preview.
     await page.waitForFunction(id=>{const c=document.querySelector(`.card[data-id="${id}"]`);return [...c.querySelectorAll('*')].some(e=>e.shadowRoot?.querySelector('.tile'));},id);
     check(prefix+id+' card fit',await card.evaluate(c=>{const b=c.getBoundingClientRect();return b.x>=-1&&b.right<=innerWidth+1;}));
     if(id.startsWith('glass-menu-')){
      const trigger=card.locator('.gm-launch');await trigger.press('ArrowDown');
      check(prefix+id+' opens',await trigger.getAttribute('aria-expanded')==='true');
      check(prefix+id+' popup fit',await card.evaluate(c=>{const h=c.querySelector('sl-glass-extra').shadowRoot,p=h.querySelector('.gm-panel').getBoundingClientRect(),t=h.querySelector('.tile').getBoundingClientRect();return p.x>=t.x-1&&p.right<=t.right+1&&p.y>=t.y-1&&p.bottom<=t.bottom+1;}));
      await page.keyboard.press('Escape');check(prefix+id+' closes',await trigger.getAttribute('aria-expanded')==='false');
     }
     await card.getByRole('button',{name:/^Open .* code$/}).click();await page.locator('#sheet[open]').waitFor();
     await page.waitForFunction(()=>!document.querySelector('#sheet-copy').disabled);
     const formats=engine==='chromium'&&width===800?['index.html','buttons.css','example.js','Component.jsx','NextClient.jsx']:['index.html'];
     for(const file of formats){await page.locator(`#sheet-tabs [data-file="${file}"]`).click();await page.waitForFunction(()=>!document.querySelector('#sheet-copy').disabled);const text=await page.locator('#sheet-code').innerText();check(prefix+id+' '+file,text.length>100&&!/^(?:This file is not available|Source could not load)/i.test(text));}
     const modal=page.locator('#sheet sl-glass-extra');if(await modal.count()){
      await modal.locator('.palette-host').getByRole('button',{name:'Night background',exact:true}).click();
      check(prefix+id+' scene sync',await card.locator('sl-glass-extra').evaluate(h=>h._api.scene)==='night');
      await modal.locator('.palette-host').getByRole('button',{name:'Reset demo'}).click();
      check(prefix+id+' reset live',await modal.evaluate(h=>!!h._api.state));
     }
     await page.locator(width<=860?'.glass-modal-toolbar button':'#sheet-close').click();
     await page.locator('#sheet').waitFor({state:'hidden'});
    }
   }
   check(prefix+'no horizontal overflow',await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   if(width===800&&engine==='chromium'){
    const exports=await page.evaluate(async()=>{const r=await import('/glass-more/runtime.mjs'),z=await import('/experiments/library-shell/catalog-zip.mjs'),d=new TextDecoder(),bad=[];for(const c of r.components){const pack=await r.loadPackage(c);const files=await z.readZip(new Uint8Array(await pack.blob.arrayBuffer()));for(const f of ['index.html','buttons.css','example.js','Component.jsx','NextClient.jsx'])if(d.decode(files.get(f))!==await r.loadSource(c,f))bad.push(c.id+'/'+f);if(!files.get('buttons.js')?.length||!files.get('instrument-sans-variable.woff2')?.length)bad.push(c.id+'/assets');}return{count:r.components.length,bad};});
    check('41 matching ZIP packages and five code formats',exports.count===41&&exports.bad.length===0);report.exportProblems=exports.bad;
   }
   await page.screenshot({path:join(out,engine+'-'+width+'-catalog.png')});await page.close();console.log(prefix+'catalogue checked');
  }
 }finally{await browser.close();}
}
await writeFile(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({checks:report.checks.length,failures:report.failures,errors:report.errors,assets:report.assets}));
if(report.failures.length||report.errors.length||report.assets.length)process.exitCode=1;
