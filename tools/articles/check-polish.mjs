import {createRequire} from 'node:module';import {resolve,join} from 'node:path';import {writeFile} from 'node:fs/promises';const root=process.cwd(),lab=resolve(root,'../../site-local');process.env.PLAYWRIGHT_BROWSERS_PATH=join(lab,'.local/glass-motion-qa/browsers');const{chromium,firefox}=createRequire(join(lab,'.local/glass-motion-qa/package.json'))('playwright'),base='http://127.0.0.1:4321',report={checks:[],failures:[],errors:[],frames:[]},check=(name,ok,data)=>{report.checks.push(name);if(!ok)report.failures.push({name,data});};
for(const engine of ['chromium','firefox']){const b=await(engine==='chromium'?chromium:firefox).launch({headless:true,...(engine==='chromium'?{channel:'chrome'}:{})});try{for(const width of [320,1440]){const p=await b.newPage({viewport:{width,height:1000}}),tag=engine+' '+width+' ';p.on('pageerror',e=>report.errors.push(tag+e.message));await p.goto(base+'/docs/');
 await p.locator('.term').scrollIntoViewIfNeeded();
 await p.locator('.term.in').waitFor();
 const claude=p.locator('[data-t=claude]'),codex=p.locator('[data-t=codex]'),zip=p.locator('[data-t=zip]');
 await claude.press('ArrowRight');
 check(tag+' Docs arrow key selects Codex',await codex.getAttribute('aria-selected')==='true'&&await codex.evaluate(e=>e===document.activeElement));
 await p.waitForFunction(()=>{const cmd=document.querySelector('#cmd');return cmd.textContent.length>0&&cmd.textContent!==document.querySelector('#ghost-codex').textContent;});
 await p.emulateMedia({reducedMotion:'reduce'});
 await p.waitForFunction(()=>document.querySelector('#cmd').textContent===document.querySelector('#ghost-codex').textContent);
 check(tag+' Docs reduced motion completes command in place',await p.locator('html').evaluate(e=>getComputedStyle(e).scrollBehavior)==='auto');
 await codex.press('End');
 check(tag+' Docs End selects ZIP',await zip.getAttribute('aria-selected')==='true'&&await p.locator('#download-zip').isVisible());
 await zip.press('Home');
 check(tag+' Docs Home restores Claude',await claude.getAttribute('aria-selected')==='true'&&await p.locator('#copy').isVisible());
 await p.emulateMedia({reducedMotion:'no-preference'});
 await p.locator('.chat').scrollIntoViewIfNeeded();
 await p.locator('.chat.in').waitFor();
 await p.emulateMedia({reducedMotion:'reduce'});
 await p.locator('.chat .reply').waitFor();
 check(tag+' Docs reduced motion shows chat without animation',await p.locator('.chat .reply').evaluate(e=>getComputedStyle(e).animationName==='none'&&+getComputedStyle(e).opacity===1));
 await p.emulateMedia({reducedMotion:'no-preference'});
 for(const lang of ['en','ru'])for(const slug of ['', 'button-states','toggle-checkbox-button']){const path=(lang==='ru'?'/ru':'')+'/docs/articles/'+(slug?slug+'/':'');await p.goto(base+path);await p.mouse.move(1,1);await p.locator('#site-header').waitFor();await p.waitForTimeout(1700);const back=p.getByRole('link',{name:lang==='ru'?'Назад к Docs':'Back to Docs',exact:true});check(tag+path+' single visible left back link',await back.count()===1&&await back.isVisible());check(tag+path+' no duplicate in reading toolbar',await p.locator('.reading-tools>a').count()===0);check(tag+path+' back link rests without fill',await back.evaluate(e=>getComputedStyle(e).backgroundColor==='rgba(0, 0, 0, 0)'));check(tag+path+' at most one active TOC entry',await p.locator('.toc a[aria-current]').count()<=1);const boxes=await p.locator('.reading-tools .language').evaluate(e=>{const a=e.getBoundingClientRect(),r=document.querySelector('.toc-return').getBoundingClientRect();return{left:r.left,right:r.right,language:a.left};});check(tag+path+' back/language do not overlap',boxes.right<boxes.language-4,boxes);check(tag+path+' page fits width',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 if(slug){
  const all=p.locator('.toc-back');
  const style=e=>{const s=getComputedStyle(e);return [s.backgroundColor,s.color,s.borderRadius,s.fontSize,s.padding,s.userSelect]};
  check(tag+path+' both links visible with the same quiet style',await all.isVisible()&&JSON.stringify(await all.evaluate(style))===JSON.stringify(await back.evaluate(style)));
  await all.hover();
  await all.evaluate(e=>Promise.all(e.getAnimations().map(a=>a.finished.catch(()=>{}))));
  const hover=await all.evaluate(style);
  await back.hover();
  await back.evaluate(e=>Promise.all(e.getAnimations().map(a=>a.finished.catch(()=>{}))));
  check(tag+path+' both navigation links share hover style',JSON.stringify(hover)===JSON.stringify(await back.evaluate(style)));
  await all.focus();
  check(tag+path+' keyboard navigation target remains available',await all.evaluate(e=>document.activeElement===e));
 }
 if(slug==='toggle-checkbox-button'){const wifi=p.locator('[data-glass-component=glass-toggle-wifi] [role=switch]'),task=p.locator('[data-glass-component=glass-checkbox-task] input[type=checkbox]');await wifi.waitFor();await task.waitFor();check(tag+lang+' no old Matte preview',await p.locator('sl-preview').count()===0);await wifi.click();await task.check();check(tag+lang+' real controls change state',await wifi.getAttribute('aria-checked')==='true'&&await task.isChecked());await p.locator('[data-glass-scene=night]').click();check(tag+lang+' scene retains selection',await wifi.getAttribute('aria-checked')==='true'&&await task.isChecked());await p.locator('#code-tab').click();const wifiCode=await p.locator('#code-panel [role=tabpanel]:visible code').textContent();
 await p.locator('[data-component-tab=glass-checkbox-task]').click();
 const taskCode=await p.locator('#code-panel [role=tabpanel]:visible code').textContent();
 check(tag+lang+' separate package examples',wifiCode.includes('SLGlassToggles')&&!wifiCode.includes('SLGlassMore')&&taskCode.includes('SLGlassMore')&&!taskCode.includes('SLGlassToggles'));await p.locator('[data-reset]').click();check(tag+lang+' reset original controllers',await wifi.getAttribute('aria-checked')==='false'&&!await task.isChecked());await p.locator('.language [lang='+(lang==='en'?'ru':'en')+']').click();await p.waitForFunction(()=>!document.querySelector('.language').hasAttribute('aria-busy'));check(tag+lang+' choice supports in-place language',await wifi.count()===1&&await task.count()===1);}
 }
 await p.close();console.log(tag+'layout checked');}
 // Cold/slow module loading previously let the safety timer show then hide the heading again.
 const p=await b.newPage({viewport:{width:1440,height:1000}});await p.addInitScript(()=>{window.entryFrames=[];const t=performance.now();function f(){const h=document.querySelector('h1');if(h)window.entryFrames.push({t:Math.round(performance.now()-t),o:+getComputedStyle(h).opacity});if(performance.now()-t<5200)requestAnimationFrame(f);}requestAnimationFrame(f);});await p.route('**/articles/runtime.mjs',async route=>{await new Promise(r=>setTimeout(r,3200));await route.continue();});for(const path of ['/docs/articles/','/docs/articles/button-states/']){await p.goto(base+path,{waitUntil:'commit'});await p.waitForTimeout(5400);const frames=await p.evaluate(()=>window.entryFrames);let seen=false;const hiddenAgain=frames.some(x=>{if(x.o>.95)seen=true;return seen&&x.o<.2;});check(engine+path+' no visible-to-hidden flash on slow load',seen&&!hiddenAgain,frames.filter((x,i)=>!i||Math.abs(x.o-frames[i-1].o)>.5));report.frames.push({engine,path,samples:frames.length,hiddenAgain});}await p.close();
}finally{await b.close();}}
await writeFile('.local/article-qa/polish-report.json',JSON.stringify(report,null,2));console.log(JSON.stringify({checks:report.checks.length,failures:report.failures,errors:report.errors,frames:report.frames}));if(report.failures.length||report.errors.length)process.exitCode=1;
