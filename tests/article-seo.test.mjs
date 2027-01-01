import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {eventProperties} from '../plugins/sl-ui-library/scripts/analytics-core.mjs'
const read=path=>readFileSync(new URL('../public/'+path,import.meta.url),'utf8')
const event=(type,input)=>eventProperties(type,input,{channel:'website',version:'1.4.0',environment:'qa'})
const paths=[...read('articles/sitemap.xml').matchAll(/<loc>https:\/\/sltowl\.com\/(.*?)<\/loc>/g)].map(m=>m[1])
test('Static pages have unique descriptions and reciprocal article routes',()=>{
 const titles=new Set(),descs=new Set()
 assert.equal(new Set(paths).size,57)
 for(const path of paths){
  const html=read(path+'index.html')
  const title=html.match(/<title>(.+?)<\/title>/)?.[1]
  const desc=html.match(/<meta name="description" content="([^"]+)"/)?.[1]
  assert.ok(title&&desc&& !titles.has(title)&& !descs.has(desc),path)
  titles.add(title);descs.add(desc)
  assert.ok(html.includes('rel="canonical" href="https://sltowl.com/'+path+'"'),path)
  const m=/^(ru\/)?docs\/articles\/([a-z0-9-]+)\/$/.exec(path)
  if(!m)continue
  for(const prefix of ['','ru/']){
   const target=prefix+'docs/articles/'+m[2]+'/'
   assert.ok(paths.includes(target)&&html.includes('hreflang="'+(prefix?'ru':'en')+'" href="https://sltowl.com/'+target+'"'),path)
   assert.ok(read(prefix+'docs/articles/index.html').includes('href="/'+target+'"'),path)
  }
  const view=event('$pageview',{page:'article',language:m[1]?'ru':'en',slug:m[2]})
  assert.equal(view.$current_url,'https://sltowl.com/'+path)
 }
})
test('Guide counters reject arbitrary strings and do not include clipboard contents',()=>{
 const input={page:'article',language:'ru',slug:'button-ripple-effect',action:'copy_success',text:'secret',url:'?secret',referrer:'https://example.com/secret'}
 for(const key of ['language','slug','action'])assert.equal(event('article_action',{...input,[key]:'secret'}),null)
 for(const key of ['language','slug'])assert.equal(event('$pageview',{...input,[key]:'secret'}),null)
 for(const action of ['copy_success','code_open','to_motion','to_catalog','motion_zip_click']){
  const data=event('article_action',{...input,action})
  assert.equal(data.action,action)
  assert.ok(!JSON.stringify(data).includes('secret'))
 }
 assert.equal(event('$pageview',{page:'motion'}).$current_url,'https://sltowl.com/motion/')
})


test('AI referral categories are fixed and omit conversation paths',()=>{
 for(const [host,source] of [['chatgpt.com','chatgpt'],['www.perplexity.ai','perplexity'],['claude.ai','claude'],['gemini.google.com','gemini'],['copilot.microsoft.com','copilot'],['chatgpt.com.example.org','other']]){
  const view=event('$pageview',{page:'motion',referrer:'https://'+host+'/private?q=secret'})
  assert.equal(view.traffic_source,source)
  assert.ok(!JSON.stringify(view).includes('private'))
 }
})
