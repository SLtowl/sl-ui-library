import {createAnalytics,configurationReady} from './analytics-core.mjs';
const consentKey='sl-ui-library:analytics:v1';
const blocked=()=>navigator.globalPrivacyControl===true || ['1','yes'].includes(navigator.doNotTrack);
// Migration reads only the old refusal flag. Never write cookies or browser IDs.
function previouslyDeclined() {
 try{return JSON.parse(window.localStorage.getItem(consentKey))?.allowed===false;}catch{return false;}
}
function clearLegacyIdentifiers() {
 try{window.localStorage.removeItem('sl-ui-library:analytics-id:v1');}catch{}
 try{window.sessionStorage.removeItem('sl-ui-library:analytics-session:v1');}catch{}
}
export async function mountAnalytics() {
 clearLegacyIdentifiers();
 if(blocked()||previouslyDeclined())return;
 let config;
 try {
  const response=await fetch(new URL('./config.json',import.meta.url),{credentials:'omit',signal:AbortSignal.timeout(5000)});
  if(!response.ok)return;config=await response.json();if(!configurationReady(config))return;
  const production=location.origin==='https://sltowl.com'||(location.origin==='https://sltowl.github.io'&&location.pathname.startsWith('/sl-ui-library/'));
  if(!production)return;
 }catch{return;}
 const client=createAnalytics({config,consent:true,userAgent:navigator.userAgent,privacySignal:()=>blocked()||previouslyDeclined()});
 const tags=new URLSearchParams(location.search).getAll('utm_source');
 let referral={referrer:document.referrer,sourceTag:tags.length===1?tags[0]:undefined};
 let lastPage='';
 function current(){
  const path=location.pathname.replace(/^\/sl-ui-library(?=\/)/,'').replace(/index\.html$/,'');
  const match=/^\/(ru\/)?docs\/(articles\/([a-z0-9-]+\/)?)?$/.exec(path);
  if(match)return {page:match[3]?'article':match[2]?'articles':'docs',slug:match[3]?.slice(0,-1),language:match[1]?'ru':'en'};
  if(path==='/motion/')return {page:'motion'};
  if(path==='/catalog/'||path==='/'&&document.body.dataset.journey==='catalog')return {page:'catalog'};
  if(path==='/')return {page:'home'};
 }
 function pageview() {
  const view=current();
  if(!view||blocked()||previouslyDeclined())return;
  const key=JSON.stringify(view);
  if(key===lastPage)return;
  // A new view (including a language switch) starts an internal visit.
  if(lastPage)referral={referrer:location.origin};
  lastPage=key;
  void client.capture('$pageview',{...view,...referral});
 }
 function action(action){
  const view=current();
  if(view?.page==='article')void client.capture('article_action',{...view,action,...referral});
 }
 document.addEventListener('sl-view-ready',pageview);
 document.addEventListener('sl-languagechange',pageview);
 document.addEventListener('sl-article-copied',()=>action('copy_success'));
 document.addEventListener('click',event=>{
  if(event.target.closest?.('[data-tab="code"][aria-selected="false"]'))action('code_open');
  const link=event.target.closest?.('a[href]');
  if(!link||link.origin!==location.origin)return;
  if(link.pathname==='/catalog/')action('to_catalog');
  else if(link.pathname==='/motion/')action('to_motion');
  else if(/^\/motion\/[a-z0-9-]+\.zip$/.test(link.pathname))action('motion_zip_click');
 },true);
 window.addEventListener('storage',event=>{if(event.key===consentKey&&previouslyDeclined())client.setConsent(false);});
 document.addEventListener('click',event=>{
  const anchor=event.target.closest?.('a[href]');if(!anchor)return;
  try{const url=new URL(anchor.href);if(url.origin===location.origin&&url.pathname.endsWith('/downloads/sl-ui-library-plugin.zip'))void client.capture('plugin_zip_clicked');}catch{}
 });
 const journey=new MutationObserver(pageview);
 function observe(){journey.disconnect();journey.observe(document.body,{attributes:true,attributeFilter:['data-journey']});}
 document.addEventListener('sl-view-ready',observe);
 observe();
 pageview();
}
if(typeof document!=='undefined'&&window.top===window.self)void mountAnalytics().catch(()=>{});
