import {mkdir,writeFile} from 'node:fs/promises';import {createRequire} from 'node:module';import {resolve,join} from 'node:path';
const root=resolve(import.meta.dirname,'../..'),lab=resolve(root,'../../site-local'),out=join(root,'.local/article-qa');process.env.PLAYWRIGHT_BROWSERS_PATH=join(lab,'.local/glass-motion-qa/browsers');const{chromium,firefox}=createRequire(join(lab,'.local/glass-motion-qa/package.json'))('playwright');
const report={checks:[],failures:[],errors:[],samples:[]},check=(name,ok,data)=>{report.checks.push(name);if(!ok)report.failures.push({name,data});};await mkdir(out,{recursive:true});
for(const engine of ['chromium','firefox']){const b=await(engine==='chromium'?chromium:firefox).launch({headless:true,...(engine==='chromium'?{channel:'chrome'}:{})});try{for(const width of [320,800,1440]){const p=await b.newPage({viewport:{width,height:1000}}),prefix=engine+' '+width+' ';p.on('pageerror',e=>report.errors.push(prefix+e.message));p.on('response',r=>{if(r.status()>=400)report.errors.push(prefix+r.status()+' '+r.url());});
 for(const slug of ['button-states','animated-buttons','customize-ui-components']){
  await p.goto('http://127.0.0.1:4321/docs/articles/'+slug+'/',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>getComputedStyle(document.querySelector('h1')).animationName==='article-rise');check(prefix+slug+' entrance uses Docs rise',true);
  const gen=p.locator('[data-glass-component=glass-generate]'),share=p.locator('[data-glass-component=glass-share]');await gen.locator('.mx.ready').waitFor();await share.locator('.mx.ready').waitFor();await p.waitForTimeout(1850);
  check(prefix+slug+' no horizontal overflow',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  for(const host of [gen,share])check(prefix+slug+' centered and unclipped',await host.evaluate(h=>{const r=h.shadowRoot.querySelector('.tile').getBoundingClientRect(),m=h.shadowRoot.querySelector('.mx').getBoundingClientRect();return m.left>=r.left&&m.right<=r.right&&Math.abs((m.top+m.bottom-r.top-r.bottom)/2)<1;}));
  for(const scene of ['blue','plum','night','mono','pastel']){await p.locator('[data-glass-scene='+scene+']').click();const tones=await p.locator('.article-glass').evaluateAll(hs=>hs.map(h=>{const t=h.shadowRoot.querySelector('.tile');return[t.dataset.scene,t.dataset.tone,t.style.getPropertyValue('--c1')];}));check(prefix+slug+' synchronized '+scene,JSON.stringify(tones[0])===JSON.stringify(tones[1]));}
  await share.getByRole('button',{name:'Share',exact:true}).click();await p.waitForTimeout(700);check(prefix+slug+' expanded Share fits',await share.evaluate(h=>{const t=h.getBoundingClientRect(),m=h.shadowRoot.querySelector('.mx').getBoundingClientRect();return m.left>=t.left-1&&m.right<=t.right+1;}));
  await p.locator('[data-reset]').click();await gen.getByRole('button',{name:'Generate',exact:true}).click();await p.locator('[data-glass-scene=blue]').click();check(prefix+slug+' Blue remains during work',await gen.locator('.tile').evaluate(t=>t.dataset.scene==='custom'&&t.style.getPropertyValue('--c1')==='#6f96ff'));await p.locator('[data-reset]').click();
 }
 await p.goto('http://127.0.0.1:4321/catalog/?cat=sliders&coll=glass');const card=p.locator('[data-id=glass-playback]');await card.scrollIntoViewIfNeeded();await card.locator('.gp-wave-bars i').first().waitFor();await p.waitForTimeout(300);
 async function measure(host){return host.evaluate(h=>{const r=h.shadowRoot,w=r.querySelector('.gp-wave'),stems=[...r.querySelector('.gp-wave-bars').children],clock=r.querySelector('.gp-clock').getBoundingClientRect(),box=r.querySelector('.tile');return{count:stems.length,width:w.clientWidth,stems:stems.map(s=>s.getBoundingClientRect().width),max:Math.max(...stems.map(s=>s.getBoundingClientRect().height)),right:Math.max(...stems.map(s=>s.getBoundingClientRect().right)),clock:clock.left,stage:box.clientHeight};});}
 const host=card.locator('sl-glass-extra'),m=await measure(host);report.samples.push({engine,width,mode:'card',...m});check(prefix+'Playback stems stay3px',m.stems.every(w=>Math.abs(w-3)<.1),m);check(prefix+'Playback wave has weight',m.max>25&&m.count>10,m);check(prefix+'Playback clock separate',m.right<m.clock,m);check(prefix+'Playback stage340',m.stage===340,m);
 await card.getByRole('button',{name:/^Open .* code$/}).click();await p.locator('#sheet sl-glass-extra[data-loaded=true]').waitFor();await p.waitForTimeout(300);const big=p.locator('#sheet sl-glass-extra'),bm=await measure(big);report.samples.push({engine,width,mode:'code',...bm});check(prefix+'code stems keep weight and clock gap',bm.stems.every(w=>Math.abs(w-3)<.1)&&bm.max>25&&bm.right<bm.clock,bm);
 check(prefix+'code background fills preview',await p.locator('#sheet-big').evaluate(e=>e.clientHeight===e.scrollHeight&&Math.abs(e.clientHeight-e.querySelector('sl-glass-extra').shadowRoot.querySelector('.tile').clientHeight)<1));
 await p.bringToFront();
 const marker=big.locator('.gp-marker rect');
 await big.getByRole('button',{name:'Play preview',exact:true}).click();
 const before=await marker.boundingBox();
 await p.waitForFunction(x=>{
  const player=document.querySelector('#sheet sl-glass-extra');
  return player._api.state.playing&&player.shadowRoot.querySelector('.gp-marker rect').getBoundingClientRect().x>x;
 },before.x);
 check(prefix+'same continuous SVG clock',true);
 await big.getByRole('button',{name:'Pause preview',exact:true}).click();
 if(width<=860)await p.locator('.glass-modal-toolbar button').click();else await p.locator('#sheet-close').click();
 await p.emulateMedia({reducedMotion:'reduce'});await p.goto('http://127.0.0.1:4321/docs/articles/animated-buttons/');await p.locator('[data-glass-component=glass-share] .mx.ready').waitFor();check(prefix+'reduced entrance disabled',await p.locator('h1').evaluate(e=>getComputedStyle(e).animationName)==='none');check(prefix+'reduced Glass transitions disabled',await p.locator('[data-glass-component=glass-share] .mx').evaluate(e=>getComputedStyle(e).transitionDuration)==='0s');
 await p.close();console.log(prefix+'checked');}
 const nojs=await b.newPage({javaScriptEnabled:false});await nojs.goto('http://127.0.0.1:4321/docs/articles/button-states/');check(engine+' no-JS article remains visible',await nojs.locator('h1').isVisible()&&await nojs.locator('.sources a').count()>0);await nojs.close();
}finally{await b.close();}}
await writeFile(join(out,'glass-review.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({checks:report.checks.length,failures:report.failures,errors:report.errors}));if(report.failures.length||report.errors.length)process.exitCode=1;
