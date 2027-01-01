// No SDK/autocapture: only explicitly allowlisted events can reach the transport.
const allowedHosts = new Set(['https://eu.i.posthog.com','https://us.i.posthog.com']);
const websiteEvents = new Set(['$pageview','plugin_zip_clicked','article_action']);
const guides = new Set(
  [
  'ui-animation-examples',
  "button-ripple-effect",
  "like-button-animation",
  "copy-button-feedback",
  "animated-progress-ring",
  "success-checkmark-animation",
  "typography-sliders",
  "removable-filter-chips",
  "command-palette-search",
  "pagination-controls",
  "archive-confirmation-undo",
  "button-states",
  "animated-buttons",
  "ai-ui-components",
  "customize-ui-components",
  "toggle-checkbox-button",
  "password-inputs",
  "file-upload-feedback",
  "sliders-and-number-inputs",
  "dropdown-menu-keyboard",
  "tabs-and-page-navigation",
  "numeric-input-validation",
  "input-labels-placeholders",
  "dialog-popover-focus",
  "skeleton-empty-states",
  "undo-status-feedback"
]
);
const locales = new Set(['ru','en']);
const articleActions = new Set(['code_open','copy_success','to_catalog','to_motion','motion_zip_click']);
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const canonicalURL = 'https://sltowl.com/';

export function configurationReady(config) {
  return config?.enabled===true && config.privacyVerified===true &&
    allowedHosts.has(config.apiHost) && ['production','qa'].includes(config.environment) && /^[1-9]\d*$/.test(String(config.projectId)) &&
    /^phc_[a-zA-Z0-9]{12,200}$/.test(config.projectToken??'') &&
    /^\d+\.\d+\.\d+$/.test(config.version??'');
}

export function trafficSource(referrer) {
  if (!referrer) return 'direct';
  try {
    const url = new URL(referrer);
    if (!['https:','http:'].includes(url.protocol)) return 'other';
    const host = url.hostname.toLowerCase();
    if (host==='sltowl.com'||host==='www.sltowl.com'||host==='sltowl.github.io') return 'internal';
    if (['github.com','www.github.com'].includes(host)) return 'github';
    if (['t.me','telegram.org','web.telegram.org'].includes(host)) return 'telegram';
    if (['google.com','www.google.com','google.ru','www.google.ru'].includes(host)) return 'google';
    if (['chatgpt.com','chat.openai.com'].includes(host)) return 'chatgpt';
    if (['perplexity.ai','www.perplexity.ai'].includes(host)) return 'perplexity';
    if (host==='claude.ai') return 'claude';
    if (host==='gemini.google.com') return 'gemini';
    if (host==='copilot.microsoft.com') return 'copilot';
    if (['bing.com','www.bing.com'].includes(host)) return 'bing';
    return 'other';
  } catch { return 'other'; }
}

// Keep URL parameters local. Never let a tag overwrite a known referring site.
const aiTags = new Map([
  ['chatgpt.com','chatgpt'], ['chatgpt','chatgpt'],
  ['perplexity.ai','perplexity'], ['perplexity','perplexity'],
  ['claude.ai','claude'], ['claude','claude'],
  ['gemini.google.com','gemini'], ['gemini','gemini'],
  ['copilot.microsoft.com','copilot'], ['copilot','copilot']
]);
function attribution({referrer,sourceTag}) {
  const source=trafficSource(referrer);
  const tag=typeof sourceTag==='string' && aiTags.get(sourceTag.toLowerCase());
  if (tag && (source==='direct'||source==='other')) {
    return {traffic_source:tag,source_method:'utm'};
  }
  return {traffic_source:source,source_method:source==='direct'?'none':'referrer'};
}

