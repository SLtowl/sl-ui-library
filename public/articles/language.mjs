import {readingAnchor} from '/kit/cde9d5f96f5c608158b5/reading.mjs';import {translateGuide} from '/kit/cde9d5f96f5c608158b5/reading-motion.mjs';
import {visit} from '/kit/cde9d5f96f5c608158b5/visit.mjs'
// Translate the existing document; keep live demos, focus and native article URLs.
export function mountLanguageSwitcher(onCommit=()=>{}){
 const picker=document.querySelector('.language'),root=document.querySelector('.docs');
 if(!picker||!root)return;
 let announcement=document.getElementById('announcement');
 if(!announcement){announcement=document.createElement('p');announcement.id='announcement';announcement.className='sr-only';announcement.setAttribute('role','status');announcement.setAttribute('aria-live','polite');document.body.append(announcement);}
 const calm=matchMedia('(prefers-reduced-motion: reduce)'),cache=new Map();

 const pageKey=value=>new URL(value,location.href).pathname.replace(/^\/ru(?=\/docs\/)/,'').replace(/\/index\.html$/,'/');
 const key=pageKey(location.href);let request=0,pending,finish=()=>{};
 // The linked range writes its current value into an output text node.
 // Translating that text would reset only the readout to the sample's 42.
 const skipped='[data-lui-slot],.typed,.ghost,.tab-plate,.language-plate,.palette-host,#note,#copyText,sl-preview,[data-glass-component],[data-linked-output],[data-motion-file]';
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

 function metadata(remote){
  document.title=remote.title;
  for(const selector of ['meta[name=description]','meta[property="og:type"]','meta[property="og:title"]','meta[property="og:description"]','meta[property="og:url"]','meta[name="twitter:title"]','meta[name="twitter:description"]','link[rel=canonical]','link[rel=alternate][hreflang=en]','link[rel=alternate][hreflang=ru]','link[rel=alternate][hreflang=x-default]']){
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

      const swap=translateGuide(texts,()=>{
        if(serial!==request)return
        const anchor=readingAnchor(root);
   const anchorTop=anchor?.getBoundingClientRect().top,oldAnchor=root.style.overflowAnchor;
   root.style.overflowAnchor='none';
   for(const {node,after} of texts)node.data=after;
   for(const {node,name,value}of attributes){if(value===null)node.removeAttribute(name);else node.setAttribute(name,value);}
   document.documentElement.lang=lang;metadata(remote);remember(lang);
   if(historyEntry)history.pushState({...history.state,slArticleLanguage:true},'',to.pathname+to.search+to.hash);
   document.dispatchEvent(new CustomEvent('sl-languagechange',{detail:{language:lang}}));
   const stabilize=()=>{if(anchor&&anchorTop!==undefined){const delta=anchor.getBoundingClientRect().top-anchorTop;if(Math.abs(delta)>.5)scrollTo({top:scrollY+delta,behavior:'instant'});}};

        stabilize();root.style.overflowAnchor=oldAnchor;delete picker.dataset.target;picker.removeAttribute('aria-busy')
        document.dispatchEvent(new CustomEvent('sl-languagecommit',{detail:{language:lang}}))
        onCommit(lang)
        announcement.textContent=lang==='ru'?'Язык: русский':'Language: English'
      })
      finish=swap.cancel
      await swap.committed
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
 visit.leave(()=>{++request;pending?.abort();finish();});
 visit.on(window,'popstate',()=>{if(pageKey(location.href)===key)void change(location.href,{historyEntry:false});});
 visit.on(window,'pagehide',event=>{if(!event.persisted){++request;pending?.abort();finish();}});
 visit.on(calm,'change',event=>{if(event.matches)finish();});
 for(const type of ['wheel','touchmove'])visit.on(window,type,()=>finish(),{passive:true});
 visit.on(document,'copy',()=>finish());
 remember(document.documentElement.lang);
}
