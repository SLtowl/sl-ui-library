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

  // source/overlays/models.mjs
  var validText = (value, max = 64) => typeof value === "string" && value.trim().length > 0 && value.length <= max;
  var clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));
  var filterActions = (actions, query) => actions.map((label, index) => ({ label, index })).filter((item) => item.label.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
  var defaultActions = ["New project", "Open collection", "Rename draft", "View activity", "Show shortcuts"];

  // source/overlays/shared.mjs
  var mounted = /* @__PURE__ */ new WeakMap();
  var serial = 0;
  var paths = { plus: '<path d="M12 5v14M5 12h14"/>', file: '<path d="M6 3h8l4 4v14H6Z M14 3v5h4M9 12h6M9 16h4"/>', folder: '<path d="M3 7V5h7l3 3h8v12H3Z"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', archive: '<rect x="3" y="3" width="18" height="4" rx="1.5"/><path d="M5 7v14h14V7M9 12h6"/>', search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>', edit: '<path d="m14 4 6 6M4 20l4-1L21 6l-4-4L4 15Z"/>', flag: '<path d="M5 21V3m0 1c4-4 10 4 14 0v9c-4 4-10-4-14 0"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>', check: '<path d="m5 12 4.5 4.5L19 7"/>', left: '<path d="m14 5-7 7 7 7"/>', right: '<path d="m10 5 7 7-7 7"/>', undo: '<path d="M4 10h10a6 6 0 0 1 0 12M4 10l5-5M4 10l5 5"/>', grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>' };
  var icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.file}</svg>`;
  var active = (root) => {
    let a = root.getRootNode().activeElement;
    while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement;
    return a;
  };
  function frame(root, kind, options = {}, config = {}) {
    if (options.onChange !== void 0 && typeof options.onChange !== "function") throw TypeError("onChange must be a function.");
    if (options.disabled !== void 0 && typeof options.disabled !== "boolean") throw TypeError("disabled must be boolean.");
    mounted.get(root)?.destroy();
    const doc = root.ownerDocument, win = doc.defaultView, stage = root.querySelector(".go-stage");
    if (!stage) throw Error("Overlay stage is missing.");
    stage.replaceChildren();
    stage.tabIndex = -1;
    const abort = new AbortController(), media = win.matchMedia("(prefers-reduced-motion: reduce)"), animations = /* @__PURE__ */ new Set(), timers = /* @__PURE__ */ new Set(), disposers = [];
    let alive = true, isOpen = false, disabled = !!options.disabled, version = 0, anchorBusy = false, feedbackTimer, feedbackRestore;
    const node = (tag, cls, text = "") => {
      const e = doc.createElement(tag);
      e.className = cls;
      e.textContent = text;
      return e;
    }, on = (el, type, fn, extra = {}) => el.addEventListener(type, fn, { ...extra, signal: abort.signal });
    const space = node("div", "go-workspace go-kind-" + kind), context = node("div", "go-context"), trigger = node("button", "go-launch gl"), triggerContent = node("span", "go-launch-content"), graphic = node("span", "go-icon");
    trigger.type = "button";
    graphic.innerHTML = icon(config.graphic || "file");
    triggerContent.append(graphic, node("span", "go-label", config.label || "Open preview"));
    trigger.append(node("span", "lit"), triggerContent);
    trigger.disabled = disabled;
    const launches = node("div", "go-launches");
    launches.append(trigger);
    context.append(launches);
    const feedbackCaption = node("p", "go-feedback-caption");
    feedbackCaption.hidden = true;
    launches.append(feedbackCaption);
    const layer = node("div", "go-layer"), backdrop = node("div", "go-backdrop"), panel = node("section", "go-panel go-shell gl " + (config.panelClass || "")), inner = node("div", "go-panel-content");
    panel.id = "go-" + ++serial;
    panel.tabIndex = -1;
    panel.setAttribute("role", config.tooltip ? "tooltip" : "dialog");
    if (!config.tooltip) panel.setAttribute("aria-label", config.title || config.label || "Local overlay");
    if (config.modal !== false && !config.tooltip) panel.setAttribute("aria-modal", "true");
    trigger.setAttribute("aria-controls", panel.id);
    trigger.setAttribute("aria-expanded", "false");
    if (!config.tooltip) trigger.setAttribute("aria-haspopup", "dialog");
    panel.append(node("span", "lit"), inner);
    layer.append(backdrop, panel);
    layer.hidden = true;
    layer.inert = true;
    layer.setAttribute("aria-hidden", "true");
    space.append(context, layer);
    stage.append(space);
    if (config.anchored) space.dataset.anchored = "true";
    const ui = {
      root,
      stage,
      space,
      context,
      launches,
      trigger,
      layer,
      backdrop,
      panel,
      inner,
      doc,
      win,
      media,
      options,
      node,
      on,
      id: panel.id,
      restoring: false,
      get alive() {
        return alive;
      },
      get open() {
        return isOpen;
      },
      get disabled() {
        return disabled;
      },
      get state() {
        return { kind, open: isOpen, disabled, ...ui.read?.() || {} };
      },
      read: () => ({}),
      beforeOpen: () => {
      },
      afterClose: () => {
      },
      paint: () => {
      },
      position: null,
      initialFocus: () => inner.querySelector('input:not(:disabled),textarea:not(:disabled),button:not(:disabled),[tabindex="0"]') || panel,
      status(text) {
        const e = root.querySelector(".go-status");
        if (e && e.textContent !== text) {
          const prior = e.textContent;
          e.textContent = text;
          if (prior) ui.reveal(e, 3, 220);
        }
      },
      emit() {
        if (!alive) return;
        const detail = structuredClone(ui.state);
        options.onChange?.(structuredClone(detail));
        root.dispatchEvent(new CustomEvent("sl-overlay-change", { bubbles: true, composed: true, detail }));
      },
      timer(fn, delay) {
        const id = win.setTimeout(() => {
          timers.delete(id);
          if (alive) fn();
        }, delay);
        timers.add(id);
        return id;
      },
      clearTimer(id) {
        win.clearTimeout(id);
        timers.delete(id);
      },
      dispose(fn) {
        disposers.push(fn);
      },
      animate(e, frames, duration = 280, delay = 0) {
        const running = e.getAnimations();
        if (running.length) {
          const current = win.getComputedStyle(e), first = { ...frames[0] };
          if ("opacity" in first) first.opacity = Number(current.opacity);
          if ("transform" in first) first.transform = current.transform;
          frames = [first, ...frames.slice(1)];
        }
        for (const a2 of running) {
          a2.cancel();
          animations.delete(a2);
        }
        if (media.matches || ui.restoring) return null;
        const a = e.animate(frames, { duration, delay, fill: "backwards", easing: "cubic-bezier(.3,.7,.2,1)" });
        animations.add(a);
        a.onfinish = () => animations.delete(a);
        return a;
      },
      reveal(e, shift = 7, duration = 320, delay = 0) {
        return ui.animate(e, [{ opacity: 0, transform: `translateY(${shift}px)` }, { opacity: 1, transform: "none" }], duration, delay);
      },
      clearFeedback() {
        ui.clearTimer(feedbackTimer);
        feedbackRestore?.();
        feedbackRestore = null;
        feedbackCaption.hidden = true;
        feedbackCaption.textContent = "";
        space.dataset.feedback = "false";
      },
      feedback(text, { target = trigger, caption = "", changeLabel = true } = {}) {
        if (!alive) return;
        ui.clearFeedback();
        const content = target.querySelector(".go-launch-content"), label = content.querySelector(".go-label"), graphic2 = content.querySelector(".go-icon"), original = { text: label.textContent, icon: graphic2.innerHTML, min: target.style.minWidth }, restore = () => {
          label.textContent = original.text;
          graphic2.innerHTML = original.icon;
          target.style.minWidth = original.min;
        };
        feedbackRestore = restore;
        const begin = () => {
          if (!alive || isOpen) return;
          feedbackRestore = restore;
          target.style.minWidth = "min(" + win.getComputedStyle(target).width + ",100%)";
          if (changeLabel) {
            label.textContent = text;
            graphic2.innerHTML = icon("check");
          }
          feedbackCaption.textContent = caption;
          feedbackCaption.hidden = !caption;
          space.dataset.feedback = "true";
          const closing = !layer.hidden && !media.matches, delay = closing ? config.morph ? 215 : 70 : 0;
          if (!config.morph || !closing) {
            if (Number(win.getComputedStyle(content).opacity) < 1e-3) for (const a of content.getAnimations()) {
              a.cancel();
              animations.delete(a);
            }
            ui.reveal(content, 8, 310, delay);
          }
          if (caption) ui.reveal(feedbackCaption, 5, 300, delay);
          if (changeLabel) {
            const path = graphic2.querySelector("path");
            if (path) ui.animate(path, [{ strokeDasharray: "24", strokeDashoffset: 24 }, { strokeDasharray: "24", strokeDashoffset: 0 }], 380, delay);
          }
          feedbackTimer = ui.timer(() => {
            feedbackRestore?.();
            feedbackRestore = null;
            space.dataset.feedback = "false";
            ui.reveal(content, 4, 280);
          }, 1400);
        };
        begin();
      },
      setOpen(next, { notify = true, focus = true, restore = true, immediate = false } = {}) {
        if (!alive || typeof next !== "boolean" || next && disabled || next === isOpen) return false;
        const wasHidden = layer.hidden, from = wasHidden ? 0 : Number(win.getComputedStyle(layer).opacity), launchFrom = Number(win.getComputedStyle(launches).opacity), innerComputed = win.getComputedStyle(inner), innerStyle = { opacity: innerComputed.opacity, transform: innerComputed.transform }, contents = [...launches.querySelectorAll(".go-launch-content")].map((e) => {
          const style = win.getComputedStyle(e);
          return { e, opacity: Number(style.opacity), transform: style.transform };
        }), hadFocus = panel.contains(active(root)), customSnapshot = ui.motionSnapshot?.();
        ui.stopMotion();
        isOpen = next;
        const revision = ++version;
        space.dataset.open = String(next);
        trigger.setAttribute("aria-expanded", String(next));
        if (config.tooltip) {
          if (next) trigger.setAttribute("aria-describedby", panel.id);
          else trigger.removeAttribute("aria-describedby");
        }
        layer.hidden = false;
        space.dataset.overlayPresent = "true";
        layer.inert = !next;
        layer.setAttribute("aria-hidden", String(!next));
        if (config.modal !== false && !config.tooltip) context.inert = next;
        if (next) {
          ui.clearFeedback();
          ui.beforeOpen();
          ui.paint();
          ui.place();
        } else ui.afterClose();
        const swap = !config.anchored;
        layer.style.opacity = next ? "1" : "0";
        launches.style.opacity = swap && next ? "0" : "1";
        inner.style.transform = "none";
        inner.style.opacity = next ? "1" : "0";
        for (const c of contents) {
          c.e.style.opacity = swap && next ? "0" : "1";
          c.e.style.transform = "none";
        }
        const settle = () => {
          if (!alive || version !== revision) return;
          layer.hidden = !isOpen;
          space.dataset.overlayPresent = String(isOpen);
          if (!isOpen) context.inert = false;
        };
        if (ui.transition) {
          ui.transition({ next, immediate, settle, wasHidden, customSnapshot, innerStyle, contents });
        } else if (media.matches || immediate) {
          settle();
        } else {
          const a = ui.animate(layer, [{ opacity: from }, { opacity: next ? 1 : 0 }], 300);
          if (a) a.onfinish = () => {
            animations.delete(a);
            settle();
          };
          if (swap) {
            ui.animate(launches, [{ opacity: launchFrom }, { opacity: next ? 0 : 1 }], 300);
            for (const c of contents) ui.animate(c.e, [{ opacity: c.opacity, transform: c.transform }, { opacity: next ? 0 : 1, transform: "none" }], next ? 110 : 260, next ? 0 : 65);
          }
          const shift = config.direction === "right" ? "translateX(18px)" : config.direction === "bottom" ? "translateY(18px)" : "translateY(10px)";
          ui.animate(inner, [{ opacity: wasHidden && next ? 0 : Number(innerStyle.opacity), transform: wasHidden && next ? shift : innerStyle.transform }, { opacity: next ? 1 : 0, transform: next ? "none" : shift }], next ? 280 : 130, next && wasHidden ? 65 : 0);
        }
        if (next && focus && !config.tooltip) {
          ui.initialFocus()?.focus({ preventScroll: true });
        } else if (!next && restore && hadFocus) {
          if (trigger.isConnected && !trigger.disabled) trigger.focus({ preventScroll: true });
          else stage.focus({ preventScroll: true });
        }
        if (notify) ui.emit();
        return true;
      },
      place() {
        if (!alive || !isOpen || anchorBusy) return;
        anchorBusy = true;
        try {
          if (ui.position) {
            ui.position();
            return;
          }
          if (!config.anchored) return;
          const w = space.getBoundingClientRect(), b = trigger.getBoundingClientRect(), sx = w.width / space.clientWidth || 1, sy = w.height / space.clientHeight || 1, width = panel.offsetWidth, height = panel.scrollHeight, x = (b.left - w.left) / sx + (b.width / sx - width) / 2, y = (b.top - w.top) / sy, above = y - 8, below = space.clientHeight - y - b.height / sy - 8;
          const topPreferred = config.prefer === "above";
          const topSide = topPreferred ? above >= height || above > below : below < height && above > below;
          const room = Math.max(28, topSide ? above : below);
          panel.style.maxHeight = Math.floor(room) + "px";
          const h = Math.min(height, room);
          panel.style.left = Math.round(clamp(x, 0, space.clientWidth - width)) + "px";
          panel.style.top = Math.round(clamp(topSide ? y - 8 - h : y + b.height / sy + 8, 0, space.clientHeight - h)) + "px";
          panel.dataset.side = topSide ? "above" : "below";
        } finally {
          anchorBusy = false;
        }
      },
      setDisabled(value) {
        disabled = value;
        trigger.disabled = value;
        if (value && isOpen) ui.setOpen(false, { notify: false, immediate: true });
      },
      stopMotion() {
        for (const a of animations) {
          a.onfinish = null;
          a.cancel();
        }
        animations.clear();
      },
      cancel() {
        for (const id of timers) win.clearTimeout(id);
        timers.clear();
        ui.stopMotion();
      },
      destroy() {
        if (!alive) return;
        ui.clearFeedback();
        ui.cancel();
        if (isOpen) ui.setOpen(false, { notify: false, immediate: true });
        alive = false;
        abort.abort();
        for (const fn of disposers) fn();
        context.inert = false;
        mounted.delete(root);
        stage.replaceChildren();
      }
    };
    if (config.morph) containerTransform(ui);
    if (!config.manualTrigger) on(trigger, "click", () => ui.setOpen(!isOpen));
    on(backdrop, "pointerdown", (event) => {
      if (event.target === backdrop && isOpen) ui.setOpen(false);
    });
    on(stage, "keydown", (event) => {
      if (!isOpen) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        ui.setOpen(false);
        return;
      }
      if (event.key !== "Tab" || config.modal === false || config.tooltip) return;
      const focusable = [...panel.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea:not(:disabled),a[href],[tabindex="0"]')].filter((e) => e.tabIndex >= 0 && !e.hidden && e.getClientRects().length && !e.closest("[hidden]"));
      if (!focusable.length) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const first = focusable[0], last = focusable.at(-1), at = active(root);
      if (event.shiftKey && (at === first || !focusable.includes(at))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (at === last || !focusable.includes(at))) {
        event.preventDefault();
        first.focus();
      }
    });
    if (config.anchored) on(doc, "pointerdown", (event) => {
      if (!isOpen) return;
      const path = event.composedPath();
      if (!path.includes(panel) && !path.includes(trigger)) ui.setOpen(false);
    });
    const observer = new ResizeObserver(() => ui.place());
    observer.observe(space);
    observer.observe(panel);
    observer.observe(trigger);
    disposers.push(() => observer.disconnect());
    on(media, "change", () => {
      if (!media.matches) return;
      ui.stopMotion();
      version++;
      layer.style.opacity = isOpen ? "1" : "0";
      layer.hidden = !isOpen;
      space.dataset.overlayPresent = String(isOpen);
      launches.style.opacity = isOpen && !config.anchored ? "0" : "1";
      for (const e of launches.querySelectorAll(".go-launch-content")) {
        e.style.opacity = isOpen && !config.anchored ? "0" : "1";
        e.style.transform = "none";
      }
      inner.style.transform = "none";
      inner.style.opacity = isOpen ? "1" : "0";
      context.inert = isOpen && config.modal !== false && !config.tooltip;
      ui.settleMotion?.();
    });
    void doc.fonts.ready.then(() => {
      if (alive) ui.place();
    });
    mounted.set(root, ui);
    return ui;
  }
  function button(ui, label, { graphic, cls = "" } = {}) {
    const b = ui.node("button", "go-button " + cls);
    b.type = "button";
    if (graphic) {
      const i = ui.node("span", "go-icon");
      i.innerHTML = icon(graphic);
      b.append(i);
    }
    b.append(ui.node("span", "go-label", label));
    return b;
  }
  function header(ui, title, { close = true } = {}) {
    const h = ui.node("div", "go-header");
    h.append(ui.node("strong", "go-title", title));
    if (close) {
      const b = button(ui, "Close", { graphic: "close", cls: "go-icon-only" });
      b.setAttribute("aria-label", "Close " + title.toLocaleLowerCase());
      b.querySelector(".go-label").hidden = true;
      ui.on(b, "click", () => ui.setOpen(false));
      h.append(b);
    }
    ui.inner.append(h);
    return h;
  }
  function field(ui, label, { placeholder = "", value = "", max = 64 } = {}) {
    const l = ui.node("label", "go-field"), input = ui.node("input", "go-input");
    input.type = "text";
    input.value = value;
    input.placeholder = placeholder;
    input.maxLength = max;
    l.append(ui.node("span", "go-field-label", label), input);
    return { label: l, input };
  }
  function finish(ui, { read, reset, paint, validate = () => false, write = () => {
  } }) {
    ui.read = read;
    ui.paint = paint;
    const initialDisabled = !!ui.options.disabled;
    const restore = () => {
      ui.restoring = true;
      ui.clearFeedback();
      ui.cancel();
      reset();
      paint();
      if (ui.open) ui.setOpen(false, { notify: false, restore: false, immediate: true });
      ui.setDisabled(initialDisabled);
      ui.layer.hidden = true;
      ui.layer.inert = true;
      ui.layer.style.opacity = "0";
      ui.context.inert = false;
      ui.space.dataset.open = "false";
      ui.space.dataset.overlayPresent = "false";
      ui.launches.style.opacity = "1";
      for (const e of ui.launches.querySelectorAll(".go-launch-content")) {
        e.style.opacity = "1";
        e.style.transform = "none";
      }
      ui.trigger.setAttribute("aria-expanded", "false");
      ui.settleMotion?.();
      ui.restoring = false;
    };
    restore();
    return { get state() {
      return structuredClone(ui.state);
    }, set(patch) {
      if (!ui.alive || !patch || typeof patch !== "object" || Array.isArray(patch) || Object.keys(patch).some((k) => !["open", "disabled", "value"].includes(k)) || patch.open !== void 0 && typeof patch.open !== "boolean" || patch.disabled !== void 0 && typeof patch.disabled !== "boolean" || "value" in patch && !validate(patch.value) || (patch.disabled ?? ui.disabled) && patch.open === true) return false;
      const before = JSON.stringify(ui.state);
      if (patch.disabled !== void 0) ui.setDisabled(patch.disabled);
      if (patch.open !== void 0) ui.setOpen(patch.open, { notify: false });
      if ("value" in patch) write(patch.value);
      paint();
      ui.place();
      ui.refreshMotion?.();
      const changed = JSON.stringify(ui.state) !== before;
      if (changed) ui.emit();
      return changed;
    }, reset() {
      if (ui.alive) restore();
    }, destroy() {
      ui.destroy();
    } };
  }
  function containerTransform(ui) {
    const surface = ui.node("div", "go-morph gl");
    surface.setAttribute("aria-hidden", "true");
    surface.append(ui.node("span", "lit"));
    ui.space.prepend(surface);
    ui.space.dataset.morph = "true";
    const properties = ["left", "top", "width", "height", "borderRadius"];
    const destination = () => {
      const element = ui.open ? ui.panel : ui.morphLaunch?.() ?? ui.trigger;
      const bounds = element.getBoundingClientRect();
      const workspace = ui.space.getBoundingClientRect();
      const scaleX = workspace.width / ui.space.clientWidth || 1;
      const scaleY = workspace.height / ui.space.clientHeight || 1;
      return {
        left: (bounds.left - workspace.left) / scaleX + "px",
        top: (bounds.top - workspace.top) / scaleY + "px",
        width: bounds.width / scaleX + "px",
        height: bounds.height / scaleY + "px",
        borderRadius: ui.win.getComputedStyle(element).borderRadius
      };
    };
    let movement;
    ui.motionSnapshot = () => {
      const style = movement?.playState === "running" ? ui.win.getComputedStyle(surface) : surface.style;
      return Object.fromEntries(properties.map((property) => [property, style[property]]));
    };
    ui.settleMotion = () => {
      if (!ui.alive) return;
      Object.assign(surface.style, destination());
      surface.dataset.moving = "false";
    };
    let endMovement;
    function animateBounds(from, target, duration) {
      Object.assign(surface.style, target);
      const animation = ui.animate(surface, [from, target], duration);
      movement = animation;
      animation.effect.updateTiming({ easing: ui.open ? "cubic-bezier(.25,.68,.2,1)" : "cubic-bezier(.44,.05,.23,1)" });
      const cleanup = animation.onfinish;
      animation.onfinish = () => {
        cleanup();
        if (movement === animation) endMovement();
      };
    }
    ui.transition = ({ next, immediate, settle, wasHidden, customSnapshot, innerStyle, contents }) => {
      const target = destination();
      surface.dataset.moving = "true";
      ui.launches.style.opacity = "1";
      ui.layer.style.opacity = "1";
      endMovement = () => {
        settle();
        if (!ui.open) ui.layer.style.opacity = "0";
        ui.settleMotion();
      };
      if (ui.media.matches || immediate || ui.restoring) {
        Object.assign(surface.style, target);
        endMovement();
        return;
      }
      animateBounds(customSnapshot, target, 480);
      for (const content of contents) {
        ui.animate(content.e, [
          { opacity: content.opacity, transform: content.transform },
          { opacity: next ? 0 : 1, transform: "none" }
        ], next ? 100 : 220, next ? 0 : 215);
      }
      const opacity = wasHidden && next ? 0 : Number(innerStyle.opacity);
      const entering = next && opacity < 1e-3;
      ui.animate(ui.inner, [
        { opacity, transform: entering ? "translateY(5px)" : innerStyle.transform },
        { opacity: next ? 1 : 0, transform: "none" }
      ], next ? 245 : 105, next ? 185 : 0);
    };
    ui.refreshMotion = () => {
      if (!ui.alive) return;
      if (movement?.playState !== "running") {
        ui.settleMotion();
        return;
      }
      if (ui.media.matches) return;
      const target = destination();
      const changed = properties.some((property) => Math.abs(parseFloat(target[property]) - parseFloat(surface.style[property])) > 0.5);
      if (!changed) return;
      const visible = ui.motionSnapshot();
      const remaining = movement.effect.getComputedTiming().endTime - Number(movement.currentTime);
      animateBounds(visible, target, Math.max(90, remaining));
    };
    const observer = new ResizeObserver(ui.refreshMotion);
    ui.observeMorphTarget = (element) => observer.observe(element);
    for (const element of [ui.space, ui.trigger, ui.panel]) ui.observeMorphTarget(element);
    ui.dispose(() => observer.disconnect());
    ui.settleMotion();
  }

  // source/overlays/commands.mjs
  function mount(root, options = {}) {
    const actions = options.actions === void 0 ? defaultActions : options.actions;
    if (!Array.isArray(actions) || !actions.length || actions.length > 12 || new Set(actions).size !== actions.length || actions.some((v) => !validText(v, 48))) throw TypeError("actions must contain1–12 unique text labels.");
    const ui = frame(root, "commands", options, { morph: true, label: "Find an action", title: "Find an action", graphic: "search" });
    header(ui, "Quick actions");
    const f = field(ui, "Search actions", { placeholder: "Search actions…", max: 80 }), list = ui.node("div", "go-command-list"), empty = ui.node("p", "go-empty", "No matching actions");
    list.id = ui.id + "-list";
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-label", "Actions");
    f.input.setAttribute("role", "combobox");
    f.input.setAttribute("aria-autocomplete", "list");
    f.input.setAttribute("aria-controls", list.id);
    f.input.setAttribute("aria-expanded", "true");
    f.label.querySelector(".go-field-label").className = "go-sr-only";
    ui.inner.append(f.label, list, empty);
    let query = "", activeIndex = 0, selected = null, filtered = [];
    const optionButtons = actions.map((label, index) => {
      const b = button(ui, label, { cls: "go-command" });
      b.id = ui.id + "-option-" + index;
      b.tabIndex = -1;
      b.setAttribute("role", "option");
      return b;
    });
    function paint() {
      filtered = filterActions(actions, query);
      activeIndex = Math.max(0, Math.min(activeIndex, filtered.length - 1));
      list.replaceChildren();
      filtered.forEach((item, i) => {
        const b = optionButtons[item.index];
        b.dataset.index = String(i);
        b.setAttribute("aria-selected", String(i === activeIndex));
        list.append(b);
      });
      empty.hidden = !!filtered.length;
      if (filtered.length) f.input.setAttribute("aria-activedescendant", list.children[activeIndex].id);
      else f.input.removeAttribute("aria-activedescendant");
      f.input.value = query;
      ui.status(selected === null ? "Search only these local actions" : "Selected · " + actions[selected]);
    }
    function choose(i) {
      if (!filtered[i]) return;
      selected = filtered[i].index;
      ui.setOpen(false, { notify: false });
      paint();
      ui.feedback("Selected", { caption: actions[selected] });
      ui.emit();
    }
    ui.beforeOpen = () => {
      query = "";
      activeIndex = 0;
    };
    ui.initialFocus = () => f.input;
    ui.on(f.input, "input", () => {
      query = f.input.value;
      activeIndex = 0;
      paint();
      ui.refreshMotion();
      ui.reveal(list, 5, 240);
    });
    ui.on(list, "click", (e) => {
      const b = e.target.closest("[data-index]");
      if (b) choose(Number(b.dataset.index));
    });
    ui.on(f.input, "keydown", (e) => {
      if (e.isComposing) return;
      let next;
      if (e.key === "ArrowDown") next = (activeIndex + 1) % Math.max(1, filtered.length);
      else if (e.key === "ArrowUp") next = (activeIndex - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length);
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = filtered.length - 1;
      else if (e.key === "Enter") {
        e.preventDefault();
        choose(activeIndex);
        return;
      }
      if (next !== void 0) {
        e.preventDefault();
        activeIndex = Math.max(0, next);
        paint();
        const option = list.children[activeIndex];
        if (option) {
          const a = option.getBoundingClientRect(), b = list.getBoundingClientRect();
          if (a.bottom > b.bottom) list.scrollTop += a.bottom - b.bottom;
          if (a.top < b.top) list.scrollTop -= b.top - a.top;
        }
      }
    });
    return finish(ui, { read: () => ({ query, active: activeIndex, selected, action: selected === null ? null : actions[selected], matches: filtered.length }), paint, reset() {
      query = "";
      activeIndex = 0;
      selected = null;
      f.input.value = "";
    }, validate: (v) => Number.isInteger(v) && v >= 0 && v < actions.length, write(v) {
      selected = v;
    } });
  }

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
  var clamp2 = (v, min, max) => Math.max(min, Math.min(max, v));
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
      content.inert = !open;
    });
    function pick(event) {
      const rect = plane.getBoundingClientRect();
      hsv.s = clamp2((event.clientX - rect.left) / rect.width, 0, 1);
      hsv.v = 1 - clamp2((event.clientY - rect.top) / rect.height, 0, 1);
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
      if (event.key === "ArrowLeft") hsv.s = clamp2(hsv.s - step, 0, 1);
      if (event.key === "ArrowRight") hsv.s = clamp2(hsv.s + step, 0, 1);
      if (event.key === "ArrowUp") hsv.v = clamp2(hsv.v + step, 0, 1);
      if (event.key === "ArrowDown") hsv.v = clamp2(hsv.v - step, 0, 1);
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
      const active2 = frame2.dataset.palette;
      if (active2?.startsWith("#")) last = active2;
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

  // entry-glass-overlay-commands.mjs
  globalThis.SLGlassMore ??= {};
  globalThis.SLGlassMore["glass-overlay-commands"] = createHost({ ...{ "family": "overlays", "kind": "commands", "stage": "go", "css": `:host{--ease:cubic-bezier(.3,.7,.2,1);--spring:cubic-bezier(.34,1.3,.5,1)}\r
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
` }, attachScene, paletteCSS, mountControls }, mount);
})();