export function eventProperties(event,input,{channel,componentIds,version,environment}) {
  if (!input || typeof input!=='object' || Array.isArray(input)) return null;
  if (channel==='website' ? !websiteEvents.has(event) : channel!=='plugin' || event!=='plugin_activated') return null;
  const properties = {channel,library_version:version,environment,$process_person_profile:false,$geoip_disable:true};
  if (event==='article_action') {
    if(!guides.has(input.slug)||!locales.has(input.language)||!articleActions.has(input.action))return null;
    return {...properties,article_slug:input.slug,language:input.language,action:input.action,...attribution(input)};
  }
  if (event==='$pageview') {
    const {page,language,slug}=input;
    if(!['home','catalog','motion','docs','articles','article'].includes(page))return null;
    let path=page==='catalog'?'#catalog':page==='motion'?'motion/':'';
    if(['docs','articles','article'].includes(page)){
      if(!locales.has(language))return null;
      path=(language==='ru'?'ru/':'')+'docs/';
      properties.language=language;
      if(page!=='docs')path+='articles/';
      if(page==='article'){
        if(!guides.has(slug))return null;
        properties.article_slug=slug;
        path+=slug+'/';
      }
    }
    return {...properties,page,$current_url:canonicalURL+path,...attribution(input)};
  }
  if (event==='plugin_activated') {
    if (!['claude','codex','hermes','other'].includes(input.host)) return null;
    properties.host=input.host;
  }
  return properties;
}

// Website IDs are computed at ingestion for one day, never persisted here.
// The plugin must receive explicit consent before creating an installation ID.
export function createAnalytics({config={},channel='website',fetcher=globalThis.fetch,
  randomUUID=()=>globalThis.crypto.randomUUID(),now=Date.now,privacySignal=()=>false,
  consent=false,identity,userAgent='',timeoutMs=1500}={}) {
  config={...config};
  let allowed=consent===true,distinctId=uuidPattern.test(identity??'')?identity:undefined;
  let budgetStart=0,sentInMinute=0;
  const requests=new Set();
  function setConsent(value) {
    allowed=value===true;
    if (!allowed) {
      for(const controller of requests)controller.abort();
      distinctId=undefined;
    }
  }
  function identifiers() { return allowed&&channel==='plugin'?{identity:distinctId}:{}; }
  async function capture(event,input={},options={}) {
    let controller,timer;
    try {
      if (!allowed || !configurationReady(config) || privacySignal() || typeof fetcher!=='function') return false;
      const properties=eventProperties(event,input,{channel,version:config.version,environment:config.environment});
      if (!properties || requests.size>=4) return false;
      const time=now();
      if (!Number.isFinite(time)) return false;
      if (time-budgetStart>=60000 || time<budgetStart) {budgetStart=time;sentInMinute=0;}
      if (sentInMinute>=60) return false;
      // The optional UUID lets the plugin reuse the same event after a retry.
      const eventId=options.eventId??randomUUID();
      if (!uuidPattern.test(eventId)) return false;
      if (channel==='website') {
        // Both the sentinel and mode marker are required by ingestion. Verified
        // against posthog-js 1.438.21 and stored-event QA, not HTTP acceptance.
        properties.$cookieless_mode=true;
        properties.collection_mode='cookieless';
        properties.$host=new URL(canonicalURL).hostname;
        if(typeof userAgent==='string'&&userAgent)properties.$raw_user_agent=userAgent.slice(0,1024);
      } else {
        distinctId??=randomUUID();
        if (!uuidPattern.test(distinctId)) return false;
      }
      const payload={api_key:config.projectToken,event,distinct_id:channel==='website'?'$posthog_cookieless':distinctId,uuid:eventId,
        timestamp:new Date(time).toISOString(),properties};
      controller=new AbortController(); requests.add(controller); sentInMinute++;
      // A stalled collector must never stall an interaction or keep a Node host alive.
      const deadline=new Promise(resolve=>{timer=setTimeout(()=>{controller.abort();resolve(false);},Math.min(2000,Math.max(1,timeoutMs)));});
      const send=Promise.resolve().then(()=>{
        if (!allowed || privacySignal() || controller.signal.aborted) return false;
        return fetcher(config.apiHost+'/i/v0/e/',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify(payload),credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',
          cache:'no-store',keepalive:channel==='website',signal:controller.signal}).then(r=>r.ok===true,()=>false);
      });
      return await Promise.race([send,deadline]);
    } catch { return false; }
    finally {clearTimeout(timer);if(controller)requests.delete(controller);}
  }
  return {capture,setConsent,identifiers};
}
