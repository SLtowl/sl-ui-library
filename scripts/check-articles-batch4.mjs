import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {articles} from '../tools/articles/content.mjs';
import {batch4Articles} from '../tools/articles/batch4-content.mjs';
import {run as sourceTool} from '../plugins/sl-ui-library/scripts/library.mjs';

const focus=process.env.BATCH4_FOCUS||'';
const selected=focus?batch4Articles.filter(a=>a.demo===focus):batch4Articles;
const root=new URL('../',import.meta.url),out=new URL('../.local/article-batch4-qa/',import.meta.url);
await mkdir(out,{recursive:true});
const runtime=new URL('../../../site-local/.local/glass-motion-qa/',import.meta.url);
process.env.PLAYWRIGHT_BROWSERS_PATH=fileURLToPath(new URL('browsers/',runtime));
const {chromium,firefox}=createRequire(new URL('package.json',runtime))('playwright');
const port=4328,base=`http://127.0.0.1:${port}`;
const server=spawn(process.execPath,['serve.mjs'],{cwd:fileURLToPath(root),env:{...process.env,PORT:String(port)},windowsHide:true,stdio:['ignore','pipe','pipe']});
let serverLog='';server.stdout.on('data',x=>{serverLog+=x;});server.stderr.on('data',x=>{serverLog+=x;});
const report={checks:[],errors:[],failed:[],receipts:0};
function check(name,condition){report.checks.push(name);assert.ok(condition,name);}
const route=(a,lang='en')=>`${lang==='ru'?'/ru':''}/docs/articles/${a.slug}/`;
async function ready(page){await page.waitForFunction(()=>[...document.querySelectorAll('[data-glass-component]')].length===2&&[...document.querySelectorAll('[data-glass-component]')].every(h=>h.shadowRoot?.querySelector('.tile')));await page.evaluate(()=>document.fonts.ready);}
const host=(page,id)=>page.locator(`[data-glass-component="${id}"]`);
async function stateShot(page,name){if(page.viewportSize().width===320){await page.waitForTimeout(350);await page.screenshot({path:fileURLToPath(new URL(name+'-320.png',out)),fullPage:true});}}
async function geometry(page,label){
 const issues=await page.locator('[data-glass-component]').evaluateAll(hosts=>hosts.flatMap(h=>{const root=h.shadowRoot,t=root.querySelector('.tile').getBoundingClientRect();return [...root.querySelectorAll('button,input,[role=combobox]')].flatMap(e=>{const r=e.getBoundingClientRect(),style=getComputedStyle(e);if(!r.width||!r.height||style.visibility==='hidden'||e.closest('[hidden],[inert]'))return [];let p=e.parentElement;while(p&&p!==root){const c=getComputedStyle(p);if(/auto|scroll/.test(c.overflowY)&&p.scrollHeight>p.clientHeight+1)return [];p=p.parentElement;}return r.left<t.left-2||r.right>t.right+2||r.top<t.top-2||r.bottom>t.bottom+2?[h.dataset.glassComponent+': '+(e.getAttribute('aria-label')||e.textContent).trim()]:[];});}));check(label+' visible interactive controls fit tile: '+issues.join(', '),issues.length===0);
}
async function motionCheck(page,label){
 const offenders=await page.locator('[data-glass-component]').evaluateAll(hosts=>hosts.flatMap(h=>[...h.shadowRoot.querySelectorAll('*')].flatMap(e=>{const c=getComputedStyle(e),seconds=v=>v.split(',').map(x=>parseFloat(x)*(x.trim().endsWith('ms')?.001:1));const active=e.getAnimations().filter(a=>a.playState==='running'&&Number(a.effect?.getComputedTiming().duration)>.1);return seconds(c.transitionDuration).some(x=>x>.001)||c.animationName!=='none'&&seconds(c.animationDuration).some(x=>x>.001)||active.length?[h.dataset.glassComponent+': '+e.className]:[];})));check(label+' reduced motion computed styles and active animations: '+offenders.slice(0,5).join(', '),offenders.length===0);
}
async function exercise(page,kind){
 if(kind==='typography'){
  for(const [id,label,min,max,initial] of [['glass-slider-fontsize','Font size','12','32','20'],['glass-slider-lineheight','Line height','1.1','2','1.5']]){
   const h=host(page,id),r=h.getByRole('slider',{name:label,exact:true});check(label+' initial',await r.inputValue()===initial);await r.focus();await r.press('End');await stateShot(page,label.replaceAll(' ','-')+'-maximum');check(label+' keyboard maximum',await r.inputValue()===max);await r.press('Home');check(label+' keyboard minimum',await r.inputValue()===min);await r.press('ArrowRight');check(label+' arrow advances',Number(await r.inputValue())>Number(min));
  }
 }
 if(kind==='filters'){
  const h=host(page,'glass-input-filters'),input=h.getByRole('combobox',{name:'Filter tasks',exact:true});await input.fill('status:open');await input.press('Enter');check('preview computes 3 of 6 matches',await h.locator('.gi-status').textContent()==='3 of 6 sample tasks match');await geometry(page,'populated filter chips');await stateShot(page,'filter-chips');check('valid condition creates removable chip',await h.getByRole('button',{name:'Remove Status filter',exact:true}).count()===1);await h.getByRole('button',{name:'Remove Status filter',exact:true}).click();check('removed filter restores 6 matches',await h.locator('.gi-status').textContent()==='6 of 6 sample tasks match');for(const value of ['status:open','assignee:me','priority:high']){await input.fill(value);await input.press('Enter');}check('three conditions intersect one sample task',await h.locator('.gi-status').textContent()==='1 of 6 sample tasks match');for(const label of ['Status','Assignee','Priority'])await h.getByRole('button',{name:'Remove '+label+' filter',exact:true}).click();check('chip removal restores input focus',await input.evaluate(e=>e.getRootNode().activeElement===e));await input.fill('unknown:value');await input.press('Enter');check('unsupported condition rejected',await input.getAttribute('aria-invalid')==='true');await input.fill('status:');await input.press('Escape');check('filter Escape closes suggestions',await input.getAttribute('aria-expanded')==='false');
  const c=host(page,'glass-checkbox-filters'),open=c.getByRole('checkbox',{name:'Open only',exact:true}),mine=c.getByRole('checkbox',{name:'Assigned to me',exact:true}),star=c.getByRole('checkbox',{name:'Starred',exact:true});await open.focus();await open.press('Space');await mine.check();await star.check();check('checkbox filters intersect real local tasks',await c.locator('.gc-results li').allTextContents().then(v=>v.length===1&&v[0]==='Check mobile'));
 }
 if(kind==='commands'){
  const h=host(page,'glass-overlay-commands'),trigger=h.getByRole('button',{name:'Find an action',exact:true});await trigger.click();await geometry(page,'open commands');await stateShot(page,'commands-open');const input=h.getByRole('combobox',{name:'Search actions',exact:true});check('command focus enters search',await input.evaluate(e=>e.getRootNode().activeElement===e));await input.fill('zz-no-result');check('commands empty result',await h.getByText('No matching actions',{exact:true}).isVisible());check('empty commands remove active descendant',await input.getAttribute('aria-activedescendant')===null);await input.fill('');await input.press('End');check('End selects final action',await h.getByRole('option',{name:'Show shortcuts',exact:true}).getAttribute('aria-selected')==='true');await input.press('Enter');check('selection is local feedback',(await h.locator('.go-feedback-caption').textContent()).includes('Show shortcuts'));await trigger.click();await input.press('Escape');check('command Escape restores focus',await trigger.evaluate(e=>e.getRootNode().activeElement===e));
  const t=host(page,'glass-overlay-tooltip'),button=t.getByRole('button',{name:'Version history',exact:true});await button.focus();await t.getByRole('tooltip').waitFor();check('tooltip described by source',!!await button.getAttribute('aria-describedby'));await button.press('Escape');check('tooltip Escape keeps trigger focus',await button.evaluate(e=>e.getRootNode().activeElement===e));await t.getByRole('tooltip').waitFor({state:'hidden'});
 }
 if(kind==='pagination'){
  const h=host(page,'glass-navigation-pages'),prev=h.getByRole('button',{name:'Previous page',exact:true}),next=h.getByRole('button',{name:'Next page',exact:true});check('first page disables previous',await prev.isDisabled());await next.click();await stateShot(page,'pagination-page-two');check('page two current',await h.getByRole('button',{name:'Page 2',exact:true}).getAttribute('aria-current')==='page');check('page two source files',JSON.stringify(await h.locator('.gn-file-row .gn-label').allTextContents())===JSON.stringify(['Icons.fig','Type.pdf','Notes.md']));const two=h.getByRole('button',{name:'Page 2',exact:true});await two.focus();await two.press('End');check('keyboard reaches last page',await h.getByRole('button',{name:'Page 4',exact:true}).getAttribute('aria-current')==='page'&&await next.isDisabled());
  const history=host(page,'glass-navigation-history'),back=history.getByRole('button',{name:'Go back',exact:true}),forward=history.getByRole('button',{name:'Go forward',exact:true}),url=page.url();check('initial local history boundaries',await back.isDisabled()&&await forward.isDisabled());await history.getByRole('button',{name:'Library',exact:true}).click();await back.click();check('history back returns Home',await history.getByRole('button',{name:'Home',exact:true}).getAttribute('aria-current')==='page');await history.getByRole('button',{name:'Saved',exact:true}).click();check('new history branch discards forward',await forward.isDisabled()&&page.url()===url);
 }
 if(kind==='confirm'){
  const h=host(page,'glass-overlay-confirm'),trigger=h.getByRole('button',{name:'Archive draft',exact:true});await trigger.click();await geometry(page,'open archive confirmation');await stateShot(page,'confirm-open');const keep=h.getByRole('button',{name:'Keep draft',exact:true});check('confirmation initially focuses reversible action',await keep.evaluate(e=>e.getRootNode().activeElement===e));await keep.press('Escape');check('confirmation escape restores trigger',await trigger.evaluate(e=>e.getRootNode().activeElement===e));await trigger.click();await h.getByRole('button',{name:'Archive',exact:true}).click();const undo=h.getByRole('button',{name:'Undo archive',exact:true});check('archive local state exposes focused undo',await undo.evaluate(e=>e.getRootNode().activeElement===e));await undo.click();check('undo restores archive trigger',await trigger.evaluate(e=>e.getRootNode().activeElement===e));
  const snack=host(page,'glass-feedback-undo-snackbar');await snack.getByRole('button',{name:'Remove',exact:true}).click();await snack.getByRole('button',{name:'Undo',exact:true}).click();check('snackbar restores remove focus',await snack.getByRole('button',{name:'Remove',exact:true}).evaluate(e=>e.getRootNode().activeElement===e));
 }
}

