(() => {
  // ../glass-presentation.mjs
  var presentationCSS = `
@media(forced-colors:none){::selection{background:#dce4ed;color:#2e3b49;text-shadow:none}}
.bead.dark:not(:disabled):is(:hover,:focus-visible){background:var(--inv-h);color:var(--inv-ink)}
.bead.dark:focus-visible{outline-color:var(--inv-ink)}
:host([data-fill-preview]){height:100%}
:host([data-fill-preview]) .tile{height:var(--sl-glass-preview-height)!important;min-height:var(--sl-glass-preview-height)!important}
:host([data-fill-preview]) :is(.gi-stage,.gt-stage,.gc-stage,.gs-stage,.gm-stage,.gn-stage,.go-stage){height:100%!important;min-height:100%!important}
`;

  // host.mjs
  var instances = /* @__PURE__ */ new WeakMap();
  var sheets = /* @__PURE__ */ new WeakMap();
  function createHost(spec, mountController) {
    const { css, attachScene: attachScene2, paletteCSS: paletteCSS2, mountControls: mountControls2, stage, kind, family, markup } = spec;
    function mount2(host, options = {}, demo = false) {
      instances.get(host)?.destroy();
      const doc = host.ownerDocument, root = host.shadowRoot || host.attachShadow({ mode: "open" }), text = options.cssText || css;
      let cache = sheets.get(doc);
      if (!cache) {
        cache = /* @__PURE__ */ new Map();
        sheets.set(doc, cache);
      }
      let sheet = cache.get(text);
      if (!sheet) {
        sheet = new CSSStyleSheet();
        sheet.replaceSync(text);
        cache.set(text, sheet);
        if (cache.size > 20) cache.delete(cache.keys().next().value);
      }
      const core = family === "buttons" ? markup : '<div class="blobs" aria-hidden="true"><i></i><i></i><i></i></div><div class="' + stage + '-stage"></div><p class="' + stage + '-status" role="status" aria-live="polite"></p>';
      root.innerHTML = '<div class="tile" data-kind="' + kind + '" data-scene="pastel">' + core + "</div>";
      const extra = new CSSStyleSheet();
      extra.replaceSync(presentationCSS + ":host{display:block;width:100%;min-width:0}" + (options.catalog ? ".tile{border-radius:0}" : "") + (family === "buttons" ? '.tile{position:relative;height:340px;font:500 15px/1.4 "Instrument Sans",sans-serif}.palette-host{position:absolute;inset:0;pointer-events:none;z-index:20}' : "") + (!demo ? ".tile{min-height:0;contain:layout style;overflow:visible;background:transparent}.blobs{display:none}." + stage + "-stage{min-height:0;padding:0}" : ""));
      root.adoptedStyleSheets = [sheet, extra];
      const tile = root.querySelector(".tile"), assetBase = options.assetBase || new URL("./", doc.baseURI);
      if (![...doc.fonts].some((face) => face.family.replaceAll('"', "").replaceAll("'", "") === "Instrument Sans")) {
        const face = new FontFace("Instrument Sans", `url("${options.fontAssets?.["instrument-sans-variable.woff2"] || new URL("instrument-sans-variable.woff2", assetBase).href}")`, { weight: "400 700", display: "swap" });
        doc.fonts.add(face);
        face.load().catch(() => {
        });
      }
      const config = { ...options };
      for (const key of ["assetBase", "fontAssets", "cssText", "catalog", "onSceneChange", "scene", "controls"]) delete config[key];
      let controller = mountController(tile, config), currentScene = options.scene || "pastel", disposed = false, release = () => {
      }, paletteHost;
      const scene = attachScene2(tile), boundary = new AbortController();
      scene.setScene(currentScene);
      root.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && event.defaultPrevented) event.stopPropagation();
      }, { signal: boundary.signal });
      const setScene = (value, notify = true) => {
        if (disposed) return;
        scene.setScene(value);
        currentScene = structuredClone(value);
        if (notify) options.onSceneChange?.(structuredClone(currentScene));
        else release.setScene?.(currentScene);
      };
      const reset = () => {
        if (disposed) return;
        if (controller.reset) controller.reset();
        else {
          controller.destroy?.();
          tile.innerHTML = core;
          if (paletteHost) tile.append(paletteHost);
          tile.classList.remove("busy");
          controller = mountController(tile, config);
          scene.setScene(currentScene);
        }
      };
      if (options.controls ?? demo) {
        paletteHost = doc.createElement("div");
        paletteHost.className = "palette-host";
        tile.append(paletteHost);
        const palette = paletteHost.attachShadow({ mode: "open" }), ps = new CSSStyleSheet();
        ps.replaceSync(paletteCSS2 + presentationCSS);
        palette.adoptedStyleSheets = [ps];
        release = mountControls2(palette, paletteHost, setScene, reset, currentScene);
      }
      if (family === "buttons") void doc.fonts.ready.then(() => {
        if (disposed) return;
        const shell = tile.querySelector(".mx"), layer = shell?.querySelector(":scope>.ly.on");
        if (layer) shell.style.width = layer.offsetWidth + "px";
      });
      const api = { get state() {
        return structuredClone(controller.state ?? { view: tile.querySelector(".mx")?.dataset.s || "a" });
      }, get scene() {
        return structuredClone(currentScene);
      }, reset, setScene, set: (...args) => controller.set?.(...args), setPlaying: (...args) => controller.setPlaying?.(...args), destroy() {
        if (disposed) return;
        disposed = true;
        boundary.abort();
        release();
        scene.destroy();
        controller.destroy?.();
        root.replaceChildren();
        instances.delete(host);
      } };
      instances.set(host, api);
      return api;
    }
    return { mount: (host, options) => mount2(host, options, false), mountPreview: (host, options) => mount2(host, options, true) };
  }

  // source/navigation/shared.mjs
  var mounted = /* @__PURE__ */ new WeakMap();
  var serial = 0;
  var paths = { home: '<path d="m3 10 9-7 9 7v10H3Z M9 20v-7h6v7"/>', library: '<rect x="4" y="3" width="6" height="18" rx="2"/><path d="m13 4 5-1 3 17-5 1Z"/>', saved: '<path d="M6 3h12v18l-6-4-6 4Z"/>', left: '<path d="m14 5-7 7 7 7"/>', right: '<path d="m10 5 7 7-7 7"/>', folder: '<path d="M3 7V5h7l3 3h8v12H3Z"/>', file: '<path d="M6 3h8l4 4v14H6Z M14 3v5h4"/>', collapse: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16m7-7-3-3 3-3"/>', check: '<path d="m5 12 4 4 10-10"/>', grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>' };
  var icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.file}</svg>`;
  function frame(root, kind, options = {}) {
    if (options.onChange !== void 0 && typeof options.onChange !== "function") throw TypeError("onChange must be a function.");
    if (options.labels !== void 0 && (!Array.isArray(options.labels) || options.labels.length !== 3 || options.labels.some((x) => typeof x !== "string"))) throw TypeError("labels must contain three strings.");
    mounted.get(root)?.destroy();
    const doc = root.ownerDocument, win = doc.defaultView, abort = new AbortController(), disposers = [];
    let alive = true;
    const stage = root.querySelector(".gn-stage");
    stage.replaceChildren();
    const media = win.matchMedia("(prefers-reduced-motion: reduce)");
    const ui = { root, doc, win, stage, kind, media, id: "gn-" + ++serial, options, get alive() {
      return alive;
    }, node(tag, cls, text = "") {
      const e = doc.createElement(tag);
      e.className = cls;
      e.textContent = text;
      return e;
    }, on(el, type, fn, extra = {}) {
      el.addEventListener(type, fn, { ...extra, signal: abort.signal });
    }, dispose(fn) {
      disposers.push(fn);
    }, status(text) {
      root.querySelector(".gn-status").textContent = text;
    }, emit(state) {
      const detail = { kind, ...structuredClone(state) };
      options.onChange?.(structuredClone(detail));
      root.dispatchEvent(new CustomEvent("sl-navigation-change", { bubbles: true, composed: true, detail }));
    }, reveal(element, direction = 1) {
      const running = element.getAnimations(), style = win.getComputedStyle(element), opacity = running.length ? Number(style.opacity) : 0.4, transform = running.length ? style.transform : `translateX(${direction * 5}px)`;
      for (const a of running) a.cancel();
      if (!media.matches) element.animate([{ opacity, transform }, { opacity: 1, transform: "translateX(0)" }], { duration: 240, easing: "cubic-bezier(.3,.7,.2,1)" });
    }, destroy() {
      if (!alive) return;
      alive = false;
      abort.abort();
      for (const fn of disposers) fn();
      for (const a of root.getAnimations({ subtree: true })) a.cancel();
      mounted.delete(root);
    } };
    ui.on(media, "change", () => {
      if (media.matches) for (const a of root.getAnimations({ subtree: true })) a.cancel();
    });
    mounted.set(root, ui);
    return ui;
  }
  function surface(ui, cls = "") {
    const el = ui.node("div", "gn-shell gl " + cls), light = ui.node("span", "lit");
    light.setAttribute("aria-hidden", "true");
    el.append(light);
    return el;
  }
  function button(ui, label, { graphic, cls = "", text = true } = {}) {
    const b = ui.node("button", "gn-button " + cls);
    b.type = "button";
    if (graphic) {
      const i = ui.node("span", "gn-icon");
      i.innerHTML = icon(graphic);
      b.append(i);
    }
    if (text) b.append(ui.node("span", "gn-label", label));
    else b.setAttribute("aria-label", label);
    return b;
  }
  function content(ui, parent, title, description) {
    const wrap = ui.node("div", "gn-content"), strong = ui.node("strong", "gn-title", title), p = ui.node("p", "gn-description", description);
    wrap.append(strong, p);
    parent.append(wrap);
    return { wrap, strong, p };
  }
  function selectGroup(ui, container, buttons, onSelect, { tabs = false, vertical = false, indicator = true } = {}) {
    const plate = ui.node("span", "gn-active");
    plate.setAttribute("aria-hidden", "true");
    if (indicator) container.prepend(plate);
    let index = 0, ready = false;
    const measure = () => {
      if (!ui.alive || !indicator) return;
      const e = buttons[index];
      if (!e?.isConnected) return;
      const b = e.getBoundingClientRect(), c = container.getBoundingClientRect(), style = ui.win.getComputedStyle(e), parentStyle = ui.win.getComputedStyle(container), scales = style.scale === "none" ? [1, 1] : style.scale.split(" ").map(Number), sx = scales[0] || 1, sy = scales[1] || sx, cx = c.width / parseFloat(parentStyle.width) || 1, cy = c.height / parseFloat(parentStyle.height) || 1, width = b.width / sx / cx, height = b.height / sy / cy, left = (b.left - c.left) / cx - width * (1 - sx) / 2, top = (b.top - c.top) / cy - height * (1 - sy) / 2;
      plate.style.width = width + "px";
      plate.style.height = height + "px";
      plate.style.transform = `translate(${left}px,${top}px)`;
      if (!ready) {
        container.dataset.ready = "false";
        void plate.offsetWidth;
        ready = true;
        container.dataset.ready = "true";
      }
    };
    const paint = (next) => {
      index = next;
      buttons.forEach((b, i) => {
        b.dataset.current = String(i === index);
        b.tabIndex = i === index ? 0 : -1;
        if (tabs) b.setAttribute("aria-selected", String(i === index));
        else if (i === index) b.setAttribute("aria-current", "page");
        else b.removeAttribute("aria-current");
      });
      measure();
    };
    buttons.forEach((b, i) => ui.on(b, "click", () => onSelect(i)));
    ui.on(container, "keydown", (event) => {
      const at = buttons.indexOf(rootActive(ui.root));
      if (at < 0) return;
      let next;
      if (event.key === (vertical ? "ArrowDown" : "ArrowRight")) next = (at + 1) % buttons.length;
      else if (event.key === (vertical ? "ArrowUp" : "ArrowLeft")) next = (at - 1 + buttons.length) % buttons.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = buttons.length - 1;
      if (next !== void 0) {
        event.preventDefault();
        buttons[next].focus({ preventScroll: true });
        onSelect(next);
      }
    });
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    buttons.forEach((b) => observer.observe(b));
    ui.dispose(() => observer.disconnect());
    void ui.doc.fonts.ready.then(() => {
      if (ui.alive) measure();
    });
    return { paint, measure };
  }
  var rootActive = (root) => root.getRootNode().activeElement;
  function finish(ui, { reset, state, set }) {
    reset();
    return { get state() {
      return structuredClone(state());
    }, set(value) {
      return ui.alive ? set(value) : false;
    }, reset() {
      if (!ui.alive) return;
      for (const a of ui.root.getAnimations({ subtree: true })) a.cancel();
      reset();
    }, destroy() {
      ui.destroy();
    } };
  }

  // source/navigation/models.mjs
  var validIndex = (value, length) => Number.isInteger(value) && value >= 0 && value < length;

  // source/navigation/sidebar.mjs
  function mount(root, options = {}) {
    const ui = frame(root, "sidebar", options), labels = options.labels || ["Home", "Projects", "Saved"], shell = surface(ui, "gn-sidebar"), rail = ui.node("div", "gn-sidebar-rail"), toggle = button(ui, "Collapse sidebar", { graphic: "collapse", cls: "gn-icon-only gn-sidebar-toggle", text: false }), nav = ui.node("nav", "gn-sidebar-nav");
    nav.id = ui.id + "-destinations";
    nav.setAttribute("aria-label", "Sidebar destinations");
    toggle.setAttribute("aria-controls", nav.id);
    const buttons = labels.map((name, i) => {
      const b = button(ui, name, { graphic: ["home", "library", "saved"][i] });
      b.setAttribute("aria-label", name);
      return b;
    });
    nav.append(...buttons);
    rail.append(toggle, nav);
    const main = ui.node("div", "gn-sidebar-main"), c = content(ui, main, "", ""), motif = ui.node("div", "gn-folder-motif");
    motif.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 4; i++) motif.append(ui.node("span", ""));
    main.append(motif);
    shell.append(rail, main);
    ui.stage.append(shell);
    let selected = 0, collapsed = false;
    const group = selectGroup(ui, nav, buttons, (i) => set(i), { vertical: true });
    function paint() {
      shell.dataset.collapsed = String(collapsed);
      toggle.setAttribute("aria-expanded", String(!collapsed));
      toggle.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar");
      group.paint(selected);
      c.strong.textContent = labels[selected];
      c.p.textContent = ["Your workspace at a glance.", "Four projects in progress.", "Three pinned favourites."][selected];
      ui.status(collapsed ? "Compact rail · same destinations" : "Expand or collapse the navigation");
    }
    ui.on(toggle, "click", () => {
      collapsed = !collapsed;
      paint();
      ui.emit({ selected, collapsed });
    });
    function set(i) {
      if (!validIndex(i, 3) || i === selected) return false;
      selected = i;
      paint();
      ui.reveal(c.wrap);
      ui.emit({ selected, collapsed });
      return true;
    }
    return finish(ui, { state: () => ({ selected, collapsed }), set, reset() {
      selected = 0;
      collapsed = false;
      paint();
    } });
  }

  // source/navigation/scene.mjs
  var rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  var hsl = ([r, g, b]) => {
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
    if (!d) return [0, 0, l];
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    return [(max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60, s, l];
  };
  var hue = (h, s, l) => `hsl(${(h + 360) % 360} ${Math.round(s * 100)}% ${Math.round(l * 100)}%)`;
  var lum = (hex) => rgb(hex).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  var valid = (value) => /^#[0-9a-f]{6}$/i.test(value);
  function attachScene(tile, initial = "pastel") {
    const off = new AbortController(), on = (target, type, fn) => target.addEventListener(type, fn, { signal: off.signal });
    let busyTimer;
    try {
      CSS.registerProperty({ name: "--c", syntax: "<color>", inherits: true, initialValue: "transparent" });
    } catch {
    }
    function setScene(value) {
      if (value && typeof value === "object") {
        if (!Array.isArray(value.stops) || !value.stops.length || !value.stops.every(valid)) throw new TypeError("Scene stops must be HEX colours.");
        const [a, b = a, c = a] = value.stops, solid = !!value.solid, [h] = hsl(rgb(a));
        const dark = solid ? lum(a) < 0.45 : (lum(a) + lum(b) + lum(c)) / 3 < 0.4;
        tile.style.setProperty("--c1", a);
        tile.style.setProperty("--c2", solid ? a : b);
        tile.style.setProperty("--c3", solid ? a : c);
        tile.style.setProperty("--tile", solid ? a : dark ? hue(h, 0.3, 0.08) : hue(h, 0.45, 0.94));
        tile.dataset.scene = "custom";
        tile.dataset.solid = solid ? "1" : "";
        tile.dataset.tone = dark ? "dark" : "light";
      } else if (valid(value)) {
        const [h, s, l] = hsl(rgb(value)), dark = lum(value) < 0.4, sat = Math.max(0.45, s);
        tile.style.setProperty("--c1", value);
        tile.style.setProperty("--c2", hue(h + 38, sat, dark ? Math.max(0.35, l) : Math.min(0.72, l + 0.08)));
        tile.style.setProperty("--c3", hue(h - 38, sat, dark ? Math.max(0.3, l - 0.05) : Math.min(0.78, l + 0.14)));
        tile.style.setProperty("--tile", dark ? hue(h, 0.3, 0.08) : hue(h, 0.5, 0.93));
        tile.dataset.scene = "custom";
        tile.dataset.solid = "";
        tile.dataset.tone = dark ? "dark" : "light";
      } else {
        if (!["pastel", "night", "mono", "vivid"].includes(value)) throw new TypeError("Unknown Glass scene.");
        for (const token of ["--c1", "--c2", "--c3", "--tile"]) tile.style.removeProperty(token);
        tile.dataset.scene = value;
        tile.dataset.solid = "";
        tile.dataset.tone = value === "night" ? "dark" : "light";
      }
    }
    on(tile, "pointerenter", () => tile.classList.add("live"));
    on(tile, "pointerleave", () => tile.classList.remove("live"));
    on(tile, "pointermove", (event) => {
      const surface2 = event.target.closest('[class$="-head"]');
      if (!surface2) return;
      const r = surface2.getBoundingClientRect();
      surface2.style.setProperty("--mx", event.clientX - r.left + "px");
      surface2.style.setProperty("--my", event.clientY - r.top + "px");
    });
    const pause = () => {
      tile.classList.add("busy");
      clearTimeout(busyTimer);
      busyTimer = setTimeout(() => tile.classList.remove("busy"), 750);
    };
    on(tile, "focusin", pause);
    on(tile, "input", pause);
    on(tile, "click", pause);
    const io = new IntersectionObserver((entries) => entries.forEach((entry) => tile.classList.toggle("away", !entry.isIntersecting)));
    io.observe(tile);
    setScene(initial);
    return { setScene, destroy() {
      off.abort();
      io.disconnect();
      clearTimeout(busyTimer);
      tile.classList.remove("live", "busy", "away");
    } };
  }

  // source/navigation/palette.mjs
  var paletteCSS = `:host{font:500 14px/1.4 'Instrument Sans',sans-serif;color:#34404e;--duration-short:160ms;--ease:cubic-bezier(.2,0,0,1)}*{box-sizing:border-box}button{font:inherit;color:inherit;border:0;cursor:pointer;padding:0;background:none}
.palette-controls{position:absolute;right:10px;top:10px;display:flex;gap:2px;z-index:2;opacity:var(--card-surface,var(--chrome,1));border-radius:20px;background:#ffffff99;border:1px solid #ffffff75;padding:3px;backdrop-filter:blur(8px)}
.palette-swatch{display:grid;place-items:center;width:25px;height:25px;padding:0;background:none;border-radius:50%;position:relative}
.palette-swatch::before{content:'';width:12px;height:12px;border-radius:50%;background:var(--swatch);border:1px solid #24324820;transition:transform var(--duration-short) var(--ease)}
.palette-swatch[aria-pressed=true]::before{transform:scale(1);box-shadow:inset 0 0 0 1px #22222225}
.palette-swatch:focus-visible{outline:2px solid #6c7a8d;outline-offset:1px}
.palette-swatch:is(:hover,:focus-visible)::before{transform:scale(1.18)}
.palette-swatch[data-palette=black]{--swatch:#292d33}.palette-swatch[data-palette=white]{--swatch:#fafbfd}.palette-swatch[data-palette=blue]{--swatch:#55749a}.palette-swatch.palette-custom::before{background:conic-gradient(#d66f80,#d8bb73,#7cb6a0,#6b92cd,#a480bf,#d66f80);box-shadow:inset 0 0 0 1px #33415518}
.palette-swatch.palette-custom[aria-pressed=true]::before{background:var(--custom-color,conic-gradient(#d66f80,#d8bb73,#7cb6a0,#6b92cd,#a480bf,#d66f80));box-shadow:inset 0 0 0 1px #33415545}
.custom-color-panel{position:fixed;inset:auto;margin:0;width:264px;max-width:calc(100vw - 24px);padding:16px;box-sizing:border-box;border:1px solid #d6dfe9;border-radius:16px;background:#fafbfd;color:#34404e;box-shadow:0 12px 36px #26374926;font:14px/1.4 'Instrument Sans',sans-serif;user-select:auto}
.custom-color-panel::backdrop{background:transparent}
.custom-color-heading{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
.custom-color-heading button{display:grid;place-items:center;width:28px;height:28px;border:0;border-radius:8px;background:#edf1f6;color:#526277;font-size:21px;cursor:pointer}
.color-well-label{display:grid;gap:8px;color:#58677a;font-size:12px}
.color-well-label input{width:100%;height:68px;padding:3px;border:1px solid #d2dae5;border-radius:10px;background:#fff;cursor:pointer}
.color-well-label input::-webkit-color-swatch-wrapper{padding:0}.color-well-label input::-webkit-color-swatch{border:0;border-radius:6px}
.hex-row{display:flex;align-items:center;gap:12px;margin-top:12px;border:1px solid #d2dae5;border-radius:10px;background:#fff;padding:8px 10px}
.hex-row span{color:#778394;font-size:11px;letter-spacing:.06em}
.hex-row input{min-width:0;width:100%;font:14px/1.5 'Instrument Sans',sans-serif;color:#34404e;border:0;background:transparent;outline:none;user-select:text}
.hex-row:focus-within{outline:2px solid #647e9c;outline-offset:2px}.color-hint{font-size:12px;color:#65758a;margin:12px 0 0}.color-error{display:block;font-size:12px;color:#9b3535}.color-error:empty{display:none}.custom-color-panel button:focus-visible,.color-well-label input:focus-visible{outline:2px solid #647e9c;outline-offset:2px}
.custom-color-panel{opacity:0;transform:translateY(-5px) scale(.985);transform-origin:top right;max-height:calc(100svh - 24px);overflow:auto;transition:opacity 180ms ease,transform 220ms cubic-bezier(.05,.7,.1,1),display 220ms allow-discrete,overlay 220ms allow-discrete}
.custom-color-panel:popover-open{opacity:1;transform:translateY(0) scale(1)}
@starting-style{.custom-color-panel:popover-open{opacity:0;transform:translateY(-5px) scale(.985)}}
.color-well-button{display:grid;width:100%;gap:8px;padding:0;border:0;background:transparent;text-align:left;font:inherit;font-size:12px;color:#58677a;cursor:pointer;border-radius:10px}
.color-well{display:block;height:56px;background:var(--picked-color);border:1px solid #34404e2b;border-radius:10px;box-shadow:inset 0 0 0 3px #ffffff75}
.color-editor{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows 240ms cubic-bezier(.2,0,0,1),opacity 160ms ease}
.color-editor.is-open{grid-template-rows:1fr;opacity:1}.color-editor-clip{min-height:0;overflow:hidden}.color-editor-content{padding:12px 2px 2px}
.color-plane{position:relative;height:142px;margin:2px;border-radius:12px;background:linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,transparent),hsl(var(--picked-hue) 100% 50%);touch-action:none;cursor:crosshair;outline-offset:3px}
.color-point{position:absolute;left:var(--picked-x);top:var(--picked-y);width:13px;height:13px;border:2px solid #fff;border-radius:50%;box-shadow:0 0 0 1px #0009;transform:translate(-50%,-50%);pointer-events:none}
.hue-row{display:flex;align-items:center;gap:10px;margin-top:14px;color:#65758a;font-size:12px}
.hue-row input{appearance:none;min-width:0;width:100%;height:12px;margin:0;border-radius:10px;background:linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00);cursor:pointer}
.hue-row input::-webkit-slider-thumb{appearance:none;width:18px;height:18px;border:2px solid #fff;border-radius:50%;background:hsl(var(--picked-hue) 100% 50%);box-shadow:0 0 0 1px #34404e80}
.hue-row input::-moz-range-thumb{width:14px;height:14px;border:2px solid #fff;border-radius:50%;background:hsl(var(--picked-hue) 100% 50%)}
.color-plane:focus-visible,.hue-row input:focus-visible{outline:2px solid #526c8a;outline-offset:3px}
@media(prefers-reduced-motion:reduce){.custom-color-panel,.color-editor,#action-variants button{transition:none}.custom-color-panel{transform:none}}
.palette-swatch[data-palette=pastel]{--swatch:conic-gradient(from 200deg,#7ea4ff,#c09cff,#ffa678,#7ea4ff)}
.palette-swatch[data-palette=vivid]{--swatch:conic-gradient(from 200deg,#2f5bff,#ff2d6f,#ffb000,#2f5bff)}
.palette-swatch[data-palette=night]{--swatch:radial-gradient(circle at 35% 35%,#8a46ff 0 22%,#3b5bff 45%,#0f111b 75%)}
.palette-swatch[data-palette=mono]{--swatch:linear-gradient(135deg,#fff,#d4d8e0)}
.gstops{display:grid;gap:10px;margin:2px 0 12px}
.gmode{display:grid;grid-template-columns:1fr 1fr;padding:3px;border-radius:10px;background:#eef1f5}
.gmode button{height:30px;border:0;border-radius:8px;background:none;font:inherit;font-size:13px;color:#5b6573;cursor:pointer;transition:background .25s,color .25s,box-shadow .25s}
.gmode button[aria-pressed=true]{background:#fff;color:#22303e;box-shadow:0 1px 3px rgb(30 40 60/.14)}
.gchips{display:flex;gap:8px}
.gchip{flex:1;height:30px;border:0;border-radius:8px;background:var(--s,#ccc);box-shadow:inset 0 0 0 1px rgb(40 55 80/.15);cursor:pointer;transition:box-shadow .2s,background .2s}
.gchip[aria-pressed=true]{box-shadow:inset 0 0 0 1px rgb(40 55 80/.15),0 0 0 2px #fafbfd,0 0 0 3.5px #647e9c}
.gstops.solid .gchip:not([data-i="0"]){display:none}
.gstops.solid .gchip[aria-pressed=true]{box-shadow:inset 0 0 0 1px rgb(40 55 80/.15)}.palette-controls{pointer-events:auto;gap:3px;top:12px;right:12px}.palette-swatch,.reset-demo{width:30px;height:30px}.palette-swatch::before{width:16px;height:16px}.reset-demo{display:grid;place-items:center;border-radius:50%;color:#526277}.reset-demo:hover{background:#ffffff70}.reset-demo svg{width:16px;height:16px}.reset-demo:focus-visible{outline:2px solid #647e9c;outline-offset:1px}@media(prefers-reduced-motion:reduce){*,*::before{transition:none!important;animation:none!important}}`;
  var rgb2 = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  var clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  function toHsv(hex) {
    const [r, g, b] = rgb2(hex).map((v) => v / 255), max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    let h = 0;
    if (d) h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return { h: h * 60, s: max ? d / max : 0, v: max };
  }
  function fromHsv({ h, s, v }) {
    const c = v * s, x = c * (1 - Math.abs(h / 60 % 2 - 1)), m = v - c;
    const values = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
    return "#" + values.map((n) => Math.round((n + m) * 255).toString(16).padStart(2, "0")).join("");
  }
  function attachCustomColor(group, frame2, onChange, setPalette) {
    const button2 = document.createElement("button");
    button2.type = "button";
    button2.className = "palette-swatch palette-custom";
    button2.dataset.palette = "custom";
    button2.setAttribute("aria-label", "Custom color");
    button2.title = "Custom color";
    button2.setAttribute("aria-pressed", "false");
    button2.setAttribute("aria-expanded", "false");
    const panel = document.createElement("div");
    panel.className = "custom-color-panel";
    panel.setAttribute("popover", "auto");
    panel.innerHTML = '<div class="custom-color-heading"><strong>Custom color</strong><button type="button" aria-label="Close color picker">×</button></div><button class="color-well-button" type="button" aria-expanded="false"><span>Choose any color</span><span class="color-well" aria-hidden="true"></span></button><div class="color-editor"><div class="color-editor-clip"><div class="color-editor-content" inert><div class="color-plane" role="group" tabindex="0" aria-label="Saturation and brightness. Use left and right arrows for saturation, up and down for brightness."><span class="color-point"></span></div><label class="hue-row"><span>Hue</span><input type="range" min="0" max="359" step="1" value="212" aria-label="Hue"></label></div></div></div><label class="hex-row"><span>HEX</span><input type="text" value="#55749a" maxlength="7" spellcheck="false" autocomplete="off" aria-label="HEX color"></label><p class="color-hint">Text contrast adjusts automatically.</p><span class="color-error" role="status"></span>';
    const well = panel.querySelector(".color-well-button"), editor = panel.querySelector(".color-editor"), content2 = panel.querySelector(".color-editor-content"), plane = panel.querySelector(".color-plane"), hue2 = panel.querySelector("[type=range]"), hex = panel.querySelector("[type=text]"), error = panel.querySelector(".color-error");
    let timer, paintFrame, last = frame2.dataset.palette?.startsWith("#") ? frame2.dataset.palette : "#55749a", hsv = toHsv(last), dragging = false;
    function paint() {
      panel.style.setProperty("--picked-color", last);
      panel.style.setProperty("--picked-hue", hsv.h);
      panel.style.setProperty("--picked-x", hsv.s * 100 + "%");
      panel.style.setProperty("--picked-y", (1 - hsv.v) * 100 + "%");
      hue2.value = Math.round(hsv.h);
      hex.value = last.toUpperCase();
      plane.setAttribute("aria-label", `Saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%. Left/right changes saturation, up/down brightness.`);
    }
    function position() {
      if (!panel.matches(":popover-open")) return;
      const rect = button2.getBoundingClientRect(), height = panel.offsetHeight;
      panel.style.left = Math.max(12, Math.min(innerWidth - 276, rect.right - 264)) + "px";
      panel.style.top = Math.max(12, Math.min(innerHeight - height - 12, rect.bottom + 8)) + "px";
    }
    const resize = new ResizeObserver(position);
    frame2.addEventListener("savepalettechange", (event) => {
      if (event.detail.startsWith("#")) {
        last = event.detail;
        button2.dataset.palette = last;
        button2.style.setProperty("--custom-color", last);
      }
    });
    function flushPalette() {
      cancelAnimationFrame(paintFrame);
      paintFrame = void 0;
      if (frame2.isConnected) setPalette(frame2, last);
    }
    function commit() {
      clearTimeout(timer);
      timer = void 0;
      if (!frame2.isConnected) return;
      if (paintFrame) flushPalette();
      onChange(last);
    }
    function apply(value, fromField = false) {
      if (!/^#[0-9a-f]{6}$/i.test(value)) return;
      last = value.toLowerCase();
      if (!fromField) hsv = toHsv(last);
      paint();
      hex.removeAttribute("aria-invalid");
      error.textContent = "";
      button2.dataset.palette = last;
      button2.style.setProperty("--custom-color", last);
      if (!paintFrame) paintFrame = requestAnimationFrame(flushPalette);
      for (const swatch of group.querySelectorAll(".palette-swatch")) swatch.setAttribute("aria-pressed", String(swatch === button2));
      const dialog = group.closest("dialog");
      for (const action of dialog?.querySelectorAll("#copy-source,#download-link") || []) action.disabled = true;
      clearTimeout(timer);
      timer = setTimeout(commit, 120);
    }
    well.addEventListener("click", () => {
      const open = well.getAttribute("aria-expanded") !== "true";
      well.setAttribute("aria-expanded", String(open));
      editor.classList.toggle("is-open", open);
      content2.inert = !open;
    });
    function pick(event) {
      const rect = plane.getBoundingClientRect();
      hsv.s = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      hsv.v = 1 - clamp((event.clientY - rect.top) / rect.height, 0, 1);
      apply(fromHsv(hsv), true);
    }
    plane.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      plane.focus({ preventScroll: true });
      dragging = true;
      plane.setPointerCapture(event.pointerId);
      pick(event);
    });
    plane.addEventListener("pointermove", (event) => {
      if (dragging) pick(event);
    });
    plane.addEventListener("pointerup", () => {
      dragging = false;
      commit();
    });
    plane.addEventListener("lostpointercapture", () => {
      dragging = false;
    });
    plane.addEventListener("keydown", (event) => {
      const step = event.shiftKey ? 0.1 : 0.01;
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
      event.preventDefault();
      if (event.key === "ArrowLeft") hsv.s = clamp(hsv.s - step, 0, 1);
      if (event.key === "ArrowRight") hsv.s = clamp(hsv.s + step, 0, 1);
      if (event.key === "ArrowUp") hsv.v = clamp(hsv.v + step, 0, 1);
      if (event.key === "ArrowDown") hsv.v = clamp(hsv.v - step, 0, 1);
      apply(fromHsv(hsv), true);
    });
    hue2.addEventListener("input", () => {
      hsv.h = Number(hue2.value);
      apply(fromHsv(hsv), true);
    });
    hue2.addEventListener("change", commit);
    hex.addEventListener("input", () => {
      let value = hex.value.trim();
      if (!value.startsWith("#")) value = "#" + value;
      if (/^#[0-9a-f]{6}$/i.test(value)) apply(value);
      else {
        hex.setAttribute("aria-invalid", "true");
        error.textContent = "Enter a valid HEX color.";
      }
    });
    hex.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        event.stopPropagation();
        if (!hex.hasAttribute("aria-invalid")) {
          commit();
          panel.hidePopover();
          button2.focus();
        }
      }
    });
    panel.querySelector("button").addEventListener("click", () => {
      panel.hidePopover();
      button2.focus();
    });
    panel.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        panel.hidePopover();
        button2.focus();
      }
    });
    panel.addEventListener("toggle", (event) => {
      const open = event.newState === "open";
      button2.setAttribute("aria-expanded", String(open));
      if (open) resize.observe(panel);
      else {
        resize.disconnect();
        if (timer) commit();
      }
    });
    button2.addEventListener("click", () => {
      if (panel.matches(":popover-open")) {
        panel.hidePopover();
        return;
      }
      const active = frame2.dataset.palette;
      if (active?.startsWith("#")) last = active;
      hsv = toHsv(last);
      paint();
      error.textContent = "";
      hex.removeAttribute("aria-invalid");
      panel.showPopover();
      position();
    });
    group.addEventListener("click", (event) => {
      if (event.target.closest(".palette-swatch") !== button2 && !panel.contains(event.target)) {
        clearTimeout(timer);
        timer = void 0;
        cancelAnimationFrame(paintFrame);
        paintFrame = void 0;
        if (panel.matches(":popover-open")) panel.hidePopover();
      }
    });
    if (frame2.dataset.palette?.startsWith("#")) {
      button2.dataset.palette = last;
      button2.style.setProperty("--custom-color", last);
    }
    group.append(button2, panel);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(paintFrame);
      resize.disconnect();
      if (panel.matches(":popover-open")) panel.hidePopover();
      panel.remove();
      button2.remove();
    };
  }
  function mountControls(shadow, host, onScene, onReset, initialScene = "pastel") {
    const scenes = /* @__PURE__ */ new Map(), customs = /* @__PURE__ */ new Map(), id = "glass-demo";
    const SCENES = [["pastel", "Pastel"], ["night", "Night"], ["mono", "Mono"]];
    const customOf = () => {
      if (!customs.has(id)) customs.set(id, { stops: ["#7ea4ff", "#ffa678", "#c09cff"], solid: false, sel: 0 });
      return customs.get(id);
    };
    const swatchFill = (c) => c.solid ? c.stops[0] : `conic-gradient(from 200deg,${c.stops[0]},${c.stops[1]},${c.stops[2]},${c.stops[0]})`;
    const group = document.createElement("div");
    group.className = "palette-controls glass-palette";
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", "Preview background");
    const refresh = () => {
      const scene = scenes.get(id) || "pastel", c = scene === "custom" ? customOf() : null;
      host.dataset.palette = c ? c.stops[c.sel] : scene;
      onScene(c ? { stops: [...c.stops], solid: c.solid } : scene);
      group._sync();
    };
    for (const [value, label] of SCENES) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "palette-swatch";
      b.dataset.palette = value;
      b.setAttribute("aria-label", label + " background");
      b.title = label;
      b.addEventListener("click", () => {
        scenes.set(id, value);
        refresh();
      });
      group.append(b);
    }
    const releasePicker = attachCustomColor(group, host, () => {
    }, (_host, hex) => {
      const c = customOf();
      c.stops[c.sel] = hex;
      scenes.set(id, "custom");
      refresh();
    });
    const custom = group.querySelector(".palette-custom"), panel = group.querySelector(".custom-color-panel"), hexField = panel.querySelector(".hex-row input");
    const box = document.createElement("div");
    box.className = "gstops";
    box.innerHTML = '<div class="gmode" role="group" aria-label="Scene"><button type="button" data-mode="gradient">Gradient</button><button type="button" data-mode="solid">Solid</button></div><div class="gchips" role="group" aria-label="Gradient colours">' + [0, 1, 2].map((i) => `<button type="button" class="gchip" data-i="${i}" aria-label="Colour ${i + 1}"></button>`).join("") + "</div>";
    panel.querySelector(".color-well-button").before(box);
    const pick = (i) => {
      const c = customOf();
      c.sel = i;
      scenes.set(id, "custom");
      hexField.value = c.stops[i];
      hexField.dispatchEvent(new Event("input", { bubbles: true }));
      refresh();
    };
    box.addEventListener("click", (event) => {
      const chip = event.target.closest(".gchip"), mode = event.target.closest("[data-mode]");
      if (chip) pick(+chip.dataset.i);
      if (mode) {
        const c = customOf();
        c.solid = mode.dataset.mode === "solid";
        if (c.solid) c.sel = 0;
        pick(c.sel);
      }
    });
    panel.addEventListener("toggle", (event) => {
      if (event.newState === "open") {
        pick(customOf().sel);
      }
    });
    group._sync = () => {
      const scene = scenes.get(id) || "pastel", c = customs.get(id);
      for (const b of group.querySelectorAll(".palette-swatch")) b.setAttribute("aria-pressed", String(b.dataset.palette === scene || b === custom && scene === "custom"));
      if (c) {
        if (scene === "custom") custom.style.setProperty("--custom-color", swatchFill(c));
        box.classList.toggle("solid", c.solid);
        for (const b of box.querySelectorAll("[data-mode]")) b.setAttribute("aria-pressed", String(b.dataset.mode === "solid" === c.solid));
        for (const chip of box.querySelectorAll(".gchip")) {
          chip.style.setProperty("--s", c.stops[chip.dataset.i]);
          chip.setAttribute("aria-pressed", String(+chip.dataset.i === c.sel));
        }
      }
    };
    group._sync();
    const reset = document.createElement("button");
    reset.type = "button";
    reset.className = "reset-demo";
    reset.setAttribute("aria-label", "Reset demo");
    reset.title = "Reset demo";
    reset.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1.5 7M4 4v6h6"/></svg>';
    reset.addEventListener("click", onReset);
    group.append(reset);
    shadow.append(group);
    const release = () => {
      releasePicker();
      group.remove();
    };
    release.setScene = (value) => {
      if (value && typeof value === "object") {
        customs.set(id, { stops: [...value.stops], solid: !!value.solid, sel: 0 });
        scenes.set(id, "custom");
        host.dataset.palette = value.stops[0];
        hexField.value = value.stops[0];
      } else {
        scenes.set(id, value);
        host.dataset.palette = value;
      }
      group._sync();
    };
    release.setScene(initialScene);
    return release;
  }

  // entry-glass-navigation-sidebar.mjs
  globalThis.SLGlassMore ??= {};
  globalThis.SLGlassMore["glass-navigation-sidebar"] = createHost({ ...{ "family": "navigation", "kind": "sidebar", "stage": "gn", "css": `:host{--ease:cubic-bezier(.3,.7,.2,1);--spring:cubic-bezier(.34,1.3,.5,1)}\r
/* scenes live on each tile, picked from its own palette control like on the site */\r
.tile{--g:rgb(255 255 255/.4);--ink:#1a1c23;--mute:#62657a;--edge:inset 0 1px 0 rgb(255 255 255/.85),inset 0 0 0 1px rgb(255 255 255/.3);--drop:0 10px 30px rgb(50 35 90/.14);\r
  --bead:rgb(255 255 255/.62);--bead-h:rgb(255 255 255/.95);--bead-edge:inset 0 1px 0 #fff,0 2px 6px rgb(40 30 80/.1);\r
  --inv:#1a1c23;--inv-ink:#fff;--inv-h:#353845;--lit:rgb(255 255 255/.5);--hi:rgb(255 255 255/.95);--tile:#ece7f4;\r
  --c1:#7ea4ff;--c2:#ffa678;--c3:#c09cff;--blob:1}\r
.tile[data-scene=vivid]{--tile:#ffe3cf;--c1:#2f5bff;--c2:#ff2d6f;--c3:#ffb000}\r
.tile[data-scene=night]{--tile:#0f111b;--c1:#3b5bff;--c2:#ff5c35;--c3:#8a46ff}\r
/* Mono: nothing colourful behind, so the glass shows itself by its edge and faint grey shapes */\r
.tile[data-scene=mono]{--tile:#f1f2f5;--c1:#cdd2dc;--c2:#d9dde5;--c3:#c4c9d4;--g:rgb(255 255 255/.5);\r
  --edge:inset 0 1px 0 #fff,inset 0 -1px 0 rgb(20 25 40/.06),inset 0 0 0 1px rgb(20 25 40/.07);--drop:0 1px 2px rgb(20 25 40/.06),0 12px 28px rgb(20 25 40/.12);\r
  --bead:rgb(255 255 255/.75);--bead-edge:inset 0 1px 0 #fff,inset 0 0 0 1px rgb(20 25 40/.06),0 2px 6px rgb(20 25 40/.08)}\r
/* dark glass for dark scenes (Night, and a dark custom colour) */\r
.tile[data-tone=dark]{--g:rgb(18 20 30/.45);--ink:#f3f4f8;--mute:#a7abbd;--edge:inset 0 1px 0 rgb(255 255 255/.16),inset 0 0 0 1px rgb(255 255 255/.08);--drop:0 10px 30px rgb(0 0 0/.4);\r
  --bead:rgb(255 255 255/.1);--bead-h:rgb(255 255 255/.22);--bead-edge:inset 0 1px 0 rgb(255 255 255/.14);\r
  --inv:#f3f4f8;--inv-ink:#14161c;--inv-h:#fff;--lit:rgb(255 255 255/.16);--hi:#9fb6ff}\r
\r
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px;padding:16px;max-width:1500px;margin:0 auto}\r
@media (max-width:420px){.grid{grid-template-columns:1fr;padding:12px}}\r
.card h3{margin:10px 4px 0;font-size:14px;font-weight:600}\r
.tile{position:relative;height:250px;border-radius:22px;overflow:clip;isolation:isolate;contain:strict;display:grid;place-items:center;background:var(--tile);color:var(--ink);transition:background .4s}\r
.blobs{position:absolute;inset:0;z-index:-1}\r
.blobs i{position:absolute;width:300px;height:300px;margin:-150px 0 0 -150px;border-radius:50%;background:radial-gradient(circle,var(--c),transparent 62%);transition:--c .5s;animation:drift var(--d) ease-in-out infinite alternate}\r
.blobs i:nth-child(1){left:var(--x1,32%);top:var(--y1,38%);--c:var(--c1);--d:15s;--tx:50px;--ty:30px}\r
.blobs i:nth-child(2){left:var(--x2,70%);top:var(--y2,66%);--c:var(--c2);--d:18s;--tx:-45px;--ty:-30px}\r
.blobs i:nth-child(3){left:var(--x3,62%);top:var(--y3,26%);--c:var(--c3);--d:21s;--tx:-40px;--ty:40px}\r
.card:nth-child(3n+2) .tile{--x1:66%;--y1:34%;--x2:30%;--y2:70%;--x3:40%;--y3:24%}\r
.card:nth-child(3n) .tile{--x1:50%;--y1:72%;--x2:76%;--y2:30%;--x3:24%;--y3:36%}\r
@keyframes drift{to{translate:var(--tx) var(--ty)}}\r
/* the backdrop stands still while a shell morphs or when the tile is off screen, so the glass does not re-blur every frame */\r
.tile.busy .blobs i,.tile.away .blobs i{animation-play-state:paused}\r
\r
/* glass + pointer light */\r
.gl{background:var(--g);box-shadow:var(--edge),var(--drop);-webkit-backdrop-filter:blur(14px) saturate(1.5);backdrop-filter:blur(14px) saturate(1.5)}\r
.lit{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .4s;z-index:2;background:radial-gradient(110px circle at var(--mx,50%) var(--my,50%),var(--lit),transparent 70%)}\r
.mx:hover>.lit{opacity:1}\r
\r
/* morphing shell: width springs to the active layer, layers crossfade with blur (base motion of Subscribe) */\r
.mx{position:relative;height:48px;border-radius:24px;overflow:clip;transition:width .62s var(--spring),scale .16s}\r
.mx:not(.ready){transition:none}\r
.mx.press{scale:.97}\r
.ly{position:absolute;top:0;left:50%;z-index:1;height:100%;display:flex;align-items:center;justify-content:center;gap:6px;padding:0 6px;white-space:nowrap;translate:-50% 0;\r
  opacity:0;filter:blur(4px);scale:.95;pointer-events:none;transition:opacity .24s,filter .26s,scale .42s var(--ease)}\r
.ly.on{opacity:1;filter:none;scale:1;pointer-events:auto;transition-delay:.05s}\r
.tx{height:48px;padding:0 18px;border-radius:24px;display:flex;align-items:center;gap:8px}\r
.mute{color:var(--mute)}\r
.pane{position:absolute;inset:0;z-index:0;pointer-events:none}\r
\r
/* beads and chips that split out of the shell */\r
.bead{position:relative;width:36px;height:36px;border-radius:18px;display:grid;place-items:center;background:var(--bead);box-shadow:var(--bead-edge);transition:background .25s,scale .16s,color .25s}\r
.bead:hover{background:var(--bead-h)}.bead:active{scale:.92}\r
.bead svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}\r
.bead svg{transition:translate .32s var(--ease)}\r
/* small icons move without overshoot: a spring that passes its target reads as jitter at 18px */\r
.bead svg *{transform-box:fill-box;transform-origin:center;transition:translate .32s var(--ease),scale .32s var(--ease),rotate .42s var(--ease),opacity .22s}\r
.chip{height:36px;padding:0 14px;border-radius:18px;background:var(--bead);box-shadow:var(--bead-edge);font-size:14px;transition:background .25s,color .25s,scale .16s}\r
.chip:hover{background:var(--bead-h)}.chip:active{scale:.94}\r
.ly.on .bead,.ly.on .chip{animation:split .5s var(--spring) both;animation-delay:calc(var(--i,0) * 40ms + 60ms)}\r
@keyframes split{from{opacity:0;scale:.4;translate:calc(var(--fx,0px) * .6) 0}}\r
\r
/* inverted pieces: dark on light glass, light on dark glass; hover stays readable */\r
.dark,.chip.dark,.chip.sel{background:var(--inv);color:var(--inv-ink);box-shadow:0 6px 16px rgb(10 12 20/.25)}\r
.chip.dark:hover,.chip.sel:hover{background:var(--inv-h);color:var(--inv-ink)}\r
.bead.red{background:#ff4d4d;color:#fff;box-shadow:0 4px 12px rgb(255 77 77/.35)}.bead.red:hover{background:#ff3838}\r
\r

:host{display:block;min-width:0;font:500 15px/1.4 'Instrument Sans',sans-serif}*,*::before,*::after{box-sizing:border-box}button{font:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}button:disabled{cursor:default;opacity:.38}svg{display:block;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;width:18px;height:18px;pointer-events:none}[hidden]{display:none!important}.tile{height:340px;min-height:340px;contain:layout paint style;display:block;border-radius:24px;font:500 15px/1.4 'Instrument Sans',sans-serif}.blobs i{animation-play-state:paused}.tile.live:not(.busy):not(.away) .blobs i{animation-play-state:running}.tile[data-solid="1"] .blobs{display:none}.gn-stage{width:100%;height:340px;display:grid;place-items:center;padding:54px 16px;min-width:0}.gn-shell{position:relative;isolation:isolate;min-width:0;border-radius:24px;color:var(--ink)}.gn-shell>*:not(.lit){position:relative;z-index:3}.gn-shell:hover>.lit{opacity:.65}.gn-demo{width:100%;max-width:280px;min-width:0;display:grid;gap:16px}.gn-toolbar{display:flex;align-items:center;gap:4px;padding:6px;min-width:0;position:relative}.gn-toolbar:has(.gn-active)>*{z-index:3}.gn-toolbar>.gn-active,.gn-sidebar-nav>.gn-active{position:absolute;left:0;top:0;z-index:1;pointer-events:none;background:var(--bead);box-shadow:var(--bead-edge);border-radius:18px;transition:transform .3s var(--ease),width .3s var(--ease),height .3s var(--ease)}[data-ready=false]>.gn-active{transition:none}.gn-button{position:relative;display:flex;align-items:center;justify-content:center;gap:8px;min-width:0;min-height:36px;padding:7px 12px;border-radius:18px;font-size:13px;line-height:20px;transition:background-color .25s var(--ease),color .25s var(--ease),scale .16s var(--ease);outline:none}.gn-button:not(:disabled):hover{background:var(--bead)}.gn-button:active:not(:disabled){scale:.97}.gn-button:focus-visible,.gn-scroll:focus-visible{outline:2px solid var(--ink);outline-offset:-3px}.gn-button:disabled:hover{color:var(--ink);background:transparent}.gn-label{min-width:0;overflow-wrap:anywhere}.gn-icon{flex:none;display:grid;place-items:center}.gn-icon-only{width:36px;min-width:36px;padding:0;flex:none}.gn-content{min-width:0}.gn-title{display:block;font-size:16px;font-weight:600;line-height:22px;overflow-wrap:anywhere}.gn-description{color:var(--mute);font-size:12px;line-height:18px;margin:5px 0 0;overflow-wrap:anywhere}.gn-preview{padding:16px 18px;border-radius:20px}.gn-status{position:absolute;bottom:14px;left:16px;right:16px;margin:0;color:var(--mute);font-size:11px;line-height:18px;text-align:center;pointer-events:none}.palette-host{position:absolute;inset:0;pointer-events:none;z-index:20}.gn-dock .gn-button{flex:1;min-height:42px;gap:6px;flex-direction:column;font-size:10px;padding:5px 8px}.gn-dock .gn-active{border-radius:19px}.gn-tabbar .gn-button{flex:1;padding-left:8px;padding-right:8px}.gn-tabbar [aria-selected=false]{color:var(--mute)}.gn-sidebar{width:100%;max-width:280px;display:grid;grid-template-columns:116px minmax(0,1fr);gap:12px;padding:8px;transition:grid-template-columns .32s var(--ease)}.gn-sidebar[data-collapsed=true]{grid-template-columns:40px minmax(0,1fr)}.gn-sidebar-rail{min-width:0;display:grid;align-content:start;gap:9px}.gn-sidebar-toggle{width:40px;min-width:40px;justify-self:start}.gn-sidebar-nav{position:relative;display:grid;gap:3px}.gn-sidebar-nav .gn-button{justify-content:flex-start;padding:9px 11px;white-space:nowrap}.gn-sidebar-nav .gn-label{overflow:hidden;opacity:1;transition:opacity .2s var(--ease)}[data-collapsed=true] .gn-sidebar-nav .gn-label{opacity:0;width:0}.gn-sidebar-main{padding:12px 4px;align-self:center}.gn-sidebar-main .gn-title{font-size:14px}.gn-sidebar-main .gn-description{font-size:11px}.gn-folder-motif{display:grid;grid-template-columns:repeat(2,1fr);gap:5px;margin-top:15px}.gn-folder-motif span{height:24px;border-radius:8px;background:var(--bead)}.gn-trail{list-style:none;display:flex;flex-wrap:wrap;align-items:center;gap:0;margin:0;padding:6px}.gn-trail li{display:flex;align-items:center;min-width:0}.gn-trail .gn-button{font-size:12px;padding:7px 8px}.gn-trail li>svg{width:12px;height:12px;color:var(--mute)}.gn-trail [aria-current]{background:var(--bead)}.gn-list{padding:9px;border-radius:24px}.gn-file-row{display:flex;align-items:center;gap:10px;min-height:35px;padding:5px 8px;font-size:12px;min-width:0}.gn-file-row .gn-label{flex:1}.gn-file-row small{font-size:10px;color:var(--mute)}.gn-file-row svg{width:16px;height:16px;flex:none}.gn-pagebar{gap:2px;justify-content:center}.gn-pagebar .gn-button{width:32px;min-width:0;padding:4px}.gn-pagebar .gn-active{border-radius:16px}.gn-stepbar{display:flex;justify-content:space-between;position:relative;padding:10px 6px;gap:4px}.gn-stepbar .gn-button{display:grid;gap:5px;flex:1;font-size:10px;padding:0 2px;z-index:2}.gn-step-circle{position:relative;display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--bead);box-shadow:var(--bead-edge);margin:auto;font-size:12px;transition:background-color .3s var(--ease),color .3s var(--ease)}.gn-stepbar [data-current=true] .gn-step-circle{background:var(--inv);color:var(--inv-ink)}.gn-step-line{position:absolute;top:25px;left:16.666%;right:16.666%;height:2px;background:var(--bead);pointer-events:none}.gn-step-line i{display:block;height:100%;width:0;background:var(--ink);transform-origin:left;transition:width .32s var(--ease)}.gn-between{display:flex;justify-content:space-between;gap:8px;align-items:center}.gn-small{font-size:11px;color:var(--mute)}.gn-sections{display:grid;grid-template-columns:82px minmax(0,1fr);gap:10px;padding:10px;width:100%;max-width:280px}.gn-section-nav{display:grid;gap:4px;align-content:start;position:relative}.gn-section-nav .gn-button{justify-content:flex-start;font-size:11px;padding:6px 8px}.gn-section-nav [data-current=true]{background:var(--bead)}.gn-scroll{height:156px;overflow:auto;overscroll-behavior:contain;scrollbar-width:none;border-radius:12px;min-width:0;scroll-behavior:auto}.gn-scroll::-webkit-scrollbar{display:none}.gn-section{min-height:156px;padding:8px 6px 18px;scroll-margin:0}.gn-section .gn-title{font-size:14px}.gn-section .gn-description{font-size:11px}.gn-rule{display:block;height:6px;background:var(--bead);border-radius:3px;margin-top:10px}.gn-rule:nth-last-child(1){width:65%}.gn-folder-head{display:flex;align-items:center;gap:5px;padding:4px 6px 8px;min-width:0;border-bottom:1px solid color-mix(in srgb,var(--mute) 15%,transparent)}.gn-folder-heading{font-size:13px;min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gn-folder-body{min-height:90px;padding-top:6px}.gn-folder-row{width:100%;justify-content:flex-start;padding:5px 8px;font-size:12px}.gn-folder-row>.gn-label{flex:1;text-align:left}.gn-folder-row>svg{width:12px}.gn-folder-row[data-current=true]{background:var(--bead)}.gn-historybar .gn-button:nth-of-type(n+3){flex:1;font-size:11px;padding-left:5px;padding-right:5px}.gn-historybar [aria-current]{background:var(--bead)}.gn-history-count{font-size:10px;color:var(--mute);margin-top:13px}.gn-carousel{padding:16px;touch-action:pan-y;user-select:none;min-height:170px;display:grid;align-content:space-between;gap:16px}.gn-collection-art{height:34px;margin-bottom:10px;display:flex;align-items:center;gap:8px}.gn-carousel .gn-title{font-size:17px}.gn-carousel-footer{display:flex;align-items:center;justify-content:space-between;gap:10px}.gn-dots{display:flex;gap:3px}.gn-dot{display:grid;place-items:center;width:24px;height:28px;min-height:28px;padding:0}.gn-dot::after{content:'';width:5px;height:5px;border-radius:50%;background:var(--ink);opacity:.25;transition:opacity .25s,width .3s var(--ease)}.gn-dot[data-current=true]::after{width:15px;opacity:.85}.gn-dot:focus-visible{outline-offset:0}.gn-arrow-pair{display:flex;gap:4px}\r
@media(max-width:380px){.gn-stage{padding-left:12px;padding-right:12px}.gn-button{font-size:12px}.gn-dock .gn-button{font-size:10px}.gn-sidebar{grid-template-columns:106px minmax(0,1fr);gap:8px}.gn-pagebar .gn-button{width:30px}.gn-sections{grid-template-columns:74px minmax(0,1fr);gap:6px}.gn-historybar{gap:1px;padding:5px}.gn-historybar .gn-icon-only{width:30px;min-width:30px}}@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}\r
\r
.gn-stepbar>.gn-step-line{position:absolute;z-index:1}\r
\r
.gn-sidebar-nav>.gn-button{z-index:3}\r
\r
.gn-sidebar-nav>.gn-active{width:100%!important;transition:transform .3s var(--ease),height .3s var(--ease)}\r
.gn-section-nav .gn-button{justify-self:start;width:max-content;max-width:100%;padding-left:10px;padding-right:10px}\r
.gn-stepbar>.gn-step-connector{position:absolute;top:25px;height:2px;z-index:1;pointer-events:none;border-radius:1px;overflow:clip;background:color-mix(in srgb,var(--mute) 22%,transparent)}.gn-step-connector i{display:block;width:100%;height:100%;background:var(--ink);transform-origin:left;transition:transform .32s var(--ease)}\r
.gn-miniature{display:flex;align-items:center;gap:8px;width:100%;height:34px;pointer-events:none;color:var(--ink)}.gn-mini-action{display:grid;place-items:center;height:30px;padding:0 12px;border-radius:15px;background:var(--bead);box-shadow:var(--bead-edge);font-size:11px}.gn-mini-input{display:flex;align-items:center;justify-content:space-between;width:196px;max-width:100%;height:34px;padding:0 12px;border-radius:17px;background:var(--bead);box-shadow:var(--bead-edge);font-size:12px}.gn-mini-caret{display:block;width:1px;height:13px;background:var(--ink);opacity:.6}.gn-mini-toggle{position:relative;width:40px;height:24px;flex:none;border-radius:12px;background:var(--bead);box-shadow:var(--bead-edge)}.gn-mini-toggle::after{content:'';position:absolute;left:3px;top:3px;width:18px;height:18px;border-radius:50%;background:rgb(255 255 255/.95);box-shadow:0 1px 3px rgb(20 25 40/.15)}.gn-mini-toggle.is-on::after{translate:16px 0}.gn-mini-nav{display:flex;align-items:center;gap:2px;height:34px;padding:3px;border-radius:17px;background:var(--bead);box-shadow:var(--bead-edge)}.gn-mini-nav-item{display:grid;place-items:center;height:28px;padding:0 9px;font-size:10px;border-radius:14px}.gn-mini-nav-item.is-current{background:var(--bead-h)}\r
\r
.gn-tabbar+.gn-preview{min-height:95px}\r
\r
.gn-stepbar+.gn-preview{min-height:95px}.gn-step-demo{gap:12px}\r
\r
.gn-stepbar .gn-button:not(:disabled):hover{background:transparent}\r
.gn-stepbar .gn-button:focus-visible{outline:none}\r
.gn-stepbar .gn-button:focus-visible .gn-step-circle{outline:2px solid var(--ink);outline-offset:2px}\r
.gn-stepbar .gn-button:not([data-current=true]):hover .gn-step-circle{background:var(--bead-h)}\r
.gn-stepbar .gn-button:active:not(:disabled){scale:1}\r
.gn-stepbar .gn-button:active:not(:disabled) .gn-step-circle{scale:.94}\r
.gn-step-circle{transition:background-color .3s var(--ease),color .3s var(--ease),scale .16s var(--ease)}\r
` }, attachScene, paletteCSS, mountControls }, mount);
})();
