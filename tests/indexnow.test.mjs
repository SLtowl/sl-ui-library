import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {candidates,submit} from '../scripts/notify-indexnow.mjs'
const page='public/docs/articles/animated-buttons/index.html'
test('Only changed canonical public pages are candidates',()=>{
 assert.deepEqual(candidates([page,page,'private.md','public/packages/test/index.html','public/docs/articles/preview/index.html']),['https://sltowl.com/docs/articles/animated-buttons/'])
})
test('A stale verification file or stale page prevents any IndexNow submission',async()=>{
 for(const stale of ['key','page']){
  let sent=false
  await assert.rejects(submit([page],async(url,init)=>{
   if(init.method==='POST')sent=true
   if(stale==='key'||url.endsWith('/'))return new Response('stale')
   return new Response(readFileSync(new URL('../public/'+new URL(url).pathname.slice(1),import.meta.url)))
  }),/Live file not ready/)
  assert.equal(sent,false)
 }
})
test('Matching public files produce a single notification to IndexNow (offline mock)',async()=>{
 let submissions=0
 const total=await submit([page],async(url,init)=>{
  if(init.method==='POST'){
   assert.equal(url,'https://api.indexnow.org/indexnow')
   assert.deepEqual(JSON.parse(init.body).urlList,candidates([page]))
   submissions++
   return new Response('',{status:202})
  }
  return new Response(readFileSync(new URL('../public/'+new URL(url).pathname.slice(1)+(url.endsWith('/')?'index.html':''),import.meta.url)))
 })
 assert.equal(total,1)
 assert.equal(submissions,1)
})
