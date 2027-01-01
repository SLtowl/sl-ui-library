// Usage: PORT=17442 node tools/articles/check-collection.mjs
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {createRequire} from 'node:module'
import {groups,collection} from './animation-collection.mjs'
const qa=resolve(import.meta.dirname,'../../../../site-local/.local/glass-motion-qa')
const {chromium}=createRequire(join(qa,'package.json'))('playwright')
const out=resolve(import.meta.dirname,'../../../seo-collection-check')
mkdirSync(out,{recursive:true})
const base='http://127.0.0.1:'+(process.env.PORT||17442)
const browser=await chromium.launch({channel:'chrome',headless:true})
const errors=[]
try{
for(const width of [1440,360]){
 const p=await browser.newPage({viewport:{width,height:width===360?780:900},reducedMotion:'reduce'})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])})
 p.setDefaultTimeout(6500)
 await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.clip=t}}))
 const route='/docs/articles/'+collection+'/'
 const ru=width<400
 for(const [kind,path,id] of [['motion','/motion/?cat=feedback&q=Heart%20Sparks','heart-sparks'],['catalog','/catalog/?cat=buttons&coll=glass&open=glass-generate','glass-generate']]){
  try{
   await p.goto(base+path)
   if(kind==='motion'){
    const card=p.locator('main').getByText('Open code',{exact:true}).first()
    await card.click()
   }
   await p.locator('#sheet[open] .guide-hop:visible').waitFor()
   await p.waitForTimeout(400)
   await p.screenshot({path:join(out,kind+width+'.png')})
   const a=p.locator('#sheet .guide-hop:visible')
   assert.equal(await a.count(),1)
   assert.equal(await p.locator('#sheet').getAttribute('data-id'),id)
   assert.equal(await a.getAttribute('href'),kind==='motion'?'/docs/articles/like-button-animation/':'/docs/articles/animated-buttons/')
   console.log(kind,width,await a.getAttribute('href'))
   assert.ok(await p.locator('#sheet .acts').evaluate(el=>el.clientWidth+1>=el.scrollWidth))
   if(width===1440){
    const pop=p.waitForEvent('popup')
    await a.click()
    const dest=await pop
    await dest.waitForLoadState()
    assert.equal(new URL(dest.url()).pathname,await a.getAttribute('href'))
    await dest.close()
   }
  }catch(e){errors.push([width,kind,e.message.slice(0,210)]);await p.screenshot({path:join(out,kind+width+'err.png')})}
 }
 await p.goto(base+(ru?'/ru':'')+route)
 await p.waitForSelector('#site-header',{state:'attached'})
 await p.screenshot({path:join(out,'collection'+width+'.png')})
 assert.equal(await p.locator('iframe').count(),15)
 const schema=p.locator('article[itemtype="https://schema.org/Article"]')
 assert.ok(await schema.locator('[itemprop=headline]').textContent())
 const demos=p.locator('[data-demo]')
 for(const [i,[id]] of groups.flatMap(g=>g.slice(3)).entries()){
  try{
   const d=demos.nth(i)
   await d.scrollIntoViewIfNeeded()
   const frame=d.frameLocator('iframe')
   const hot=frame.locator(id==='price-roll'||id==='progress-count'?'.surface':'button.hotspot').first()
   await hot.waitFor()
   await hot.focus()
   await hot.press(id==='progress-count'?'End':'Enter')
   await d.locator('[data-tab=code]').click()
   await d.locator('[data-copy]:visible').click()
   assert.ok((await p.evaluate(()=>window.clip)).includes('motion.js'))
   assert.ok((await d.locator('a[download]').getAttribute('href')).endsWith('/'+id+'.zip'))
   for(const file of ['motion.js','example.js','style.css']){
    await d.locator('[data-component-tab="'+file+'"]').click()
    const source=d.locator('[data-motion-file]:visible')
    await d.locator('[data-copy]:visible').click()
    assert.ok(await source.textContent()===await p.evaluate(()=>window.clip))
    assert.equal(await source.textContent(),await(await p.request.get(base+'/motion/'+id+'/'+file)).text())
    if(i===0&&file==='motion.js')await d.screenshot({path:join(out,'files'+width+'.png')})
   }
   await d.locator('[data-reset]').click()
   await hot.waitFor()
   assert.equal(await p.locator('[data-tab="code"][aria-selected=true]').count(),0)
  }catch(e){errors.push([width,id,e.message.slice(0,170)])}
 }
 await p.locator('#compare').scrollIntoViewIfNeeded()
 await p.screenshot({path:join(out,'table'+width+'.png')})
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 if(await p.locator('.guide-menu').isVisible())await p.locator('.guide-menu').click()
 await p.locator('.language-button').click()
 await p.locator('.language [lang='+(ru?'en':'ru')+']').click()
 await p.waitForFunction(lang=>document.documentElement.lang===lang,ru?'en':'ru')
 await p.waitForFunction(()=>!document.querySelector('.language[aria-busy]'))
 assert.ok(await p.evaluate(()=>!!window.clip),'page reloaded')
 assert.equal(await p.locator('iframe').count(),15)
 console.log(width,'checked both languages, 15 preview/code pairs',errors.length)
 await p.close()
}
}finally{await browser.close();console.log(JSON.stringify(errors));if(errors.length)process.exitCode=1}
