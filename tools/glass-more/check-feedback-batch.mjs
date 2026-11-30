import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve, join} from 'node:path';
import {components} from './inventory.mjs';

const lab = resolve(import.meta.dirname, '../../../../site-local');
process.env.PLAYWRIGHT_BROWSERS_PATH = join(lab, '.local/glass-motion-qa/browsers');
const {chromium, firefox} = createRequire(join(lab, '.local/glass-motion-qa/package.json'))('playwright');
const base = 'http://127.0.0.1:4321';
const batch = components.filter(item => item.family === 'feedback');
assert.equal(batch.length, 9);

async function state(host) {
  return host.evaluate(element => element._api.state);
}
async function settled(host, condition, name) {
  await host.page().waitForFunction(id => {
    const root = document.querySelector('[data-id=' + id + '] sl-glass-extra');
    return !!root?._api;
  }, await host.getAttribute('variant'));
  const started = Date.now();
  while (!condition(await state(host))) {
    if (Date.now() - started > 5600) throw new Error('State not reached: ' + name + ' ' + JSON.stringify(await state(host)));
    await host.page().waitForTimeout(55);
  }
}
async function exercise(host, kind) {
  const button = name => host.getByRole('button', {name,exact:true});
  if (kind === 'undo-snackbar') {
    await button('Remove').press('Enter');
    assert.equal((await state(host)).removed, true);
    assert.ok(await button('Undo').evaluate(el => el.getRootNode().activeElement===el));
    await button('Undo').press('Enter');
    assert.equal((await state(host)).removed, false);
  } else if (kind === 'inline-validation') {
    await button('Check name').click();
    const input = host.getByRole('textbox',{name:'Project name'});
    assert.equal(await input.getAttribute('aria-invalid'), 'true');
    await input.fill('Москва <draft> 😀');
    await input.press('Enter');
    assert.equal((await state(host)).phase, 'valid');
    assert.equal((await state(host)).name,'Москва <draft> 😀');
    assert.equal(await input.getAttribute('aria-invalid'), 'false');
  } else if (kind === 'connection-status') {
    await button('Go offline').press('Enter');
    assert.equal((await state(host)).connected, false);
    await button('Reconnect').press('Enter');
    assert.equal((await state(host)).connected, true);
  } else if (kind === 'upload-progress') {
    await button('Start upload').press('Enter');
    await settled(host,s=>s.progress>0,'first progress');
    assert.ok(Number(await host.getByRole('progressbar').getAttribute('aria-valuenow'))>0);
    await button('Cancel upload').click();
    assert.equal((await state(host)).phase,'cancelled');
    await button('Restart upload').press('Enter');
    await settled(host,s=>s.phase==='complete','upload completed');
    assert.equal(await host.getByRole('progressbar').getAttribute('aria-valuenow'),'100');
  } else if (kind === 'autosave-status') {
    const edit=button('Edit draft');
    await edit.evaluate(el=>{el.click();el.click();el.click()});
    assert.equal((await state(host)).version,4);
    await settled(host,s=>s.phase==='saved','latest draft saved');
    assert.equal(await host.locator('.gfb-pill .gfb-live-text').textContent(),'All changes saved');
  } else if (kind === 'status-banner') {
    await button('Dismiss maintenance notice').press('Enter');
    assert.equal((await state(host)).shown,false);
    await button('Show notice').press('Enter');
    assert.equal((await state(host)).shown,true);
    assert.ok(await host.getByText('Maintenance at 6 PM',{exact:true}).isVisible());
  } else if (kind === 'skeleton-loading') {
    await button('Reload summary').press('Enter');
    assert.ok(await host.locator('.gfb-skeleton').isVisible());
    await button('Cancel reload').press('Enter');
    assert.equal((await state(host)).loading,false);
    await button('Reload summary').press('Enter');
    await settled(host,s=>s.runs===1,'summary reloaded');
    assert.ok(await host.getByText('Weekly summary',{exact:true}).isVisible());
  } else if (kind === 'retry-panel') {
    await button('Try again').press('Enter');
    await button('Cancel retry').press('Enter');
    assert.equal((await state(host)).phase,'error');
    await button('Try again').press('Enter');
    await settled(host,s=>s.phase==='loaded','retry completes');
    assert.ok(await host.locator('.gfb-heading .gfb-live-text').filter({hasText:'Preview ready'}).isVisible());
  } else if (kind === 'empty-state') {
    await button('Add view').press('Enter');
    assert.equal((await state(host)).saved,true);
    await button('Remove saved view').press('Enter');
    assert.equal((await state(host)).saved,false);
  }
}

