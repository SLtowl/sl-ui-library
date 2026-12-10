import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {articles} from '../tools/articles/content.mjs';
import {batch3Articles} from '../tools/articles/batch3-content.mjs';
import {run as sourceTool} from '../plugins/sl-ui-library/scripts/library.mjs';

const root=new URL('../',import.meta.url),out=new URL('../.local/article-batch3-qa/',import.meta.url);
await mkdir(out,{recursive:true});
const runtime=new URL('../../../site-local/.local/glass-motion-qa/',import.meta.url);
process.env.PLAYWRIGHT_BROWSERS_PATH=fileURLToPath(new URL('browsers/',runtime));
const {chromium,firefox}=createRequire(new URL('package.json',runtime))('playwright');
const port=4327,base=`http://127.0.0.1:${port}`;
const server=spawn(process.execPath,['serve.mjs'],{cwd:fileURLToPath(root),env:{...process.env,PORT:String(port)},windowsHide:true,stdio:['ignore','pipe','pipe']});
let serverLog='';server.stdout.on('data',x=>{serverLog+=x;});server.stderr.on('data',x=>{serverLog+=x;});
const report={checks:[],errors:[],failed:[],receipts:0};
function check(name,condition){report.checks.push(name);assert.ok(condition,name);}
const route=(a,lang='en')=>`${lang==='ru'?'/ru':''}/docs/articles/${a.slug}/`;
async function ready(page){await page.waitForFunction(()=>[...document.querySelectorAll('[data-glass-component]')].length===2&&[...document.querySelectorAll('[data-glass-component]')].every(h=>h.shadowRoot?.querySelector('.tile')));await page.evaluate(()=>document.fonts.ready);}
const host=(page,id)=>page.locator(`[data-glass-component="${id}"]`);
async function exercise(page,kind){
 if(kind==='numbers'){
  const h=host(page,'glass-input-amount'),field=h.getByRole('textbox',{name:'Amount',exact:true});await field.fill('12,34');await field.press('Enter');check('decimal comma normalizes to exact amount',await field.inputValue()==='12.34');await field.press('ArrowUp');check('arrow step is one unit',await field.inputValue()==='13.34');await field.fill('12.345');check('extra fractional digit rejected',await field.getAttribute('aria-invalid')==='true');await field.press('Escape');check('invalid draft restored to accepted amount',await field.inputValue()==='13.34');
  await h.getByRole('combobox',{name:'Currency',exact:true}).click();await h.getByRole('option',{name:/USD/}).click();check('currency selection keeps numeric amount',await field.inputValue()==='13.34');
  const d=host(page,'glass-input-dimensions'),width=d.getByRole('textbox',{name:'Width',exact:true}),height=d.getByRole('textbox',{name:'Height',exact:true});await width.fill('960');check('locked dimensions update counterpart',await height.inputValue()==='540');await width.fill('0');check('zero dimension rejected',await width.getAttribute('aria-invalid')==='true');await width.press('Escape');check('Escape restores accepted dimensions',await width.inputValue()==='960');await d.getByRole('button',{name:'Unlock proportions',exact:true}).click();await width.fill('1000');check('unlocked height remains independent',await height.inputValue()==='540');
 }
 if(kind==='labels'){
  const h=host(page,'glass-input-link'),field=h.getByRole('textbox',{name:'Website link',exact:true});await field.fill('https://example.com/guide');await field.press('Enter');check('link details show locally parsed host',await h.locator('.link-details strong').textContent()==='example.com');await field.fill('javascript:alert(1)');check('non HTTP scheme rejected',await field.getAttribute('aria-invalid')==='true');await h.getByRole('button',{name:'Clear link',exact:true}).click();check('clear link restores empty input',await field.inputValue()==='');
  const v=host(page,'glass-feedback-inline-validation'),name=v.getByRole('textbox',{name:'Project name'});await name.fill('ab');await v.getByRole('button',{name:'Check name',exact:true}).click();check('inline error belongs to project-name field',await name.getAttribute('aria-invalid')==='true');await name.fill('Сева <literal>');await name.press('Enter');check('Unicode stays literal after validation',await name.inputValue()==='Сева <literal>'&&await name.getAttribute('aria-invalid')==='false');
 }
 if(kind==='overlays'){
  const h=host(page,'glass-overlay-modal'),trigger=h.getByRole('button',{name:'New project',exact:true});await trigger.click();const dialog=h.getByRole('dialog',{name:'New project',exact:true}),field=dialog.getByRole('textbox',{name:'Project name',exact:true}),create=dialog.getByRole('button',{name:'Create',exact:true});check('dialog semantics and initial focus',await dialog.getAttribute('aria-modal')==='true'&&await field.evaluate(e=>e.getRootNode().activeElement===e));check('empty dialog cannot create',await create.isDisabled());await field.fill('Проект <literal>');await create.focus();await create.press('Tab');check('modal keyboard loops within source panel',await dialog.getByRole('button',{name:'Close new project',exact:true}).evaluate(e=>e.getRootNode().activeElement===e));await field.press('Escape');check('Escape restores modal trigger focus',await trigger.evaluate(e=>e.getRootNode().activeElement===e));await trigger.click();await field.fill('Проект <literal>');await create.click();await h.getByRole('button',{name:'Project created',exact:true}).waitFor();check('local create preserves literal text',(await h.locator('.go-feedback-caption').textContent()).includes('Проект <literal>'));
  const p=host(page,'glass-overlay-popover'),open=p.getByRole('button',{name:'Project info',exact:true});await open.click();const info=p.getByRole('dialog',{name:'Project information',exact:true});check('popover stays nonmodal',await info.getAttribute('aria-modal')===null);await p.getByRole('button',{name:'Close website launch',exact:true}).press('Escape');check('popover Escape returns to trigger',await open.getAttribute('aria-expanded')==='false');await open.click();await page.locator('h1').click();check('outside click dismisses anchored popover',await open.getAttribute('aria-expanded')==='false');
 }
 if(kind==='loading'){
  const h=host(page,'glass-feedback-skeleton-loading');await h.getByRole('button',{name:'Reload summary',exact:true}).click();check('skeleton marks content busy',await h.locator('.gfb-slot').getAttribute('aria-busy')==='true');await h.getByRole('button',{name:'Cancel reload',exact:true}).click();check('cancel clears busy without completion',await h.locator('.gfb-slot').getAttribute('aria-busy')==='false');await h.getByRole('button',{name:'Reload summary',exact:true}).click();await h.locator('.gfb-slot[aria-busy=false]').waitFor();check('timer demonstration completes',await h.getByRole('button',{name:'Reload summary',exact:true}).isVisible());
  const e=host(page,'glass-feedback-empty-state');await e.getByRole('button',{name:'Add view',exact:true}).click();await e.getByRole('button',{name:'Remove saved view',exact:true}).click();check('empty example can return to initial state',await e.getByRole('button',{name:'Add view',exact:true}).evaluate(b=>b.getRootNode().activeElement===b));
 }
 if(kind==='undo'){
  const h=host(page,'glass-feedback-undo-snackbar');await h.getByRole('button',{name:'Remove',exact:true}).click();check('undo receives source focus',await h.getByRole('button',{name:'Undo',exact:true}).evaluate(b=>b.getRootNode().activeElement===b));await h.getByRole('button',{name:'Undo',exact:true}).click();check('undo restores remove action and focus',await h.getByRole('button',{name:'Remove',exact:true}).evaluate(b=>b.getRootNode().activeElement===b));
  const banner=host(page,'glass-feedback-status-banner');await banner.getByRole('button',{name:'Dismiss maintenance notice',exact:true}).click();check('banner dismissal exposes restore',await banner.getByRole('button',{name:'Show notice',exact:true}).evaluate(b=>b.getRootNode().activeElement===b));await banner.getByRole('button',{name:'Show notice',exact:true}).click();check('banner restores original notice',await banner.getByRole('button',{name:'Dismiss maintenance notice',exact:true}).evaluate(b=>b.getRootNode().activeElement===b));
 }
}

