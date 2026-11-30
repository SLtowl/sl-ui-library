// Reading motion is independent of component downloads and never changes native scrolling.
(() => {
 const key=Symbol.for('sl.articleReadingMotion');if(globalThis[key])return;globalThis[key]=true;
 const html=document.documentElement,calm=matchMedia('(prefers-reduced-motion: reduce)');
 if(calm.matches)return;
 if(document.querySelector('script[data-article-entry]')||document.body?.hasAttribute('data-article-page'))html.classList.add('article-pending');
 let started=false,observer,entryTimer,navTimer,leaving=false,destination,entryExpired=false;
 const reveal=(node,delay=0)=>{node.style.setProperty('--reveal-delay',delay+'ms');node.dataset.articleReveal='shown';observer?.unobserve(node);};
 const showAll=()=>{
  observer?.disconnect();clearTimeout(entryTimer);
  if(leaving){clearTimeout(navTimer);location.assign(destination);leaving=false;}
  html.classList.remove('article-pending','article-enter','article-leaving','article-return');
  document.querySelectorAll('[data-article-reveal]').forEach(node=>reveal(node));
 };
 // Fail open even if another module/font fails or delays DOMContentLoaded.
 const safety=setTimeout(()=>{entryExpired=true;html.classList.remove('article-pending');},2500);
 function start(){
  if(started||!document.body?.hasAttribute('data-article-page'))return;
  started=true;
  if(calm.matches){showAll();return;}
  const blocks=[...document.querySelectorAll('#reading article>section:not(.first-demo)>h2,#reading article>section:not(.first-demo)>p,#reading article>section:not(.first-demo)>.code-example,#reading .sources li,#reading .article-list>a')];
  for(const node of blocks){const box=node.getBoundingClientRect();node.dataset.articleReveal=box.bottom<=0||entryExpired&&box.top<innerHeight?'shown':'pending';}
  observer=new IntersectionObserver(entries=>{
   let order=0;
   for(const entry of entries)if(entry.isIntersecting)reveal(entry.target,Math.min(order++*55,165));
  },{threshold:0,rootMargin:'0px 0px -24px 0px'});
  // Start after a real paint opportunity; the head class prevents an unanimated flash.
  Promise.race([document.fonts?.ready||Promise.resolve(),new Promise(resolve=>setTimeout(resolve,180))]).then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
   clearTimeout(safety);
   if(calm.matches){showAll();return;}
   html.classList.remove('article-pending');if(!entryExpired)html.classList.add('article-enter');
   for(const node of blocks)if(node.dataset.articleReveal==='pending')observer.observe(node);
   entryTimer=setTimeout(()=>html.classList.remove('article-enter'),1600);
  })));
 }
 if(document.readyState==='loading')addEventListener('DOMContentLoaded',start,{once:true});else start();
 document.addEventListener('focusin',event=>{
  const block=event.target.closest('[data-article-reveal="pending"]');if(block)reveal(block);
 });
 document.addEventListener('click',event=>{
  const link=event.target.closest('a[href]');
  if(!link||event.defaultPrevented||event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||link.download||link.target&&link.target!=='_self'||link.closest('#site-header')||calm.matches)return;
  const to=new URL(link.href,location.href);
  if(to.origin!==location.origin||!/^\/(?:ru\/)?docs\/(?:articles\/(?:[^/]+\/)?)?$/.test(to.pathname)||to.pathname===location.pathname&&to.search===location.search)return;
  event.preventDefault();destination=to.href;
  if(leaving)return;
  leaving=true;html.classList.add('article-leaving');
  navTimer=setTimeout(()=>location.assign(destination),200);
 });
 calm.addEventListener('change',event=>{if(event.matches)showAll();});
 addEventListener('pageshow',event=>{
  if(!event.persisted)return;
  clearTimeout(navTimer);leaving=false;html.classList.remove('article-leaving','article-pending','article-enter');
  if(!calm.matches){html.classList.add('article-return');entryTimer=setTimeout(()=>html.classList.remove('article-return'),500);}
 });
 addEventListener('pagehide',event=>{clearTimeout(navTimer);if(!event.persisted){observer?.disconnect();clearTimeout(safety);clearTimeout(entryTimer);}});
})();
