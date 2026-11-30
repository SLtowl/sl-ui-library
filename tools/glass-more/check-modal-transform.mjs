
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve, join} from 'node:path';

const lab = resolve(import.meta.dirname, '../../../../site-local');
process.env.PLAYWRIGHT_BROWSERS_PATH = join(lab, '.local/glass-motion-qa/browsers');
const {chromium, firefox} = createRequire(join(lab, '.local/glass-motion-qa/package.json'))('playwright');
const quick = process.argv.includes('--quick');
const projectOnly = process.argv.includes('--project-only');
const resizeOnly = process.argv.includes('--resize-only');
const oneScene = quick || process.argv.includes('--one-scene');
const url = 'http://127.0.0.1:4321/catalog/?cat=overlays&coll=glass';
const scenarios = {
  modal: {action: 'Create', result: 'Project created', state: 'count', value: 1},
  drawer: {},
  sheet: {action: 'Apply', result: 'Applied', state: 'collection', value: 'Mobile'},
  confirm: {action: 'Archive', result: 'Undo archive', state: 'archived', value: true},
  commands: {action: 'Open collection', result: 'Selected', state: 'action', value: 'Open collection'},
  document: {}
};

async function settle(host) {
  await host.evaluate(async element => {
    const animations = element.shadowRoot.getAnimations({subtree: true});
    await Promise.all(animations.filter(a => a.playState === 'running' && Number.isFinite(a.effect.getComputedTiming().endTime)).map(a => a.finished.catch(() => {})));
    await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
  });
}

async function record(host) {
  await host.evaluate(element => {
    const root = element.shadowRoot;
    const surface = root.querySelector('.go-morph');
    const layer = root.querySelector('.go-layer');
    const inner = root.querySelector('.go-panel-content');
    element.morphFrames = [];
    element.recordMorph = true;
    function sample() {
      if (!element.recordMorph) return;
      const bounds = surface.getBoundingClientRect();
      const style = getComputedStyle(surface);
      const launch = (root.querySelector('.go-undo:not([hidden])') || root.querySelector('.go-launch')).querySelector('.go-launch-content');
      element.morphFrames.push({
        x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height,
        visible: Number(style.opacity) === 1 && style.backgroundColor !== 'rgba(0, 0, 0, 0)' && style.transform === 'none',
        moving: surface.dataset.moving === 'true',
        backdrop: style.backdropFilter,
        textFilter: getComputedStyle(inner).filter,
        paused: Array.from(root.querySelectorAll('.blobs i')).every(blob => getComputedStyle(blob).animationPlayState === 'paused'),
        launch: Number(getComputedStyle(launch).opacity),
        panel: layer.hidden ? 0 : Number(getComputedStyle(inner).opacity)
      });
      requestAnimationFrame(sample);
    }
    sample();
  });
}

async function verifyMotion(host, label, opening) {
  await settle(host);
  const {frames, landingError} = await host.evaluate(element => {
    element.recordMorph = false;
    const root = element.shadowRoot;
    const target = element._api.state.open ? root.querySelector('.go-panel') :
      root.querySelector('.go-undo:not([hidden])') || root.querySelector('.go-launch');
    const actual = root.querySelector('.go-morph').getBoundingClientRect();
    const expected = target.getBoundingClientRect();
    return {
      frames: element.morphFrames,
      landingError: Math.max(...['x','y','width','height'].map(key => Math.abs(actual[key] - expected[key])))
    };
  });
  assert.ok(landingError < 1, label + ' matches the final control bounds');
  assert.ok(frames.every(f => f.visible && f.width > 0 && f.height > 0), label + ' retains a visible glass surface');
  assert.ok(frames.every(f => f.launch < .22 || f.panel < .22), label + ' stages text without doubling');
  assert.ok(frames.some(f => f.moving) && frames.every(f => !f.moving || (f.backdrop === 'none' && f.paused && f.textFilter === 'none')),
    label + ' keeps filters and drifting background off the animation path');
  assert.match(frames.at(-1).backdrop, /blur\(14px\)/, label + ' restores glass blur at rest');
  const first = frames[0].height, last = frames.at(-1).height;
  assert.ok((opening ? last - first : first - last) > 30, label + ' changes surface size');
  assert.ok(frames.some(f => f.height > Math.min(first,last) + 3 && f.height < Math.max(first,last) - 3), label + ' contains intermediate frames. Heights: ' + frames.map(f => f.height.toFixed(1)).join(', '));
}

