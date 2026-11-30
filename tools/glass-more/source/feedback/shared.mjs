
const icons = {
  check:'<path d="m5 12 4.5 4.5L19 7"/>',
  close:'<path d="m7 7 10 10M17 7 7 17"/>',
  file:'<path d="M6 3h8l4 4v14H6ZM14 3v5h4M9 12h6M9 16h6"/>',
  alert:'<path d="M10.3 4.3 2.8 18a1.6 1.6 0 0 0 1.4 2.4h15.6a1.6 1.6 0 0 0 1.4-2.4L13.7 4.3a2 2 0 0 0-3.4 0ZM12 9v4m0 3h.01"/>',
  wifi:'<path d="M3 9a15 15 0 0 1 18 0M6 12a10 10 0 0 1 12 0M9 15a5 5 0 0 1 6 0M12 18h.01"/>',
  offline:'<path d="m4 4 16 16M8 6a15 15 0 0 1 13 3M3 9c1-.8 2-1.4 3-1.9M6 12a10 10 0 0 1 4-1.9m6 .5 2 1.4M9 15a5 5 0 0 1 5.8-.2M12 18h.01"/>',
  upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',
  sync:'<path d="M20 8a8 8 0 0 0-13-2L4 9m0-5v5h5m-5 7a8 8 0 0 0 13 2l3-3m0 5v-5h-5"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  tray:'<path d="M4 7h16l2 8v5H2v-5Zm-2 8h6l2 2h4l2-2h6"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m3 15 5-5 5 5 3-3 5 5M16 8h.01"/>'
};

