import {mountHeader,goCatalog,goDocs} from './site-shell/shell.mjs';
mountHeader();
const calm=matchMedia('(prefers-reduced-motion:reduce)');
// Compact versions of the actual catalogue previews are optional at phone widths.
const floatsHidden = matchMedia('(max-width:560px)');
const floatingCleanups = [];
let leavingPage = false;

async function mountFloatingPreviews() {
  if (floatsHidden.matches) return;
  floatsHidden.removeEventListener('change', mountFloatingPreviews);

  const layout = new CSSStyleSheet();
  layout.replaceSync(`
    .tile {
      height: 100%; min-height: 0; overflow: visible; contain: none; isolation: auto;
      background: transparent; --g: rgb(248 247 255 / .82);
    }
    .blobs { display: none; }
    .gt-stage { height: 100%; min-height: 0; padding: 0; }
    .gt-status { width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    .mx, .gt-shell {
      pointer-events: auto;
      box-shadow: var(--edge), 0 12px 26px rgb(48 39 85 / .18), 0 1px 4px rgb(35 33 54 / .1) !important;
    }
  `);

  const demos = [
    { host: '#f1', id: 'glass-toggle-wifi', registry: 'SLGlassToggles', options: { initial: true } },
    { host: '#f2', id: 'glass-generate', registry: 'SLGlassMore' }
  ];
  await Promise.allSettled(demos.map(async ({ host, id, registry, options }) => {
    const element = document.querySelector(host);
    const assetBase = new URL('./packages/' + id + '/', import.meta.url);
    await import(new URL('buttons.js', assetBase).href);
    if (leavingPage) return;
    const controller = globalThis[registry][id].mountPreview(element, { ...options, assetBase, controls: false });
    element.shadowRoot.adoptedStyleSheets = [...element.shadowRoot.adoptedStyleSheets, layout];
    const morph = element.shadowRoot.querySelector('.mx');
    let focusObserver;
    if (morph) {
      const layers = [...morph.querySelectorAll(':scope > .ly')];
      morph.tabIndex = -1;
      morph.setAttribute('role', 'group');
      morph.setAttribute('aria-label', 'Generate preview');

      const syncFocus = () => {
        const active = layers.find(layer => layer.classList.contains('on'));
        if (!active) return;
        const focused = element.shadowRoot.activeElement;
        for (const layer of layers) {
          layer.inert = layer !== active;
          layer.setAttribute('aria-hidden', String(layer.inert));
        }
        if (focused && morph.contains(focused) && !active.contains(focused)) {
          (active.querySelector('button') || morph).focus({ preventScroll: true });
        }
      };
      syncFocus();
      focusObserver = new MutationObserver(syncFocus);
      focusObserver.observe(morph, { attributeFilter: ['data-s'] });
    }

    floatingCleanups.push(() => {
      focusObserver?.disconnect();
      controller.destroy();
    });
  }));
}

floatsHidden.addEventListener('change', mountFloatingPreviews);
void mountFloatingPreviews();
addEventListener('pagehide', event => {
  if (event.persisted) return;
  leavingPage = true;
  floatsHidden.removeEventListener('change', mountFloatingPreviews);
  for (const cleanup of floatingCleanups) cleanup();
});

// Browse components zooms the page away and opens the catalog on the section shown in the window, with its entrance.
// Ctrl/Cmd-click and the middle button keep their usual behaviour.
const win=document.getElementById('shot');
document.querySelector('.split a[href="./docs/"]').addEventListener('click',goDocs);document.getElementById('browse').addEventListener('click',goCatalog);win.addEventListener('click',goCatalog);
// Coming back with the browser's Back button shows the page as it was.
addEventListener('pageshow',e=>{if(e.persisted)document.documentElement.classList.remove('going')});
// The floating components drift a few pixels against the pointer. Flat movement only, so they never blur.
const floats=[...document.querySelectorAll('.float')];let tRaf=0,lastE=null;
addEventListener('pointermove',e=>{if(floatsHidden.matches||calm.matches||e.pointerType==='touch')return;lastE=e;if(tRaf)return;tRaf=requestAnimationFrame(()=>{tRaf=0;const dx=lastE.clientX/innerWidth-.5,dy=lastE.clientY/innerHeight-.5;floats.forEach((f,i)=>{const k=i?-1:1;f.style.setProperty('--px',(dx*14*k).toFixed(1)+'px');f.style.setProperty('--py',(dy*10*k).toFixed(1)+'px')})})},{passive:true});
import('./site-shell/dots.mjs').then(m=>m.mountDots(document.getElementById('field')));