const short = process.argv.includes('--quick');
for (const engine of short ? [chromium] : [chromium,firefox]) {
  const browser = await engine.launch({headless:true, ...(engine===chromium?{channel:'chrome'}:{})});
  try {
    for (const width of short ? [320] : [320,800,1440]) {
      const page=await browser.newPage({viewport:{width,height:900}});
      const errors=[];
      page.on('pageerror', error=>errors.push(error.message));
      await page.goto(base+'/catalog/?cat=feedback&coll=glass',{waitUntil:'domcontentloaded'});
      await page.locator('.card').first().waitFor();
      assert.equal(await page.locator('.card').count(),batch.length);
      for(const item of batch) {
        const card=page.locator('[data-id='+item.id+']');
        const host=card.locator('sl-glass-extra');
        await card.scrollIntoViewIfNeeded();
        await host.locator('.gfb-workspace').waitFor();
        await exercise(host,item.kind);
        assert.ok(await host.evaluate(element=>{
          const root=element.shadowRoot;
          const tile=root.querySelector('.tile').getBoundingClientRect();
          const workspace=root.querySelector('.gfb-workspace');
          return Math.abs(tile.height-340)<1 &&
            [...workspace.querySelectorAll('button,input')].filter(e=>e.getClientRects().length).every(e=>{
              const r=e.getBoundingClientRect();
              return r.left>=tile.left-1&&r.right<=tile.right+1&&r.top>=tile.top-1&&r.bottom<=tile.bottom+1;
            });
        }), item.id + ' fits its stage');
        await host.evaluate(element=>{element._api.reset();element._api.set({disabled:true});element._api.setScene('night')});
        const control=host.getByRole('button').filter({visible:true}).first();
        assert.ok(await control.isDisabled(),item.id+' disabled control');
        await control.hover();
        await host.evaluate(element=>{
          element._api.reset();
          element._api.setScene({stops:['#27305c','#463057','#5a474d'],solid:false});
        });
        assert.ok(await control.isEnabled());
        if(width===320 || width===1440) {
          await page.emulateMedia({reducedMotion:'reduce'});
          await card.getByRole('button',{name:/^Open .* code$/}).click();
          const dialog=page.locator('#sheet sl-glass-extra');
          await dialog.locator('.gfb-workspace').waitFor();
          const preview = await dialog.locator('.tile').evaluate(e=>{
            const box = e.getBoundingClientRect(), contents=e.querySelector('.gfb-workspace').getBoundingClientRect();
            return {width:box.width,height:box.height,overflow:getComputedStyle(e).overflowY,
              contentFits:contents.left>=box.left-1&&contents.right<=box.right+1&&contents.top>=box.top-1&&contents.bottom<=box.bottom+1};
          });
          assert.ok(preview.width>0 && preview.height>320 && ['clip','hidden'].includes(preview.overflow) && preview.contentFits,
            item.id+' Code preview geometry '+JSON.stringify(preview));
          await dialog.getByRole('button').filter({visible:true}).first().press('Enter');
          assert.equal(await dialog.locator('.gfb-workspace').evaluate(e=>e.getAnimations({subtree:true}).length),0);
          await page.locator('#sheet button.x:visible').first().click();
          await page.waitForFunction(()=>!document.querySelector('#sheet').open);
          assert.ok(await card.getByRole('button',{name:/^Open .* code$/}).evaluate(e=>e===document.activeElement));
          await page.emulateMedia({reducedMotion:'no-preference'});
        }
      }
      assert.deepEqual(errors,[]);
      console.log((engine===chromium?'Chrome':'Firefox')+' '+width+' passed all nine Feedback scenarios');
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
