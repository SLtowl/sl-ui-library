// Dry run by default. Only an approved deployment can expose this public verification token.
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const host='sltowl.com',origin='https://'+host
const token='f0c3b00889fd469999ac3e3c59ebf883'
const keyLocation=origin+'/'+token+'.txt'
const read=file=>readFileSync(new URL('../public/'+file,import.meta.url),'utf8')
const sitemap=read('articles/sitemap.xml')
export function candidates(changed){
 const files=new Set(changed)
 const initial=files.has('public/'+token+'.txt')
 return [...new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]))].filter(url=>{
  if(!url.startsWith(origin+'/'))return false
  const path=url.slice(origin.length+1)
  if(!/^(?:motion|catalog|(?:ru\/)?docs(?:\/articles(?:\/[a-z0-9-]+)?)?)\/$/.test(path))return false
  return initial||files.has('public/'+path+'index.html')
 })
}
export async function submit(changed,request=fetch){
 const urlList=candidates(changed)
 if(!urlList.length)return 0
 const verify=async(url,expected)=>{
  const res=await request(url,{redirect:'error',signal:AbortSignal.timeout(15000)})
  if(res.status!==200||(await res.text()).replaceAll('\r\n','\n').trim()!==expected.replaceAll('\r\n','\n').trim())
   throw Error('Live file not ready: '+url)
 }
 await verify(keyLocation,token)
 // No partial notifications against old HTML or an incomplete release.
 for(let i=0;i<urlList.length;i+=4)
  await Promise.all(urlList.slice(i,i+4).map(url=>verify(url,read(new URL(url).pathname.slice(1)+'index.html'))))
 const result=await request('https://api.indexnow.org/indexnow',{
  method:'POST',redirect:'error',headers:{'Content-Type':'application/json; charset=utf-8'},
  body:JSON.stringify({host,key:token,keyLocation,urlList}),signal:AbortSignal.timeout(15000)
 })
 if(![200,202].includes(result.status))throw Error('IndexNow HTTP '+result.status)
 if(request===fetch)console.log('IndexNow HTTP '+result.status+' for '+urlList.length+' submitted URLs. This is not confirmation of indexing.')
 return urlList.length
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const before=process.argv[2]
 if(!/^[0-9a-f]{7,40}$/.test(before??''))throw Error('Provide the last deployed commit hash. Add --submit for a verified public release.')
 const changed=execFileSync('git',['diff','--name-only','--diff-filter=AMR',before,'HEAD','--','public'],{encoding:'utf8'}).trim().split('\n')
 if(process.argv[3]==='--submit')await submit(changed)
 else console.log('Dry run only',candidates(changed))
}