let runs = 0;
for (const engine of quick ? [chromium] : [chromium, firefox]) {
  const browser = await engine.launch({headless: true, ...(engine === chromium ? {channel: 'chrome'} : {})});
  try {
    for (const width of quick ? [320] : [320, 800, 1440]) {
      const page = await browser.newPage({viewport: {width,height: 900}});
      page.setDefaultTimeout(7000);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(url, {waitUntil:'domcontentloaded',timeout:30000});
      if (resizeOnly) {
        const card = page.locator('[data-id=glass-overlay-commands]');
        await card.scrollIntoViewIfNeeded();
        const host = card.locator('sl-glass-extra');
        await host.locator('.go-morph').waitFor();
        for (const reducedMotion of ['no-preference', 'reduce']) {
          await page.emulateMedia({reducedMotion});
          await host.evaluate(element => {
            element._api.reset();
            element._api.set({open:true});
            const input = element.shadowRoot.querySelector('[role=combobox]');
            input.value = 'No such action';
            input.dispatchEvent(new Event('input', {bubbles:true}));
          });
          await page.waitForFunction(() => {
            const root = document.querySelector('[data-id=glass-overlay-commands] sl-glass-extra').shadowRoot;
            const surface = root.querySelector('.go-morph');
            const panelHeight = root.querySelector('.go-panel').offsetHeight;
            return Math.abs(parseFloat(surface.style.height) - panelHeight) < 1.5;
          }).catch(async error => {
            console.error('Resize diagnostics', width, reducedMotion, await host.evaluate(element => {
              const root = element.shadowRoot, surface = root.querySelector('.go-morph'), panel = root.querySelector('.go-panel');
              return {target:surface.style.height, layout:panel.offsetHeight, visible:surface.getBoundingClientRect().height,
                state:element._api.state, animation:surface.getAnimations().map(a=>a.playState)};
            }));
            throw error;
          });
          await settle(host);
          assert.ok(await host.evaluate(element => {
            const root = element.shadowRoot;
            return Math.abs(root.querySelector('.go-morph').getBoundingClientRect().height - root.querySelector('.go-panel').getBoundingClientRect().height) < 1;
          }));
          runs++;
        }
      }
      for (const [kind, scenario] of resizeOnly ? [] : Object.entries(scenarios)) {
        if (projectOnly && kind !== 'modal') continue;
        const card = page.locator('[data-id=glass-overlay-' + kind + ']');
        await card.scrollIntoViewIfNeeded();
        const host = card.locator('sl-glass-extra');
        await host.locator('.go-morph').waitFor();
        for (const scene of oneScene ? ['pastel'] : ['pastel', 'night', 'mono']) {
          const label = (engine === chromium ? 'chromium' : 'firefox') + ' ' + width + ' ' + scene + ' ' + kind;
          await host.evaluate((element, scene) => {
            element._api.reset();
            element._api.setScene(scene);
          }, scene);
          await settle(host);
          await record(host);
          await host.locator('.go-launch').click();
          await verifyMotion(host, label + ' open', true);
          // Use the native close control so focus restoration is exercised too.
          await record(host);
          await host.locator('.go-header button').click();
          await verifyMotion(host, label + ' close', false);
          assert.ok(await host.locator('.go-launch').evaluate(button => button.getRootNode().activeElement === button), label + ' restores focus');
          if (scenario.action) {
            await host.locator('.go-launch').click();
            await settle(host);
            if (kind === 'modal') await host.getByRole('textbox', {name:'Project name'}).fill('Москва <literal> 😀');
            if (kind === 'sheet') await host.getByRole('radio', {name:'Mobile'}).click();
            if (kind === 'commands') {
              await host.getByRole('combobox').fill('collection');
              await settle(host);
            }
            if (kind === 'modal') {
              await host.evaluate(element => {
                const launch = element.shadowRoot.querySelector('.go-launch');
                element.projectPhases = [];
                const observer = new MutationObserver(() => {
                  element.projectPhases.push(launch.querySelector('.go-label').textContent);
                });
                observer.observe(launch, {childList:true, subtree:true});
                element.projectPhaseObserver = observer;
              });
            }
            await record(host);
            const action = kind === 'commands' ? host.getByRole('option',{name:scenario.action}) : host.getByRole('button',{name:scenario.action,exact:true});
            await action.click();
            assert.equal(await host.evaluate((element, key) => element._api.state[key], scenario.state), scenario.value);
            await verifyMotion(host, label + ' ' + scenario.action, false);
            const launch = host.locator(kind === 'confirm' ? '.go-undo' : '.go-launch');
            if (kind === 'modal') {
              await launch.getByText('Project created', {exact:true}).waitFor();
              assert.ok(await host.evaluate(element => {
                element.projectPhaseObserver.disconnect();
                return element.projectPhases.includes('Creating…') && element.projectPhases.at(-1) === 'Project created';
              }), label + ' shows Creating before Project created');
            }
            assert.equal(await launch.locator('.go-label').textContent(), scenario.result);
            if (kind === 'modal') {
              assert.equal(await host.locator('.go-feedback-caption').textContent(), 'Москва <literal> 😀');
              await launch.click();
              await settle(host);
              assert.ok(await host.getByRole('textbox', {name:'Project name'}).isVisible(), label + ' reopens without resetting');
            }
            if (kind === 'confirm') {
              await launch.click();
              assert.equal(await host.evaluate(element => element._api.state.archived), false);
            }
          }
          runs++;
        }
        await host.evaluate(element => element._api.reset());
        const jump = await host.evaluate(async element => {
          const surface = element.shadowRoot.querySelector('.go-morph');
          let max = 0;
          for (let i=0; i<8; i++) {
            const before = surface.getBoundingClientRect();
            element._api.set({open:i%2===0});
            const after = surface.getBoundingClientRect();
            max = Math.max(max, ...['x','y','width','height'].map(key => Math.abs(before[key]-after[key])));
            await new Promise(done => setTimeout(done, 35));
          }
          return max;
        });
        assert.ok(jump < 1, kind + ' reverses from the visible geometry, jump ' + jump);
        await page.emulateMedia({reducedMotion:'reduce'});
        await host.evaluate(element => element._api.set({open:true}));
        await host.locator('.go-morph[data-moving=false]').waitFor();
        assert.equal(await host.locator('.go-morph').evaluate(surface => surface.getAnimations().length), 0);
        if (kind === 'modal') {
          await host.getByRole('textbox', {name:'Project name'}).fill('Quiet confirmation');
          await host.getByRole('textbox', {name:'Project name'}).press('Enter');
          assert.equal(await host.locator('.go-launch .go-label').textContent(), 'Project created');
          assert.equal(await host.locator('.go-feedback-caption').textContent(), 'Quiet confirmation');
          assert.equal(await host.getByRole('status').textContent(), 'Project created in this preview');
        }
        await host.evaluate(element => element._api.reset());
        await page.emulateMedia({reducedMotion:'no-preference'});
      }
      assert.deepEqual(errors, []);
      await page.close();
      console.log((engine === chromium ? 'chromium' : 'firefox') + ' ' + width + ' connected overlay checks passed');
    }
  } finally {
    await browser.close();
  }
}
console.log(runs + ' connected overlay scenarios passed');