try{
 for(let i=0;i<60;i++){try{if((await fetch(base+'/')).ok)break;}catch{}await new Promise(resolve=>setTimeout(resolve,100));}
 check('fifteen article topics total',articles.length===15);check('five new paired articles',batch3Articles.length===5);
 for(const a of batch3Articles){
  check(a.slug+' locale section structure',JSON.stringify(a.en.sections.map(s=>[s.id,s.paragraphs.length,!!s.code]))===JSON.stringify(a.ru.sections.map(s=>[s.id,s.paragraphs.length,!!s.code])));
  for(const lang of ['en','ru']){
   const html=await readFile(new URL('../public'+route(a,lang)+'index.html',import.meta.url),'utf8'),ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
   check(a.slug+' '+lang+' static prose/title/IDs',html.includes(a[lang].lead)&&html.includes(a[lang].shortTitle)&&new Set(ids).size===ids.length&&!html.includes('undefined'));
   for(const l of ['en','ru'])check(a.slug+' '+lang+' reciprocal '+l,html.includes(`hreflang="${l}" href="https://sltowl.com${route(a,l)}"`));
  }
 }
 const receipts=JSON.parse(await readFile(new URL('../public/articles/source-receipts.json',import.meta.url),'utf8'));
 for(const r of receipts){const bytes=await readFile(new URL('../public/packages/'+r.variant+'/'+r.file,import.meta.url));check('receipt '+r.variant+'/'+r.file,createHash('sha256').update(bytes).digest('hex')===r.sha256);}
 report.receipts=receipts.length;check('23 unique variants, four exact source files each',receipts.length===92&&new Set(receipts.map(r=>r.variant)).size===23);report.audits=[];
 for(const engine of ['chromium','firefox']){
  const browser=await(engine==='chromium'?chromium:firefox).launch({headless:true,...(engine==='chromium'?{executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'}:{})});
  try{
   const context=await browser.newContext({viewport:{width:1440,height:1000},...(engine==='chromium'?{permissions:['clipboard-read','clipboard-write']}:{})}),page=await context.newPage();
   page.on('pageerror',e=>report.errors.push(engine+' '+e.message));page.on('response',r=>{if(r.status()>=400)report.failed.push(engine+' '+r.status()+' '+r.url());});
   for(const a of batch3Articles)for(const lang of ['en','ru']){
    await page.goto(base+route(a,lang));await ready(page);check(engine+' '+a.slug+' '+lang+' heading',await page.locator('h1').textContent()===a[lang].shortTitle);
    console.log('Checking '+engine+' '+a.slug+' '+lang);await exercise(page,a.demo);if(engine==='chromium'&&lang==='en'){for(const element of await page.locator('[data-glass-component]').all()){const id=await element.getAttribute('data-glass-component'),html=await element.evaluate(h=>h.shadowRoot.innerHTML),file=new URL('audit-'+id+'.html',out);await writeFile(file,html);const result=await sourceTool(['audit',id,fileURLToPath(file)]);report.audits.push({id,result});check('source audit '+id,result.status==='source-markers-present');}}await page.locator('[data-glass-scene=night]').click();check(engine+' '+a.slug+' '+lang+' scene',await page.locator('[data-glass-component]').evaluateAll(h=>h.every(e=>e.shadowRoot.querySelector('.tile').dataset.scene==='night')));
    await page.locator('[data-reset]').click();check(engine+' '+a.slug+' '+lang+' reset scene',await page.locator('[data-glass-component]').evaluateAll(h=>h.every(e=>e.shadowRoot.querySelector('.tile').dataset.scene==='pastel')));
    await page.locator('#code-tab').click();check(engine+' '+a.slug+' '+lang+' original code',await page.locator('#code-panel code').textContent()!==''&&(await page.locator('#code-panel code').textContent()).includes('mountPreview'));
    if(engine==='chromium'){await page.locator('#code-panel [data-docs-copy]').click();await page.waitForFunction(()=>document.querySelector('#code-panel [data-docs-copy]').dataset.state==='done');check('actual copied package example',(await page.evaluate(()=>navigator.clipboard.readText())).replaceAll('\r\n','\n')===await page.locator('#code-panel code').textContent());}
    await page.locator('#preview-tab').click();await page.locator('.language [lang="'+(lang==='en'?'ru':'en')+'"]').click();await page.waitForURL('**'+route(a,lang==='en'?'ru':'en'));await page.waitForFunction(()=>!document.querySelector('.language').hasAttribute('aria-busy'));check('translated title '+engine+' '+a.slug,await page.locator('h1').textContent()===a[lang==='en'?'ru':'en'].shortTitle);
    if(engine==='chromium'&&lang==='en'){await page.goto(base+route(a));await ready(page);await page.waitForTimeout(700);await page.screenshot({path:fileURLToPath(new URL(a.slug+'-desktop.png',out))});}
   }
   for(const width of [768,390,320]){
    await page.setViewportSize({width,height:900});
    for(const a of batch3Articles)for(const lang of ['en','ru']){await page.goto(base+route(a,lang));await ready(page);check(engine+' '+width+' '+lang+' '+a.slug+' no document overflow',await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));if(width===320)await exercise(page,a.demo);}
   }
   await page.emulateMedia({reducedMotion:'reduce'});await page.goto(base+route(batch3Articles[0]));await ready(page);await exercise(page,'numbers');check(engine+' reduced motion',await host(page,'glass-input-amount').evaluate(h=>getComputedStyle(h.shadowRoot.querySelector('.gi-shell')).transitionDuration==='0s'));
   await context.close();
  }finally{await browser.close();}
 }
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.failed,[]);report.passed=true;await writeFile(new URL('results.json',out),JSON.stringify(report,null,2));console.log('PASS: '+report.checks.length+' checks; five new EN/RU articles, original controls, language/Copy/reset, 4 widths, Chrome/Firefox/reduced motion; '+report.receipts+' receipts.');
}catch(error){console.error(error.stack);await writeFile(new URL('failure.json',out),JSON.stringify({...report,error:error.stack,serverLog},null,2));throw error;}
finally{server.kill();}
