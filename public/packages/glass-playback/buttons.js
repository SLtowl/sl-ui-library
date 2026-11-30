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
      const doc = host.ownerDocument, root = host.shadowRoot || host.attachShadow({ mode: "open" }), text2 = options.cssText || css;
      let cache = sheets.get(doc);
      if (!cache) {
        cache = /* @__PURE__ */ new Map();
        sheets.set(doc, cache);
      }
      let sheet = cache.get(text2);
      if (!sheet) {
        sheet = new CSSStyleSheet();
        sheet.replaceSync(text2);
        cache.set(text2, sheet);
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

  // source/playback/models.mjs
  function snap(value, min, max, step = 1) {
    const n = Number(value);
    const bounded = Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));
    return Math.min(max, Math.max(min, Number((min + Math.round((bounded - min) / step) * step).toFixed(6))));
  }
  var timeLabel = (value) => {
    const n = Math.max(0, Math.floor(Number(value) || 0));
    return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
  };

  // source/playback/shared.mjs
  function frame(root, kind, options = {}) {
    const abort = new AbortController(), cleanups = [];
    let alive = true;
    root.querySelector(".gs-stage").innerHTML = '<div class="gs-shell gl gs-' + kind + ' gs-head"><span class="lit" aria-hidden="true"></span><div class="gs-content"></div></div>';
    return { root, body: root.querySelector(".gs-content"), on: (target, type, fn, extra = {}) => target.addEventListener(type, fn, { ...extra, signal: abort.signal }), dispose: (fn) => cleanups.push(fn), get alive() {
      return alive;
    }, status(text2) {
      root.querySelector(".gs-status").textContent = text2;
    }, emit(value) {
      options.onChange?.(structuredClone(value));
      root.dispatchEvent(new CustomEvent("sl-slider-change", { bubbles: true, composed: true, detail: structuredClone(value) }));
    }, destroy() {
      if (!alive) return;
      alive = false;
      for (const fn of cleanups) fn();
      abort.abort();
      delete root.dataset.drag;
      delete root.dataset.follow;
    } };
  }
  function pointerMotion(ui) {
    const win = ui.root.ownerDocument.defaultView;
    let settle;
    const clear = () => {
      win.clearTimeout(settle);
      settle = void 0;
      delete ui.root.dataset.drag;
      delete ui.root.dataset.follow;
    };
    ui.dispose(clear);
    return { start() {
      if (!ui.alive) return;
      win.clearTimeout(settle);
      settle = void 0;
      ui.root.dataset.drag = "true";
      ui.root.dataset.follow = "true";
    }, stop() {
      delete ui.root.dataset.drag;
      win.clearTimeout(settle);
      if (!ui.alive) {
        clear();
        return;
      }
      if (ui.root.dataset.follow) settle = win.setTimeout(clear, 90);
    } };
  }
  function text(ui, tag, className, value) {
    const el = ui.root.ownerDocument.createElement(tag);
    el.className = className;
    el.textContent = value;
    return el;
  }
  function range(ui, { label, min, max, step = 1, value, format = String, onInput }) {
    const rail = text(ui, "div", "gs-rail", ""), input = ui.root.ownerDocument.createElement("input");
    input.type = "range";
    input.className = "gs-native";
    input.min = min;
    input.max = max;
    input.step = step;
    input.setAttribute("aria-label", label);
    const track = text(ui, "span", "gs-track", ""), fill = text(ui, "span", "gs-fill", ""), knob = text(ui, "span", "gs-knob", "");
    for (const el of [track, fill, knob]) el.setAttribute("aria-hidden", "true");
    rail.append(input, track, fill, knob);
    const motion = pointerMotion(ui);
    let current = value, drag;
    function set(next) {
      current = snap(next, min, max, step);
      input.value = current;
      input.setAttribute("aria-valuetext", format(current));
      const p = (current - min) / (max - min);
      knob.style.left = `calc(${p * 100}% - ${28 * p}px)`;
      fill.style.width = `calc(${p * 100}% - ${28 * p}px)`;
    }
    ui.on(input, "input", () => {
      const value2 = snap(input.valueAsNumber, min, max, step);
      set(value2);
      onInput(value2);
    });
    ui.on(input, "pointerdown", (event) => {
      const r = knob.getBoundingClientRect();
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
      if (Math.abs(event.clientX - (r.left + r.width / 2)) <= 14) motion.start();
    });
    const stop = () => {
      drag = void 0;
      motion.stop();
    };
    ui.on(ui.root.ownerDocument, "pointermove", (event) => {
      if (drag?.id === event.pointerId && Math.abs(event.clientX - drag.x) + Math.abs(event.clientY - drag.y) > 3) motion.start();
    }, { capture: true });
    ui.on(ui.root.ownerDocument, "pointerup", stop, { capture: true });
    ui.on(ui.root.ownerDocument, "pointercancel", stop, { capture: true });
    ui.on(ui.root.ownerDocument.defaultView, "blur", stop);
    ui.dispose(stop);
    set(value);
    return { element: rail, input, set, get value() {
      return current;
    } };
  }

  // source/playback/playback.mjs
  var heights = [12, 20, 30, 18, 38, 48, 28, 16, 36, 54, 42, 22, 32, 50, 60, 40, 24, 44, 32, 18, 30, 48, 38, 22, 54, 64, 44, 28, 40, 56, 34, 20, 30, 46, 32, 18, 26, 40, 28, 14];
  var glyph = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="gp-play-symbol" d="m9 6 9 6-9 6Z"/><path class="gp-pause-symbol" d="M9 6v12M16 6v12"/></svg>';
  function mount(root, options = {}) {
    const duration = options.duration ?? 84, initial = options.initial ?? Math.min(14, duration);
    if (!Number.isFinite(duration) || duration < 0.01) throw new RangeError("Duration must be at least0.01 seconds.");
    if (!Number.isFinite(initial)) throw new TypeError("Initial time must be finite.");
    if (options.onChange !== void 0 && typeof options.onChange !== "function") throw new TypeError("onChange must be a function.");
    const ui = frame(root, "playback"), win = root.ownerDocument.defaultView, doc = root.ownerDocument, calm = win.matchMedia("(prefers-reduced-motion: reduce)");
    const initialTime = Math.max(0, Math.min(duration, initial));
    let time = initialTime, playing = false, raf = 0, last = 0, seeking, hover, paintAt = 0, visuals = [];
    const snapshot = () => ({ time: Number(time.toFixed(2)), duration, playing });
    const emit = (reason) => {
      const state = snapshot();
      options.onChange?.(structuredClone(state));
      root.dispatchEvent(new CustomEvent("sl-playback-change", { bubbles: true, composed: true, detail: { ...state, reason } }));
    };
    const control = range(ui, { label: "Playback position", min: 0, max: duration, step: 0.01, value: time, format: (value) => timeLabel(value) + " of " + timeLabel(duration), onInput: (value) => seek(value) });
    const wave = text(ui, "div", "gp-wave", ""), base = text(ui, "div", "gp-wave-bars", ""), played = text(ui, "div", "gp-wave-bars gp-played", ""), progress = text(ui, "div", "gp-progress", ""), bars = [];
    wave.setAttribute("aria-hidden", "true");
    function fitWave() {
      const count = Math.max(2, Math.min(heights.length, Math.floor((wave.clientWidth + 2) / 5)));
      if (bars[0]?.length === count) return;
      bars.length = 0;
      for (const layer of [base, played]) {
        layer.replaceChildren();
        const group = [];
        for (let i = 0; i < count; i++) {
          const height = heights[Math.round(i * (heights.length - 1) / (count - 1))], bar = text(ui, "i", "", "");
          bar.style.setProperty("--rest", String((10 + height * 0.32) / 24));
          layer.append(bar);
          group.push(bar);
        }
        bars.push(group);
      }
      wavePaint();
    }
    progress.append(played);
    wave.append(base, progress);
    control.element.prepend(wave);
    const row = text(ui, "div", "gp-row", ""), button = text(ui, "button", "gp-play", ""), clock = text(ui, "div", "gp-clock", ""), elapsed = text(ui, "span", "gp-elapsed", ""), total = text(ui, "span", "gp-total", timeLabel(duration)), tip = text(ui, "span", "gp-tip", ""), markerLayer = text(ui, "span", "gp-marker", "");
    markerLayer.setAttribute("aria-hidden", "true");
    markerLayer.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect y="24" width="4" height="32" rx="2" fill="white" stroke="rgba(30,40,65,.18)" stroke-width="1"/></svg>';
    const marker = markerLayer.querySelector("rect");
    clock.setAttribute("aria-hidden", "true");
    tip.setAttribute("aria-hidden", "true");
    clock.append(elapsed, total);
    control.element.append(markerLayer, tip);
    button.type = "button";
    button.innerHTML = glyph;
    button.setAttribute("aria-label", "Play preview");
    const label = text(ui, "span", "gp-sr", options.title ?? "Playback");
    row.append(label, button, control.element, clock);
    ui.body.append(row);
    function wavePaint() {
      const focus = hover ?? (playing ? control.value / duration : void 0), active = focus !== void 0 && !calm.matches;
      for (let i = 0; i < (bars[0]?.length || 0); i++) {
        const distance = i / (bars[0].length - 1) - (focus ?? 0), lift = active ? Math.exp(-distance * distance / 0.011) * 1.15 : 0;
        for (const group of bars) group[i].style.setProperty("--lift", String(lift));
      }
      const p = seeking !== void 0 ? control.value / duration : hover ?? control.value / duration;
      tip.style.left = `calc(${p * 100}% + ${14 - 28 * p}px)`;
      tip.textContent = timeLabel(p * duration);
      control.element.dataset.preview = String(hover !== void 0 || seeking !== void 0);
    }
    function paint() {
      control.set(time);
      const p = control.value / duration;
      progress.style.right = 100 - p * 100 + "%";
      marker.style.x = `calc(${p * 100}% + ${12 - 28 * p}px)`;
      elapsed.textContent = timeLabel(control.value);
      root.dataset.playing = String(playing);
      button.setAttribute("aria-label", playing ? "Pause preview" : "Play preview");
      wavePaint();
      paintAt = win.performance.now();
    }
    const leaveClock = () => {
      delete root.dataset.clock;
    };
    const cancel = () => {
      win.cancelAnimationFrame(raf);
      raf = 0;
      if (visuals.length && ui.alive) paint();
      for (const animation of visuals) animation.cancel();
      visuals = [];
    };
    const syncTime = () => {
      if (playing && seeking === void 0) {
        const now = win.performance.now();
        time = Math.min(duration, time + Math.max(0, now - last) / 1e3);
        last = now;
      }
    };
    const schedule = () => {
      if (ui.alive && playing && seeking === void 0 && !raf) {
        last = win.performance.now();
        root.dataset.clock = "true";
        paint();
        const p = time / duration, timing = { duration: Math.max(1, (duration - time) * 1e3), easing: "linear", fill: "both" };
        visuals = [marker.animate([{ x: `calc(${p * 100}% + ${12 - 28 * p}px)` }, { x: "calc(100% - 16px)" }], timing), progress.animate([{ right: 100 - p * 100 + "%" }, { right: "0%" }], timing)];
        for (const animation of visuals) animation.startTime = last;
        raf = win.requestAnimationFrame(tick);
      }
    };
    function seek(value, notify = true) {
      cancel();
      leaveClock();
      time = value;
      last = win.performance.now();
      if (time >= duration) playing = false;
      paint();
      schedule();
      if (notify) emit("seek");
    }
    function tick(now) {
      raf = 0;
      if (!ui.alive || !playing || seeking !== void 0) return;
      time = Math.min(duration, time + Math.max(0, now - last) / 1e3);
      last = now;
      if (time >= duration) {
        playing = false;
        cancel();
        paint();
        ui.status("Preview finished");
        emit("ended");
        return;
      }
      if (now - paintAt >= 80) paint();
      raf = win.requestAnimationFrame(tick);
    }
    function setPlaying(value) {
      if (!ui.alive) return;
      syncTime();
      cancel();
      playing = !!value;
      if (playing && time >= duration) time = 0;
      paint();
      schedule();
    }
    function finishSeek(event) {
      if (seeking === void 0 || event?.pointerId !== void 0 && event.pointerId !== seeking) return;
      seeking = void 0;
      wavePaint();
      schedule();
    }
    ui.on(button, "click", () => {
      setPlaying(!playing);
      ui.status(playing ? "Silent preview playing" : "Preview paused");
      emit("toggle");
    });
    ui.on(control.input, "keydown", (event) => {
      const directions = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 };
      if (event.key in directions || event.key === "Home" || event.key === "End") {
        hover = void 0;
        wavePaint();
      }
      if (!(event.key in directions)) return;
      event.preventDefault();
      const delta = directions[event.key] * (event.shiftKey && event.key.startsWith("Arrow") ? 10 : 1);
      seek(Math.max(0, Math.min(duration, time + delta)));
    });
    const pointerRatio = (x) => {
      const r = control.element.getBoundingClientRect();
      return Math.max(0, Math.min(1, (x - r.left - 14) / Math.max(1, r.width - 28)));
    };
    ui.on(control.input, "pointerdown", (event) => {
      if (seeking !== void 0 || event.button > 0) return;
      syncTime();
      cancel();
      leaveClock();
      seeking = event.pointerId;
      hover = pointerRatio(event.clientX);
      wavePaint();
    });
    ui.on(control.input, "pointermove", (event) => {
      hover = pointerRatio(event.clientX);
      wavePaint();
    });
    ui.on(control.input, "pointerleave", () => {
      hover = void 0;
      wavePaint();
    });
    ui.on(control.input, "focus", () => {
      control.element.dataset.focus = "true";
    });
    ui.on(control.input, "blur", () => {
      delete control.element.dataset.focus;
    });
    ui.on(calm, "change", wavePaint);
    ui.on(doc, "pointerup", finishSeek, { capture: true });
    ui.on(doc, "pointercancel", finishSeek, { capture: true });
    ui.on(win, "blur", () => {
      seeking = void 0;
      hover = void 0;
      setPlaying(false);
    });
    ui.on(doc, "visibilitychange", () => {
      if (doc.hidden) {
        seeking = void 0;
        setPlaying(false);
      }
    });
    ui.dispose(() => {
      cancel();
      seeking = void 0;
      hover = void 0;
      delete root.dataset.playing;
      delete root.dataset.clock;
    });
    const waveSize = new win.ResizeObserver(fitWave);
    waveSize.observe(wave);
    ui.dispose(() => waveSize.disconnect());
    fitWave();
    ui.status("Silent local preview");
    paint();
    return {
      get state() {
        return structuredClone(snapshot());
      },
      set(value) {
        if (!ui.alive) return;
        if (!Number.isFinite(value)) throw new TypeError("Time must be finite.");
        seek(Math.max(0, Math.min(duration, value)), false);
      },
      setPlaying,
      reset() {
        if (!ui.alive) return;
        cancel();
        leaveClock();
        playing = false;
        seeking = void 0;
        hover = void 0;
        time = initialTime;
        paint();
        ui.status("Silent local preview");
      },
      destroy() {
        ui.destroy();
      }
    };
  }

  // source/playback/scene.mjs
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

  // source/playback/palette.mjs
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
      const rect = button.getBoundingClientRect(), height = panel.offsetHeight;
      panel.style.left = Math.max(12, Math.min(innerWidth - 276, rect.right - 264)) + "px";
      panel.style.top = Math.max(12, Math.min(innerHeight - height - 12, rect.bottom + 8)) + "px";
    }
    const resize = new ResizeObserver(position);
    frame2.addEventListener("savepalettechange", (event) => {
      if (event.detail.startsWith("#")) {
        last = event.detail;
        button.dataset.palette = last;
        button.style.setProperty("--custom-color", last);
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
      if (event.target.closest(".palette-swatch") !== button && !panel.contains(event.target)) {
        clearTimeout(timer);
        timer = void 0;
        cancelAnimationFrame(paintFrame);
        paintFrame = void 0;
        if (panel.matches(":popover-open")) panel.hidePopover();
      }
    });
    if (frame2.dataset.palette?.startsWith("#")) {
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

  // entry-glass-playback.mjs
  globalThis.SLGlassMore ??= {};
  globalThis.SLGlassMore["glass-playback"] = createHost({ ...{ "family": "playback", "kind": "playback", "stage": "gs", "css": `:host{--ease:cubic-bezier(.3,.7,.2,1);--spring:cubic-bezier(.34,1.3,.5,1)}\r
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

:host{display:block;min-width:0;font:500 15px/1.4 'Instrument Sans',sans-serif}*,*::before,*::after{box-sizing:border-box}button,input{font:inherit;color:inherit}button{border:0;background:none;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}svg{display:block;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;width:18px;height:18px;pointer-events:none}button:focus-visible{outline:2px solid var(--ink);outline-offset:-3px}button:disabled{opacity:.35;cursor:default}
.tile{height:auto;min-height:340px;contain:layout paint style;border-radius:24px;font:500 15px/1.4 'Instrument Sans',sans-serif}.blobs i{animation-play-state:paused}.tile.live:not(.busy):not(.away) .blobs i{animation-play-state:running}.tile[data-solid="1"] .blobs{display:none}.gs-stage{display:grid;place-items:center;min-height:340px;width:100%;padding:66px 20px 64px;min-width:0}.gs-shell{position:relative;width:100%;max-width:320px;min-height:48px;border-radius:24px;color:var(--ink);isolation:isolate;box-shadow:var(--edge)!important;transition:background-color .3s var(--ease)}.gs-content{position:relative;z-index:3;min-width:0}.gs-shell>.lit{z-index:0}.gs-shell:hover>.lit{opacity:.65}.gs-status{position:absolute;left:20px;right:20px;bottom:18px;margin:0;text-align:center;color:var(--mute);font-size:12px;line-height:18px;min-height:18px}.palette-host{position:absolute;inset:0;pointer-events:none;z-index:8}.gs-top{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:40px;padding:12px 16px 0}.gs-title{font-size:14px;min-width:0}.gs-value{font-size:13px;white-space:nowrap;font-variant-numeric:tabular-nums;color:var(--mute);flex:none}.gs-range-row{display:flex;align-items:center;gap:10px;padding:0 12px 5px;min-width:0}.gs-rail{position:relative;height:36px;min-width:0;flex:1;width:100%;touch-action:none}.gs-native{position:absolute;inset:0;z-index:5;width:100%;height:36px;appearance:none;-webkit-appearance:none;opacity:0;background:transparent;padding:0;border:0;margin:0;cursor:ew-resize;touch-action:none}.gs-native::-webkit-slider-runnable-track{height:4px;background:transparent}.gs-native::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;border:0;margin-top:-12px;background:transparent;border-radius:50%}.gs-native::-moz-range-track{height:4px;background:transparent;border:0}.gs-native::-moz-range-thumb{width:28px;height:28px;border:0;background:transparent;border-radius:50%}.gs-track,.gs-fill{position:absolute;top:16px;left:14px;height:4px;border-radius:3px;pointer-events:none}.gs-track{right:14px;background:color-mix(in srgb,var(--ink) 12%,transparent)}.gs-fill{background:var(--inv);transition:width .24s var(--ease)}.gs-knob,.gs-handle{position:absolute;top:4px;width:28px;height:28px;border-radius:50%;background:#fff;box-shadow:var(--bead-edge);pointer-events:none;transition:left .24s var(--ease),background-color .25s var(--ease),scale .16s var(--ease)}.gs-native:focus-visible~.gs-knob{outline:2px solid var(--ink);outline-offset:2px}.gs-native:active~.gs-knob{scale:1.04}.gs-rail:hover .gs-knob,.gs-handle:hover{background:#fff}.tile[data-tone=dark] .gs-fill{background:rgb(255 255 255/.45)}.gs-preview{padding:4px 16px 14px;min-height:76px;display:grid;place-items:center;min-width:0}.gs-preview p{margin:0;max-width:100%;overflow-wrap:anywhere}.gs-small-button{display:grid;place-items:center;width:28px;height:28px;flex:none;border-radius:14px;background:var(--bead);transition:background-color .25s var(--ease),scale .16s var(--ease)}.gs-small-button:hover{background:var(--bead-h)}.gs-small-button:active{scale:.94}.gs-small-button svg{width:15px;height:15px}.gs-zoom-controls{display:flex;align-items:center;gap:6px}.gs-zoom-controls .gs-value{min-width:39px;text-align:center}
.gs-levels{display:flex;align-items:flex-end;gap:4px;height:22px}.gs-levels i{width:4px;height:var(--h);border-radius:2px;background:var(--ink);opacity:.15;transition:opacity .25s var(--ease)}.gs-volume .gs-top .gs-title{display:flex;align-items:center;gap:8px}.gs-sound-mid,.gs-sound-high{opacity:1;transition:opacity .25s var(--ease)}[data-level=low] .gs-sound-high,[data-level=muted] .gs-sound-high,[data-level=muted] .gs-sound-mid{opacity:0}.gs-silent{stroke-dasharray:1;stroke-dashoffset:1;opacity:0;transition:stroke-dashoffset .32s var(--ease),opacity .25s var(--ease)}[data-level=muted] .gs-silent{stroke-dashoffset:0;opacity:1}
.gs-light-card{width:112px;height:48px;display:flex;align-items:center;justify-content:center;gap:6px;border-radius:12px;background:var(--c1);filter:brightness(var(--brightness,.75));transition:filter .26s var(--ease)}.gs-light-card i{height:4px;border-radius:2px;background:rgb(255 255 255/.9)}.gs-light-card i:nth-child(1){width:30px}.gs-light-card i:nth-child(2){width:17px}.gs-light-card i:nth-child(3){width:9px}
.gs-zoom-window{display:grid;place-items:center;width:100%;max-width:188px;height:84px;overflow:clip;border-radius:12px;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ink) 10%,transparent);background:color-mix(in srgb,var(--bead) 30%,transparent)}.gs-paper{width:80px;height:54px;padding:12px;display:grid;align-content:center;gap:5px;border-radius:7px;background:var(--bead-h);box-shadow:var(--bead-edge);transform:scale(var(--zoom,1));transition:transform .26s var(--ease)}.gs-paper i,.gs-radius-card i{display:block;height:3px;width:100%;border-radius:2px;background:var(--mute);opacity:.4}.gs-paper i:nth-child(2){width:70%}
.gs-checker{display:grid;place-items:center;width:120px;height:64px;border-radius:10px;background:repeating-conic-gradient(rgb(100 110 130/.14) 0 25%,transparent 0 50%) 0 0/12px 12px}.gs-alpha-shape{width:92px;height:44px;border-radius:10px;background:var(--c1);opacity:var(--alpha,.8);transition:opacity .26s var(--ease)}.gs-type-preview{min-height:100px}.gs-type-sample{font-size:var(--size,20px);line-height:1.25;text-align:center;transition:font-size .26s var(--ease)}.gs-leading-preview{min-height:112px}.gs-leading-sample{font-size:15px;line-height:var(--leading,1.5);white-space:pre-line;transition:line-height .26s var(--ease)}.gs-radius-card{width:128px;height:64px;padding:16px;display:grid;align-content:center;gap:5px;border-radius:var(--radius,14px);background:var(--bead);box-shadow:var(--bead-edge);transition:border-radius .26s var(--ease)}.gs-radius-card i:nth-child(2){width:65%}.gs-blur-window{display:grid;place-items:center;width:100%;height:68px;overflow:clip;border-radius:12px}.gs-blur-art{display:flex;align-items:center;gap:8px;filter:blur(var(--blur,0px));transition:filter .26s var(--ease)}.gs-blur-art i{display:block;width:30px;height:30px;border-radius:50%;background:var(--c1)}.gs-blur-art i:nth-child(2){background:var(--c2);width:22px;height:22px;margin-left:-18px}.gs-blur-art span{font-size:15px}
.gs-dual{position:relative;height:42px;margin:2px 12px 4px;touch-action:none}.gs-dual .gs-track,.gs-dual .gs-band{position:absolute;top:19px;left:14px;right:14px;height:4px;border-radius:3px;background:color-mix(in srgb,var(--ink) 12%,transparent);pointer-events:none}.gs-dual .gs-band{background:var(--inv);transition:left .24s var(--ease),right .24s var(--ease)}.tile[data-tone=dark] .gs-band{background:rgb(255 255 255/.45)}.gs-handle{top:7px;pointer-events:auto;cursor:ew-resize;touch-action:none;z-index:2}.gs-handle:focus{z-index:3}.gs-handle:focus-visible{outline:2px solid var(--ink);outline-offset:2px}.gs-scale{display:flex;align-items:center;justify-content:space-between;padding:0 20px 12px;font-size:11px;color:var(--mute);font-variant-numeric:tabular-nums}.gs-wave{position:relative;display:flex;align-items:center;justify-content:space-between;gap:3px;height:34px;width:calc(100% - 24px);padding:0 14px;margin:10px 12px 0}.gs-wave i{height:var(--h);width:3px;border-radius:2px;background:var(--mute);opacity:.35}.gs-playhead{position:absolute;top:0;bottom:0;width:2px;background:var(--ink);border-radius:1px;transition:left .24s var(--ease)}
.tile[data-follow=true] :is(.gs-knob,.gs-fill,.gs-band,.gs-handle,.gs-paper,.gs-light-card,.gs-alpha-shape,.gs-type-sample,.gs-leading-sample,.gs-radius-card,.gs-blur-art,.gs-playhead){transition-duration:.06s;transition-timing-function:linear}
@media(max-width:380px){.gs-stage{padding-left:12px;padding-right:12px}.gs-top{padding-left:14px;padding-right:14px}.gs-range-row{padding-left:10px;padding-right:10px}.gs-preview{padding-left:12px;padding-right:12px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}.blobs i{animation:none!important}}

.gs-volume .gs-preview{min-height:40px;padding-top:0}.tile[data-follow=true] .blobs i{animation-play-state:paused}

@media(max-width:380px){.gs-wave{width:calc(100% - 20px);margin-left:10px;margin-right:10px}}

.tile{min-height:340px}.gs-stage{min-height:340px;padding:80px 12px}.gs-playback{width:100%;max-width:var(--sl-glass-playback-max-width,680px);border-radius:40px}.gp-row{height:80px;padding:0 16px;display:flex;align-items:center;gap:12px;min-width:0}.gp-sr{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}\r
.gp-play{width:44px;height:44px;flex:none;border-radius:50%;display:grid;place-items:center;background:var(--bead);box-shadow:var(--bead-edge);transition:background-color .25s var(--ease),scale .16s var(--ease)}.gp-play:hover{background:var(--bead-h)}.gp-play:active{scale:.94}.gp-play svg{width:20px;height:20px;overflow:visible}.gp-play-symbol{fill:currentColor;stroke:none;transform-origin:12px 12px;transition:opacity .24s var(--ease),transform .28s var(--ease)}.gp-pause-symbol{opacity:0;stroke-width:2.5;transform:scale(.7);transform-origin:12px 12px;transition:opacity .24s var(--ease),transform .28s var(--ease)}[data-playing=true] .gp-play-symbol{opacity:0;transform:scale(.7)}[data-playing=true] .gp-pause-symbol{opacity:1;transform:scale(1)}\r
.gs-playback .gs-rail,.gs-playback .gs-native{height:80px}.gs-playback .gs-track,.gs-playback .gs-fill{visibility:hidden}.gs-playback .gs-knob{top:16px;height:48px;background:transparent!important;box-shadow:none;z-index:2;scale:1!important}.gs-playback .gs-knob::after{content:'';position:absolute;left:12px;top:8px;width:4px;height:32px;border-radius:3px;background:#fff;box-shadow:0 0 0 1px rgb(30 40 65/.12),0 2px 6px rgb(30 40 65/.12)}.gs-playback .gs-native:focus-visible~.gs-knob{outline:none}.gs-playback .gs-native:focus-visible~.gs-knob::after{outline:2px solid var(--ink);outline-offset:3px}\r
.gp-wave{position:absolute;inset:0 14px;container-type:inline-size;pointer-events:none}.gp-wave-bars{position:absolute;inset:0;display:flex;align-items:center;justify-content:space-between;gap:2px;color:var(--ink);opacity:.24}.gp-wave-bars i{display:block;flex:none;width:3px;height:24px;border-radius:3px;background:currentColor;transform:scaleY(calc(var(--rest) + var(--lift,0)));transition:transform .22s var(--ease)}.gp-progress{position:absolute;inset:0;overflow:hidden;transition:right .24s var(--ease)}.gp-played{opacity:.82;width:100cqw;right:auto}.gp-clock{flex:none;width:36px;display:grid;gap:1px;font-variant-numeric:tabular-nums;text-align:right;line-height:1.5}.gp-elapsed{font-size:13px;font-weight:600}.gp-total{font-size:11px;color:var(--mute)}\r
.gp-tip{position:absolute;top:-10px;min-width:40px;padding:3px 6px;border-radius:10px;background:var(--bead-h);box-shadow:var(--bead-edge);font-size:10px;line-height:16px;font-variant-numeric:tabular-nums;text-align:center;white-space:nowrap;pointer-events:none;opacity:0;transform:translate(-50%,5px) scale(.94);transition:left .12s var(--ease),opacity .18s var(--ease),transform .22s var(--ease)}.gs-rail[data-preview=true] .gp-tip,.gs-rail[data-focus=true] .gp-tip{opacity:1;transform:translate(-50%,0) scale(1)}.tile[data-follow=true] :is(.gp-progress,.gp-tip),.tile[data-playing=true] :is(.gs-knob,.gp-progress){transition-duration:.06s;transition-timing-function:linear}\r
@media(max-width:500px){.gp-row{padding-left:16px;padding-right:16px;gap:10px}}@media(max-width:380px){.gs-stage{padding-left:12px;padding-right:12px}.gp-row{height:80px;padding:0 12px;gap:6px}.gs-playback{border-radius:40px}.gp-clock{width:31px}.gp-elapsed{font-size:12px}.gp-total{font-size:10px}.gp-wave{left:14px;right:14px}}\r
@media(prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important}.gp-wave-bars i{transform:scaleY(var(--rest))}}\r
\r
/* Functional clock motion owns a single linear timeline; seek easing resumes on input. */\r
.tile[data-clock=true] :is(.gs-knob,.gp-progress){transition:none}\r
\r
/* SVG geometry retains fractional stroke coverage in both Chrome and Firefox. */\r
.gp-marker{position:absolute;inset:0;pointer-events:none;z-index:3;display:none}\r
.gp-marker svg{width:100%;height:80px;overflow:visible}\r
.gp-marker rect{shape-rendering:geometricPrecision}\r
.tile[data-clock=true] .gp-marker{display:block}\r
.tile[data-clock=true] .gs-knob{visibility:hidden}\r
` }, attachScene, paletteCSS, mountControls }, mount);
})();
