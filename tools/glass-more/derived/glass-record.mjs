import {createLegacyScope} from '../legacy-scope.mjs';
// SL UI Library · Glass · Record
// mount(tile, scene) wires one Glass button inside its tile.
// scene: 'pastel' | 'vivid' | 'night' | 'mono' | '#hex' | { stops: ['#hex', '#hex', '#hex'], solid: false }
export function mount(hostRoot, scene = 'pastel') {
 const scope=createLegacyScope(hostRoot),{root,document,addEventListener,setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame}=scope;

  const $ = (s, r = root) => r.querySelector(s);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function shell(id) {
    const el = root.querySelector('#' + id);
    const set = k => {
      el.dataset.s = k;
      el.querySelectorAll(':scope>.ly').forEach(l => l.classList.toggle('on', l.dataset.k === k));
      el.style.width = $(`:scope>.ly[data-k="${k}"]`, el).offsetWidth + 'px';
      const t = el.closest('.tile'); t.classList.add('busy'); clearTimeout(t._b); t._b = setTimeout(() => t.classList.remove('busy'), 750);
    };
    set('a'); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('ready')));
    return { el, set, get s() { return el.dataset.s; } };
  }
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

  // pointer light
  root.addEventListener('pointermove', e => {
    const m = e.target.closest('.mx'); if (!m) return;
    const r = m.getBoundingClientRect(), l = $(':scope>.lit', m);
    l.style.setProperty('--mx', e.clientX - r.left + 'px'); l.style.setProperty('--my', e.clientY - r.top + 'px');
  });

  // Record
  const rec = shell('rec'); let recStart = 0, recTimer;
  const wave = $('#wave');
  for (let i = 0; i < 14; i++) { const b = document.createElement('i'); b.style.setProperty('--d', (.28 + (i * 37 % 23) / 60) + 's'); b.style.setProperty('--h', (.35 + (i * 53 % 17) / 26).toFixed(2)); b.style.animationDelay = -(i * .07) + 's'; wave.appendChild(b); }
  rec.el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (rec.s === 'a') { rec.set('b'); recStart = performance.now(); recTimer = setInterval(() => $('#recT').textContent = fmt((performance.now() - recStart) / 1000), 250); }
    else if (rec.s === 'b') { clearInterval(recTimer); $('#recLen').textContent = fmt(Math.max(1, (performance.now() - recStart) / 1000)); rec.set('c'); }
    else { $('#recT').textContent = '0:00'; rec.set('a'); }
  });

  // press feedback on the whole shell
  root.addEventListener('pointerdown', e => { const t = e.target.closest('.ly.on>.tx'); if (t) t.closest('.mx').classList.add('press'); });
  const unpress = () => document.querySelectorAll('.mx.press').forEach(m => m.classList.remove('press'));
  addEventListener('pointerup', unpress); addEventListener('pointercancel', unpress);

  const hex2rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const rgb2hsl = ([r, g, b]) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; if (mx === mn) return [0, 0, l];
    const dd = mx - mn, s = l > .5 ? dd / (2 - mx - mn) : dd / (mx + mn); let h = mx === r ? (g - b) / dd + (g < b ? 6 : 0) : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4; return [h * 60, s, l]; };
  const hsl = (h, s, l) => `hsl(${(h + 360) % 360} ${Math.round(s * 100)}% ${Math.round(l * 100)}%)`;
  function customScene(tile, hex) {
    const [r, g, b] = hex2rgb(hex), [h, s, l] = rgb2hsl([r, g, b]);
    const lum = .2126 * r + .7152 * g + .0722 * b, dark = lum < .4;
    const sat = Math.max(.45, s);
    tile.style.setProperty('--c1', hex);
    tile.style.setProperty('--c2', hsl(h + 38, sat, dark ? Math.max(.35, l) : Math.min(.72, l + .08)));
    tile.style.setProperty('--c3', hsl(h - 38, sat, dark ? Math.max(.3, l - .05) : Math.min(.78, l + .14)));
    tile.style.setProperty('--tile', dark ? hsl(h, .3, .08) : hsl(h, .5, .93));
    tile.dataset.tone = dark ? 'dark' : 'light';
  }
  function setScene(tile, name) {
    tile.dataset.scene = name;
    if (name !== 'custom') { ['--c1', '--c2', '--c3', '--tile'].forEach(v => tile.style.removeProperty(v)); tile.dataset.tone = name === 'night' ? 'dark' : 'light'; }
    tile.querySelectorAll('.palette-swatch').forEach(b => b.setAttribute('aria-pressed', b.dataset.palette === name));
  }
  root.addEventListener('pointerenter', () => root.classList.add('live'));
  root.addEventListener('pointerleave', () => root.classList.remove('live'));
  // your own gradient: three colours drift under the glass; solid: one flat colour
  function customStops(tile, stops, solid) {
    const lum = h => { const [r, g, b] = hex2rgb(h); return .2126 * r + .7152 * g + .0722 * b; };
    const a = stops[0], b = stops[1] || a, c = stops[2] || a;
    const [h] = rgb2hsl(hex2rgb(a));
    const dark = solid ? lum(a) < .45 : (lum(a) + lum(b) + lum(c)) / 3 < .4;
    // Solid has one active colour; the catalog retains the other stops for returning to Gradient.
    tile.style.setProperty('--c1', a); tile.style.setProperty('--c2', solid ? a : b); tile.style.setProperty('--c3', solid ? a : c);
    tile.style.setProperty('--tile', solid ? a : dark ? hsl(h, .3, .08) : hsl(h, .45, .94));
    tile.dataset.solid = solid ? '1' : '';
    tile.dataset.tone = dark ? 'dark' : 'light';
  }
  const api = { setScene(value) {
    if (value && typeof value === 'object') { customStops(root, value.stops, !!value.solid); setScene(root, 'custom'); }
    else if (/^#[0-9a-f]{6}$/i.test(value)) { root.dataset.solid = ''; customScene(root, value); setScene(root, 'custom'); }
    else { root.dataset.solid = ''; setScene(root, value); }
  } };
  api.setScene(scene);
  api.destroy=()=>scope.destroy(); return api;
}
