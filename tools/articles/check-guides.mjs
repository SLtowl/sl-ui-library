// Run against a local serve.mjs after build. Never write to the system clipboard.
import {createRequire} from 'node:module'
import {join,resolve} from 'node:path'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {guides} from './motion-guides.mjs'
import {actions} from './motion-actions.mjs'
const base='http://127.0.0.1:'+(process.env.PORT||17441)
const qa=resolve(import.meta.dirname,'../../..','../site-local/.local/glass-motion-qa')
const {chromium}=createRequire(join(qa,'package.json'))('playwright')
const out=resolve(import.meta.dirname,'../../../seo-motion-qa')
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true})
const issues=[]
try{
for(const width of [1440,360]){
 const p=await browser.newPage({viewport:{width,height:900},reducedMotion:width===360?'reduce':'no-preference'})
 p.setDefaultTimeout(5500)
 p.on('pageerror',e=>issues.push(e.message))
 p.on('response',r=>{if(r.status()>=400)issues.push([r.status(),r.url()])})
 await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{if(window.mockDeny)throw Error('blocked');window.mockText=t}}}))
 for(const {slug,id} of [...guides,...actions]){
  const path='/docs/articles/'+slug+'/'
  const ru=width===360
  try{
   await p.goto(base+(ru?'/ru':'')+path)
   const frame=p.frameLocator('iframe')
   const hot=frame.locator(id==='progress-count'?'.surface':'button.hotspot').first()
   await hot.waitFor()
   await p.waitForSelector('#site-header',{state:'attached'})
   if(width===1440) await p.waitForTimeout(950)
   const oversize=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
   assert.ok(oversize<=1,'overflow '+oversize)
   await p.screenshot({path:join(out,id+'-'+width+'.png')})
   await hot.focus()
   const scene=frame.locator('.surface')
   const initial=await scene.innerHTML()
   await hot.press(id==='progress-count'?'Home':'Enter')
   if(id==='progress-count')await hot.press('End')
   await p.waitForTimeout(300)
   if(id==='progress-count')assert.equal(await hot.getAttribute('aria-valuenow'),'100')
   else assert.notEqual((await scene.innerHTML())===initial,true,'inert effect')
   await p.locator('[data-tab=code]').click()
   await p.locator('#code-panel [data-copy]:visible').click()
   await p.waitForFunction(()=>window.mockText?.includes('motion.js'))
   assert.ok(await p.locator('#code-panel a[download]').getAttribute('href')==='/motion/'+id+'.zip')
   const res=await p.request.get(base+'/motion/'+id+'.zip')
   assert.equal(res.status(),200)
   await p.locator('[data-reset]').click()
   await hot.waitFor()
   if(await p.locator('.guide-menu').isVisible())await p.locator('.guide-menu').click()
   await p.locator('.language-button').click()
   await p.locator('.language [lang='+(ru?'en':'ru')+']').click()
   await p.waitForFunction(l=>document.documentElement.lang===l,ru?'en':'ru')
   await p.waitForFunction(()=>!document.querySelector('.language[aria-busy]'))
   assert.ok(await p.evaluate(()=>!!window.mockText),'translation reloaded')
   assert.equal(new URL(p.url()).pathname,(ru?'':'/ru')+path)
   await p.evaluate(()=>{window.mockDeny=true})
   await p.locator('#example [data-copy]:visible').click()
   await p.waitForSelector('#example [data-state=fail]')
   console.log('OK',width,id)
  }catch(e){console.log('FAIL',width,id,e.message.slice(0,180));issues.push([width,id,e.message.slice(0,310)])}
 }
 await p.close()
}
const page=await browser.newPage()
page.setDefaultTimeout(3500)
page.on('pageerror',e=>issues.push(e.message))
for(const {code,id} of [...guides,...actions]){
 await page.route(base+'/test.html',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:code}),{times:1})
 await page.goto(base+'/test.html')
 const b=page.locator('button')
 if(id==='press-wave'){await b.click();assert.ok(await page.evaluate(()=>getComputedStyle(document.querySelector('i')).width!=='0px'))}
 if(id==='heart-sparks'){await b.click();assert.equal(await b.getAttribute('aria-pressed'),'true');await b.click();assert.equal(await b.getAttribute('aria-pressed'),'false')}
 if(id==='copy-echo'){
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{window.copied=t}}}))
  await b.click();assert.equal(await page.evaluate(()=>window.copied),'npm run build')
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
  await b.click();assert.equal(await b.textContent(),'Try again')
 }
 if(id==='progress-count'){await page.locator('input').press('End');await page.waitForFunction(()=>document.querySelector('text').textContent==='100%')}
 if(id==='check-seal'){await page.fill('textarea','Слово <a>');await b.click();assert.equal(await page.evaluate(()=>localStorage.getItem('sl-check-demo-v1')),'Слово <a>');await page.fill('textarea','Edit');assert.equal(await page.locator('span').isVisible(),false)}
 console.log('example',id,'OK')
}
}finally{await browser.close();console.log(JSON.stringify(issues));if(issues.length)process.exitCode=1}