try{
 for(let i=0;i<60;i++){try{if((await fetch(base+'/')).ok)break;}catch{}await new Promise(resolve=>setTimeout(resolve,100));}
 check('twenty article topics total',articles.length===20);check('five new paired articles',batch4Articles.length===5);
 for(const a of selected){
  check(a.slug+' locale section structure',JSON.stringify(a.en.sections.map(s=>[s.id,s.paragraphs.length,!!s.code]))===JSON.stringify(a.ru.sections.map(s=>[s.id,s.paragraphs.length,!!s.code])));
  for(const lang of ['en','ru']){
   const html=await readFile(new URL('../public'+route(a,lang)+'index.html',import.meta.url),'utf8'),ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
   check(a.slug+' '+lang+' static prose/title/IDs',html.includes(a[lang].lead)&&html.includes(a[lang].shortTitle)&&new Set(ids).size===ids.length&&!html.includes('undefined'));
   for(const l of ['en','ru'])check(a.slug+' '+lang+' reciprocal '+l,html.includes(`hreflang="${l}" href="https://sltowl.com${route(a,l)}"`));
  }
 }
 const receipts=JSON.parse(await readFile(new URL('../public/articles/source-receipts.json',import.meta.url),'utf8'));
 for(const r of receipts){const bytes=await readFile(new URL('../public/packages/'+r.variant+'/'+r.file,import.meta.url));check('receipt '+r.variant+'/'+r.file,createHash('sha256').update(bytes).digest('hex')===r.sha256);}
 report.receipts=receipts.length;check('32 unique variants, four exact source files each',receipts.length===128&&new Set(receipts.map(r=>r.variant)).size===32);report.audits=[];
 const internalLinks=new Set();for(const a of selected)for(const lang of ['en','ru']){const html=await readFile(new URL('../public'+route(a,lang)+'index.html',import.meta.url),'utf8');for(const m of html.matchAll(/href="(\/[^"#]*)/g))internalLinks.add(m[1].replaceAll('&amp;','&'));}for(const link of internalLinks){const response=await fetch(base+link);check('internal article link '+link,response.ok);}
 for(const engine of ['chromium','firefox']){
  const browser=await(engine==='chromium'?chromium:firefox).launch({headless:true,...(engine==='chromium'?{executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'}:{})});
  try{
   const context=await browser.newContext({viewport:{width:1440,height:1000},...(engine==='chromium'?{permissions:['clipboard-read','clipboard-write']}:{})}),page=await context.newPage();
   page.on('pageerror',e=>report.errors.push(engine+' '+e.message));page.on('response',r=>{if(r.status()>=400)report.failed.push(engine+' '+r.status()+' '+r.url());});
   for(const a of selected)for(const lang of ['en','ru']){
    await page.goto(base+route(a,lang));await ready(page);check(engine+' '+a.slug+' '+lang+' shadow IDs unique',await page.locator('[data-glass-component]').evaluateAll(h=>h.every(e=>{const ids=[...e.shadowRoot.querySelectorAll('[id]')].map(x=>x.id);return new Set(ids).size===ids.length;})));check(engine+' '+a.slug+' '+lang+' heading',await page.locator('h1').textContent()===a[lang].shortTitle);
    console.log('Checking '+engine+' '+a.slug+' '+lang);await exercise(page,a.demo);if(engine==='chromium'&&lang==='en'){for(const element of await page.locator('[data-glass-component]').all()){const id=await element.getAttribute('data-glass-component'),html=await element.evaluate(h=>h.shadowRoot.innerHTML),file=new URL('audit-'+id+'.html',out);await writeFile(file,html);const result=await sourceTool(['audit',id,fileURLToPath(file)]);report.audits.push({id,result});check('source audit '+id,result.status==='source-markers-present');}}await page.locator('[data-glass-scene=night]').click();check(engine+' '+a.slug+' '+lang+' scene',await page.locator('[data-glass-component]').evaluateAll(h=>h.every(e=>e.shadowRoot.querySelector('.tile').dataset.scene==='night')));
    await page.locator('[data-reset]').click();check(engine+' '+a.slug+' '+lang+' reset scene',await page.locator('[data-glass-component]').evaluateAll(h=>h.every(e=>e.shadowRoot.querySelector('.tile').dataset.scene==='pastel')));
    await page.locator('#code-tab').click();check(engine+' '+a.slug+' '+lang+' original code',await page.locator('#code-panel code').textContent()!==''&&(await page.locator('#code-panel code').textContent()).includes('mountPreview'));
    if(engine==='chromium'){await page.locator('#code-panel [data-docs-copy]').click();await page.waitForFunction(()=>document.querySelector('#code-panel [data-docs-copy]').dataset.state==='done');check('actual copied package example',(await page.evaluate(()=>navigator.clipboard.readText())).replaceAll('\r\n','\n')===await page.locator('#code-panel code').textContent());}
    await page.locator('#preview-tab').click();await page.locator('.language [lang="'+(lang==='en'?'ru':'en')+'"]').click();await page.waitForURL('**'+route(a,lang==='en'?'ru':'en'));await page.waitForFunction(()=>!document.querySelector('.language').hasAttribute('aria-busy'));check('translated title '+engine+' '+a.slug,await page.locator('h1').textContent()===a[lang==='en'?'ru':'en'].shortTitle);
    if(engine==='chromium'&&lang==='en'){await page.goto(base+route(a));await ready(page);await page.waitForTimeout(700);await page.screenshot({path:fileURLToPath(new URL(a.slug+'-desktop.png',out))});}
   }
   for(const width of [768,390,320]){
    await page.setViewportSize({width,height:900});
    for(const a of selected)for(const lang of ['en','ru']){await page.goto(base+route(a,lang));await ready(page);check(engine+' '+width+' '+lang+' '+a.slug+' no document overflow',await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));check(engine+' '+width+' '+lang+' '+a.slug+' preview tile fits host',await page.locator('[data-glass-component]').evaluateAll(h=>h.every(e=>{const t=e.shadowRoot.querySelector('.tile'),a=e.getBoundingClientRect(),b=t.getBoundingClientRect();return b.width<=a.width+1;})));if(width===320)await exercise(page,a.demo);}
   }
   await page.emulateMedia({reducedMotion:'reduce'});await page.goto(base+route(selected[0]));await ready(page);for(const a of selected){await page.goto(base+route(a));await ready(page);await exercise(page,a.demo);await motionCheck(page,engine+' '+a.slug);}
   await context.close();
  }finally{await browser.close();}
 }
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.failed,[]);report.passed=true;await writeFile(new URL(focus?'results-'+focus+'.json':'results.json',out),JSON.stringify(report,null,2));console.log('PASS: '+report.checks.length+' checks; '+selected.length+' selected EN/RU article topics, original controls, language/Copy/reset, 4 widths, Chrome/Firefox/reduced motion; '+report.receipts+' receipts.');
}catch(error){console.error(error.stack);await writeFile(new URL('failure.json',out),JSON.stringify({...report,error:error.stack,serverLog},null,2));throw error;}
finally{server.kill();}