export function feedback(root, options, kind, setup) {
  const {disabled: initialDisabled = false, onChange} = options;
  if (typeof initialDisabled !== 'boolean' || (onChange !== undefined && typeof onChange !== 'function')) {
    throw new TypeError('Expected boolean disabled and optional onChange function.');
  }
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)');
  const stage = root.querySelector('.go-stage');
  const live = root.querySelector('.go-status');
  const abort = new AbortController();
  const jobs = new Set();
  const animations = new Map();
  const controls = new Set();
  let alive = true;
  let disabled = initialDisabled;

  const node = (tag, className, text = '') => {
    const element = doc.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
  };
  const screen = node('div', 'gfb-workspace gfb-screen gfb-' + kind);
  stage.replaceChildren(screen);
  live?.classList.add('go-sr-only');

  function glyph(element, name) {
    if (element.dataset.glyph === name) return;
    element.dataset.glyph = name;
    element.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + icons[name] + '</svg>';
  }
  function badge(name) {
    const element = node('span', 'gfb-symbol');
    glyph(element, name);
    return element;
  }
  function button(label, style = '') {
    const element = node('button', 'gfb-control ' + style, label);
    element.type = 'button';
    controls.add(element);
    return element;
  }
  function iconButton(label, name) {
    const element = button('', 'gfb-icon-button');
    element.setAttribute('aria-label', label);
    glyph(element, name);
    return element;
  }
  function panel(...children) {
    const element = node('section', 'gfb-panel gl');
    element.append(...children);
    return element;
  }
  function heading(name, title, detail = '') {
    const icon = badge(name);
    const label = node('strong', 'gfb-heading', title);
    const note = node('span', 'gfb-secondary', detail);
    const text = node('span', 'gfb-copy');
    text.append(label, note);
    const row = node('div', 'gfb-row');
    row.append(icon, text);
    return {row, icon, label, note};
  }
  function after(ms, action) {
    const id = win.setTimeout(() => {
      jobs.delete(id);
      if (alive) action();
    }, ms);
    jobs.add(id);
    return id;
  }
  function cancel(id) {
    win.clearTimeout(id);
    jobs.delete(id);
  }
  function stop(element) {
    const previous = animations.get(element);
    if (!previous) return;
    animations.delete(element);
    previous.animation.cancel();
    previous.finish();
  }
  function effect(element, frames, timing = {}, finish = () => {}) {
    stop(element);
    if (reduced.matches) {
      finish();
      return;
    }
    const animation = element.animate(frames, {
      duration: 260, easing: 'cubic-bezier(.25,.72,.18,1)', fill: 'backwards', ...timing
    });
    const entry = {animation, finish};
    animations.set(element, entry);
    animation.onfinish = () => {
      if (animations.get(element) !== entry) return;
      animations.delete(element);
      finish();
    };
  }
  function animate(element, y = 5) {
    effect(element, [{opacity:.2, transform:'translateY(' + y + 'px)'}, {opacity:1, transform:'none'}]);
  }
  function swap(element, value, withMotion = true) {
    let current = element.querySelector(':scope>.gfb-live-text');
    if (!current) {
      current = node('span', 'gfb-live-text', element.textContent);
      element.replaceChildren(current);
      element.classList.add('gfb-swap');
    }
    if (!withMotion) stop(current);
    const old = element.querySelector(':scope>.gfb-text-exit');
    if (old && (!withMotion || current.textContent !== value)) stop(old);
    if (current.textContent === value) return;
    const prior = current.textContent;
    current.textContent = value;
    if (!withMotion || reduced.matches || !prior) return;
    const outgoing = node('span', 'gfb-text-exit', prior);
    outgoing.setAttribute('aria-hidden', 'true');
    element.append(outgoing);
    effect(outgoing, [{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-3px)'}],
      {duration:120}, () => outgoing.remove());
    effect(current, [{opacity:0,transform:'translateY(3px)'},{opacity:1,transform:'none'}],
      {duration:210,delay:75});
  }
  function swapGlyph(element, name, withMotion = true) {
    const outgoing = element.querySelector('svg:not(.gfb-glyph-exit)');
    const ghost = element.querySelector('.gfb-glyph-exit');
    if (ghost && (!withMotion || element.dataset.glyph !== name)) stop(ghost);
    if (element.dataset.glyph === name) {
      if (!withMotion && outgoing) stop(outgoing);
      return;
    }
    if (outgoing) stop(outgoing);
    glyph(element, name);
    if (!outgoing || !withMotion || reduced.matches) return;
    const incoming = element.querySelector('svg');
    outgoing.classList.add('gfb-glyph-exit');
    element.append(outgoing);
    effect(outgoing,[{opacity:1},{opacity:0}],{duration:120},() => outgoing.remove());
    effect(incoming,[{opacity:0},{opacity:1}],{duration:210,delay:75});
  }
  function draw(element) {
    const path = element.querySelector('path');
    if (!path || reduced.matches) return;
    path.setAttribute('pathLength','1');
    effect(path,[{strokeDasharray:'1',strokeDashoffset:'1'},{strokeDasharray:'1',strokeDashoffset:'0'}],{duration:360,delay:70});
  }
  function morph(definitions, variant = '') {
    const shell = panel();
    shell.classList.add('gfb-morph');
    if (variant) shell.classList.add(variant);
    const faces = definitions.map(({content}) => {
      const face = node('div','gfb-morph-face');
      face.append(content);
      shell.append(face);
      return face;
    });
    let index = -1;
    const dimensions = () => {
      const style = win.getComputedStyle(shell);
      return {width:style.width,height:style.height,borderRadius:style.borderRadius};
    };
    function show(next, withMotion = true) {
      if (next === index && withMotion) return;
      const outgoing = faces[index];
      const incoming = faces[next];
      const animateChange = !!outgoing && outgoing !== incoming && withMotion && !reduced.matches;
      const from = animateChange ? dimensions() : null;
      const oldOpacity = animateChange ? win.getComputedStyle(outgoing).opacity : '1';
      stop(shell);
      faces.forEach((face, i) => {
        stop(face);
        face.hidden = i !== next;
        face.inert = i !== next;
        face.removeAttribute('data-exiting');
        if (i === next) face.removeAttribute('aria-hidden');
        else face.setAttribute('aria-hidden','true');
      });
      index = next;
      shell.dataset.face = String(next);
      shell.style.width = 'min(100%, ' + definitions[next].width + 'px)';
      shell.style.borderRadius = definitions[next].radius + 'px';
      if (!animateChange) return;
      const to = dimensions();
      outgoing.hidden = false;
      outgoing.dataset.exiting = 'true';
      shell.dataset.moving = 'true';
      effect(shell,[from,to],{duration:455},()=>{
        delete shell.dataset.moving;
        outgoing.hidden = true;
        delete outgoing.dataset.exiting;
      });
      effect(outgoing,[{opacity:oldOpacity,transform:'none'},{opacity:0,transform:'translateY(-6px)'}],{duration:120});
      effect(incoming,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:275,delay:120});
    }
    return {shell,show};
  }
  function announce(text) { if (live) live.textContent = text; }
  function emit() {
    const detail = read();
    onChange?.(structuredClone(detail));
    if (alive) root.dispatchEvent(new CustomEvent('sl-feedback-change', {bubbles:true, composed:true, detail}));
  }
  const ui = {
    node, screen, button, iconButton, panel, heading, glyph, badge, after, cancel, animate, effect, stop, swap, swapGlyph, draw, morph, announce, emit, reduced,
    on: (el, event, action) => el.addEventListener(event, action, {signal:abort.signal})
  };
  const scenario = setup(ui);
  const read = () => ({kind, disabled, ...scenario.state()});
  function paintDisabled() {
    for (const control of controls) control.disabled = disabled;
    scenario.disabled?.(disabled);
  }
  function stopAnimations() {
    for (const element of [...animations.keys()]) stop(element);
  }
  function reset() {
    for (const id of jobs) win.clearTimeout(id);
    jobs.clear();
    stopAnimations();
    disabled = initialDisabled;
    scenario.reset();
    paintDisabled();
    announce('');
  }
  ui.on(reduced, 'change', () => { if (reduced.matches) stopAnimations(); });
  reset();
  return {
    get state() { return read(); },
    set(patch) {
      if (!alive || !patch || typeof patch !== 'object' || Array.isArray(patch) ||
          Object.keys(patch).some(key => key !== 'disabled') ||
          typeof patch.disabled !== 'boolean' || patch.disabled === disabled) return false;
      disabled = patch.disabled;
      paintDisabled();
      emit();
      return true;
    },
    reset() { if (alive) reset(); },
    destroy() {
      if (!alive) return;
      alive = false;
      reset();
      abort.abort();
      stage.replaceChildren();
    }
  };
}
