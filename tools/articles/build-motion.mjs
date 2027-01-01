// Extend the checked-in 1.4 release documents. Do not regenerate the older shell.
import {fileTabs} from './motion-code.mjs'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join,dirname} from 'node:path'
import {extend,unannotated} from './extend-guides.mjs'
import {collection} from './animation-collection.mjs'
import {guides} from './motion-guides.mjs'
import {actions} from './motion-actions.mjs'
const items=[...guides,...actions]
const pub=join(import.meta.dirname,'../../public')
const read=file=>readFileSync(join(pub,file),'utf8')
const save=(file,s)=>{mkdirSync(dirname(join(pub,file)),{recursive:true});writeFileSync(join(pub,file),s)}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function replace(s,pattern,output){
 if(!s.match(pattern))throw Error('Release template changed: '+pattern)
 return s.replace(pattern,output)
}
function meta(s,title,description,short=title){
 s=replace(s,/<title>.*?<\/title>/,()=>'<title>'+esc(title)+'</title>')
 for(const name of ['description','og:title','og:description','twitter:title','twitter:description']){
  const text=name.endsWith('title')?short:description
  s=replace(s,new RegExp('(<meta (?:property|name)="'+name+'" content=")[^"]*"'),(_,prefix)=>prefix+esc(text)+'"')
 }
 return s
}
const metadata={
 'docs':['Set Up SL UI Library in Claude Code or Codex','Install the plugin, ask your agent for a UI component, or copy the code into your project by hand.'],
 'ru/docs':['Как подключить SL UI Library к Claude Code и Codex','Установи плагин, попроси агента добавить UI-компонент или скопируй готовый код в проект вручную.'],
 catalog:['UI Components with Live Demos and Code · SL UI Library','Try buttons, sliders, inputs and menus. Copy HTML, CSS and JavaScript or download React and Next.js examples.','UI components'],
 motion:['UI Animations with Live Controls and Code · SL UI Library','Explore interface animations, adjust timing and easing, and open the code for the effect you want to use.','UI animations']
}
for(const [route,[title,desc,heading]] of Object.entries(metadata)){
 const file=route+'/index.html'
 let s=meta(read(file),title,desc)
 if(heading && !s.includes('<h1'))s=replace(s,/<main id="main">/,'<h1 style="position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;white-space:nowrap">'+heading+'</h1><main id="main">')
 if(heading&&!s.includes('<noscript data-guide-links>')){
  const links=route==='motion'?'<a href="/catalog/">UI components</a> · <a href="/docs/articles/button-ripple-effect/">Button ripple effect</a>':'<a href="/motion/">Motion</a> · <a href="/docs/articles/animated-buttons/">Animated buttons</a>'
  s=replace(s,/<main id="main">/,'<noscript data-guide-links><p>Enable JavaScript to try the demos, or read the guides below.</p><p>'+links+' · <a href="/docs/articles/">All guides</a> · <a href="/docs/">Docs</a></p></noscript><main id="main">')
 }
 if(route==='motion'&&!s.includes('/analytics/site-analytics.mjs'))s=s.replace('</head>','<script type="module" src="/analytics/site-analytics.mjs"></script></head>')
 save(file,s)
}
const icons=[
 'M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20',
 'M12 20S3 14 3 8.5C3 3 9 2 12 7c3-5 9-4 9 1.5C21 14 12 20 12 20Z',
 'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM4 16q-1 0-1-2V5q0-2 2-2h9q2 0 2 2',
 'M12 3a9 9 0 1 1-9 9M12 7v5l3 2M4 7h.1M7 4h.1',
 'M12 3a9 9 0 1 0 9 9M8 11l4 4 9-10'
]
const motionLink=(name,category)=>'/motion/?cat='+category+'&amp;q='+encodeURIComponent(name)
for(const lang of ['en','ru']){
 const ru=lang==='ru', base=(ru?'ru/':'')+'docs/articles/', url='/'+base
 const listFile=base+'index.html',sourceFile=base+'animated-buttons/index.html'
 let list=read(listFile)
 const cards=new Map([...list.matchAll(/<a href="\/(?:ru\/)?docs\/articles\/([a-z0-9-]+)\/">[\s\S]*?<\/a>/g)].map(m=>[m[1],m[0]]))
 for(const [i,g] of items.entries()){
  const [title,,desc]=g[lang]
  let card=cards.get('button-states').replaceAll('button-states',g.slug)
  card=replace(card,/<i [\s\S]*?<\/i>/,'<i aria-hidden="true"><svg class="guide-icon icon-'+g.slug+'" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[i]+'"/></svg></i>')
  card=replace(card,/<strong>[\s\S]*?<\/span>/,'<strong>'+esc(title)+'</strong><span>'+esc(desc)+'</span>')
  if(cards.has(g.slug))list=list.replace(cards.get(g.slug),'')
  cards.set(g.slug,card)
 }
 list=replace(list,/<div class="article-list index-list">/,x=>x+items.map(g=>cards.get(g.slug)).join(''))
 save(listFile,list)
 const more='<p data-motion-link>'+(ru?'Хочешь привязать волну к курсору? Разбери <a href="'+url+items[0].slug+'/">эффект волны от точки нажатия</a> и сравни его с другими примерами в <a href="/motion/">Motion</a>.':'To start a wave under the pointer, try the <a href="'+url+items[0].slug+'/">button ripple example</a> and compare it with other effects in <a href="/motion/">Motion</a>.')+'</p>'
 const shell=replace(unannotated(read(sourceFile)).replace(/<p data-motion-link>.*?<\/p>/,''),/<\/section><section id="sources"/,x=>more+x)
 save(sourceFile,shell)
 const copy=shell.match(/<button class="term-action copy docs-copy"[\s\S]*?<\/button>/)[0]
 const panel=(content,file)=>'<div class="code-example"><div class="code-bar"><span>'+file+'</span>'+copy+'</div><pre tabindex="0"><code>'+esc(content.trim())+'</code></pre></div>'
 for(const g of items){
  const [title,h1,desc,lead,hint,...sections]=g[lang]
  const name=g.id.split('-').map(p=>p[0].toUpperCase()+p.slice(1)).join(' ')
  const link=motionLink(name,g.id==='progress-count'?'numbers':'feedback')
  const ids=['meaning','timing','example','test']
  let s=meta(shell,title+' · SL UI Library',desc,title).replaceAll('/animated-buttons/','/'+g.slug+'/')
  s=replace(s,/<h1>[\s\S]*?<section class="first-demo"/,'<h1>'+esc(h1)+'</h1><p class="lead">'+esc(lead)+'</p><section class="first-demo"')
  s=replace(s,/(<a href="#demo"[^>]*>[^<]*<\/a>)[\s\S]*?(?=<a class="rail-articles")/,(_,start)=>start+sections.map(([head],i)=>'<a href="#'+ids[i]+'">'+esc(head)+'</a>').join(''))
  const preview='<iframe title="'+name+'" src="/motion/'+g.id+'/index.html" width="640" height="400" style="display:block;border:0;width:100%;height:clamp(295px,102vw,400px)"></iframe><div class="snippet-intro" style="margin:16px 20px 20px"><p>'+esc(hint)+'</p><a href="'+link+'">'+name+'</a></div>'
  const setup=ru?'Распакуй архив и открой index.html рядом с motion.js, example.js, style.css и шрифтом. Ниже — разметка именно этого демо.':'Extract the ZIP and open index.html alongside motion.js, example.js, style.css and the font. This is the markup for the demo above.'
  const code='<div class="component-code"><div class="snippet-intro"><p>'+setup+'</p><a download href="/motion/'+g.id+'.zip">'+(ru?'Скачать ZIP':'Download ZIP')+'</a></div>'+fileTabs(g.id,panel(read('motion/'+g.id+'/index.html'),'index.html'),copy,lang)+'</div>'
  const body=sections.map(([head,...lines],i)=>'<section id="'+ids[i]+'"><h2>'+esc(head)+'</h2>'+lines.map(p=>'<p>'+esc(p)+'</p>').join('')+(i===2?panel('<!doctype html>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n'+g.code,'example.html'):'')+'</section>').join('')
  s=replace(s,/(<div id="preview-panel"[^>]*>)[\s\S]*?(<div id="code-panel"[^>]*>)[\s\S]*?(?=<section id="sources")/,(_,a,b)=>a+preview+'</div>'+b+code+'</div></div></section>'+body)
  s=replace(s,/(<section id="sources"[\s\S]*?<ul>)[\s\S]*?<\/ul>/,(_,head)=>head+'<li><a href="https://developer.mozilla.org/en-US/docs/'+g.reference[1]+'"><span class="source-publisher">MDN Web Docs</span><strong>'+esc(g.reference[0])+'</strong></a></li><li><a href="/motion/"><span class="source-publisher">SL UI Library</span><strong>Motion</strong></a></li></ul>')
  s=replace(s,/(<section class="article-list"><h2>.*?<\/h2>)[\s\S]*?<\/section>/,(_,head)=>head+g.related.map(slug=>{if(!cards.has(slug))throw Error(slug);return cards.get(slug)}).join('')+'</section>')
  save(base+g.slug+'/index.html',s)
 }
}
extend({read,save,esc,meta,replace})
const mapFile='articles/sitemap.xml'
let map=read(mapFile)
for(const page of ['docs/articles/','ru/docs/articles/'])for(const {slug} of [...items,{slug:collection}]){
 const line='<url><loc>https://sltowl.com/'+page+slug+'/</loc></url>'
 if(!map.includes(line))map=map.replace('</urlset>','  '+line+'\n</urlset>')
}
save(mapFile,map)
console.log('Motion guides: '+(items.length+1)*2+' pages')
