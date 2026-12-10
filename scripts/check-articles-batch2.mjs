import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {articles} from '../tools/articles/content.mjs';
import {batch2Articles} from '../tools/articles/batch2-content.mjs';

const root=new URL('../',import.meta.url),out=new URL('../.local/article-batch2-qa/',import.meta.url);
await mkdir(out,{recursive:true});
const runtime=new URL('../../../site-local/.local/glass-motion-qa/',import.meta.url);
process.env.PLAYWRIGHT_BROWSERS_PATH=fileURLToPath(new URL('browsers/',runtime));
const {chromium,firefox}=createRequire(new URL('package.json',runtime))('playwright');
const port=4326,base=`http://127.0.0.1:${port}`;
const server=spawn(process.execPath,['serve.mjs'],{cwd:fileURLToPath(root),env:{...process.env,PORT:String(port)},windowsHide:true,stdio:['ignore','pipe','pipe']});
let serverLog='';server.stdout.on('data',x=>{serverLog+=x;});server.stderr.on('data',x=>{serverLog+=x;});
const report={checks:[],errors:[],failed:[],receipts:0};
function check(name,condition){report.checks.push(name);assert.ok(condition,name);}
const route=(a,lang='en')=>`${lang==='ru'?'/ru':''}/docs/articles/${a.slug}/`;
async function ready(page){await page.waitForFunction(()=>[...document.querySelectorAll('[data-glass-component]')].length===2&&[...document.querySelectorAll('[data-glass-component]')].every(h=>h.shadowRoot?.querySelector('.tile')));await page.evaluate(()=>document.fonts.ready);}
const host=(page,id)=>page.locator(`[data-glass-component="${id}"]`);
async function exercise(page,kind){
 if(kind==='password'){
  const h=host(page,'glass-input-password'),field=h.locator('input.value-input');
  await field.fill('Сева <literal> 123!');await h.getByRole('button',{name:'Show password',exact:true}).click();
  check('password reveal and literal Unicode',await field.getAttribute('type')==='text'&&await field.inputValue()==='Сева <literal> 123!');
  await h.getByRole('button',{name:'Password requirements',exact:true}).click();check('password requirements visible',await h.locator('.password-rules').isVisible());
  const v=host(page,'glass-feedback-inline-validation'),name=v.getByRole('textbox',{name:'Project name'});
  await name.fill('ab');await v.getByRole('button',{name:'Check name',exact:true}).click();check('validation rejects short name',await name.getAttribute('aria-invalid')==='true');
  await name.fill('Сева <literal>');await name.press('Enter');check('validation accepts actual longer name',await name.getAttribute('aria-invalid')==='false');
 }
 if(kind==='upload'){
  const h=host(page,'glass-input-attachments');await h.getByRole('button',{name:'Attach example file',exact:true}).click();await h.getByRole('button',{name:'Attach example file',exact:true}).click();check('two sample descriptors selected',(await h.locator('.attachment-count').textContent()).includes('2 / 5'));
  const p=host(page,'glass-feedback-upload-progress');await p.getByRole('button',{name:'Start upload',exact:true}).click();await p.getByRole('button',{name:/Cancel/}).waitFor();await page.waitForTimeout(500);check('simulated upload has measured demo progress',Number(await p.getByRole('progressbar').getAttribute('aria-valuenow'))>0);
  await p.getByRole('button',{name:/Cancel/}).click();check('cancellation returns a restart action',await p.getByRole('button',{name:/Start|Restart/}).count()===1);
 }
 if(kind==='sliders'){
  const volume=host(page,'glass-slider-volume').getByRole('slider',{name:'Volume',exact:true});await volume.focus();await volume.press('Home');check('volume reachable at minimum',await volume.inputValue()==='0');await volume.press('ArrowRight');check('volume changes by keyboard',Number(await volume.inputValue())>0);
  const price=host(page,'glass-slider-price'),lower=price.getByRole('slider',{name:'Minimum price',exact:true}),upper=price.getByRole('slider',{name:'Maximum price',exact:true});await lower.focus();await lower.press('ArrowRight');check('range keeps ordered bounds',Number(await lower.getAttribute('aria-valuenow'))<=Number(await upper.getAttribute('aria-valuenow')));
 }
 if(kind==='menus'){
  const a=host(page,'glass-menu-actions'),trigger=a.getByRole('button',{name:'Quick actions',exact:true});await trigger.focus();await trigger.press('ArrowDown');await a.getByRole('menuitem',{name:'Duplicate draft',exact:true}).click();check('menu action changes local sample',(await a.locator('.gm-result-value').textContent()).includes('1 copies'));
  const s=host(page,'glass-menu-sort');await s.getByRole('button',{name:'Sort tasks',exact:true}).click();await s.getByRole('menuitemradio',{name:'Name',exact:true}).click();check('sort selection is checked',await s.getByRole('menuitemradio',{name:'Name',exact:true}).getAttribute('aria-checked')==='true');await page.keyboard.press('Escape');check('Escape closes menu',await s.getByRole('button',{name:'Sort tasks',exact:true}).getAttribute('aria-expanded')==='false');
 }
 if(kind==='tabs'){
  const tabs=host(page,'glass-navigation-tabs');await tabs.getByRole('tab',{name:'Files',exact:true}).click();check('tabs select actual file panel',await tabs.getByRole('tab',{name:'Files',exact:true}).getAttribute('aria-selected')==='true'&&(await tabs.getByRole('tabpanel').textContent()).includes('Brief.fig'));
  await tabs.getByRole('tab',{name:'Files',exact:true}).press('Home');check('tabs keyboard returns to Overview',await tabs.getByRole('tab',{name:'Overview',exact:true}).getAttribute('aria-selected')==='true');
  const sections=host(page,'glass-navigation-sections');await sections.getByRole('button',{name:'Motion',exact:true}).click();await page.waitForTimeout(450);check('section navigation scrolls its sample',await sections.locator('.gn-scroll').evaluate(e=>e.scrollTop>0));
 }
}

