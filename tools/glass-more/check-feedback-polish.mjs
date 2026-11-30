import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {join,resolve} from 'node:path';

const lab=resolve(import.meta.dirname,'../../../../site-local');
process.env.PLAYWRIGHT_BROWSERS_PATH=join(lab,'.local/glass-motion-qa/browsers');
const {chromium,firefox}=createRequire(join(lab,'.local/glass-motion-qa/package.json'))('playwright');
const url='http://127.0.0.1:4321/catalog/?cat=feedback&coll=glass';

async function hostFor(page,kind) {
  const card=page.locator('[data-id=glass-feedback-'+kind+']');
  await card.scrollIntoViewIfNeeded();
  const host=card.locator('sl-glass-extra');
  await host.locator('.gfb-workspace').waitFor();
  await host.evaluate(el=>el._api.reset());
  return host;
}
async function finite(host) {
  await host.evaluate(async el=>{
    const frames=el.shadowRoot.getAnimations({subtree:true}).filter(a=>Number.isFinite(a.effect.getComputedTiming().endTime));
    await Promise.all(frames.map(a=>a.finished.catch(()=>{})));
  });
}
const quick=process.argv.includes('--quick');
for(const engine of quick?[chromium]:[chromium,firefox]) {
  const browser=await engine.launch({headless:true,...(engine===chromium?{channel:'chrome'}:{})});
  try{
    for(const width of quick?[320]:[320,800,1440]){
      const page=await browser.newPage({viewport:{width,height:900}});
      const errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      await page.goto(url,{waitUntil:'domcontentloaded'});

      const validation=await hostFor(page,'inline-validation');
      const input=validation.getByRole('textbox',{name:'Project name'});
      await validation.getByRole('button',{name:'Check name'}).click();
      assert.equal(await input.getAttribute('aria-invalid'),'true');
      await input.fill('Название проекта');
      assert.equal(await validation.locator('.gfb-message .gfb-text-exit').count(),0,'typing does not animate an old line');
      const textLane=await input.evaluate(element=>{
        element.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
        const root=element.getRootNode(),ghost=root.querySelector('.gfb-message .gfb-text-exit'),active=root.querySelector('.gfb-message .gfb-live-text');
        return {text:active.textContent,valid:root.querySelector('input').getAttribute('aria-invalid'),
          overflow:getComputedStyle(active.parentElement).overflowY,
          ghostWrap:ghost?getComputedStyle(ghost).whiteSpace:'missing'};
      });
      assert.deepEqual(textLane,{text:'Looks good',valid:'false',overflow:'clip',ghostWrap:'nowrap'});

      const connection=await hostFor(page,'connection-status');
      async function center(label) {
        const result=await connection.evaluate(el=>{
          const root=el.shadowRoot,chip=root.querySelector('.gfb-pill'),text=root.querySelector('.gfb-chip-label .gfb-live-text');
          const range=document.createRange();range.selectNodeContents(text);
          const bounds=range.getBoundingClientRect(),pill=chip.getBoundingClientRect();
          return {title:text.textContent,width:pill.width,error:Math.abs((bounds.left+bounds.right-pill.left-pill.right)/2)};
        });
        assert.equal(result.title,label);
        assert.ok(result.error<1.1,JSON.stringify(result));
        return result.width;
      }
      const online=await center('Online');
      await connection.getByRole('button',{name:'Go offline',exact:true}).click();
      assert.equal(await connection.getByRole('button',{name:'Reconnect',exact:true}).count(),1);
      await finite(connection);
      assert.equal(await center('Offline'),online);
      await connection.getByRole('button',{name:'Reconnect',exact:true}).click();
      await finite(connection);
      assert.equal(await center('Online'),online);

      const upload=await hostFor(page,'upload-progress');
      const result=await upload.evaluate(el=>new Promise((resolve,reject)=>{
        const timeout=setTimeout(()=>reject(new Error('Upload never completed')),6500);
        function report(event) {
          if(event.detail.phase!=='complete') return;
          clearTimeout(timeout);
          el.removeEventListener('sl-feedback-change',report);
          const badge=el.shadowRoot.querySelector('.gfb-symbol');
          const incoming=badge.querySelector('svg:not(.gfb-glyph-exit)');
          const old=badge.querySelector('.gfb-glyph-exit');
          resolve({path:incoming.querySelector('path').getAttribute('d'),animated:incoming.getAnimations().some(a=>a.effect.getKeyframes().some(f=>f.opacity==='0')),
            old:!!old,draw:incoming.querySelector('path').getAnimations().length});
        }
        el.addEventListener('sl-feedback-change',report);
        el.shadowRoot.querySelector('button').click();
      }));
      assert.deepEqual(result,{path:'m5 12 4.5 4.5L19 7',animated:true,old:true,draw:0});

      const autosave=await hostFor(page,'autosave-status');
      const stable=await autosave.evaluate(async el=>{
        const root=el.shadowRoot,pill=root.querySelector('.gfb-pill');
        const startWidth=pill.getBoundingClientRect().width;
        root.querySelector('button').click();
        const records=[];
        const start=performance.now();
        while(performance.now()-start<1300){
          await new Promise(requestAnimationFrame);
          const old=root.querySelector('.gfb-pill .gfb-text-exit');
          const current=root.querySelector('.gfb-pill .gfb-live-text');
          records.push({width:pill.getBoundingClientRect().width,
            current:current.textContent,clipped:getComputedStyle(current.parentElement).overflowY==='clip',
            lines:!old||getComputedStyle(old).whiteSpace==='nowrap'});
        }
        return {startWidth,records};
      });
      assert.ok(stable.records.every(s=>s.clipped&&s.lines&&Math.abs(s.width-stable.startWidth)<1));
      assert.ok(stable.records.some(s=>s.current==='Saving…'));
      assert.equal(stable.records.at(-1).current,'All changes saved');

      const banner=await hostFor(page,'status-banner');
      await banner.getByRole('button',{name:'Dismiss maintenance notice'}).click();
      const show=banner.getByRole('button',{name:'Show notice'});
      await finite(banner);
      await show.hover();
      const appearance=await show.evaluate(button=>{
        const shell=button.closest('.gfb-morph');
        return {fill:getComputedStyle(button).backgroundColor,glass:getComputedStyle(shell).backdropFilter};
      });
      assert.equal(appearance.fill,'rgba(0, 0, 0, 0)');
      assert.match(appearance.glass,/14px/);

      const skeleton=await hostFor(page,'skeleton-loading');
      await skeleton.getByRole('button',{name:'Reload summary'}).click();
      const spinner=skeleton.locator('.gfb-loading-spinner');
      assert.ok(await spinner.isVisible());
      assert.ok(await skeleton.getByText('Loading summary…',{exact:true}).isVisible());
      assert.equal(await spinner.evaluate(e=>getComputedStyle(e).animationName),'gfb-spin');
      await skeleton.getByRole('button',{name:'Cancel reload'}).click();
      await finite(skeleton);
      assert.equal(await spinner.isVisible(),false);
      await page.emulateMedia({reducedMotion:'reduce'});
      await skeleton.getByRole('button',{name:'Reload summary'}).press('Enter');
      assert.ok(await spinner.isVisible());
      assert.equal(await spinner.evaluate(e=>getComputedStyle(e).animationName),'none');

      assert.deepEqual(errors,[]);
      await page.close();
      console.log((engine===chromium?'Chrome':'Firefox')+' '+width+' six Feedback polish cases passed');
    }
  }finally{
    await browser.close();
  }
}
