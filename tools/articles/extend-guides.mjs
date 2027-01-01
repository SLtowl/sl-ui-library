import {fileTabs} from './motion-code.mjs'
import {collection,groups,overview} from './animation-collection.mjs'
import {paths} from './guide-paths.mjs'

// These dates record actual editorial changes. Do not mint a new date on each build.
const revision='2027-01-01'
const root='https://sltowl.com'
const strip=s=>s.replace(/<p data-guide-path>.*?<\/p>/g,'')
 .replace(/<span class="guide-credit">.*?<!-- end credit -->/g,'')
 .replace('<article itemscope itemtype="https://schema.org/Article">','<article>')
 .replace('<h1 itemprop="headline">','<h1>')
 .replace('<p class="lead" itemprop="description">','<p class="lead">')
export function unannotated(s){return strip(s)}

export function extend({read,save,esc,meta,replace}){
 const motions=JSON.parse(read('../plugins/sl-ui-library/assets/motion.json')).motions
 const ids=new Map(motions.map(m=>[m.id,m]))
 const previewItems=groups.flatMap(group=>group.slice(3))
 if(new Set(previewItems.map(x=>x[0])).size!==15)throw Error('Expected 15 distinct animations')
 for(const lang of ['en','ru']){
  const ru=lang==='ru',folder=(ru?'ru/':'')+'docs/articles/',href='/'+folder
  const index=folder+'index.html'
  let list=read(index)
  const cards=new Map([...list.matchAll(/<a href="\/(?:ru\/)?docs\/articles\/([a-z0-9-]+)\/">[\s\S]*?<\/a>/g)].map(m=>[m[1],m[0]]))
  if(cards.has(collection))list=list.replace(cards.get(collection),'')
  const t=overview[lang]
  const card=cards.get('animated-buttons').replaceAll('/animated-buttons/','/'+collection+'/')
   .replace(/<strong>[\s\S]*?<\/span>/,'<strong>'+esc(t[0])+'</strong><span>'+esc(t[2])+'</span>')
  cards.set(collection,card)
  list=replace(list,/<div class="article-list index-list">/,x=>x+card)
  save(index,list)
  const shell=strip(read(folder+'animated-buttons/index.html'))
  const copy=shell.match(/<button class="term-action copy docs-copy"[\s\S]*?<\/button>/)[0]
  const sections=groups.map(([key,en,local,...scenes],i)=>{
   const examples=scenes.map(([id,related,info,translation],j)=>{
    const {name,category}=ids.get(id)
    if(!cards.has(related))throw Error('Invalid guide '+related)
    const tab=(view,label,active)=>'<button type="button" role="tab" id="'+view+'-'+id+'" aria-controls="panel-'+view+'-'+id+'" aria-selected="'+active+'" tabindex="'+(active?0:-1)+'" data-tab="'+view+'">'+label+'</button>'
    const panel=(view,content)=>'<div id="panel-'+view+'-'+id+'" role="tabpanel" aria-labelledby="'+view+'-'+id+'"'+(view==='code'?' hidden':'')+'>'+content+'</div>'
    const code='<div class="component-code"><div class="snippet-intro"><p>'+esc(t[22])+'</p><a download href="/motion/'+id+'.zip">'+t[27]+'</a></div>'+fileTabs(id,'<div class="code-example"><div class="code-bar"><span>index.html</span>'+copy+'</div><pre tabindex="0"><code>'+esc(read('motion/'+id+'/index.html').trim())+'</code></pre></div>',copy,lang)+'</div>'
    const demo='<iframe loading="'+(i||j?'lazy':'eager')+'" title="'+name+'" src="/motion/'+id+'/index.html" width="640" height="380"></iframe><div class="snippet-intro"><a href="/motion/?cat='+category+'&amp;q='+encodeURIComponent(name)+'">'+name+'</a><a href="'+href+related+'/">'+t[23]+'</a></div>'
    const bar='<div class="demo-bar"><span class="window-dots" aria-hidden="true">● ● ●</span><div class="demo-tabs" role="tablist" aria-label="'+name+'">'+tab('preview',t[24],true)+tab('code',t[25],false)+'</div><button type="button" class="reset-action" data-reset>'+t[26]+'</button></div>'
    return '<h3 id="'+id+'">'+(i*3+j+1)+'. '+name+'</h3><p>'+esc(ru?translation:info)+'</p><div class="article-demo" data-demo="study">'+bar+panel('preview',demo)+panel('code',code)+'</div>'
   }).join('')
   return '<section class="study-group" id="'+key+'"><h2>'+esc(ru?local:en)+'</h2>'+examples+'</section>'
  }).join('')
  const rows=Array.from({length:5},(_,i)=>'<tr>'+t.slice(5+i*3,8+i*3).map((s,j)=>i?(j?'<td>'+esc(s)+'</td>':'<th scope="row">'+esc(s)+'</th>'):'<th scope="col">'+esc(s)+'</th>').join('')+'</tr>')
  const table='<section id="compare"><h2>'+t[4]+'</h2><table class="guide-choices"><thead>'+rows[0]+'</thead><tbody>'+rows.slice(1).join('')+'</tbody></table></section>'
  const toc=[...groups.map(g=>[g[0],g[ru?2:1]]),['compare',t[4]],['test',t[20]]].map(([id,text],i)=>'<a href="#'+id+'"'+(!i?' aria-current="true"':'')+'>'+esc(text)+'</a>').join('')
  const body='<h1>'+t[1]+'</h1><p class="lead">'+t[3]+'</p>'+sections+table+'<section id="test"><h2>'+t[20]+'</h2><p>'+t[21]+'</p></section><section class="article-list"><h2>'+(ru?'Другие разборы':'More practical guides')+'</h2>'+cards.get('animated-buttons')+cards.get('button-states')+'</section>'
  let page=meta(shell,t[0]+' · SL UI Library',t[2],t[0]).replaceAll('/animated-buttons/','/'+collection+'/')
  page=replace(page,/<a href="#demo"[\s\S]*?(?=<a class="rail-articles")/,()=>toc)
  page=replace(page,/<h1>[\s\S]*?(?=<\/article>)/,()=>body)
  save(folder+collection+'/index.html',page)
  for(const slug of [...Object.keys(paths),collection]){
   const route=folder+slug+'/index.html'
   let html=strip(read(route))
   if(slug!==collection){
    const [destination,en,local]=paths[slug]
    if(!cards.has(destination)||destination===slug)throw Error('Bad path for '+slug)
    const sentence=replace(esc(ru?local:en),/\[([^\]]+)\]/,(_,text)=>'<a href="'+href+destination+'/">'+text+'</a>')
    html=replace(html,/<\/section><section id="sources"/,x=>'<p data-guide-path>'+sentence+'</p>'+x)
   }
   const byline='<span class="guide-credit"><span itemprop="author" itemscope itemtype="https://schema.org/Organization"><a href="/" itemprop="url"><span itemprop="name">SL UI Library</span></a></span> · '+(ru?'Обновлено ':'Updated ')+'<time itemprop="dateModified" datetime="'+revision+'">'+(ru?'1 января 2027':'January 1, 2027')+'</time></span><!-- end credit -->'
   html=replace(html,/<article>/,'<article itemscope itemtype="https://schema.org/Article">')
   html=replace(html,/<h1>([^<]+)<\/h1><p class="lead">/,(_,title)=>'<h1 itemprop="headline">'+title+'</h1>'+byline+'<p class="lead" itemprop="description">')
   save(route,html)
  }
 }
 // Match only IDs used by the published controllers. No extra listener or changes to the dialog lifecycle.
 const mapping={catalog:{'matte-like':'like-button-animation','matte-copy':'copy-button-feedback','product-copy-link':'copy-button-feedback','matte-save-cancel':'button-states','matte-password-input':'password-inputs','product-password':'password-inputs'},motion:{}}
 for(const slug of Object.keys(paths)){
  for(const [,id] of read('docs/articles/'+slug+'/index.html').matchAll(/data-glass-component="([a-z0-9-]+)"/g))mapping.catalog[id]??=slug
 }
 Object.assign(mapping.catalog,{'glass-generate':'animated-buttons','glass-share':'animated-buttons','glass-feedback-inline-validation':'input-labels-placeholders'})
 for(const [id,slug] of previewItems)mapping.motion[id]=['press-wave','heart-sparks','copy-echo','progress-count','check-seal'].includes(id)?slug:collection+'/#'+id
 const components=new Set(JSON.parse(read('../plugins/sl-ui-library/assets/catalog.json')).components.map(c=>c.id))
 for(const [route,targets] of Object.entries(mapping)){
  const file=route+'/index.html'
  let html=read(file).replace(/<style data-guide-rules>[\s\S]*?<\/style>/,'').replace(/<!-- guide links -->[\s\S]*?<!-- end guide links -->/,'')
  let links='',rules='#sheet .guide-hop{display:none;flex:none;align-items:center;justify-content:center;gap:6px;color:var(--blue-kit,#123bf6);border-radius:12px;padding:0 9px;align-self:center;height:36px;margin-right:auto;font-size:13px;font-weight:560;text-decoration:none;background:#eaf0ff}#sheet .guide-hop:hover{background:#dae6ff}#sheet .guide-hop:focus-visible{outline:2px solid currentColor;outline-offset:2px}@media(max-width:1000px){#sheet .guide-hop span{display:none}#sheet .guide-hop{padding:0;width:34px}}'
  const destinations=new Set()
  for(const [id,target] of Object.entries(targets)){
   if(!(route==='motion'?ids:components).has(id))throw Error(id)
   const slug=target.split('/')[0]
   const title=read('docs/articles/'+slug+'/index.html').match(/<h1[^>]*>([^<]+)/)[1]
   const label='Read the guide — '+title+' (opens in a new tab)'
   const key=target.replace('/#','-')
   if(!destinations.has(target))links+='<a href="/docs/articles/'+target+(target.includes('#')?'':'/')+'" data-for="'+key+'" target="_blank" rel="noopener" class="guide-hop" title="'+label+'" aria-label="'+label+'"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/></svg><span>Guide</span></a>'
   destinations.add(target)
   rules+='#sheet[data-id="'+id+'"] .guide-hop[data-for="'+key+'"]{display:inline-flex}'
  }
  html=replace(html,/<div class="acts">/,x=>x+'<!-- guide links -->'+links+'<!-- end guide links -->')
  save(file,html.replace('</head>','<style data-guide-rules>'+rules+'</style></head>'))
 }
}
