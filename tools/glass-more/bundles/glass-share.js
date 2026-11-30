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

  // legacy-scope.mjs
  function createLegacyScope(element) {
    const doc = element.ownerDocument, win = doc.defaultView, off = new win.AbortController(), timers = /* @__PURE__ */ new Set(), intervals = /* @__PURE__ */ new Set(), frames = /* @__PURE__ */ new Set(), pointers = /* @__PURE__ */ new Set();
    let alive = true;
    const on = (target, type, fn, options) => target.addEventListener(type, fn, { ...typeof options === "boolean" ? { capture: options } : options, signal: off.signal });
    on(element, "pointerdown", (e) => pointers.add(e.pointerId), true);
    on(win, "pointerup", (e) => pointers.delete(e.pointerId), true);
    const root = new Proxy(element, { get(target, key) {
      if (key === "addEventListener") return (type, fn, options) => on(target, type, fn, options);
      const value = Reflect.get(target, key, target);
      return typeof value === "function" ? value.bind(target) : value;
    }, set(target, key, value) {
      return Reflect.set(target, key, value, target);
    } }), document2 = new Proxy(doc, { get(target, key) {
      if (key === "addEventListener") return (type, fn, options) => on(target, type, fn, options);
      if (key === "querySelectorAll") return (selector) => element.querySelectorAll(selector);
      if (key === "querySelector") return (selector) => element.querySelector(selector);
      const value = Reflect.get(target, key, target);
      return typeof value === "function" ? value.bind(target) : value;
    } });
    const setTimeout2 = (fn, ms, ...args) => {
      if (!alive) return 0;
      const id = win.setTimeout(() => {
        timers.delete(id);
        if (alive) fn(...args);
      }, ms);
      timers.add(id);
      return id;
    }, clearTimeout2 = (id) => {
      timers.delete(id);
      win.clearTimeout(id);
    }, setInterval = (fn, ms, ...args) => {
      if (!alive) return 0;
      const id = win.setInterval(() => {
        if (alive) fn(...args);
      }, ms);
      intervals.add(id);
      return id;
    }, clearInterval = (id) => {
      intervals.delete(id);
      win.clearInterval(id);
    }, requestAnimationFrame2 = (fn) => {
      if (!alive) return 0;
      const id = win.requestAnimationFrame((t) => {
        frames.delete(id);
        if (alive) fn(t);
      });
      frames.add(id);
      return id;
    }, cancelAnimationFrame2 = (id) => {
      frames.delete(id);
      win.cancelAnimationFrame(id);
    };
    return { root, document: document2, addEventListener: (...args) => on(win, ...args), setTimeout: setTimeout2, clearTimeout: clearTimeout2, setInterval, clearInterval, requestAnimationFrame: requestAnimationFrame2, cancelAnimationFrame: cancelAnimationFrame2, destroy() {
      if (!alive) return;
      alive = false;
      off.abort();
      for (const id of timers) win.clearTimeout(id);
      for (const id of intervals) win.clearInterval(id);
      for (const id of frames) win.cancelAnimationFrame(id);
      for (const node of [element, ...element.querySelectorAll("*")]) for (const id of pointers) if (node.hasPointerCapture?.(id)) node.releasePointerCapture(id);
      for (const a of element.getAnimations({ subtree: true })) a.cancel();
      timers.clear();
      intervals.clear();
      frames.clear();
      pointers.clear();
    } };
  }

  // derived/glass-share.mjs
  function mount(hostRoot, scene = "pastel") {
    const scope = createLegacyScope(hostRoot), { root, document: document2, addEventListener, setTimeout: setTimeout2, clearTimeout: clearTimeout2, setInterval, clearInterval, requestAnimationFrame: requestAnimationFrame2, cancelAnimationFrame: cancelAnimationFrame2 } = scope;
    const $ = (s, r = root) => r.querySelector(s);
    const wait = (ms) => new Promise((r) => setTimeout2(r, ms));
    function shell(id) {
      const el = root.querySelector("#" + id);
      const set = (k) => {
        el.dataset.s = k;
        el.querySelectorAll(":scope>.ly").forEach((l) => l.classList.toggle("on", l.dataset.k === k));
        el.style.width = $(`:scope>.ly[data-k="${k}"]`, el).offsetWidth + "px";
        const t = el.closest(".tile");
        t.classList.add("busy");
        clearTimeout2(t._b);
        t._b = setTimeout2(() => t.classList.remove("busy"), 750);
      };
      set("a");
      requestAnimationFrame2(() => requestAnimationFrame2(() => el.classList.add("ready")));
      return { el, set, get s() {
        return el.dataset.s;
      } };
    }
    const fmt = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
    root.addEventListener("pointermove", (e) => {
      const m = e.target.closest(".mx");
      if (!m) return;
      const r = m.getBoundingClientRect(), l = $(":scope>.lit", m);
      l.style.setProperty("--mx", e.clientX - r.left + "px");
      l.style.setProperty("--my", e.clientY - r.top + "px");
    });
    const share = shell("share");
    share.el.addEventListener("click", async (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (share.s === "a") return share.set("b");
      if (b.dataset.msg) {
        $("#shareMsg").textContent = b.dataset.msg;
        share.set("c");
        await wait(1700);
        if (share.s === "c") share.set("a");
      }
    });
    document2.addEventListener("click", (e) => {
      if (share.s === "b" && !e.composedPath().includes(share.el)) share.set("a");
    });
    root.addEventListener("pointerdown", (e) => {
      const t = e.target.closest(".ly.on>.tx");
      if (t) t.closest(".mx").classList.add("press");
    });
    const unpress = () => document2.querySelectorAll(".mx.press").forEach((m) => m.classList.remove("press"));
    addEventListener("pointerup", unpress);
    addEventListener("pointercancel", unpress);
    const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
    const rgb2hsl = ([r, g, b]) => {
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
      if (mx === mn) return [0, 0, l];
      const dd = mx - mn, s = l > 0.5 ? dd / (2 - mx - mn) : dd / (mx + mn);
      let h = mx === r ? (g - b) / dd + (g < b ? 6 : 0) : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4;
      return [h * 60, s, l];
    };
    const hsl2 = (h, s, l) => `hsl(${(h + 360) % 360} ${Math.round(s * 100)}% ${Math.round(l * 100)}%)`;
    function customScene(tile, hex) {
      const [r, g, b] = hex2rgb(hex), [h, s, l] = rgb2hsl([r, g, b]);
      const lum2 = 0.2126 * r + 0.7152 * g + 0.0722 * b, dark = lum2 < 0.4;
      const sat = Math.max(0.45, s);
      tile.style.setProperty("--c1", hex);
      tile.style.setProperty("--c2", hsl2(h + 38, sat, dark ? Math.max(0.35, l) : Math.min(0.72, l + 0.08)));
      tile.style.setProperty("--c3", hsl2(h - 38, sat, dark ? Math.max(0.3, l - 0.05) : Math.min(0.78, l + 0.14)));
      tile.style.setProperty("--tile", dark ? hsl2(h, 0.3, 0.08) : hsl2(h, 0.5, 0.93));
      tile.dataset.tone = dark ? "dark" : "light";
    }
    function setScene(tile, name) {
      tile.dataset.scene = name;
      if (name !== "custom") {
        ["--c1", "--c2", "--c3", "--tile"].forEach((v) => tile.style.removeProperty(v));
        tile.dataset.tone = name === "night" ? "dark" : "light";
      }
      tile.querySelectorAll(".palette-swatch").forEach((b) => b.setAttribute("aria-pressed", b.dataset.palette === name));
    }
    root.addEventListener("pointerenter", () => root.classList.add("live"));
    root.addEventListener("pointerleave", () => root.classList.remove("live"));
    function customStops(tile, stops, solid) {
      const lum2 = (h2) => {
        const [r, g, b2] = hex2rgb(h2);
        return 0.2126 * r + 0.7152 * g + 0.0722 * b2;
      };
      const a = stops[0], b = stops[1] || a, c = stops[2] || a;
      const [h] = rgb2hsl(hex2rgb(a));
      const dark = solid ? lum2(a) < 0.45 : (lum2(a) + lum2(b) + lum2(c)) / 3 < 0.4;
      tile.style.setProperty("--c1", a);
      tile.style.setProperty("--c2", solid ? a : b);
      tile.style.setProperty("--c3", solid ? a : c);
      tile.style.setProperty("--tile", solid ? a : dark ? hsl2(h, 0.3, 0.08) : hsl2(h, 0.45, 0.94));
      tile.dataset.solid = solid ? "1" : "";
      tile.dataset.tone = dark ? "dark" : "light";
    }
    const api = { setScene(value) {
      if (value && typeof value === "object") {
        customStops(root, value.stops, !!value.solid);
        setScene(root, "custom");
      } else if (/^#[0-9a-f]{6}$/i.test(value)) {
        root.dataset.solid = "";
        customScene(root, value);
        setScene(root, "custom");
      } else {
        root.dataset.solid = "";
        setScene(root, value);
      }
    } };
    api.setScene(scene);
    api.destroy = () => scope.destroy();
    return api;
  }

  // source/sliders/scene.mjs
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
      const surface = event.target.closest('[class$="-head"]');
      if (!surface) return;
      const r = surface.getBoundingClientRect();
      surface.style.setProperty("--mx", event.clientX - r.left + "px");
      surface.style.setProperty("--my", event.clientY - r.top + "px");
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

  // source/sliders/palette.mjs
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
  function attachCustomColor(group, frame, onChange, setPalette) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "palette-swatch palette-custom";
    button.dataset.palette = "custom";
    button.setAttribute("aria-label", "Custom color");
    button.title = "Custom color";
    button.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-expanded", "false");
    const panel = document.createElement("div");
    panel.className = "custom-color-panel";
    panel.setAttribute("popover", "auto");
    panel.innerHTML = '<div class="custom-color-heading"><strong>Custom color</strong><button type="button" aria-label="Close color picker">×</button></div><button class="color-well-button" type="button" aria-expanded="false"><span>Choose any color</span><span class="color-well" aria-hidden="true"></span></button><div class="color-editor"><div class="color-editor-clip"><div class="color-editor-content" inert><div class="color-plane" role="group" tabindex="0" aria-label="Saturation and brightness. Use left and right arrows for saturation, up and down for brightness."><span class="color-point"></span></div><label class="hue-row"><span>Hue</span><input type="range" min="0" max="359" step="1" value="212" aria-label="Hue"></label></div></div></div><label class="hex-row"><span>HEX</span><input type="text" value="#55749a" maxlength="7" spellcheck="false" autocomplete="off" aria-label="HEX color"></label><p class="color-hint">Text contrast adjusts automatically.</p><span class="color-error" role="status"></span>';
    const well = panel.querySelector(".color-well-button"), editor = panel.querySelector(".color-editor"), content = panel.querySelector(".color-editor-content"), plane = panel.querySelector(".color-plane"), hue2 = panel.querySelector("[type=range]"), hex = panel.querySelector("[type=text]"), error = panel.querySelector(".color-error");
    let timer, paintFrame, last = frame.dataset.palette?.startsWith("#") ? frame.dataset.palette : "#55749a", hsv = toHsv(last), dragging = false;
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
      const rect = button.getBoundingClientRect(), height = panel.offsetHeight;
      panel.style.left = Math.max(12, Math.min(innerWidth - 276, rect.right - 264)) + "px";
      panel.style.top = Math.max(12, Math.min(innerHeight - height - 12, rect.bottom + 8)) + "px";
    }
    const resize = new ResizeObserver(position);
    frame.addEventListener("savepalettechange", (event) => {
      if (event.detail.startsWith("#")) {
        last = event.detail;
        button.dataset.palette = last;
        button.style.setProperty("--custom-color", last);
      }
    });
    function flushPalette() {
      cancelAnimationFrame(paintFrame);
      paintFrame = void 0;
      if (frame.isConnected) setPalette(frame, last);
    }
    function commit() {
      clearTimeout(timer);
      timer = void 0;
      if (!frame.isConnected) return;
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
      button.dataset.palette = last;
      button.style.setProperty("--custom-color", last);
      if (!paintFrame) paintFrame = requestAnimationFrame(flushPalette);
      for (const swatch of group.querySelectorAll(".palette-swatch")) swatch.setAttribute("aria-pressed", String(swatch === button));
      const dialog = group.closest("dialog");
      for (const action of dialog?.querySelectorAll("#copy-source,#download-link") || []) action.disabled = true;
      clearTimeout(timer);
      timer = setTimeout(commit, 120);
    }
    well.addEventListener("click", () => {
      const open = well.getAttribute("aria-expanded") !== "true";
      well.setAttribute("aria-expanded", String(open));
      editor.classList.toggle("is-open", open);
      content.inert = !open;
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
          button.focus();
        }
      }
    });
    panel.querySelector("button").addEventListener("click", () => {
      panel.hidePopover();
      button.focus();
    });
    panel.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        panel.hidePopover();
        button.focus();
      }
    });
    panel.addEventListener("toggle", (event) => {
      const open = event.newState === "open";
      button.setAttribute("aria-expanded", String(open));
      if (open) resize.observe(panel);
      else {
        resize.disconnect();
        if (timer) commit();
      }
    });
    button.addEventListener("click", () => {
      if (panel.matches(":popover-open")) {
        panel.hidePopover();
        return;
      }
      const active = frame.dataset.palette;
      if (active?.startsWith("#")) last = active;
      hsv = toHsv(last);
      paint();
      error.textContent = "";
      hex.removeAttribute("aria-invalid");
      panel.showPopover();
      position();
    });
    group.addEventListener("click", (event) => {
      if (event.target.closest(".palette-swatch") !== button && !panel.contains(event.target)) {
        clearTimeout(timer);
        timer = void 0;
        cancelAnimationFrame(paintFrame);
        paintFrame = void 0;
        if (panel.matches(":popover-open")) panel.hidePopover();
      }
    });
    if (frame.dataset.palette?.startsWith("#")) {
      button.dataset.palette = last;
      button.style.setProperty("--custom-color", last);
    }
    group.append(button, panel);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(paintFrame);
      resize.disconnect();
      if (panel.matches(":popover-open")) panel.hidePopover();
      panel.remove();
      button.remove();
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

  // entry-glass-share.mjs
  globalThis.SLGlassMore ??= {};
  globalThis.SLGlassMore["glass-share"] = createHost({ ...{ "family": "buttons", "kind": "glass-share", "stage": "legacy", "markup": '<div class="blobs"><i></i><i></i><i></i></div>\n  <div class="mx gl" id="share"><span class="lit"></span>\n    <div class="ly on" data-k="a"><button class="tx">Share</button></div>\n    <div class="ly" data-k="b">\n      <button class="bead" style="--i:0;--fx:54px" data-msg="Link copied" aria-label="Copy link"><svg class="i-link" viewBox="0 0 24 24"><path class="a" d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path class="b" d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg></button>\n      <button class="bead" style="--i:1;--fx:18px" data-msg="Sent by email" aria-label="Email"><svg class="i-mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path class="flap" d="m4 7 8 6 8-6"/></svg></button>\n      <button class="bead" style="--i:2;--fx:-18px" data-msg="Sent in chat" aria-label="Message"><svg class="i-chat" viewBox="0 0 24 24"><g class="bubble"><path d="M5 18.5V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H8z"/><circle class="dot3" cx="9" cy="10" r="1.1"/><circle class="dot3" cx="12" cy="10" r="1.1"/><circle class="dot3" cx="15" cy="10" r="1.1"/></g></svg></button>\n      <button class="bead" style="--i:3;--fx:-54px" data-msg="QR code ready" aria-label="QR code"><svg class="i-qr" viewBox="0 0 24 24"><rect class="q1" x="4" y="4" width="6" height="6" rx="1"/><rect class="q2" x="14" y="4" width="6" height="6" rx="1"/><rect class="q3" x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2"/><path class="scan" d="M3 12h18"/></svg></button>\n    </div>\n    <div class="ly" data-k="c"><span class="tx" id="shareMsg">Link copied</span></div>\n  </div>', "css": `\r
*{box-sizing:border-box}\r
body{margin:0;background:#f4f5f7;color:#1a1c23;font:500 15px/1.4 'Instrument Sans',sans-serif;-webkit-font-smoothing:antialiased;}\r
button{font:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}\r
svg{display:block;overflow:visible}\r
:host{--ease:cubic-bezier(.3,.7,.2,1);--spring:cubic-bezier(.34,1.3,.5,1)}\r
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
.tile{position:relative;height:250px;border-radius:22px;overflow:clip;isolation:isolate;contain:strict;display:grid;place-items:center;background:var(--tile);color:var(--ink);transition:background .4s}\r
.blobs{position:absolute;inset:0;z-index:-1}\r
.blobs i{position:absolute;width:300px;height:300px;margin:-150px 0 0 -150px;border-radius:50%;background:radial-gradient(circle,var(--c),transparent 62%);transition:--c .5s;animation:drift var(--d) ease-in-out infinite alternate}\r
.blobs i:nth-child(1){left:var(--x1,32%);top:var(--y1,38%);--c:var(--c1);--d:15s;--tx:50px;--ty:30px}\r
.blobs i:nth-child(2){left:var(--x2,70%);top:var(--y2,66%);--c:var(--c2);--d:18s;--tx:-45px;--ty:-30px}\r
.blobs i:nth-child(3){left:var(--x3,62%);top:var(--y3,26%);--c:var(--c3);--d:21s;--tx:-40px;--ty:40px}\r
.tile.alt1{--x1:66%;--y1:34%;--x2:30%;--y2:70%;--x3:40%;--y3:24%}\r
.tile.alt2{--x1:50%;--y1:72%;--x2:76%;--y2:30%;--x3:24%;--y3:36%}\r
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
/* icons that move with their meaning */\r
.bead:hover .i-link .a{translate:1.2px -1.2px}.bead:hover .i-link .b{translate:-1.2px 1.2px}\r
.bead:hover .i-mail{translate:0 -1px}\r
.i-mail .flap{stroke-dasharray:22;stroke-dashoffset:0}\r
.bead:hover .i-mail .flap{animation:draw .5s var(--ease) both}\r
@keyframes draw{from{stroke-dashoffset:22;opacity:0}12%{opacity:1}to{stroke-dashoffset:0;opacity:1}}\r
.bead:hover .i-chat .bubble{translate:0 -1.2px}\r
.i-chat .dot3{fill:currentColor;stroke:none;opacity:0;translate:0 1px}\r
.bead:hover .i-chat .dot3{opacity:1;translate:0 0}\r
.bead:hover .i-chat .dot3:nth-of-type(2){transition-delay:.06s}.bead:hover .i-chat .dot3:nth-of-type(3){transition-delay:.12s}\r
.i-qr .scan{opacity:0}\r
.bead:hover .i-qr .scan{animation:scan 1s var(--ease) infinite}\r
@keyframes scan{0%{translate:0 -7px;opacity:0}20%{opacity:1}80%{opacity:1}100%{translate:0 7px;opacity:0}}\r
/* mute: the slash draws in; going back it retracts and only then disappears, so no round cap is left behind */\r
.bead .slash{stroke-dasharray:24;stroke-dashoffset:24;opacity:0;transition:stroke-dashoffset .34s var(--ease),opacity 0s .34s}\r
.off .slash{stroke-dashoffset:0;opacity:1;transition:stroke-dashoffset .34s var(--ease),opacity 0s}\r
.off .i-mic .body{scale:.82;opacity:.5}.off .i-mic .stand{opacity:.5}\r
.off .i-cam .lens{translate:-2px 0;opacity:.35}.off .i-cam .box{opacity:.6}\r
.bead.off{background:var(--inv);color:var(--inv-ink)}.bead.off:hover{background:var(--inv-h)}\r
.bead:not(.off):hover .i-mic .body{translate:0 -1px}\r
.bead:not(.off):hover .i-cam .lens{translate:1.5px 0}\r
.bead svg .i-phone{transition:rotate .45s var(--ease)}\r
.bead.red:hover .i-phone{rotate:-135deg}\r
\r
/* liquid fill used by progress and hold */\r
.fill{position:absolute;inset:0;transform-origin:left;scale:var(--p,0) 1;background:linear-gradient(90deg,color-mix(in srgb,var(--c1) 32%,transparent),color-mix(in srgb,var(--c3) 50%,transparent))}\r
.fill::after{content:'';position:absolute;top:0;bottom:0;right:0;width:40px;background:linear-gradient(90deg,transparent,rgb(255 255 255/.5));filter:blur(4px)}\r
\r
/* Generate: colour flows inside the glass while it works */\r
.flow{position:absolute;inset:-20px;opacity:0;transition:opacity .5s;filter:blur(10px)}\r
.flow i{position:absolute;width:90px;height:90px;border-radius:50%;animation:swim 2.4s ease-in-out infinite alternate;animation-play-state:paused}\r
.working .flow i{animation-play-state:running}\r
.flow i:nth-child(1){left:0;top:0;background:var(--c1)}\r
.flow i:nth-child(2){left:40%;top:20px;background:var(--c2);animation-duration:1.9s;animation-direction:alternate-reverse}\r
.flow i:nth-child(3){right:0;top:-10px;background:var(--c3);animation-duration:2.8s}\r
@keyframes swim{to{translate:60px 10px}}\r
.working .flow{opacity:.55}\r
.sheen{background:linear-gradient(100deg,var(--ink) 44%,var(--hi) 50%,var(--ink) 56%) 0 0/250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:sheen 1.4s linear infinite}\r
@keyframes sheen{from{background-position:120% 0}to{background-position:-120% 0}}\r
\r
/* Record */\r
.dot{width:10px;height:10px;border-radius:5px;background:#ff4d4d;animation:pulse 1.1s ease-in-out infinite alternate}\r
@keyframes pulse{to{opacity:.35}}\r
.wave{display:flex;align-items:center;gap:3px;height:24px;margin:0 4px}\r
.wave i{width:3px;height:24px;border-radius:2px;background:currentColor;scale:1 .25;animation:bar var(--d) ease-in-out infinite alternate;animation-play-state:paused}\r
.ly.on .wave i{animation-play-state:running}\r
@keyframes bar{to{scale:1 var(--h)}}\r
.num{font-variant-numeric:tabular-nums}\r
\r
/* Undo: the glass drains while you can still undo */\r
.drain{position:absolute;left:0;right:0;bottom:0;height:3px;transform-origin:left;background:currentColor;opacity:0;transition:opacity .3s}\r
.undoing .drain{opacity:.45;animation:drain 5s linear forwards}\r
@keyframes drain{to{scale:0 1}}\r
\r
/* Hold */\r
.hold .fill{background:linear-gradient(90deg,rgb(255 90 90/.28),rgb(255 90 90/.48));transition:scale .45s var(--ease)}\r
.hold.holding .fill{transition:scale 1.2s linear}\r
.ripple{position:absolute;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;pointer-events:none;z-index:-1;\r
  background:radial-gradient(circle,rgb(255 255 255/0) 40%,rgb(255 255 255/.6) 62%,rgb(255 255 255/0) 72%);animation:ripple 1.1s var(--ease) forwards}\r
@keyframes ripple{from{scale:.2;opacity:1}to{scale:9;opacity:0}}\r
\r
.link{text-decoration:underline;text-underline-offset:3px;text-decoration-color:color-mix(in srgb,currentColor 35%,transparent)}\r
\r
@media (prefers-reduced-motion:reduce){.blobs i,.flow i,.wave i{animation:none}}\r
@property --c{syntax:'<color>';inherits:true;initial-value:transparent}\r
/* the package fills its frame: one tile, one control */\r
html,body{height:100%;margin:0;background:transparent}\r
body>.tile{position:fixed;inset:0;height:auto;border-radius:0}\r
/* the backdrop drifts only under the pointer: at rest nothing re-blurs, so a page of many Glass pieces scrolls smoothly */\r
.tile:not(.live) .blobs i{animation-play-state:paused}\r
/* Solid custom scene: one flat colour, no drifting shapes; the glass shows itself by its edge */\r
.tile[data-solid="1"] .blobs{display:none}\r
.tile[data-solid="1"][data-tone=light]{--g:rgb(255 255 255/.42);--edge:inset 0 1px 0 rgb(255 255 255/.9),inset 0 -1px 0 rgb(0 0 0/.06),inset 0 0 0 1px rgb(255 255 255/.35);--drop:0 1px 2px rgb(0 0 0/.06),0 12px 28px rgb(0 0 0/.16)}\r
.tile[data-solid="1"][data-tone=dark]{--edge:inset 0 1px 0 rgb(255 255 255/.22),inset 0 0 0 1px rgb(255 255 255/.1);--drop:0 1px 2px rgb(0 0 0/.3),0 12px 28px rgb(0 0 0/.45)}\r
` }, attachScene, paletteCSS, mountControls }, (tile) => mount(tile, "pastel"));
})();
