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

  // source/feedback/shared.mjs
  var icons = {
    check: '<path d="m5 12 4.5 4.5L19 7"/>',
    close: '<path d="m7 7 10 10M17 7 7 17"/>',
    file: '<path d="M6 3h8l4 4v14H6ZM14 3v5h4M9 12h6M9 16h6"/>',
    alert: '<path d="M10.3 4.3 2.8 18a1.6 1.6 0 0 0 1.4 2.4h15.6a1.6 1.6 0 0 0 1.4-2.4L13.7 4.3a2 2 0 0 0-3.4 0ZM12 9v4m0 3h.01"/>',
    wifi: '<path d="M3 9a15 15 0 0 1 18 0M6 12a10 10 0 0 1 12 0M9 15a5 5 0 0 1 6 0M12 18h.01"/>',
    offline: '<path d="m4 4 16 16M8 6a15 15 0 0 1 13 3M3 9c1-.8 2-1.4 3-1.9M6 12a10 10 0 0 1 4-1.9m6 .5 2 1.4M9 15a5 5 0 0 1 5.8-.2M12 18h.01"/>',
    upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',
    sync: '<path d="M20 8a8 8 0 0 0-13-2L4 9m0-5v5h5m-5 7a8 8 0 0 0 13 2l3-3m0 5v-5h-5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    tray: '<path d="M4 7h16l2 8v5H2v-5Zm-2 8h6l2 2h4l2-2h6"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m3 15 5-5 5 5 3-3 5 5M16 8h.01"/>'
  };
  function feedback(root, options, kind, setup) {
    const { disabled: initialDisabled = false, onChange } = options;
    if (typeof initialDisabled !== "boolean" || onChange !== void 0 && typeof onChange !== "function") {
      throw new TypeError("Expected boolean disabled and optional onChange function.");
    }
    const doc = root.ownerDocument;
    const win = doc.defaultView;
    const reduced = win.matchMedia("(prefers-reduced-motion: reduce)");
    const stage = root.querySelector(".go-stage");
    const live = root.querySelector(".go-status");
    const abort = new AbortController();
    const jobs = /* @__PURE__ */ new Set();
    const animations = /* @__PURE__ */ new Map();
    const controls = /* @__PURE__ */ new Set();
    let alive = true;
    let disabled = initialDisabled;
    const node = (tag, className, text = "") => {
      const element = doc.createElement(tag);
      element.className = className;
      element.textContent = text;
      return element;
    };
    const screen = node("div", "gfb-workspace gfb-screen gfb-" + kind);
    stage.replaceChildren(screen);
    live?.classList.add("go-sr-only");
    function glyph(element, name) {
      if (element.dataset.glyph === name) return;
      element.dataset.glyph = name;
      element.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + icons[name] + "</svg>";
    }
    function badge(name) {
      const element = node("span", "gfb-symbol");
      glyph(element, name);
      return element;
    }
    function button(label, style = "") {
      const element = node("button", "gfb-control " + style, label);
      element.type = "button";
      controls.add(element);
      return element;
    }
    function iconButton(label, name) {
      const element = button("", "gfb-icon-button");
      element.setAttribute("aria-label", label);
      glyph(element, name);
      return element;
    }
    function panel(...children) {
      const element = node("section", "gfb-panel gl");
      element.append(...children);
      return element;
    }
    function heading(name, title, detail = "") {
      const icon = badge(name);
      const label = node("strong", "gfb-heading", title);
      const note = node("span", "gfb-secondary", detail);
      const text = node("span", "gfb-copy");
      text.append(label, note);
      const row = node("div", "gfb-row");
      row.append(icon, text);
      return { row, icon, label, note };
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
    function effect(element, frames, timing = {}, finish = () => {
    }) {
      stop(element);
      if (reduced.matches) {
        finish();
        return;
      }
      const animation = element.animate(frames, {
        duration: 260,
        easing: "cubic-bezier(.25,.72,.18,1)",
        fill: "backwards",
        ...timing
      });
      const entry = { animation, finish };
      animations.set(element, entry);
      animation.onfinish = () => {
        if (animations.get(element) !== entry) return;
        animations.delete(element);
        finish();
      };
    }
    function animate(element, y = 5) {
      effect(element, [{ opacity: 0.2, transform: "translateY(" + y + "px)" }, { opacity: 1, transform: "none" }]);
    }
    function swap(element, value, withMotion = true) {
      let current = element.querySelector(":scope>.gfb-live-text");
      if (!current) {
        current = node("span", "gfb-live-text", element.textContent);
        element.replaceChildren(current);
        element.classList.add("gfb-swap");
      }
      if (!withMotion) stop(current);
      const old = element.querySelector(":scope>.gfb-text-exit");
      if (old && (!withMotion || current.textContent !== value)) stop(old);
      if (current.textContent === value) return;
      const prior = current.textContent;
      current.textContent = value;
      if (!withMotion || reduced.matches || !prior) return;
      const outgoing = node("span", "gfb-text-exit", prior);
      outgoing.setAttribute("aria-hidden", "true");
      element.append(outgoing);
      effect(
        outgoing,
        [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-3px)" }],
        { duration: 120 },
        () => outgoing.remove()
      );
      effect(
        current,
        [{ opacity: 0, transform: "translateY(3px)" }, { opacity: 1, transform: "none" }],
        { duration: 210, delay: 75 }
      );
    }
    function swapGlyph(element, name, withMotion = true) {
      const outgoing = element.querySelector("svg:not(.gfb-glyph-exit)");
      const ghost = element.querySelector(".gfb-glyph-exit");
      if (ghost && (!withMotion || element.dataset.glyph !== name)) stop(ghost);
      if (element.dataset.glyph === name) {
        if (!withMotion && outgoing) stop(outgoing);
        return;
      }
      if (outgoing) stop(outgoing);
      glyph(element, name);
      if (!outgoing || !withMotion || reduced.matches) return;
      const incoming = element.querySelector("svg");
      outgoing.classList.add("gfb-glyph-exit");
      element.append(outgoing);
      effect(outgoing, [{ opacity: 1 }, { opacity: 0 }], { duration: 120 }, () => outgoing.remove());
      effect(incoming, [{ opacity: 0 }, { opacity: 1 }], { duration: 210, delay: 75 });
    }
    function draw(element) {
      const path = element.querySelector("path");
      if (!path || reduced.matches) return;
      path.setAttribute("pathLength", "1");
      effect(path, [{ strokeDasharray: "1", strokeDashoffset: "1" }, { strokeDasharray: "1", strokeDashoffset: "0" }], { duration: 360, delay: 70 });
    }
    function morph(definitions, variant = "") {
      const shell = panel();
      shell.classList.add("gfb-morph");
      if (variant) shell.classList.add(variant);
      const faces = definitions.map(({ content }) => {
        const face = node("div", "gfb-morph-face");
        face.append(content);
        shell.append(face);
        return face;
      });
      let index = -1;
      const dimensions = () => {
        const style = win.getComputedStyle(shell);
        return { width: style.width, height: style.height, borderRadius: style.borderRadius };
      };
      function show(next, withMotion = true) {
        if (next === index && withMotion) return;
        const outgoing = faces[index];
        const incoming = faces[next];
        const animateChange = !!outgoing && outgoing !== incoming && withMotion && !reduced.matches;
        const from = animateChange ? dimensions() : null;
        const oldOpacity = animateChange ? win.getComputedStyle(outgoing).opacity : "1";
        stop(shell);
        faces.forEach((face, i) => {
          stop(face);
          face.hidden = i !== next;
          face.inert = i !== next;
          face.removeAttribute("data-exiting");
          if (i === next) face.removeAttribute("aria-hidden");
          else face.setAttribute("aria-hidden", "true");
        });
        index = next;
        shell.dataset.face = String(next);
        shell.style.width = "min(100%, " + definitions[next].width + "px)";
        shell.style.borderRadius = definitions[next].radius + "px";
        if (!animateChange) return;
        const to = dimensions();
        outgoing.hidden = false;
        outgoing.dataset.exiting = "true";
        shell.dataset.moving = "true";
        effect(shell, [from, to], { duration: 455 }, () => {
          delete shell.dataset.moving;
          outgoing.hidden = true;
          delete outgoing.dataset.exiting;
        });
        effect(outgoing, [{ opacity: oldOpacity, transform: "none" }, { opacity: 0, transform: "translateY(-6px)" }], { duration: 120 });
        effect(incoming, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 275, delay: 120 });
      }
      return { shell, show };
    }
    function announce(text) {
      if (live) live.textContent = text;
    }
    function emit() {
      const detail = read();
      onChange?.(structuredClone(detail));
      if (alive) root.dispatchEvent(new CustomEvent("sl-feedback-change", { bubbles: true, composed: true, detail }));
    }
    const ui = {
      node,
      screen,
      button,
      iconButton,
      panel,
      heading,
      glyph,
      badge,
      after,
      cancel,
      animate,
      effect,
      stop,
      swap,
      swapGlyph,
      draw,
      morph,
      announce,
      emit,
      reduced,
      on: (el, event, action) => el.addEventListener(event, action, { signal: abort.signal })
    };
    const scenario = setup(ui);
    const read = () => ({ kind, disabled, ...scenario.state() });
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
      announce("");
    }
    ui.on(reduced, "change", () => {
      if (reduced.matches) stopAnimations();
    });
    reset();
    return {
      get state() {
        return read();
      },
      set(patch) {
        if (!alive || !patch || typeof patch !== "object" || Array.isArray(patch) || Object.keys(patch).some((key) => key !== "disabled") || typeof patch.disabled !== "boolean" || patch.disabled === disabled) return false;
        disabled = patch.disabled;
        paintDisabled();
        emit();
        return true;
      },
      reset() {
        if (alive) reset();
      },
      destroy() {
        if (!alive) return;
        alive = false;
        reset();
        abort.abort();
        stage.replaceChildren();
      }
    };
  }

  // source/feedback/upload-progress.mjs
  var mount = (root, options = {}) => feedback(root, options, "upload-progress", (ui) => {
    const file = ui.heading("upload", "Design-assets.zip", "2.4 MB · sample file");
    const meter = ui.node("div", "gfb-meter");
    meter.setAttribute("role", "progressbar");
    meter.setAttribute("aria-label", "Upload progress");
    meter.setAttribute("aria-valuemin", "0");
    meter.setAttribute("aria-valuemax", "100");
    const fill = ui.node("span", "");
    meter.append(fill);
    const line = ui.node("div", "gfb-percent");
    const label = ui.node("span", ""), percent = ui.node("span", "");
    line.append(label, percent);
    const control = ui.button("Start upload", "gfb-primary");
    const actions = ui.node("div", "gfb-actions");
    actions.append(control);
    ui.screen.append(ui.panel(file.row, line, meter, actions));
    let phase = "ready", progress = 0, timer;
    const stepTime = 135;
    const duration = stepTime * 13;
    function paint(withMotion = false) {
      const names = { ready: "Ready", uploading: "Uploading…", complete: "Upload complete", cancelled: "Upload cancelled" };
      label.textContent = names[phase];
      control.textContent = phase === "uploading" ? "Cancel upload" : phase === "complete" ? "Upload again" : phase === "cancelled" ? "Restart upload" : "Start upload";
      percent.textContent = progress + "%";
      meter.style.setProperty("--gfb-progress", String(progress / 100));
      meter.setAttribute("aria-valuenow", String(progress));
      meter.dataset.running = String(phase === "uploading");
      ui.swapGlyph(file.icon, phase === "complete" ? "check" : "upload", withMotion);
    }
    function step() {
      progress = Math.min(100, progress + 8);
      if (progress === 100) phase = "complete";
      else timer = ui.after(stepTime, step);
      paint(phase === "complete");
      if (phase === "complete") {
        ui.announce("Upload complete");
        ui.emit();
      }
    }
    ui.on(control, "click", () => {
      ui.cancel(timer);
      const cancelling = phase === "uploading";
      const from = cancelling ? getComputedStyle(fill).transform : "scaleX(0)";
      phase = cancelling ? "cancelled" : "uploading";
      progress = 0;
      paint(true);
      if (cancelling) {
        ui.effect(fill, [{ transform: from }, { transform: "scaleX(0)" }], { duration: 290 });
      } else {
        ui.effect(fill, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration, easing: "linear" });
        timer = ui.after(stepTime, step);
      }
      ui.announce(label.textContent);
      ui.emit();
    });
    return { state: () => ({ phase, progress }), reset() {
      phase = "ready";
      progress = 0;
      paint();
    } };
  });

  // source/overlays/scene.mjs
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

  // source/overlays/palette.mjs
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

  // entry-glass-feedback-upload-progress.mjs
  globalThis.SLGlassMore ??= {};
  globalThis.SLGlassMore["glass-feedback-upload-progress"] = createHost({ ...{ "family": "feedback", "kind": "upload-progress", "stage": "go", "css": `:host{--ease:cubic-bezier(.3,.7,.2,1);--spring:cubic-bezier(.34,1.3,.5,1)}\r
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

/* Shared accepted Glass material is copied byte-for-byte by the lab build. */\r
:host{display:block;min-width:0;font:500 15px/1.4 'Instrument Sans',sans-serif}*,*::before,*::after{box-sizing:border-box}button,input{font:inherit;color:inherit}button{border:0;background:none;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}svg{display:block;width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}[hidden]{display:none!important}.tile{height:340px;min-height:340px;contain:layout paint style;border-radius:24px;font:500 15px/1.4 'Instrument Sans',sans-serif}.blobs i{animation-play-state:paused}.tile.live:not(.busy):not(.away) .blobs i{animation-play-state:running}.tile[data-solid="1"] .blobs{display:none}.go-stage{height:340px;width:100%;padding:54px 16px;display:grid;place-items:center;min-width:0;outline:none}.go-workspace{position:relative;width:100%;max-width:296px;height:232px;min-width:0;color:var(--ink);isolation:isolate}.go-context{position:absolute;inset:0;display:grid;place-items:center}:is(.go-launch,.go-undo){position:relative;isolation:isolate;max-width:100%;min-height:48px;padding:0 20px;border-radius:24px;color:var(--ink);outline:none;}.go-launches{position:absolute;inset:0;z-index:6;display:grid;place-items:center;pointer-events:none;opacity:1}.go-launches :is(.go-launch,.go-undo){pointer-events:auto}.go-workspace[data-open=true]:not([data-anchored=true]) .go-launches :is(.go-launch,.go-undo){pointer-events:none}.go-launch-content{position:relative;z-index:2;display:flex;align-items:center;justify-content:center;gap:10px;min-height:48px;transition:scale .16s var(--ease)}:is(.go-launch,.go-undo):hover>.lit{opacity:.6}:is(.go-launch,.go-undo):active:not(:disabled) .go-launch-content{scale:.97}:is(.go-launch,.go-undo):focus-visible{outline:2px solid var(--ink);outline-offset:-3px}:is(.go-launch,.go-undo):disabled{cursor:default;opacity:.5}:is(.go-launch,.go-undo):disabled>.lit{opacity:0}.go-icon{display:grid;place-items:center;flex:none}.go-label{min-width:0;overflow-wrap:anywhere}.go-layer{position:absolute;inset:0;z-index:5;opacity:0;display:grid;place-items:center;pointer-events:none}.go-backdrop{position:absolute;inset:0;border-radius:22px;background:transparent;pointer-events:auto}.go-panel{position:relative;width:min(264px,calc(100% - 12px));max-height:calc(100% - 12px);border-radius:24px;isolation:isolate;pointer-events:auto;outline:none;overflow:hidden}.go-panel-content{position:relative;z-index:2;display:grid;gap:10px;padding:14px;min-width:0}.go-panel>.lit{pointer-events:none}.go-header{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0}.go-title{font-size:14px;line-height:20px;font-weight:600;min-width:0;overflow-wrap:anywhere}.go-header>.go-button{margin:-3px -3px -3px 0}.go-button{display:flex;align-items:center;justify-content:center;gap:7px;min-width:0;min-height:32px;padding:6px 12px;border-radius:18px;background:var(--bead);box-shadow:var(--bead-edge);font-size:12px;line-height:20px;transition:background-color .25s var(--ease),color .25s var(--ease),scale .16s var(--ease);outline:none}.go-button:not(:disabled):hover{background:var(--bead-h)}.go-button.dark{background:var(--inv);color:var(--inv-ink);box-shadow:none}.go-button.dark:not(:disabled):hover{background:var(--inv-h);color:var(--inv-ink)}.go-button:active:not(:disabled){scale:.97}.go-button:disabled{cursor:default;opacity:.4}.go-button:disabled:hover{background:var(--bead)}.go-button.dark:disabled:hover{background:var(--inv);color:var(--inv-ink)}.go-button:focus-visible{outline:2px solid var(--ink);outline-offset:-3px}.go-button.dark:focus-visible{outline-color:var(--inv-ink);outline-offset:-4px}.go-icon-only{flex:none;width:28px;min-height:28px;padding:5px;border-radius:50%;background:transparent;box-shadow:none}.go-icon-only svg{width:16px;height:16px}.go-actions{display:flex;justify-content:flex-end;align-items:center;gap:8px;min-width:0}.go-field{display:grid;gap:5px;min-width:0}.go-field-label{font-size:11px;line-height:16px;color:var(--mute)}.go-input{display:block;width:100%;min-width:0;height:36px;border:0;border-radius:18px;background:var(--bead);box-shadow:var(--bead-edge);padding:7px 11px;line-height:22px;font-size:12px;color:var(--ink);outline:none}.go-input::placeholder{color:var(--mute);opacity:1}.go-input:focus-visible{outline:none;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--ink) 35%,transparent)}.go-input:disabled{opacity:.45}.go-copy{font-size:12px;line-height:18px;color:var(--mute);margin:0;overflow-wrap:anywhere}.go-muted{color:var(--mute);font-size:11px;line-height:17px}.go-row{display:flex;justify-content:space-between;align-items:center;gap:12px;min-width:0;font-size:12px;line-height:18px;padding:4px 0}.go-row-value{min-width:0;overflow-wrap:anywhere;text-align:right}.go-details{display:grid;gap:3px;min-height:75px}.go-tabs{position:relative;display:flex;gap:5px}.go-tabs .go-button{position:relative;z-index:1;background:transparent;box-shadow:none}.go-tab-active{position:absolute;left:0;top:0;height:32px;border-radius:18px;background:var(--bead-h);box-shadow:var(--bead-edge);pointer-events:none}.go-tabs[data-ready=true] .go-tab-active{transition:transform .32s var(--ease),width .32s var(--ease)}.go-tabs .go-button{flex:1}.go-tabs [aria-selected=true]{background:transparent}.go-drawer{justify-self:center;align-self:center;width:min(232px,calc(100% - 20px));max-height:100%;min-height:196px;border-radius:24px}.go-drawer .go-panel-content{align-content:start;gap:12px}.go-sheet{align-self:end;width:calc(100% - 8px);max-height:calc(100% - 4px);border-radius:24px}.go-sheet .go-panel-content{padding:12px;gap:8px}.go-options{display:grid;gap:3px;max-height:100px;overflow:auto;overscroll-behavior:contain;scrollbar-width:none}.go-option{justify-content:flex-start;min-height:30px;padding:4px 9px;box-shadow:none;background:transparent}.go-option .go-mark{margin-left:auto;opacity:0;scale:.75;transition:opacity .25s var(--ease),scale .3s var(--ease)}.go-option[aria-checked=true]{background:var(--bead)}.go-option[aria-checked=true] .go-mark{opacity:1;scale:1}.go-mark svg{width:15px;height:15px}.go-status{position:absolute;bottom:14px;left:16px;right:16px;margin:0;text-align:center;font-size:11px;line-height:18px;color:var(--mute);pointer-events:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.palette-host{position:absolute;inset:0;pointer-events:none;z-index:20}.go-local-result{position:absolute;bottom:9px;left:0;right:0;text-align:center;font-size:12px;color:var(--mute);max-height:60px;overflow:hidden;overflow-wrap:anywhere}.go-local-result:empty{display:none}.go-kind-confirm :is(.go-launch,.go-undo){width:min(190px,100%)}.go-feedback-caption{position:absolute;top:calc(50% + 36px);left:4px;right:4px;margin:0;text-align:center;font-size:12px;line-height:18px;color:var(--mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none}.go-workspace[data-anchored=true] .go-layer{pointer-events:none}.go-workspace[data-anchored=true] .go-backdrop{display:none}.go-popover,.go-tooltip{position:absolute;width:min(240px,100%);max-height:84px;border-radius:20px}.go-popover .go-panel-content{padding:8px;gap:4px}.go-popover .go-title{font-size:12px;line-height:18px}.go-popover .go-header{height:24px}.go-meta .go-row{font-size:10px;line-height:14px;padding:1px 2px}.go-meta .go-muted{font-size:10px;line-height:14px}.go-edit-row{display:flex;align-items:center;gap:6px;min-width:0}.go-edit-row>.go-field{flex:1;min-width:0}.go-edit-row .go-input{height:32px;line-height:20px;padding:6px 9px}.go-edit-row>.go-button{padding-inline:10px;flex:none}.go-quickedit{width:min(268px,100%)}.go-tooltip{width:min(240px,100%);border-radius:16px}.go-tooltip .go-panel-content{padding:9px 11px;gap:0}.go-hint{font-size:11px;line-height:16px;overflow-wrap:anywhere}.go-command-list{display:grid;gap:3px;max-height:85px;overflow:auto;overscroll-behavior:contain;scrollbar-width:none}.go-command{justify-content:flex-start;width:100%;min-height:26px;padding:3px 9px;background:transparent;box-shadow:none}.go-command[aria-selected=true]{background:var(--bead)}.go-empty{margin:0;font-size:12px;line-height:18px;color:var(--mute)}.go-document-body{min-height:72px;max-height:90px;overflow:auto;overscroll-behavior:contain;padding:10px;border-radius:14px;background:color-mix(in srgb,var(--bead) 60%,transparent);scrollbar-width:none;outline:none}.go-document-body:focus-visible{outline:2px solid var(--ink);outline-offset:-2px}.go-document-bar{display:flex;align-items:center;justify-content:space-between;gap:8px}.go-document-bar .go-icon-only{background:var(--bead);box-shadow:var(--bead-edge)}.go-sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}.go-tour-demo{display:none;width:calc(100% - 24px);position:absolute;top:6px;left:12px;gap:5px}.go-kind-tour[data-open=true] .go-tour-demo{display:grid}.go-tour-target{height:30px;padding:5px 10px;border-radius:12px;background:var(--bead);font-size:11px}.go-tour-target{transition:background-color .32s var(--ease)}.go-tour-target[data-highlight=true]{background:var(--bead-h)}.go-tour-target .go-muted{font-size:10px}.go-tour-backdrop{background:transparent}.go-tour-mask{display:none;position:absolute;inset:0;overflow:hidden;pointer-events:none;border-radius:22px}.go-spotlight{position:absolute;border-radius:14px;box-shadow:none;outline:none;transition:left .24s var(--ease),top .24s var(--ease),width .24s var(--ease),height .24s var(--ease)}.go-tour-panel{align-self:end;width:calc(100% - 8px);max-height:120px}.go-tour-panel .go-panel-content{padding:10px;gap:5px}.go-tour-panel .go-title{font-size:12px}.go-tour-copy{font-size:11px;line-height:16px;min-height:16px;color:var(--mute);margin:0}.go-tour-count{font-size:10px;color:var(--mute);margin-right:auto}.go-tour-panel .go-actions{justify-content:space-between;gap:5px}.go-tour-panel .go-actions .go-button{min-height:28px;padding:4px 10px}.go-tour-panel .go-header>.go-button{min-height:24px;width:24px;padding:4px}.go-stage[inert]{pointer-events:none}\r
@media(prefers-reduced-motion:reduce){.go-workspace *,.go-workspace *::before,.go-workspace *::after{transition:none!important;animation:none!important}}\r
\r
.go-command-list::-webkit-scrollbar,.go-document-body::-webkit-scrollbar,.go-options::-webkit-scrollbar{display:none;width:0;height:0}\r
\r
/* The animated glass sits behind the accessible, stationary controls. */\r
.go-morph{position:absolute;z-index:4;pointer-events:none;isolation:isolate;contain:layout style;border-radius:24px}\r
.go-morph[data-moving=true]{backdrop-filter:none;-webkit-backdrop-filter:none}\r
.tile.live:not(.busy):not(.away):has(.go-workspace[data-overlay-present=true]) .blobs i{animation-play-state:paused}\r
.go-workspace[data-morph=true] :is(.go-panel,.go-launch,.go-undo){\r
  background:none;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none\r
}\r
.go-workspace[data-morph=true] :is(.go-panel,.go-launch,.go-undo)>.lit{display:none}\r
.go-workspace[data-morph=true]:has(:is(.go-launch,.go-undo):hover)>.go-morph>.lit{opacity:.6}\r
.go-workspace[data-morph=true]:has(:is(.go-launch,.go-undo):not([hidden]):disabled)>.go-morph{opacity:.5}\r
.go-workspace[data-morph=true] :is(.go-launch,.go-undo):focus-visible{\r
  outline:2px solid color-mix(in srgb,var(--ink) 55%,transparent);outline-offset:3px\r
}\r
.go-workspace:has(>.go-morph[data-moving=true]) :is(.go-launch,.go-undo):focus-visible{outline-color:transparent}\r

.gfb-workspace{position:relative;width:min(296px,100%);height:232px;color:var(--ink)}
.gfb-workspace svg{display:block;width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}
.gfb-copy{display:grid;min-width:0;flex:1;gap:1px}

/* Shared layout for the Feedback scenarios. Glass material comes from the active scene. */
.gfb-screen{display:grid;align-content:center;gap:10px;padding:4px 0}
.gfb-screen [hidden]{display:none!important}
.gfb-panel{min-width:0;border-radius:23px;padding:13px;display:grid;gap:11px}
.gfb-row{display:flex;align-items:center;gap:9px;min-width:0}
.gfb-row>.gfb-copy{margin-right:auto}
.gfb-symbol{display:grid;place-items:center;width:34px;height:34px;flex:none;border-radius:12px;background:var(--bead);color:var(--ink)}
.gfb-heading{font-weight:650;font-size:14px;line-height:18px;overflow-wrap:anywhere}
.gfb-secondary{font-size:11px;line-height:15px;color:color-mix(in srgb,var(--ink) 72%,var(--mute));overflow-wrap:anywhere}
.gfb-actions{display:flex;align-items:center;justify-content:flex-end;gap:7px;min-width:0}
.gfb-control{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:34px;max-width:100%;padding:4px 11px;border-radius:18px;background:var(--bead);color:var(--ink);font-size:12px;font-weight:600;line-height:17px;transition:background-color .18s var(--ease),scale .18s var(--ease);cursor:pointer}
.gfb-control:not(:disabled):hover{background:var(--bead-h)}
.gfb-control:not(:disabled):active{scale:.96}
.gfb-control:disabled{opacity:.5;cursor:default}
.gfb-control.gfb-primary{background:var(--inv);color:var(--inv-ink)}
.gfb-control.gfb-primary:not(:disabled):hover{background:var(--inv-h);color:var(--inv-ink)}
.gfb-control.gfb-icon-button{background:transparent;width:32px;min-width:32px;min-height:32px;padding:0}
.gfb-icon-button svg{width:15px;height:15px}
.gfb-control:focus-visible,.gfb-field:focus-visible{outline:2px solid var(--ink);outline-offset:2px}
.gfb-control.gfb-primary:focus-visible{outline:2px solid var(--inv-ink);outline-offset:-4px}
.gfb-center{justify-items:center;text-align:center}
.gfb-center .gfb-copy{gap:3px}
.gfb-strip{display:flex;align-items:center;gap:8px;min-height:42px;padding:5px 7px 5px 11px;border-radius:19px;background:var(--bead);color:var(--ink);font-size:12px}
.gfb-strip .gfb-secondary{color:inherit}
.gfb-strip>span{flex:1;min-width:0;overflow-wrap:anywhere}
.gfb-strip .gfb-control{background:transparent;min-height:30px}
.gfb-strip .gfb-control:not(:disabled):hover{background:var(--bead-h)}
.gfb-field{width:100%;min-width:0;border:0;border-radius:16px;min-height:39px;padding:7px 11px;background:var(--bead);color:var(--ink);font:inherit;font-size:13px;outline:none}
.gfb-field::placeholder{color:color-mix(in srgb,var(--ink) 70%,var(--mute))}
.gfb-field-label{display:grid;gap:5px;font-size:12px;font-weight:600}
.gfb-field[aria-invalid=true]{box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--ink),#d56736 50%)}
.gfb-message{min-height:20px;display:flex;align-items:center;gap:6px;font-size:11px;line-height:15px}
.gfb-message svg{width:14px;height:14px}
.gfb-meter{height:5px;border-radius:5px;background:color-mix(in srgb,var(--ink) 13%,transparent);overflow:hidden}
.gfb-meter>span{display:block;width:100%;height:100%;border-radius:inherit;background:var(--ink);transform:scaleX(var(--gfb-progress,0));transform-origin:left;transition:transform .14s linear}
.gfb-percent{display:flex;justify-content:space-between;gap:8px;font-size:11px;font-variant-numeric:tabular-nums}
.gfb-dot{width:8px;height:8px;border-radius:50%;background:currentColor;margin-right:1px}
.gfb-pill{display:inline-flex;align-items:center;justify-self:center;gap:7px;border-radius:20px;padding:6px 11px;background:var(--bead);color:var(--ink);font-size:11px;min-height:28px}
.gfb-pill[data-pending=true] .gfb-dot{opacity:.55}
.gfb-slot{min-height:62px;display:grid;align-content:center}
.gfb-skeleton{display:grid;grid-template-columns:42px 1fr;gap:9px;align-items:center}
.gfb-skeleton>span:first-child{width:42px;height:42px;border-radius:14px;background:var(--bead)}
.gfb-skeleton .gfb-copy>span{height:9px;border-radius:8px;background:var(--bead);width:68%}
.gfb-skeleton .gfb-copy>span:nth-child(2){width:42%}
.gfb-loading-mark{display:grid;place-items:center}
.gfb-loading-spinner{display:block;width:19px;height:19px;border-radius:50%;border:1.5px solid color-mix(in srgb,var(--ink) 28%,transparent);border-top-color:var(--ink);animation:gfb-spin .82s linear infinite}
.gfb-loading-label{margin-top:3px;color:var(--ink);font:inherit;font-size:11px;font-weight:550;line-height:15px}
@keyframes gfb-spin{to{transform:rotate(360deg)}}
.gfb-skeleton:not([hidden]) .gfb-copy>span{animation:gfb-skeleton 1s ease-in-out infinite alternate}
@keyframes gfb-skeleton{from{opacity:.5}to{opacity:1}}
.gfb-feedback-banner .gfb-panel{gap:9px}
.gfb-feedback-banner>.gfb-actions{justify-content:center}
.tile.live:not(.busy):not(.away):has(.gfb-screen) .blobs i{animation-play-state:paused}
@media(prefers-reduced-motion:reduce){.gfb-meter>span,.gfb-control{transition:none}.gfb-skeleton .gfb-copy>span,.gfb-loading-spinner{animation:none!important}}

/* Moving text layers live within one accessible state. */
.gfb-swap{position:relative;min-width:0;overflow:clip}
.gfb-live-text{display:block;line-height:inherit}
.gfb-text-exit{position:absolute;inset:0;pointer-events:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:inherit}
.gfb-morph{position:relative;justify-self:center;overflow:clip;contain:layout style}
.gfb-morph[data-moving=true]{-webkit-backdrop-filter:none;backdrop-filter:none}
.gfb-morph-face{min-width:0}
.gfb-morph-face[data-exiting]{position:absolute;inset:13px;pointer-events:none;opacity:0}
.gfb-notice-face{text-align:center;display:grid;justify-items:center}
.gfb-empty-face{display:grid;justify-items:center;gap:11px;text-align:center}
.gfb-empty-face .gfb-copy{gap:3px}
.gfb-undo-face{justify-content:space-between}
.gfb-undo-face .gfb-copy{margin-right:auto}
.gfb-slot>*{grid-area:1/1}
.gfb-slot>[data-exiting]{pointer-events:none}
.gfb-ring{position:relative;display:grid;place-items:center}
.gfb-ring::after{content:"";position:absolute;inset:0;border:1.5px solid currentColor;border-radius:inherit;opacity:0;pointer-events:none}
.gfb-ring[data-running=true]::after{animation:gfb-ring-pulse .95s ease-out infinite}
@keyframes gfb-ring-pulse{0%{opacity:.55;transform:scale(.88)}70%,100%{opacity:0;transform:scale(1.22)}}
.gfb-connection-status .gfb-pill{width:68px;max-width:100%;min-height:28px;justify-content:center;text-align:center}
.gfb-connection-status .gfb-chip-label,.gfb-connection-status .gfb-action-label{display:block;width:100%;text-align:center;white-space:nowrap}
.gfb-connection-status .gfb-actions>.gfb-control{width:90px}
.gfb-message>.gfb-icon{width:14px;height:14px;flex:none}
.gfb-message>.gfb-icon[data-empty=true]{visibility:hidden}
.gfb-message>.gfb-swap{flex:1}
.gfb-symbol{position:relative}
.gfb-symbol .gfb-glyph-exit{position:absolute;inset:0;margin:auto;pointer-events:none}
.gfb-autosave-status .gfb-pill{width:min(148px,100%);justify-content:center}
.gfb-autosave-status .gfb-pill .gfb-swap{width:106px;text-align:center;white-space:nowrap}
.gfb-autosave-status .gfb-dot{position:relative}
.gfb-autosave-status .gfb-dot::before{content:"";position:absolute;inset:-4px;border-radius:50%;border:1px solid currentColor;opacity:0}
.gfb-autosave-status .gfb-pill[data-pending=true] .gfb-dot::before{animation:gfb-ring-pulse .72s ease-out infinite}
.gfb-upload-progress .gfb-meter>span{transition:none}
@media(prefers-reduced-motion:reduce){.gfb-ring::after,.gfb-autosave-status .gfb-dot::before{animation:none!important}}

.gfb-banner-morph[data-face='1']{padding:3px}
.gfb-banner-morph[data-face='1'] .gfb-notice-face>.gfb-control{width:100%;min-height:42px;background:transparent}
.gfb-banner-morph[data-face='1'] .gfb-notice-face>.gfb-control:not(:disabled):hover{background:transparent}
.gfb-banner-morph[data-face='1']:not([data-moving]):has(.gfb-control:not(:disabled):hover){box-shadow:var(--edge),var(--drop),inset 0 0 0 1px color-mix(in srgb,var(--ink) 12%,transparent)}
` }, attachScene, paletteCSS, mountControls }, mount);
})();