try{
 for(let i=0;i<60;i++){try{if((await fetch(base+'/')).ok)break;}catch{}await new Promise(resolve=>setTimeout(resolve,100));}
 check('published articles retained',articles.length>=10);check('five new paired articles',batch2Articles.length===5);
 for(const a of batch2Articles){
  check(a.slug+' locale section structure',JSON.stringify(a.en.sections.map(s=>[s.id,s.paragraphs.length,!!s.code]))===JSON.stringify(a.ru.sections.map(s=>[s.id,s.paragraphs.length,!!s.code])));
  for(const lang of ['en','ru']){
   const html=await readFile(new URL('../public'+route(a,lang)+'index.html',import.meta.url),'utf8'),ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
   check(a.slug+' '+lang+' static prose/title/IDs',html.includes(a[lang].lead)&&html.includes(a[lang].shortTitle)&&new Set(ids).size===ids.length&&!html.includes('undefined'));
   for(const l of ['en','ru'])check(a.slug+' '+lang+' reciprocal '+l,html.includes(`hreflang="${l}" href="https://sltowl.com${route(a,l)}"`));
  }
 }
 const receipts=JSON.parse(await readFile(new URL('../public/articles/source-receipts.json',import.meta.url),'utf8'));
 for(const r of receipts){const bytes=await readFile(new URL('../public/packages/'+r.variant+'/'+r.file,import.meta.url));check('receipt '+r.variant+'/'+r.file,createHash('sha256').update(bytes).digest('hex')===r.sha256);}
 report.receipts=receipts.length;
 for(const engine of ['chromium','firefox']){
  const browser=await(engine==='chromium'?chromium:firefox).launch({headless:true,...(engine==='chromium'?{executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'}:{})});
  try{
   const context=await browser.newContext({viewport:{width:1440,height:1000},...(engine==='chromium'?{permissions:['clipboard-read','clipboard-write']}:{})}),page=await context.newPage();
   page.on('pageerror',e=>report.errors.push(engine+' '+e.message));page.on('response',r=>{if(r.status()>=400)report.failed.push(engine+' '+r.status()+' '+r.url());});
   for(const a of batch2Articles)for(const lang of ['en','ru']){
    await page.goto(base+route(a,lang));await ready(page);check(engine+' '+a.slug+' '+lang+' heading',await page.locator('h1').textContent()===a[lang].shortTitle);
    await exercise(page,a.demo);await page.locator('[data-glass-scene=night]').click();check(engine+' '+a.slug+' '+lang+' scene',await page.locator('[data-glass-component]').evaluateAll(h=>h.every(e=>e.shadowRoot.querySelector('.tile').dataset.scene==='night')));
    await page.locator('[data-reset]').click();check(engine+' '+a.slug+' '+lang+' reset scene',await page.locator('[data-glass-component]').evaluateAll(h=>h.every(e=>e.shadowRoot.querySelector('.tile').dataset.scene==='pastel')));
    await page.locator('#code-tab').click();check(engine+' '+a.slug+' '+lang+' original code',await page.locator('#code-panel code').textContent()!==''&&(await page.locator('#code-panel code').textContent()).includes('mountPreview'));
    if(engine==='chromium'){await page.locator('#code-panel [data-docs-copy]').click();await page.waitForFunction(()=>document.querySelector('#code-panel [data-docs-copy]').dataset.state==='done');check('actual copied package example',(await page.evaluate(()=>navigator.clipboard.readText())).replaceAll('\r\n','\n')===await page.locator('#code-panel code').textContent());}
    await page.locator('#preview-tab').click();await page.locator('.language [lang="'+(lang==='en'?'ru':'en')+'"]').click();await page.waitForURL('**'+route(a,lang==='en'?'ru':'en'));await page.waitForFunction(()=>!document.querySelector('.language').hasAttribute('aria-busy'));check('translated title '+engine+' '+a.slug,await page.locator('h1').textContent()===a[lang==='en'?'ru':'en'].shortTitle);
    if(engine==='chromium'&&lang==='en'){await page.goto(base+route(a));await ready(page);await page.waitForTimeout(700);await page.screenshot({path:fileURLToPath(new URL(a.slug+'-desktop.png',out))});}
   }
   for(const width of [768,390,320]){
    await page.setViewportSize({width,height:900});
    for(const a of batch2Articles)for(const lang of ['en','ru']){await page.goto(base+route(a,lang));await ready(page);check(engine+' '+width+' '+lang+' '+a.slug+' no document overflow',await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));if(width===320)await exercise(page,a.demo);}
   }
   await page.emulateMedia({reducedMotion:'reduce'});await page.goto(base+route(batch2Articles[0]));await ready(page);await exercise(page,'password');check(engine+' reduced motion',await host(page,'glass-input-password').evaluate(h=>getComputedStyle(h.shadowRoot.querySelector('.gi-shell')).transitionDuration==='0s'));
   await context.close();
  }finally{await browser.close();}
 }
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.failed,[]);report.passed=true;await writeFile(new URL('results.json',out),JSON.stringify(report,null,2));console.log('PASS: '+report.checks.length+' checks; five new EN/RU articles, original controls, language/Copy/reset, 4 widths, Chrome/Firefox/reduced motion; '+report.receipts+' receipts.');
}catch(error){console.error(error.stack);await writeFile(new URL('failure.json',out),JSON.stringify({...report,serverLog},null,2));throw error;}
finally{server.kill();}
