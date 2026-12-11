import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {articles} from '../tools/articles/content.mjs';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
const root=new URL('../',import.meta.url),out=new URL('../.local/article-qa/',import.meta.url);await mkdir(out,{recursive:true});
const port=4325,base=`http://127.0.0.1:${port}`;
const server=spawn(process.execPath,['serve.mjs'],{cwd:fileURLToPath(root),env:{...process.env,PORT:String(port)},windowsHide:true,stdio:['ignore','pipe','pipe']});
let serverLog='';server.stdout.on('data',x=>{serverLog+=x;});server.stderr.on('data',x=>{serverLog+=x;});
for(let i=0;i<50;i++){try{if((await fetch(base+'/')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH});
const context=await browser.newContext({viewport:{width:1440,height:1000},permissions:['clipboard-read','clipboard-write']});
const page=await context.newPage(),errors=[],failed=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)failed.push([r.status(),r.url()]);});
const audits=[];
try{
 // Actual site journey; the existing Docs body/control markup remains in place.
 await page.goto(base+'/');assert.equal(await page.locator('h1').count(),1);
 await page.goto(base+'/docs/');await page.locator('#site-header').waitFor();assert.equal(await page.locator('#copy').count(),1);var docsCopyStyle=await page.locator('#copy').evaluate(e=>{const s=getComputedStyle(e);return [s.width,s.height,s.backgroundColor,s.color,s.borderRadius,s.fontSize,s.fontWeight]});assert.equal(await page.locator('#articles a').count(),articles.length+1);
 await page.locator('#articles a[href="/docs/articles/button-states/"]').click();await page.waitForURL('**/docs/articles/button-states/');
 assert.equal(await page.locator('#site-header').count(),1);
 const generate=page.locator('[data-glass-component=glass-generate]'),share=page.locator('[data-glass-component=glass-share]');
 await generate.locator('.mx.ready').waitFor();await share.locator('.mx.ready').waitFor();
 await generate.getByRole('button',{name:'Generate',exact:true}).click();assert.equal(await generate.locator('.mx').getAttribute('data-s'),'b');
 await page.locator('[data-glass-scene=blue]').click();
 assert.equal(await generate.locator('.tile').getAttribute('data-scene'),'custom');assert.equal(await share.locator('.tile').getAttribute('data-scene'),'custom');
 await page.waitForFunction(()=>document.querySelector('[data-glass-component=glass-generate]').shadowRoot.querySelector('.mx').dataset.s==='c');
 await page.locator('[data-reset]').click();await generate.getByRole('button',{name:'Generate',exact:true}).click();await page.locator('[data-reset]').click();await page.waitForTimeout(2800);assert.equal(await generate.locator('.mx').getAttribute('data-s'),'a');
 await share.getByRole('button',{name:'Share',exact:true}).click();await share.getByRole('button',{name:'QR code',exact:true}).click();assert.equal(await share.locator('.mx').getAttribute('data-s'),'c');await page.locator('[data-reset]').click();
 await page.locator('#code-tab').click();const copy=page.locator('#code-panel [data-docs-copy]');assert.deepEqual(await copy.evaluate(e=>{const s=getComputedStyle(e);return [s.width,s.height,s.backgroundColor,s.color,s.borderRadius,s.fontSize,s.fontWeight]}),docsCopyStyle);await copy.click();await page.waitForFunction(()=>document.querySelector('#code-panel [data-docs-copy]').dataset.state==='done');await page.locator('#code-panel .code-bar').screenshot({path:fileURLToPath(new URL('docs-copy-style.png',out))});
 assert.equal((await page.evaluate(()=>navigator.clipboard.readText())).replaceAll('\r\n','\n'),await page.locator('#code-panel code').textContent());
 await page.locator('#preview-tab').focus();await page.keyboard.press('ArrowRight');assert.equal(await page.locator('#code-tab').getAttribute('aria-selected'),'true');
 await page.locator('.language [lang=ru]').click();await page.waitForURL('**/ru/docs/articles/button-states/');assert.equal(await page.locator('html').getAttribute('lang'),'ru');
 await page.locator('#site-header [data-view=components]').click();await page.waitForURL('**/catalog/**');assert.equal(new URL(page.url()).pathname,'/catalog/');
 const slugs=['button-states','animated-buttons','ai-ui-components','customize-ui-components','toggle-checkbox-button'];
 for(const lang of ['en','ru'])for(const slug of slugs){await page.goto(base+`${lang==='ru'?'/ru':''}/docs/articles/${slug}/`);await page.locator('#site-header').waitFor();assert.equal(await page.locator('#site-header').count(),1);assert.equal(await page.locator('.example-button').count(),0);}
 await page.goto(base+'/docs/articles/animated-buttons/');await page.locator('[data-glass-component=glass-generate] .mx.ready').waitFor();await page.locator('[data-calm]').check();
 assert.equal(await page.locator('[data-glass-component=glass-generate]').evaluate(h=>getComputedStyle(h.shadowRoot.querySelector('.mx')).transitionDuration),'0s');
 await page.goto(base+'/docs/articles/customize-ui-components/');await page.locator('[data-glass-component=glass-share] .mx.ready').waitFor();await page.locator('[data-glass-scene=plum]').click();assert.equal(await page.locator('[data-glass-component=glass-share]').evaluate(h=>h.shadowRoot.querySelector('.tile').style.getPropertyValue('--c1')),'#bd8de8');
 await page.goto(base+'/docs/articles/toggle-checkbox-button/');const wifi=page.locator('[data-glass-component=glass-toggle-wifi] [role=switch]'),task=page.locator('[data-glass-component=glass-checkbox-task] input[type=checkbox]');await wifi.waitFor();await task.waitFor();await wifi.click();assert.equal(await wifi.getAttribute('aria-checked'),'true');await task.check();assert.equal(await task.isChecked(),true);await page.locator('[data-reset]').click();assert.equal(await wifi.getAttribute('aria-checked'),'false');assert.equal(await task.isChecked(),false);audits.push({variant:'glass-toggle-wifi',actualController:true},{variant:'glass-checkbox-task',actualController:true});
 await page.goto(base+'/docs/articles/ai-ui-components/');await page.locator('[data-copy-prompt]').waitFor();await page.locator('[data-copy-prompt]').click();await page.waitForFunction(()=>document.querySelector('[data-copy-prompt]').dataset.state==='done');
 await page.goto(base+'/docs/articles/button-states/');await page.locator('#code-tab').click();await page.evaluate(()=>Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:()=>Promise.reject(new Error('denied'))}));await page.locator('#code-panel [data-docs-copy]').click();await page.waitForFunction(()=>document.querySelector('#code-panel [data-copy-label]').textContent==='Failed');
 for(const width of [1440,768,390,320]){await page.setViewportSize({width,height:1000});for(const route of ['/docs/','/ru/docs/','/docs/articles/button-states/','/docs/articles/toggle-checkbox-button/']){await page.goto(base+route);await page.locator('#site-header').waitFor();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${route} at ${width}`);}}
 await page.setViewportSize({width:1440,height:1000});await page.goto(base+'/docs/articles/button-states/');await page.locator('[data-glass-component=glass-share] .mx.ready').waitFor();await page.waitForTimeout(1900);await page.screenshot({path:fileURLToPath(new URL('article-correct-site.png',out))});
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto(base+'/docs/articles/animated-buttons/');await page.locator('[data-glass-component=glass-generate] .mx.ready').waitFor();assert.equal(await page.locator('[data-glass-component=glass-generate]').evaluate(h=>getComputedStyle(h.shadowRoot.querySelector('.mx')).transitionDuration),'0s');assert.equal(await page.locator('h1').evaluate(e=>getComputedStyle(e).animationName),'none');
 const receipts=JSON.parse(await readFile(new URL('../public/articles/source-receipts.json',import.meta.url),'utf8'));assert.equal(receipts.length,128);for(const item of receipts){const bytes=await readFile(new URL('../public/packages/'+item.variant+'/'+item.file,import.meta.url));assert.equal(createHash('sha256').update(bytes).digest('hex'),item.sha256);}
 assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);await writeFile(new URL('results.json',out),JSON.stringify({passed:true,audits,receipts,errors,failed},null,2));
 console.log('PASS: actual site journey; original Glass Generate/Share states/scenes/reset; two original Glass selection controllers;128 exact source receipts; Docs Copy style equality; ten article routes; responsive/reduced motion; unchanged shared header.');
}catch(error){console.error(error.stack);console.error(JSON.stringify({errors,failed,url:page.url(),serverLog}));throw error;}
finally{await browser.close();server.kill();}
