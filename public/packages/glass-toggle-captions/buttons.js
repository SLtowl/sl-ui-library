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

  // source/shared.css
  var shared_default = ":host{--ease:cubic-bezier(.3,.7,.2,1);--spring:cubic-bezier(.34,1.3,.5,1)}\r\n/* scenes live on each tile, picked from its own palette control like on the site */\r\n.tile{--g:rgb(255 255 255/.4);--ink:#1a1c23;--mute:#62657a;--edge:inset 0 1px 0 rgb(255 255 255/.85),inset 0 0 0 1px rgb(255 255 255/.3);--drop:0 10px 30px rgb(50 35 90/.14);\r\n  --bead:rgb(255 255 255/.62);--bead-h:rgb(255 255 255/.95);--bead-edge:inset 0 1px 0 #fff,0 2px 6px rgb(40 30 80/.1);\r\n  --inv:#1a1c23;--inv-ink:#fff;--inv-h:#353845;--lit:rgb(255 255 255/.5);--hi:rgb(255 255 255/.95);--tile:#ece7f4;\r\n  --c1:#7ea4ff;--c2:#ffa678;--c3:#c09cff;--blob:1}\r\n.tile[data-scene=vivid]{--tile:#ffe3cf;--c1:#2f5bff;--c2:#ff2d6f;--c3:#ffb000}\r\n.tile[data-scene=night]{--tile:#0f111b;--c1:#3b5bff;--c2:#ff5c35;--c3:#8a46ff}\r\n/* Mono: nothing colourful behind, so the glass shows itself by its edge and faint grey shapes */\r\n.tile[data-scene=mono]{--tile:#f1f2f5;--c1:#cdd2dc;--c2:#d9dde5;--c3:#c4c9d4;--g:rgb(255 255 255/.5);\r\n  --edge:inset 0 1px 0 #fff,inset 0 -1px 0 rgb(20 25 40/.06),inset 0 0 0 1px rgb(20 25 40/.07);--drop:0 1px 2px rgb(20 25 40/.06),0 12px 28px rgb(20 25 40/.12);\r\n  --bead:rgb(255 255 255/.75);--bead-edge:inset 0 1px 0 #fff,inset 0 0 0 1px rgb(20 25 40/.06),0 2px 6px rgb(20 25 40/.08)}\r\n/* dark glass for dark scenes (Night, and a dark custom colour) */\r\n.tile[data-tone=dark]{--g:rgb(18 20 30/.45);--ink:#f3f4f8;--mute:#a7abbd;--edge:inset 0 1px 0 rgb(255 255 255/.16),inset 0 0 0 1px rgb(255 255 255/.08);--drop:0 10px 30px rgb(0 0 0/.4);\r\n  --bead:rgb(255 255 255/.1);--bead-h:rgb(255 255 255/.22);--bead-edge:inset 0 1px 0 rgb(255 255 255/.14);\r\n  --inv:#f3f4f8;--inv-ink:#14161c;--inv-h:#fff;--lit:rgb(255 255 255/.16);--hi:#9fb6ff}\r\n\r\n.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px;padding:16px;max-width:1500px;margin:0 auto}\r\n@media (max-width:420px){.grid{grid-template-columns:1fr;padding:12px}}\r\n.card h3{margin:10px 4px 0;font-size:14px;font-weight:600}\r\n.tile{position:relative;height:250px;border-radius:22px;overflow:clip;isolation:isolate;contain:strict;display:grid;place-items:center;background:var(--tile);color:var(--ink);transition:background .4s}\r\n.blobs{position:absolute;inset:0;z-index:-1}\r\n.blobs i{position:absolute;width:300px;height:300px;margin:-150px 0 0 -150px;border-radius:50%;background:radial-gradient(circle,var(--c),transparent 62%);transition:--c .5s;animation:drift var(--d) ease-in-out infinite alternate}\r\n.blobs i:nth-child(1){left:var(--x1,32%);top:var(--y1,38%);--c:var(--c1);--d:15s;--tx:50px;--ty:30px}\r\n.blobs i:nth-child(2){left:var(--x2,70%);top:var(--y2,66%);--c:var(--c2);--d:18s;--tx:-45px;--ty:-30px}\r\n.blobs i:nth-child(3){left:var(--x3,62%);top:var(--y3,26%);--c:var(--c3);--d:21s;--tx:-40px;--ty:40px}\r\n.card:nth-child(3n+2) .tile{--x1:66%;--y1:34%;--x2:30%;--y2:70%;--x3:40%;--y3:24%}\r\n.card:nth-child(3n) .tile{--x1:50%;--y1:72%;--x2:76%;--y2:30%;--x3:24%;--y3:36%}\r\n@keyframes drift{to{translate:var(--tx) var(--ty)}}\r\n/* the backdrop stands still while a shell morphs or when the tile is off screen, so the glass does not re-blur every frame */\r\n.tile.busy .blobs i,.tile.away .blobs i{animation-play-state:paused}\r\n\r\n/* glass + pointer light */\r\n.gl{background:var(--g);box-shadow:var(--edge),var(--drop);-webkit-backdrop-filter:blur(14px) saturate(1.5);backdrop-filter:blur(14px) saturate(1.5)}\r\n.lit{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .4s;z-index:2;background:radial-gradient(110px circle at var(--mx,50%) var(--my,50%),var(--lit),transparent 70%)}\r\n.mx:hover>.lit{opacity:1}\r\n\r\n/* morphing shell: width springs to the active layer, layers crossfade with blur (base motion of Subscribe) */\r\n.mx{position:relative;height:48px;border-radius:24px;overflow:clip;transition:width .62s var(--spring),scale .16s}\r\n.mx:not(.ready){transition:none}\r\n.mx.press{scale:.97}\r\n.ly{position:absolute;top:0;left:50%;z-index:1;height:100%;display:flex;align-items:center;justify-content:center;gap:6px;padding:0 6px;white-space:nowrap;translate:-50% 0;\r\n  opacity:0;filter:blur(4px);scale:.95;pointer-events:none;transition:opacity .24s,filter .26s,scale .42s var(--ease)}\r\n.ly.on{opacity:1;filter:none;scale:1;pointer-events:auto;transition-delay:.05s}\r\n.tx{height:48px;padding:0 18px;border-radius:24px;display:flex;align-items:center;gap:8px}\r\n.mute{color:var(--mute)}\r\n.pane{position:absolute;inset:0;z-index:0;pointer-events:none}\r\n\r\n/* beads and chips that split out of the shell */\r\n.bead{position:relative;width:36px;height:36px;border-radius:18px;display:grid;place-items:center;background:var(--bead);box-shadow:var(--bead-edge);transition:background .25s,scale .16s,color .25s}\r\n.bead:hover{background:var(--bead-h)}.bead:active{scale:.92}\r\n.bead svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}\r\n.bead svg{transition:translate .32s var(--ease)}\r\n/* small icons move without overshoot: a spring that passes its target reads as jitter at 18px */\r\n.bead svg *{transform-box:fill-box;transform-origin:center;transition:translate .32s var(--ease),scale .32s var(--ease),rotate .42s var(--ease),opacity .22s}\r\n.chip{height:36px;padding:0 14px;border-radius:18px;background:var(--bead);box-shadow:var(--bead-edge);font-size:14px;transition:background .25s,color .25s,scale .16s}\r\n.chip:hover{background:var(--bead-h)}.chip:active{scale:.94}\r\n.ly.on .bead,.ly.on .chip{animation:split .5s var(--spring) both;animation-delay:calc(var(--i,0) * 40ms + 60ms)}\r\n@keyframes split{from{opacity:0;scale:.4;translate:calc(var(--fx,0px) * .6) 0}}\r\n\r\n/* inverted pieces: dark on light glass, light on dark glass; hover stays readable */\r\n.dark,.chip.dark,.chip.sel{background:var(--inv);color:var(--inv-ink);box-shadow:0 6px 16px rgb(10 12 20/.25)}\r\n.chip.dark:hover,.chip.sel:hover{background:var(--inv-h);color:var(--inv-ink)}\r\n.bead.red{background:#ff4d4d;color:#fff;box-shadow:0 4px 12px rgb(255 77 77/.35)}.bead.red:hover{background:#ff3838}\r\n\r\n";

  // source/toggles.css
  var toggles_default = `:host{display:block;min-width:0;font:500 15px/1.4 'Instrument Sans',sans-serif}*,*::before,*::after{box-sizing:border-box}button,input{font:inherit;color:inherit}button{border:0;background:none;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}svg{display:block;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;width:18px;height:18px;pointer-events:none}button:focus-visible,input:focus-visible{outline:2px solid var(--ink);outline-offset:-3px}button:disabled{opacity:.4;cursor:default}[hidden]{display:none!important}
.tile{height:auto;min-height:340px;contain:layout paint style;border-radius:24px;font:500 15px/1.4 'Instrument Sans',sans-serif}.blobs i{animation-play-state:paused}.tile.live:not(.busy):not(.away) .blobs i{animation-play-state:running}.tile[data-solid="1"] .blobs{display:none}.gt-stage{display:grid;place-items:center;min-height:340px;width:100%;padding:66px 20px 64px;min-width:0}.gt-shell{position:relative;width:100%;max-width:300px;min-height:48px;border-radius:24px;color:var(--ink);isolation:isolate;box-shadow:var(--edge)!important;transition:background-color .3s var(--ease),box-shadow .25s var(--ease)}.gt-shell>*:not(.lit){position:relative;z-index:3}.gt-shell>.lit{z-index:0}.gt-shell:hover>.lit{opacity:.65}.gt-status{position:absolute;left:20px;right:20px;bottom:18px;margin:0;text-align:center;color:var(--mute);font-size:12px;line-height:18px;min-height:18px}.palette-host{position:absolute;inset:0;pointer-events:none;z-index:8}
.gt-switch{display:flex;align-items:center;width:100%;min-height:48px;gap:10px;padding:6px 8px 6px 16px;border-radius:24px;text-align:left}.gt-symbol{flex:none;display:grid;place-items:center;color:var(--mute);transition:color .25s var(--ease)}.gt-label{flex:1;min-width:0;white-space:nowrap}.gt-track{position:relative;display:block;flex:0 0 52px;height:32px;border-radius:18px;background:color-mix(in srgb,var(--ink) 8%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ink) 5%,transparent);transition:background-color .32s var(--ease),box-shadow .32s var(--ease)}.gt-thumb{position:absolute;left:3px;top:3px;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:rgb(255 255 255/.95);color:var(--ink);box-shadow:var(--bead-edge);transform:translateX(0);transition:transform .42s var(--spring),background-color .3s var(--ease),color .3s var(--ease)}[aria-checked=true]>.gt-track{background:var(--inv)}[aria-checked=true]>.gt-track .gt-thumb{transform:translateX(20px)}.tile[data-tone=dark] [aria-checked=true]>.gt-track{background:rgb(255 255 255/.2)}[aria-checked=true]>.gt-symbol{color:var(--ink)}.gt-switch:active .gt-thumb{scale:.94}
.gt-arc{opacity:.2;transition:opacity .32s var(--ease)}[data-on=true] .gt-arc{opacity:1}.a2{transition-delay:35ms}.a3{transition-delay:70ms}.gt-bell-ray{opacity:0;transition:opacity .3s var(--ease)}[data-on=true] .gt-bell-ray{opacity:1}.gt-slash{stroke-dasharray:1;stroke-dashoffset:0;transition:stroke-dashoffset .34s var(--ease),opacity .34s var(--ease);opacity:1}[data-on=true] .gt-slash{stroke-dashoffset:1;opacity:0}
.gt-disclosure{height:0;min-width:0;overflow:clip;opacity:0;transition:height .44s var(--ease),opacity .24s var(--ease)}.gt-disclosure[data-open=true]{opacity:1}.gt-disclosure[data-instant]{transition:none!important}.gt-panel{padding:0 6px 6px;min-width:0;transform:translateY(-4px);transition:transform .36s var(--ease)}.gt-disclosure[data-open=true]>.gt-panel{transform:translateY(0)}.gt-channels{display:flex;gap:6px;min-height:42px;padding-top:4px;border-top:1px solid color-mix(in srgb,var(--ink) 8%,transparent)}.gt-chip{height:32px;flex:1;min-width:0;border-radius:16px;background:transparent;font-size:13px;transition:background-color .25s var(--ease),color .25s var(--ease)}.gt-chip:hover{background:var(--bead)}.gt-chip[aria-pressed=true]{background:var(--bead-h);color:var(--ink);box-shadow:var(--bead-edge)}
.gt-segments{position:relative;display:grid;grid-template-columns:repeat(var(--count),minmax(0,1fr));min-height:48px;padding:6px;isolation:isolate}.gt-selection{position:absolute;left:6px;top:6px;bottom:6px;width:calc((100% - 12px)/var(--count));border-radius:18px;background:var(--inv);box-shadow:0 2px 6px rgb(20 25 40/.1);transform:translateX(calc(var(--index)*100%));transition:transform .44s var(--spring),background-color .3s var(--ease);z-index:-1}.gt-segment{display:flex;align-items:center;justify-content:center;gap:6px;min-width:0;min-height:36px;padding:0 8px;white-space:nowrap;border-radius:18px;font-size:13px;color:var(--mute);transition:color .25s var(--ease),background-color .25s var(--ease)}.gt-segment:hover{background:var(--bead)}.gt-segment[aria-checked=true]{color:var(--inv-ink);background:transparent}.gt-segment svg{width:16px;height:16px;flex:none}.gt-theme-preview{display:flex;align-items:center;gap:7px;margin:0 12px 10px;padding:10px;border-radius:13px;transition:background-color .32s var(--ease),color .32s var(--ease);background:#f5f6fa;color:#414756}.gt-theme-preview[data-theme=dark]{background:#232630;color:#d3d8e4}.gt-theme-preview i{display:block;height:4px;border-radius:2px;background:currentColor;opacity:.35}.gt-theme-preview i:nth-child(1){width:25%}.gt-theme-preview i:nth-child(2){width:40%}.gt-theme-preview i:nth-child(3){width:16%}
.gt-microphone{max-width:246px}.gt-mic-button{width:100%;display:flex;align-items:center;gap:10px;padding:6px;min-height:48px;border-radius:24px;text-align:left}.gt-icon-bead{display:grid;place-items:center;width:36px;height:36px;flex:none;border-radius:18px;background:var(--bead);box-shadow:var(--bead-edge);transition:background-color .25s var(--ease),color .25s var(--ease)}.gt-mic-button[aria-checked=true] .gt-icon-bead{background:var(--inv);color:var(--inv-ink)}.gt-mic-text{min-width:75px;flex:1}.gt-bars{display:flex;align-items:center;gap:3px;height:24px;padding-right:12px;color:var(--mute)}.gt-bars i{display:block;width:3px;height:4px;border-radius:2px;background:currentColor;transition:height .32s var(--ease),opacity .32s var(--ease);opacity:.45}[data-on=true] .gt-bars i{height:var(--bar);opacity:1}.gt-bars i:nth-child(2n){transition-delay:45ms}.gt-camera{max-width:264px}.gt-camera>.gt-symbol{padding:15px 0 0 16px;position:absolute;left:0;top:0}.gt-camera .gt-segments{margin-left:42px}.gt-camera .gt-segment{gap:0}
.gt-timer{font-size:13px;font-variant-numeric:tabular-nums;color:var(--mute);min-width:36px;text-align:right}.gt-focus .gt-switch{gap:8px;padding-left:14px}.gt-focus .gt-label{font-size:14px}.gt-focus .gt-panel{display:flex;gap:6px;padding-top:0}.gt-duration{border-radius:18px;height:36px;font-size:13px;flex:1;transition:background-color .25s var(--ease)}.gt-duration:hover,.gt-duration[aria-pressed=true]{background:var(--bead)}
.gt-explanation{font-size:12px;color:var(--mute);text-align:center;margin:0;padding:2px 12px 12px;line-height:18px}.gt-visibility{max-width:284px}.gt-autosave{max-width:312px}.gt-draft{padding:0 12px 12px}.gt-draft label{display:block;color:var(--mute);font-size:11px;margin:0 0 6px 3px}.gt-draft input{display:block;width:100%;min-width:0;border:0;outline:none;background:color-mix(in srgb,var(--bead) 55%,transparent);border-radius:14px;min-height:36px;padding:7px 10px;font-size:13px}.gt-draft input:focus-visible{outline:1px solid var(--ink);outline-offset:-1px}.gt-saved-check{stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset .34s var(--ease)}[data-on=true] .gt-saved-check{stroke-dashoffset:0}
.gt-caption-panel .gt-segments{padding:4px 0;min-height:40px}.gt-caption-panel .gt-selection{top:4px;bottom:4px;left:0;width:calc(100%/var(--count));background:var(--bead-h);box-shadow:var(--bead-edge)}.gt-caption-panel .gt-segment[aria-checked=true]{color:var(--ink)}.gt-caption-line{padding:6px 8px 10px;margin:0;font-size:13px;text-align:center;line-height:20px;min-height:50px}
.gt-motion{max-width:300px}.gt-motion-demo{display:flex;align-items:center;gap:12px;padding:2px 12px 12px}.gt-motion-rail{position:relative;height:32px;flex:1;min-width:0;border-radius:16px;background:color-mix(in srgb,var(--ink) 5%,transparent);overflow:clip}.gt-motion-dot{position:absolute;inset:4px auto 4px 4px;width:24px;border-radius:50%;background:var(--inv);transition:left .62s var(--spring);left:4px}.gt-motion-rail[data-end=true] .gt-motion-dot{left:calc(100% - 28px)}.gt-demo-button{font-size:12px;padding:7px 10px;min-height:32px;border-radius:16px;background:var(--bead);transition:background-color .25s var(--ease)}.gt-demo-button:hover{background:var(--bead-h)}[data-effective-reduced=true] .gt-motion-dot{transition:none}[data-on=true] .gt-speed{opacity:.2}.gt-speed{transition:opacity .32s var(--ease)}
@media(max-width:380px){.gt-stage{padding-left:12px;padding-right:12px}.gt-segment{gap:4px;padding:0 5px}.gt-segment svg{width:14px;height:14px}.gt-focus .gt-switch{gap:6px}.gt-focus .gt-symbol{display:none}.gt-switch{padding-left:12px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}.blobs i{animation:none!important}}
`;

  // source/scene.mjs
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

  // source/palette.mjs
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
    const panel2 = document.createElement("div");
    panel2.className = "custom-color-panel";
    panel2.setAttribute("popover", "auto");
    panel2.innerHTML = '<div class="custom-color-heading"><strong>Custom color</strong><button type="button" aria-label="Close color picker">×</button></div><button class="color-well-button" type="button" aria-expanded="false"><span>Choose any color</span><span class="color-well" aria-hidden="true"></span></button><div class="color-editor"><div class="color-editor-clip"><div class="color-editor-content" inert><div class="color-plane" role="group" tabindex="0" aria-label="Saturation and brightness. Use left and right arrows for saturation, up and down for brightness."><span class="color-point"></span></div><label class="hue-row"><span>Hue</span><input type="range" min="0" max="359" step="1" value="212" aria-label="Hue"></label></div></div></div><label class="hex-row"><span>HEX</span><input type="text" value="#55749a" maxlength="7" spellcheck="false" autocomplete="off" aria-label="HEX color"></label><p class="color-hint">Text contrast adjusts automatically.</p><span class="color-error" role="status"></span>';
    const well = panel2.querySelector(".color-well-button"), editor = panel2.querySelector(".color-editor"), content = panel2.querySelector(".color-editor-content"), plane = panel2.querySelector(".color-plane"), hue2 = panel2.querySelector("[type=range]"), hex = panel2.querySelector("[type=text]"), error = panel2.querySelector(".color-error");
    let timer, paintFrame, last = frame.dataset.palette?.startsWith("#") ? frame.dataset.palette : "#55749a", hsv = toHsv(last), dragging = false;
    function paint() {
      panel2.style.setProperty("--picked-color", last);
      panel2.style.setProperty("--picked-hue", hsv.h);
      panel2.style.setProperty("--picked-x", hsv.s * 100 + "%");
      panel2.style.setProperty("--picked-y", (1 - hsv.v) * 100 + "%");
      hue2.value = Math.round(hsv.h);
      hex.value = last.toUpperCase();
      plane.setAttribute("aria-label", `Saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%. Left/right changes saturation, up/down brightness.`);
    }
    function position() {
      if (!panel2.matches(":popover-open")) return;
      const rect = button.getBoundingClientRect(), height = panel2.offsetHeight;
      panel2.style.left = Math.max(12, Math.min(innerWidth - 276, rect.right - 264)) + "px";
      panel2.style.top = Math.max(12, Math.min(innerHeight - height - 12, rect.bottom + 8)) + "px";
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
          panel2.hidePopover();
          button.focus();
        }
      }
    });
    panel2.querySelector("button").addEventListener("click", () => {
      panel2.hidePopover();
      button.focus();
    });
    panel2.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        panel2.hidePopover();
        button.focus();
      }
    });
    panel2.addEventListener("toggle", (event) => {
      const open = event.newState === "open";
      button.setAttribute("aria-expanded", String(open));
      if (open) resize.observe(panel2);
      else {
        resize.disconnect();
        if (timer) commit();
      }
    });
    button.addEventListener("click", () => {
      if (panel2.matches(":popover-open")) {
        panel2.hidePopover();
        return;
      }
      const active = frame.dataset.palette;
      if (active?.startsWith("#")) last = active;
      hsv = toHsv(last);
      paint();
      error.textContent = "";
      hex.removeAttribute("aria-invalid");
      panel2.showPopover();
      position();
    });
    group.addEventListener("click", (event) => {
      if (event.target.closest(".palette-swatch") !== button && !panel2.contains(event.target)) {
        clearTimeout(timer);
        timer = void 0;
        cancelAnimationFrame(paintFrame);
        paintFrame = void 0;
        if (panel2.matches(":popover-open")) panel2.hidePopover();
      }
    });
    if (frame.dataset.palette?.startsWith("#")) {
      button.dataset.palette = last;
      button.style.setProperty("--custom-color", last);
    }
    group.append(button, panel2);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(paintFrame);
      resize.disconnect();
      if (panel2.matches(":popover-open")) panel2.hidePopover();
      panel2.remove();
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
    const custom = group.querySelector(".palette-custom"), panel2 = group.querySelector(".custom-color-panel"), hexField = panel2.querySelector(".hex-row input");
    const box = document.createElement("div");
    box.className = "gstops";
    box.innerHTML = '<div class="gmode" role="group" aria-label="Scene"><button type="button" data-mode="gradient">Gradient</button><button type="button" data-mode="solid">Solid</button></div><div class="gchips" role="group" aria-label="Gradient colours">' + [0, 1, 2].map((i) => `<button type="button" class="gchip" data-i="${i}" aria-label="Colour ${i + 1}"></button>`).join("") + "</div>";
    panel2.querySelector(".color-well-button").before(box);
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
    panel2.addEventListener("toggle", (event) => {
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

  // host.mjs
  var css = shared_default + "\n" + toggles_default;
  var instances = /* @__PURE__ */ new WeakMap();
  var sheets = /* @__PURE__ */ new WeakMap();
  function createHost(kind, mountController) {
    function font(doc, base, assets = {}) {
      if ([...doc.fonts].some((face2) => face2.family.replaceAll('"', "").replaceAll("'", "") === "Instrument Sans")) return;
      const face = new FontFace("Instrument Sans", `url("${assets["instrument-sans-variable.woff2"] || new URL("instrument-sans-variable.woff2", base).href}")`, { weight: "400 700", display: "swap" });
      doc.fonts.add(face);
      face.load().catch(() => {
      });
    }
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
        if (cache.size > 16) cache.delete(cache.keys().next().value);
      }
      root.innerHTML = `<div class="tile" data-kind="${kind}" data-scene="pastel"><div class="blobs" aria-hidden="true"><i></i><i></i><i></i></div><div class="gt-stage"></div><p class="gt-status" role="status" aria-live="polite"></p></div>`;
      const extra = new CSSStyleSheet();
      extra.replaceSync(presentationCSS + ":host{display:block;width:100%;min-width:0}" + (options.catalog ? ".tile{border-radius:0}" : "") + (!demo ? ".tile{min-height:0;contain:layout style;isolation:auto;overflow:visible;background:transparent}.blobs{display:none}.gt-stage{min-height:0;padding:0}.gt-status{position:relative;inset:auto;margin:12px 0 0}" : ""));
      root.adoptedStyleSheets = [sheet, extra];
      const tile = root.querySelector(".tile"), assetBase = options.assetBase || new URL("./packages/glass-toggle-" + kind + "/", doc.baseURI);
      font(doc, assetBase, options.fontAssets);
      const config = { ...options };
      for (const key of ["assetBase", "fontAssets", "cssText", "catalog", "onSceneChange", "scene", "controls"]) delete config[key];
      const controller = mountController(tile, config), scene = attachScene(tile), boundary = new AbortController();
      let currentScene = options.scene || "pastel", disposed = false, release = () => {
      };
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
      if (options.controls ?? demo) {
        const wrap = doc.createElement("div");
        wrap.className = "palette-host";
        tile.append(wrap);
        const palette = wrap.attachShadow({ mode: "open" }), ps = new CSSStyleSheet();
        ps.replaceSync(paletteCSS + presentationCSS);
        palette.adoptedStyleSheets = [ps];
        release = mountControls(palette, wrap, setScene, () => controller.reset(), currentScene);
      }
      const api = { get state() {
        return structuredClone(controller.state);
      }, get scene() {
        return structuredClone(currentScene);
      }, reset() {
        if (!disposed) controller.reset();
      }, setScene, destroy() {
        if (disposed) return;
        disposed = true;
        boundary.abort();
        release();
        scene.destroy();
        controller.destroy();
        root.replaceChildren();
        instances.delete(host);
      } };
      instances.set(host, api);
      return api;
    }
    return { mount: (host, options) => mount2(host, options, false), mountPreview: (host, options) => mount2(host, options, true) };
  }

  // source/shared.mjs
  var paths = {
    wifi: '<path class="gt-arc a3" d="M3 8a15 15 0 0 1 18 0"/><path class="gt-arc a2" d="M6 12a10 10 0 0 1 12 0"/><path class="gt-arc a1" d="M9 16a5 5 0 0 1 6 0"/><circle cx="12" cy="20" r=".7" fill="currentColor" stroke="none"/>',
    bell: '<path d="M6 9a6 6 0 0 1 12 0c0 7 3 7 3 8H3c0-1 3-1 3-8ZM10 21h4"/><path class="gt-bell-ray" d="M3 5 2 7M21 5l1 2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>',
    moon: '<path d="M20.5 13.5A8.5 8.5 0 0 1 10.5 3a9 9 0 1 0 10 10.5Z"/>',
    system: '<rect x="3" y="4" width="18" height="13" rx="3"/><path d="M8 21h8M12 17v4"/>',
    mic: '<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M9 22h6"/><path class="gt-slash" pathLength="1" d="m3 3 18 18"/>',
    camera: '<rect x="3" y="6" width="12" height="13" rx="3"/><path d="m15 10 6-4v14l-6-4"/><path class="gt-slash" pathLength="1" d="m3 3 18 18"/>',
    focus: '<path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3M21 16v3a2 2 0 0 1-2 2h-3"/><circle cx="12" cy="12" r="3"/>',
    globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
    file: '<path d="M6 3h9l4 4v14H6V3ZM14 3v5h5M9 12h7M9 16h4"/><path class="gt-saved-check" pathLength="1" d="m14 18 2 2 4-5"/>',
    subtitles: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 11h3M13 11h4M7 15h10"/>',
    motion: '<circle cx="16" cy="12" r="5"/><path class="gt-speed" d="M3 7h4M2 12h4M3 17h4"/>',
    check: '<path d="m5 12 4.5 4.5L19 7"/>'
  };
  var icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || ""}</svg>`;
  var shell = (content, extra = "") => `<div class="gt-shell gl ${extra} gt-head"><span class="lit" aria-hidden="true"></span>${content}</div>`;
  function lifecycle(root) {
    const abort = new AbortController();
    let alive = true;
    return { on: (el, type, fn) => el.addEventListener(type, fn, { signal: abort.signal }), get alive() {
      return alive;
    }, destroy() {
      alive = false;
      abort.abort();
    } };
  }
  function announce(root, text) {
    root.querySelector(".gt-status").textContent = text;
  }
  function changed(root, options, value) {
    const snapshot = structuredClone(value);
    options.onChange?.(snapshot);
    root.dispatchEvent(new CustomEvent("sl-toggle-change", { bubbles: true, composed: true, detail: structuredClone(value) }));
  }
  function switchControl(name, graphic, extra = "") {
    return `<button class="gt-switch ${extra}" role="switch" type="button" aria-checked="false" aria-label="${name}"><span class="gt-symbol">${icon(graphic)}</span><span class="gt-label">${name}</span><span class="gt-track" aria-hidden="true"><span class="gt-thumb"></span></span></button>`;
  }
  function setSwitch(button, value) {
    button.setAttribute("aria-checked", String(value));
    button.closest(".gt-shell").dataset.on = String(value);
  }
  function segments(root, { label, choices, value, onChange, life }) {
    const group = root.ownerDocument.createElement("div");
    group.className = "gt-segments";
    group.setAttribute("role", "radiogroup");
    group.setAttribute("aria-label", label);
    group.innerHTML = '<span class="gt-selection" aria-hidden="true"></span>';
    group.style.setProperty("--count", choices.length);
    let selected = value;
    const buttons = choices.map(({ id, label: label2, graphic }) => {
      const b = root.ownerDocument.createElement("button");
      b.type = "button";
      b.className = "gt-segment";
      b.setAttribute("role", "radio");
      b.dataset.value = id;
      if (graphic) b.innerHTML = icon(graphic);
      const span = root.ownerDocument.createElement("span");
      span.textContent = label2;
      b.append(span);
      group.append(b);
      life.on(b, "click", () => {
        set(id);
        onChange(id);
      });
      return b;
    });
    function set(next) {
      const index = choices.findIndex((c) => c.id === next);
      if (index < 0) throw TypeError("Unknown selection");
      selected = next;
      group.style.setProperty("--index", index);
      buttons.forEach((b, i) => {
        b.setAttribute("aria-checked", String(i === index));
        b.tabIndex = i === index ? 0 : -1;
      });
    }
    life.on(group, "keydown", (event) => {
      if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const i = choices.findIndex((c) => c.id === selected), index = event.key === "Home" ? 0 : event.key === "End" ? choices.length - 1 : (i + (["ArrowLeft", "ArrowUp"].includes(event.key) ? -1 : 1) + buttons.length) % buttons.length;
      set(choices[index].id);
      buttons[index].focus();
      onChange(selected);
    });
    set(value);
    return { element: group, set, get value() {
      return selected;
    } };
  }
  function panel(root, content, life) {
    const wrap = root.ownerDocument.createElement("div");
    wrap.className = "gt-disclosure";
    content.before(wrap);
    wrap.append(content);
    content.hidden = false;
    let opened = false;
    const measure = () => {
      if (life.alive) wrap.style.height = (opened ? content.getBoundingClientRect().height : 0) + "px";
    };
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    function set(value, instant = false) {
      opened = !!value;
      if (instant) wrap.dataset.instant = "";
      wrap.dataset.open = String(opened);
      wrap.inert = !opened;
      wrap.setAttribute("aria-hidden", String(!opened));
      measure();
      if (instant) {
        void wrap.offsetHeight;
        delete wrap.dataset.instant;
      }
    }
    set(false, true);
    return { set, get open() {
      return opened;
    }, destroy() {
      observer.disconnect();
    } };
  }

  // source/captions.mjs
  function mount(root, options = {}) {
    const life = lifecycle(root);
    let enabled = false, language = "en";
    root.querySelector(".gt-stage").innerHTML = shell(switchControl("Subtitles", "subtitles") + '<div class="gt-panel gt-caption-panel" hidden><div class="gt-caption-controls"></div><p class="gt-caption-line"></p></div>', "gt-captions");
    const button = root.querySelector("[role=switch]"), content = root.querySelector(".gt-panel"), line = root.querySelector(".gt-caption-line"), disclosure = panel(root, content, life), snapshot = () => ({ enabled, language });
    const group = segments(root, { label: "Subtitle language", choices: [{ id: "en", label: "English" }, { id: "es", label: "Spanish" }], value: language, onChange: (next) => {
      language = next;
      paint();
      changed(root, options, snapshot());
    }, life });
    root.querySelector(".gt-caption-controls").append(group.element);
    function paint(instant = false) {
      setSwitch(button, enabled);
      group.set(language);
      line.textContent = language === "en" ? "Make room for a good idea." : "Haz espacio para una buena idea.";
      line.lang = language;
      disclosure.set(enabled, instant);
      announce(root, enabled ? "Example subtitles · " + (language === "en" ? "English" : "Spanish") : "Subtitles off · language kept");
    }
    life.on(button, "click", () => {
      enabled = !enabled;
      paint();
      changed(root, options, snapshot());
    });
    const reset = () => {
      enabled = false;
      language = "en";
      paint(true);
    };
    reset();
    return { reset, get state() {
      return snapshot();
    }, destroy() {
      life.destroy();
      disclosure.destroy();
    } };
  }

  // entry-captions.mjs
  globalThis.SLGlassToggles ??= {};
  globalThis.SLGlassToggles["glass-toggle-captions"] = createHost("captions", mount);
})();
