import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve,join} from 'node:path';

const lab=resolve(import.meta.dirname,'../../../../site-local');
process.env.PLAYWRIGHT_BROWSERS_PATH=join(lab,'.local/glass-motion-qa/browsers');
const {chromium,firefox}=createRequire(join(lab,'.local/glass-motion-qa/package.json'))('playwright');
const category='http://127.0.0.1:4321/catalog/?cat=feedback&coll=glass';
const morphs={
  'empty-state':['Add view','Remove saved view'],
  'undo-snackbar':['Remove','Undo'],
  'status-banner':['Dismiss maintenance notice','Show notice']
};
const topics={
  'inline-validation':['Check name','.gfb-message'],
  'connection-status':['Go offline','.gfb-row'],
  'upload-progress':['Start upload','.gfb-meter'],
  'autosave-status':['Edit draft','.gfb-pill'],
  'skeleton-loading':['Reload summary','.gfb-slot'],
  'retry-panel':['Try again','.gfb-row']
};
async function demo(page,kind) {
  const card=page.locator('[data-id=glass-feedback-'+kind+']');
  await card.scrollIntoViewIfNeeded();
  const host=card.locator('sl-glass-extra');
  await host.locator('.gfb-workspace').waitFor();
  await host.evaluate(el=>el._api.reset());
  return host;
}
async function capture(host,labels,scene) {
  return host.evaluate(async (el,{labels,scene})=>{
    const root=el.shadowRoot;
    el._api.reset();
    el._api.setScene(scene);
    const shell=root.querySelector('.gfb-morph');
    const liveFace=()=>shell.querySelector('.gfb-morph-face:not([hidden]):not([data-exiting])');
    const trigger=label=>[...liveFace().querySelectorAll('button')].find(b=>(b.getAttribute('aria-label')||b.textContent)===label);
    const box=()=>{
      const r=shell.getBoundingClientRect(),style=getComputedStyle(shell),out=shell.querySelector('[data-exiting]');
      return {width:r.width,height:r.height,radius:parseFloat(style.borderRadius),opacity:+style.opacity,
        backdrop:style.backdropFilter,moving:shell.dataset.moving==='true',leaving:out?+getComputedStyle(out).opacity:0,
        tint:style.backgroundColor,focus:liveFace().contains(root.activeElement)};
    };
    const frame=()=>new Promise(requestAnimationFrame);
    async function move(label) {
      const initial=box();
      trigger(label).click();
      const keyframes=shell.getAnimations().flatMap(a=>a.effect.getKeyframes());
      const samples=[];
      const start=performance.now();
      do{
        await frame();
        samples.push(box());
      }while(shell.dataset.moving==='true'&&performance.now()-start<1300);
      await frame();
      return {initial,samples,end:box(),keyframes};
    }
    const forward=await move(labels[0]), reverse=await move(labels[1]);
    trigger(labels[0]).click();
    const started=performance.now();
    do{await frame()}while(performance.now()-started<95);
    const before=box();
    trigger(labels[1]).click();
    const after=box();
    const jump=Math.max(Math.abs(before.width-after.width),Math.abs(before.height-after.height));
    el._api.reset();
    return {forward,reverse,jump,remaining:root.querySelector('.gfb-workspace').getAnimations({subtree:true}).length};
  },{labels,scene});
}
function verifyMotion(flow,label) {
  const {initial,end,samples,keyframes}=flow;
  assert.ok(Math.max(Math.abs(initial.width-end.width),Math.abs(initial.height-end.height),Math.abs(initial.radius-end.radius))>4,label+' changes silhouette');
  assert.ok(keyframes.length>=2 && keyframes.some(frame=>frame.width&&frame.height),label+' animates the glass shell');
  assert.ok(samples.some(frame=>frame.moving&&['width','height','radius'].some(key=>
    Math.abs(frame[key]-initial[key])>1 && Math.abs(frame[key]-end[key])>1)),label+' has intermediate bounds');
  assert.ok(samples.every(frame=>frame.opacity===1&&frame.tint!=='rgba(0, 0, 0, 0)'),label+' keeps glass visible');
  assert.ok(samples.filter(frame=>frame.moving).every(frame=>frame.backdrop==='none'),label+' avoids blur during resize');
  assert.ok(end.backdrop.includes('14px') && end.focus,label+' settles glass and keyboard focus');
}
const quick=process.argv.includes('--quick');
for (const engine of quick?[chromium]:[chromium,firefox]) {
  const b=await engine.launch({headless:true,...(engine===chromium?{channel:'chrome'}:{})});
  try {
    for(const width of quick?[320]:[320,800,1440]){
      const page=await b.newPage({viewport:{width,height:900}});
      const errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      await page.goto(category,{waitUntil:'domcontentloaded'});
      for(const [kind,labels] of Object.entries(morphs)){
        const host=await demo(page,kind);
        const result=await capture(host,labels,width===800?'night':'pastel');
        verifyMotion(result.forward,kind+' add');
        verifyMotion(result.reverse,kind+' return');
        assert.ok(result.jump<2,kind+' rapid reversal jump '+result.jump);
        assert.equal(result.remaining,0,kind+' reset cancels effects');
      }
      for(const [kind,[label,selector]] of Object.entries(topics)){
        const host=await demo(page,kind);
        const record=await host.evaluate((el,{label,selector})=>{
          const root=el.shadowRoot;
          const trigger=[...root.querySelectorAll('button')].find(b=>(b.getAttribute('aria-label')||b.textContent)===label);
          trigger.click();
          return [...root.querySelectorAll(selector)].flatMap(node=>node.getAnimations({subtree:true}))
            .flatMap(animation=>animation.effect.getKeyframes());
        },{label,selector});
        assert.ok(record.some(frame=>frame.transform!==undefined||frame.strokeDashoffset!==undefined),kind+' meaningful animation');
      }
      await page.emulateMedia({reducedMotion:'reduce'});
      for(const [kind,labels] of Object.entries(morphs)){
        const host=await demo(page,kind);
        await host.getByRole('button',{name:labels[0],exact:true}).press('Enter');
        assert.ok(await host.getByRole('button',{name:labels[1],exact:true}).isVisible());
        assert.equal(await host.locator('.gfb-morph').evaluate(e=>e.getAnimations({subtree:true}).length),0);
      }
      assert.deepEqual(errors,[]);
      await page.close();
      console.log((engine===chromium?'Chrome':'Firefox')+' '+width+' all nine motion scenarios passed');
    }
  }finally{
    await b.close();
  }
}
