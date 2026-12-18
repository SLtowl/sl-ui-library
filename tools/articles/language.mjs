// Translate the existing document; keep live demos, focus and native article URLs.
export function mountLanguageSwitcher(onCommit=()=>{}){
 const picker=document.querySelector('.language'),root=document.querySelector('.docs');
 if(!picker||!root)return;
 let announcement=document.getElementById('announcement');
 if(!announcement){announcement=document.createElement('p');announcement.id='announcement';announcement.className='sr-only';announcement.setAttribute('role','status');announcement.setAttribute('aria-live','polite');document.body.append(announcement);}
 const calm=matchMedia('(prefers-reduced-motion: reduce)'),cache=new Map();
 const graphemes=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
 const chars=value=>graphemes?[...graphemes.segment(value)].map(x=>x.segment):Array.from(value);
 const pageKey=value=>new URL(value,location.href).pathname.replace(/^\/ru(?=\/docs\/)/,'');
 const key=pageKey(location.href);let request=0,pending,finish=()=>{};
 const skipped='.typed,.ghost,.tab-plate,.language-plate,.palette-host,#note,#copyText,sl-preview,[data-glass-component]';
 const literal='pre,code,blockquote,#copyText,#note,#download-zip';
 function plan(live,remote,texts,attributes){
  if(live.nodeType!==remote.nodeType)throw Error('Translation structure differs');
  if(live.nodeType===Node.TEXT_NODE){if(live.data!==remote.data)texts.push({node:live,before:live.data,after:remote.data});return;}
  if(live.nodeType!==Node.ELEMENT_NODE)return;
  if(live.tagName!==remote.tagName)throw Error('Translation element differs');
  if(live.matches(skipped))return;
  for(const name of ['href','aria-label','title','lang','hreflang','placeholder'])if(live.hasAttribute(name)||remote.hasAttribute(name))attributes.push({node:live,name,value:remote.getAttribute(name)});
  if(live.matches('[data-language]'))attributes.push({node:live,name:'aria-current',value:remote.getAttribute('aria-current')});
  if(live.childNodes.length!==remote.childNodes.length)throw Error('Translation children differ: '+live.tagName+'.'+live.className);
  live.childNodes.forEach((node,i)=>plan(node,remote.childNodes[i],texts,attributes));
 }
 // All words change together, with a short wave through their actual letters.
 function prepare(text){return text.split(/(\s+)/u).map(chars);}
 function wordFrame(from,to,p){
  const result=[],count=Math.max(from.length,to.length);
  for(let w=0;w<count;w++){
   const a=from[w]||[],b=to[w]||[],length=Math.max(a.length,b.length);
   for(let c=0;c<length;c++){
    const at=.08+(c/Math.max(1,length-1))*.66+(w%5)*.035;
    result.push(p>=at?(b[c]||''):(a[c]||''));
   }
  }
  return result.join('');
 }
 function metadata(remote){
  document.title=remote.title;
  for(const selector of ['meta[name=description]','meta[property="og:type"]','meta[property="og:title"]','meta[property="og:description"]','meta[property="og:url"]','link[rel=canonical]','link[rel=alternate][hreflang=en]','link[rel=alternate][hreflang=ru]','link[rel=alternate][hreflang=x-default]']){
   const live=document.querySelector(selector),next=remote.querySelector(selector);
   if(live&&next){const name=live.tagName==='META'?'content':'href';live.setAttribute(name,next.getAttribute(name));}
  }
 }
 function remember(lang){
  try{localStorage.setItem('sl-docs-language',lang);}catch{}
  const docs=document.querySelector('#site-header .sec-link');if(docs)docs.href=lang==='ru'?'/ru/docs/':'/docs/';
 }
 async function change(url,{historyEntry=true}={}){
  const to=new URL(url,location.href),lang=to.pathname.startsWith('/ru/')?'ru':'en',serial=++request;
  pending?.abort();finish();delete picker.dataset.target;
  if(document.documentElement.lang===lang){picker.removeAttribute('aria-busy');return;}
  pending=new AbortController();picker.dataset.target=lang;picker.setAttribute('aria-busy','true');
  try{
   const address=to.pathname+to.search;
   if(!cache.has(address)){
    const response=await fetch(address,{signal:pending.signal,headers:{Accept:'text/html'}});
    if(!response.ok||!response.headers.get('content-type')?.includes('text/html'))throw Error('Translation unavailable');
    cache.set(address,await response.text());
   }
   if(serial!==request)return;
   const remote=new DOMParser().parseFromString(cache.get(address),'text/html'),translated=remote.querySelector('.docs');
   if(!translated||remote.documentElement.lang!==lang||pageKey(to.href)!==key)throw Error('Wrong translation');
   const texts=[],attributes=[];plan(root,translated,texts,attributes);
   const line=innerHeight*.45;
   const anchor=scrollY<12?undefined:[...root.querySelectorAll('p,pre,.index-list>a,.steps li')].filter(el=>{const r=el.getBoundingClientRect();return r.height&&r.bottom>0&&r.top<innerHeight;}).sort((a,b)=>{const distance=el=>{const r=el.getBoundingClientRect();return Math.max(r.top-line,line-r.bottom,0);};return distance(a)-distance(b);})[0];
   const anchorTop=anchor?.getBoundingClientRect().top,oldAnchor=root.style.overflowAnchor;
   root.style.overflowAnchor='none';
   const animated=texts.filter(({node,before,after})=>{
    const el=node.parentElement;if(!before.trim()||!after.trim()||el.closest(literal)||el.closest('[data-article-reveal=pending]'))return false;
    const r=el.getBoundingClientRect();return r.height&&r.bottom>0&&r.top<innerHeight&&getComputedStyle(el).visibility!=='hidden';
   }).map(item=>({...item,from:prepare(item.before),to:prepare(item.after)}));
   const parents=[...new Set(animated.map(({node})=>node.parentElement.closest('h1,h2,h3,p,strong,small,span,b')).filter(Boolean))];
   const softened=parents.filter(el=>!parents.some(other=>other!==el&&other.contains(el))).map(el=>({el,value:el.style.getPropertyValue('filter'),priority:el.style.getPropertyPriority('filter'),base:getComputedStyle(el).filter}));
   const moving=new Set(animated.map(item=>item.node));
   for(const item of texts)if(!moving.has(item.node))item.node.data=item.after;
   for(const {node,name,value}of attributes){if(value===null)node.removeAttribute(name);else node.setAttribute(name,value);}
   document.documentElement.lang=lang;metadata(remote);remember(lang);
   if(historyEntry)history.pushState({...history.state,slArticleLanguage:true},'',to.pathname+to.search+to.hash);
   document.dispatchEvent(new CustomEvent('sl-languagechange',{detail:{language:lang}}));
   const stabilize=()=>{if(anchor&&anchorTop!==undefined){const delta=anchor.getBoundingClientRect().top-anchorTop;if(Math.abs(delta)>.5)scrollTo({top:scrollY+delta,behavior:'instant'});}};
   let raf=0,done=false,start;
   const complete=()=>{
    if(done)return;done=true;cancelAnimationFrame(raf);
    for(const item of animated)item.node.data=item.after;
    for(const {el,value,priority}of softened){if(value)el.style.setProperty('filter',value,priority);else el.style.removeProperty('filter');}
    stabilize();root.style.overflowAnchor=oldAnchor;delete picker.dataset.target;picker.removeAttribute('aria-busy');
    document.dispatchEvent(new CustomEvent('sl-languagecommit',{detail:{language:lang}}));onCommit(lang);announcement.textContent=lang==='ru'?'Язык: русский':'Language: English';
   };
   finish=complete;
   function tick(now){
    start??=now;const p=Math.min(1,(now-start)/340);
    for(const item of animated)item.node.data=wordFrame(item.from,item.to,p);
    const blur=(Math.sin(Math.PI*p)*1.1).toFixed(3);
    for(const {el,base}of softened)el.style.setProperty('filter',(base==='none'?'':base+' ')+'blur('+blur+'px)');
    stabilize();if(p<1)raf=requestAnimationFrame(tick);else complete();
   }
   if(calm.matches||!animated.length)complete();else raf=requestAnimationFrame(tick);
  }catch(error){
   if(serial!==request||error.name==='AbortError')return;
   delete picker.dataset.target;picker.removeAttribute('aria-busy');location.assign(to.href);
  }
 }
 picker.addEventListener('click',event=>{
  const link=event.target.closest('a[data-language]');
  if(!link||event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||link.target&&link.target!=='_self')return;
  event.preventDefault();event.stopPropagation();const to=new URL(link.href,location.href);to.hash=location.hash;void change(to.href);
 });
 addEventListener('popstate',()=>{if(pageKey(location.href)===key)void change(location.href,{historyEntry:false});});
 addEventListener('pagehide',event=>{if(!event.persisted){++request;pending?.abort();finish();}});
 calm.addEventListener('change',event=>{if(event.matches)finish();});
 for(const type of ['wheel','touchmove'])addEventListener(type,()=>finish(),{passive:true});
 document.addEventListener('copy',()=>finish());
 remember(document.documentElement.lang);
}
