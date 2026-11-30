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

  // source/inputs.css
  var inputs_default = `:host{display:block;min-width:0;font:500 15px/1.4 'Instrument Sans',sans-serif}*,*::before,*::after{box-sizing:border-box}button,input,textarea{font:inherit;color:inherit}button{border:0;background:none;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}svg{display:block;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;width:18px;height:18px;pointer-events:none}.tile{height:auto;min-height:340px;contain:layout paint style;border-radius:24px;font:500 15px/1.4 'Instrument Sans',sans-serif}.tile[data-kind=prompt]{height:auto;min-height:320px}.blobs i{animation-play-state:paused;width:300px;height:300px;margin:-150px 0 0 -150px}.tile.live:not(.busy):not(.away) .blobs i{animation-play-state:running}.tile[data-solid="1"] .blobs{display:none}.gi-stage{display:grid;grid-template-columns:minmax(0,1fr);place-items:center;width:100%;height:auto;min-height:inherit;padding:54px 20px;min-width:0}.gi-shell{position:relative;min-width:0;width:100%;max-width:460px;border-radius:24px;min-height:48px;color:var(--ink);isolation:isolate;transition:box-shadow .2s,background .3s}.gi-shell.gl{box-shadow:var(--edge)}.gi-shell:focus-within{box-shadow:var(--edge),inset 0 0 0 1.5px color-mix(in srgb,var(--ink) 35%,transparent)}.gi-shell:hover>.lit{opacity:.65}.gi-shell>*:not(.lit){position:relative;z-index:3}.gi-shell .lit{z-index:0}.gi-row{position:relative;display:flex;align-items:center;gap:6px;min-height:48px;padding:6px;min-width:0}.gi-shell input,.gi-shell textarea{background:transparent;border:0;outline:none;box-shadow:none;min-width:0;caret-color:var(--ink);line-height:24px;font-size:15px;padding:0}.gi-shell input::placeholder,.gi-shell textarea::placeholder{color:var(--mute);opacity:1}.bead{flex:0 0 36px}.bead.dark{box-shadow:var(--bead-edge)}.bead:disabled{opacity:.42;cursor:default}.bead:focus-visible,.gi-chip:focus-visible,.gi-option:focus-visible,.context-remove:focus-visible{outline:2px solid var(--ink);outline-offset:-3px}.gi-status{position:absolute;left:20px;right:20px;bottom:20px;text-align:center;color:var(--mute);font-size:12px;line-height:18px;min-height:18px}.gi-status[data-error=true]{color:var(--ink)}.palette-host{position:absolute;inset:0;pointer-events:none;z-index:8}.prompt-text{display:block;flex:1;resize:none;min-height:36px;max-height:132px;overflow:auto;padding:6px 4px 6px 10px!important;transition:height .32s var(--ease)}.prompt-row{align-items:flex-end}.context-list{position:relative;display:flex;gap:6px;flex-wrap:wrap;padding:0 12px 10px}.context-list:empty{display:none}.context-token{display:flex;align-items:center;max-width:100%;gap:6px;border-radius:15px;background:var(--bead);padding:4px 4px 4px 10px;font-size:12px;min-height:28px}.context-token span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;max-width:220px}.context-remove{border-radius:50%;width:22px;height:22px;display:grid;place-items:center;flex-shrink:0}.context-remove svg{width:12px;height:12px}.gi-choices{padding:5px 6px 6px;border-top:1px solid color-mix(in srgb,var(--ink) 9%,transparent);display:grid;gap:2px}.gi-choices[hidden],[hidden]{display:none!important}.gi-option{transition:background-color .25s var(--ease),color .25s var(--ease);min-height:36px;border-radius:18px;padding:7px 12px;text-align:left;display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:14px}.gi-option:hover,.gi-option[aria-selected=true]{background:var(--bead)}.gi-option small{font-size:11px;color:var(--mute)}.filter-shell{max-width:440px}.filter-row{flex-wrap:wrap;gap:5px;padding:6px 10px}.filter-icon{width:18px;color:var(--mute);margin:0 3px}.filter-input{flex:1;width:120px;min-width:85px!important;height:36px}.condition{display:inline-flex;align-items:center;gap:2px;max-width:100%;border-radius:18px;background:var(--bead);min-height:36px}.condition-edit{border-radius:18px;padding:7px 3px 7px 11px;white-space:nowrap;font-size:13px}.condition-edit span{color:var(--mute)}.condition .context-remove{margin-right:4px}.dimensions-shell{max-width:320px}.dims-row{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr) 36px 30px;gap:5px;padding:6px 6px 6px 14px}.dimension-label{display:flex;align-items:center;gap:6px;min-width:0}.dimension-label span{color:var(--mute);font-size:11px}.dimension-label input{width:100%;font-variant-numeric:tabular-nums}.multiply{font-size:12px;color:var(--mute);padding:0 2px}.preset-toggle{width:30px;min-width:30px;height:36px;border-radius:18px;display:grid;place-items:center;color:var(--mute)}.preset-toggle:focus-visible{outline:2px solid var(--ink);outline-offset:-3px}.dimension-target{position:relative;width:114px;height:64px;max-width:160px;max-height:76px;border:1px solid color-mix(in srgb,var(--ink) 22%,transparent);border-radius:8px;background:color-mix(in srgb,var(--g) 45%,transparent);transition:width .32s var(--ease),height .32s var(--ease);pointer-events:none}.dimension-target::before,.dimension-target::after{content:'';position:absolute;width:7px;height:7px;border:1px solid var(--mute);background:var(--tile)}.dimension-target::before{top:-3px;left:-3px}.dimension-target::after{bottom:-3px;right:-3px}.gi-shell input[aria-invalid=true]{text-decoration:underline wavy;text-decoration-thickness:1px;text-underline-offset:5px}@media(max-width:380px){.gi-stage{padding-left:12px;padding-right:12px}.context-token span{max-width:150px}.filter-row{padding-left:8px;padding-right:8px}.dims-row{gap:3px;padding-left:10px}.dimension-label{gap:4px}}@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}\r
\r
/* Disclosures animate real layout height; hidden content becomes inert immediately. */\r
.gi-disclosure{height:0;min-width:0;overflow:clip;opacity:0;transition:height .44s var(--ease),opacity .24s var(--ease)}\r
.gi-disclosure[data-open=true]{opacity:1}\r
.gi-disclosure[data-instant]{transition:none!important}\r
.gi-disclosure>.gi-choices{transform:translateY(-5px);transition:transform .36s var(--ease)}\r
.gi-disclosure[data-open=true]>.gi-choices{transform:translateY(0)}\r
.gi-disclosure>.gi-row{opacity:1}\r
.dimensions-composition{width:100%;max-width:320px;display:grid;gap:24px;min-width:0}\r
.dimension-preview{height:76px;display:grid;place-items:center;pointer-events:none}\r
@media(prefers-reduced-motion:reduce){.gi-disclosure,.gi-disclosure>.gi-choices,.prompt-text{transition:none!important;transform:none!important}}\r
\r
/* Disabled submit controls keep their inverted contrast even while hovered. */\r
.bead.dark:disabled:hover{background:var(--inv);color:var(--inv-ink)}\r
`;

  // source/seven.css
  var seven_default = "/* New controllers reuse the approved glass shell, palette and motion. */\n.value-input{flex:1;width:100%;height:36px;padding:0 4px 0 10px!important}\n.value-composition{width:100%;max-width:440px;display:grid;gap:20px;min-width:0}\n.value-composition>.gi-shell{max-width:none}\n.value-preview{position:relative;min-width:0;text-align:center;color:var(--ink)}\n.recipient-shell,.template-shell,.schedule-shell,.typography-shell,.shadow-shell,.easing-shell,.page-shell{max-width:440px}\n.recipient-row{flex-wrap:wrap;padding:6px 10px;gap:5px}\n.recipient-input{flex:1;min-width:95px!important;width:140px;height:36px;padding:0 4px!important}\n.recipient-token{min-width:0;max-width:100%}\n.recipient-token .condition-edit{max-width:calc(100% - 26px);overflow:hidden;text-overflow:ellipsis}\n.recipient-token[data-invalid=true]{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ink) 45%,transparent)}\n.recipient-token[data-invalid=true] .condition-edit{text-decoration:underline wavy;text-underline-offset:3px}\n.variable-editor{gap:8px;padding:10px 12px 12px}\n.variable-row{display:flex;gap:8px;align-items:flex-end;min-width:0}\n.variable-row label{display:flex;flex:1;gap:8px;align-items:center;min-width:0;color:var(--mute);font-size:12px}\n.variable-row label input{width:100%;height:36px;min-width:0;padding:0 8px;border-radius:12px;background:color-mix(in srgb,var(--bead) 45%,transparent);color:var(--ink);font-size:14px}\n.variable-row label input:focus-visible{box-shadow:inset 0 0 0 1px var(--mute)}\n.template-result,.schedule-result{padding:0 16px 14px;text-align:left}\n.template-result p{font-size:17px;line-height:1.7;margin:4px 0 0;overflow-wrap:anywhere}\n.resolved-variable{padding:2px 5px;border-radius:7px;background:var(--bead)}\n.resolved-variable[data-known=false]{text-decoration:underline dotted}\n.schedule-result{display:grid;gap:5px}\n.result-label{font-size:11px;color:var(--mute)}\n.schedule-result strong{font-size:15px;font-weight:500;line-height:1.5;overflow-wrap:anywhere}\n.time-zone{font-size:11px;color:var(--mute)}\n.typography-row{padding-left:16px}\n.family-input{width:120px;flex:1;height:36px}\n.weight-field{display:flex;align-items:center;gap:8px;padding-right:10px}\n.weight-field span{font-size:11px;color:var(--mute)}\n.weight-field input{width:34px;font-variant-numeric:tabular-nums}\n.type-preview{min-height:76px;display:grid;place-items:center}\n.type-preview>span{display:block;max-width:100%;font-size:27px;line-height:1.2;overflow-wrap:anywhere;transition:font-weight .32s var(--ease)}\n.shadow-editor{padding:10px 14px 12px}\n.numeric-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px 12px}\n.mini-field{display:grid;gap:3px;min-width:0}\n.mini-field span{font-size:11px;color:var(--mute)}\n.mini-field input{width:100%;height:30px;font-size:14px;font-variant-numeric:tabular-nums;border-bottom:1px solid color-mix(in srgb,var(--ink) 15%,transparent)!important}\n.editor-actions{display:flex;gap:4px;justify-content:space-between;margin-top:10px}\n.editor-actions .gi-option{font-size:12px;justify-content:center;min-width:0;padding:6px 10px}\n.editor-actions [aria-pressed=true]{background:var(--bead)}\n.shadow-preview{height:96px;display:grid;place-items:center}\n.shadow-target{position:relative;width:88px;height:56px;border-radius:14px;background:var(--bead);transition:box-shadow .36s var(--ease)}\n.curve-preview{display:grid;gap:12px;place-items:center;min-height:130px}\n.curve-plot{display:block;width:144px;height:94px;overflow:visible;fill:none;stroke:var(--ink);stroke-width:1.8}\n.curve-axis{opacity:.15}.curve-guides{opacity:.25;stroke-width:1;stroke-dasharray:3 3}\n.curve-handle{fill:var(--bead);stroke-width:1.4}\n.curve-track{position:relative;width:min(220px,100%);height:28px;border-radius:14px;background:color-mix(in srgb,var(--bead) 35%,transparent)}\n.curve-runner{display:block;position:absolute;left:8px;top:5px;width:18px;height:18px;border-radius:9px;background:var(--ink);box-shadow:var(--bead-edge)}\n.range-count{font-size:12px;padding:0 4px;color:var(--mute);font-variant-numeric:tabular-nums}\n.page-composition{gap:0}\n.page-preview{padding-top:22px}\n.page-strip{position:relative;display:flex;justify-content:center;flex-wrap:wrap;gap:6px}\n.page-paper{display:grid;place-items:center;width:23px;height:31px;border:1px solid color-mix(in srgb,var(--ink) 22%,transparent);border-radius:5px;color:var(--mute);font-size:10px;background:color-mix(in srgb,var(--bead) 30%,transparent)}\n.page-more{display:block;min-height:18px;margin-top:8px;color:var(--mute);font-size:11px}\n@media(max-width:380px){.variable-row label{display:grid;gap:1px}.type-preview>span{font-size:23px}.numeric-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.weight-field{gap:5px;padding-right:5px}}\n@media(prefers-reduced-motion:reduce){.type-preview>span,.shadow-target{transition:none!important}}\n";

  // source/review.css
  var review_default = "/* Owner-approved replacements share the same glass and measured motion. */\n.link-shell,.amount-shell,.password-shell,.attachment-shell{max-width:440px}\n.field-icon{display:grid;place-items:center;margin-left:10px;flex:0 0 18px;color:var(--mute)}\n.typography-row{padding-left:8px}\n.family-select{display:flex;align-items:center;justify-content:space-between;gap:8px;height:36px;flex:1;min-width:0;border-radius:18px;padding-left:8px;padding-right:8px;text-align:left;outline:none}\n.family-select>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.family-select>svg,.currency-select>svg{width:14px;height:14px;flex-shrink:0;transition:transform .3s var(--ease)}\n.family-select[aria-expanded=true]>svg,.currency-select[aria-expanded=true]>svg{transform:rotate(180deg)}\n.family-select:focus-visible,.currency-select:focus-visible,.attach-trigger:focus-visible{outline:2px solid var(--ink);outline-offset:-3px}\n.select-option[data-active=true]{background:var(--bead)}.select-option[aria-selected=true]:not([data-active=true]){background:transparent}\n.link-input{padding-left:4px!important}\n.link-details{padding:0 16px 14px;display:grid;gap:4px;min-width:0}\n.link-details>strong{font-size:15px;font-weight:500;overflow-wrap:anywhere}\n.link-details>span{font-size:12px;color:var(--mute);overflow-wrap:anywhere}\n.currency-select{display:flex;align-items:center;gap:5px;flex:0 0 auto;min-height:36px;padding:0 10px;border-radius:18px;background:var(--bead);font-size:13px}\n.amount-input{width:100%;flex:1;font-variant-numeric:tabular-nums}\n.amount-row{gap:5px}.amount-preview{display:grid;place-items:center;min-height:56px;font-size:28px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}\n.password-rules{display:grid;gap:8px;padding:4px 16px 14px}\n.password-rule{display:flex;align-items:center;gap:9px;color:var(--mute);font-size:12px;transition:color .25s var(--ease)}\n.password-rule>span:first-child{display:grid;place-items:center;flex-shrink:0;width:18px;height:18px;border:1px solid color-mix(in srgb,var(--ink) 18%,transparent);border-radius:9px;transition:background .25s var(--ease)}\n.password-rule svg{width:11px;height:11px;opacity:0;transition:opacity .25s var(--ease)}\n.password-rule[data-met=true]{color:var(--ink)}.password-rule[data-met=true]>span:first-child{background:var(--bead)}.password-rule[data-met=true] svg{opacity:1}\n.attach-trigger{display:flex;gap:10px;align-items:center;min-width:0;flex:1;height:36px;padding:0 10px;border-radius:18px;text-align:left}\n.attach-trigger>svg{color:var(--mute);flex-shrink:0}.attachment-count{font-size:12px;color:var(--mute);white-space:nowrap}\n.attachment-files{position:relative;display:grid;gap:5px;padding:0 10px 10px}\n.attachment-file{display:flex;align-items:center;gap:9px;min-width:0;padding:7px 4px 7px 8px;border-radius:16px;background:var(--bead)}\n.file-mark{flex-shrink:0;color:var(--mute)}.file-label{display:grid;gap:1px;flex:1;min-width:0;font-size:13px}.file-label>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.file-label>small{font-size:10px;color:var(--mute)}\n@media(max-width:380px){.family-select{gap:4px;font-size:14px;padding-right:3px}.amount-row{gap:3px}.currency-select{padding:0 7px;gap:2px}.currency-select svg{width:11px}.amount-preview{font-size:25px}.attachment-count{font-size:11px}.attach-trigger{padding-left:7px}}\n@media(prefers-reduced-motion:reduce){.family-select>svg,.currency-select>svg,.password-rule,.password-rule>span:first-child,.password-rule svg{transition:none!important}}\n";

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

  // derived/palette.mjs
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

  // host.mjs
  var css = shared_default + "\n" + inputs_default + "\n" + seven_default + "\n" + review_default;
  var tasks = [{ status: "open", assignee: "me", priority: "high" }, { status: "open", assignee: "alex", priority: "normal" }, { status: "in-progress", assignee: "me", priority: "normal" }, { status: "done", assignee: "maria", priority: "low" }, { status: "open", assignee: "maria", priority: "high" }, { status: "done", assignee: "me", priority: "normal" }];
  var instances = /* @__PURE__ */ new WeakMap();
  var sheets = /* @__PURE__ */ new WeakMap();
  function createHost(kind, mountController, mountDemoController) {
    function fonts(doc, base, assets = {}) {
      const names = [["Instrument Sans", "instrument-sans-variable.woff2", "400 700"], ...kind === "typography" ? [["Sample Noto Serif", "notoserif-latin.woff2", "100 900"], ["Sample JetBrains Mono", "jetbrainsmono-latin.woff2", "400 800"], ["Sample Noto Serif", "notoserif-cyrillic.woff2", "100 900", "U+0400-052F,U+2DE0-2DFF,U+A640-A69F"], ["Sample JetBrains Mono", "jetbrainsmono-cyrillic.woff2", "400 800", "U+0400-052F,U+2DE0-2DFF,U+A640-A69F"]] : []];
      for (const [family, file, weight, range] of names) {
        const unicodeRange = range || (family === "Instrument Sans" ? "U+0-10FFFF" : "U+0000-03FF,U+1E00-1EFF,U+2000-206F");
        if ([...doc.fonts].some((f) => f.family.replaceAll('"', "").replaceAll("'", "") === family && f.unicodeRange.replaceAll(" ", "").toLowerCase() === unicodeRange.toLowerCase())) continue;
        const face = new FontFace(family, `url("${assets[file] || new URL(file, base).href}")`, { weight, display: "swap", unicodeRange });
        doc.fonts.add(face);
        face.load().catch(() => {
        });
      }
    }
    function mount2(host, options = {}, demo = false) {
      instances.get(host)?.destroy();
      const doc = host.ownerDocument, root = host.shadowRoot || host.attachShadow({ mode: "open" });
      const text = options.cssText || css;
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
      root.adoptedStyleSheets = [sheet];
      root.innerHTML = `<div class="tile" data-kind="${kind}" data-scene="pastel"><div class="blobs" aria-hidden="true"><i></i><i></i><i></i></div><div class="gi-stage"></div><p class="gi-status" role="status" aria-live="polite"></p></div>`;
      const tile = root.querySelector(".tile"), assetBase = options.assetBase || new URL("./packages/glass-input-" + kind + "/", doc.baseURI), extra = new CSSStyleSheet();
      extra.replaceSync(presentationCSS + ":host{display:block;width:100%;min-width:0}" + (options.catalog ? ".tile{border-radius:0}" : "") + (!demo ? ".tile{min-height:0;contain:layout style;isolation:auto;overflow:visible;background:transparent}.blobs{display:none}.gi-stage{min-height:0;padding:0}.gi-status{position:relative;inset:auto;margin:12px 0 0}" : ""));
      root.adoptedStyleSheets = [sheet, extra];
      fonts(doc, assetBase, options.fontAssets);
      const config = { ...options };
      delete config.assetBase;
      delete config.catalog;
      delete config.onSceneChange;
      delete config.scene;
      delete config.controls;
      delete config.cssText;
      delete config.fontAssets;
      if (demo && kind === "prompt") {
        config.contexts = [{ id: "page", name: "Current page" }, { id: "brief", name: "Design brief" }];
        config.onSubmit = () => ({ message: "Draft captured locally · no AI request sent" });
      }
      if (demo && kind === "filters") {
        const onChange = config.onChange;
        config.onChange = (conditions) => {
          const count = tasks.filter((task) => conditions.every((c) => task[c.field] === c.value)).length;
          tile.querySelector(".gi-status").textContent = `${count} of ${tasks.length} sample tasks match`;
          onChange?.(conditions);
        };
      }
      const controller = (demo && mountDemoController ? mountDemoController : mountController)(tile, config), scene = attachScene(tile);
      let currentScene = options.scene || "pastel", destroyed = false;
      scene.setScene(currentScene);
      const boundary = new AbortController(), ownedEscapes = /* @__PURE__ */ new WeakSet();
      root.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || event.isComposing) return;
        const open = [...root.querySelectorAll(".gi-choices,.password-rules,.link-details")].some((el) => el.closest(".gi-disclosure[data-open=true]"));
        if (open || tile.dataset.pending === "true") ownedEscapes.add(event);
      }, { capture: true, signal: boundary.signal });
      root.addEventListener("keydown", (event) => {
        if (ownedEscapes.has(event)) {
          event.preventDefault();
          event.stopPropagation();
        }
      }, { signal: boundary.signal });
      const setScene = (value, notify = true) => {
        if (destroyed) return;
        scene.setScene(value);
        currentScene = typeof value === "object" ? { ...value, stops: [...value.stops] } : value;
        if (notify) options.onSceneChange?.(currentScene);
        else releaseControls.setScene?.(currentScene);
      };
      let releaseControls = () => {
      };
      if (options.controls ?? demo) {
        const wrap = doc.createElement("div");
        wrap.className = "palette-host";
        tile.append(wrap);
        const palette = wrap.attachShadow({ mode: "open" }), ps = new CSSStyleSheet();
        ps.replaceSync(paletteCSS + presentationCSS);
        palette.adoptedStyleSheets = [ps];
        releaseControls = mountControls(palette, wrap, setScene, () => controller.reset(), currentScene);
      }
      const api = { get state() {
        return controller.state;
      }, get scene() {
        return currentScene;
      }, reset() {
        if (!destroyed) controller.reset();
      }, setScene, destroy() {
        if (destroyed) return;
        destroyed = true;
        boundary.abort();
        releaseControls();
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
  var icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${{
    plus: '<path d="M12 5v14M5 12h14"/>',
    up: '<path d="m6 11 6-6 6 6M12 5v14"/>',
    close: '<path d="m7 7 10 10M17 7 7 17"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
    unlock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 7.7-1.5M12 14v3"/>',
    ratio: '<rect x="3" y="6" width="18" height="12" rx="3"/><path d="m8 13 6-4M12 9h2v2"/>',
    link: '<path d="m10.5 7.5 2.5-2.5a4.25 4.25 0 0 1 6 6l-2.5 2.5"/><path d="m13.5 16.5-2.5 2.5a4.25 4.25 0 0 1-6-6l2.5-2.5"/><path d="m9 15 6-6"/>',
    minus: '<path d="M5 12h14"/>',
    "eye-off": '<path d="m3 3 18 18M10 5a12 12 0 0 1 2 0c6.5 0 10 7 10 7a21 21 0 0 1-4 5M6 6a20 20 0 0 0-4 6s3.5 7 10 7a12 12 0 0 0 5-1M10 10a3 3 0 0 0 4 4"/>',
    paperclip: '<path d="m8 13 7-7a3 3 0 0 1 4 4L9 20a5 5 0 0 1-7-7L13 2M5 15l9-9"/>',
    file: '<path d="M6 3h8l4 4v14H6V3ZM14 3v5h4M9 12h6M9 16h6"/>',
    braces: '<path d="M8 4H6v6l-2 2 2 2v6h2M16 4h2v6l2 2-2 2v6h-2"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    edit: '<path d="m15 5 4 4M4 20l4-1 12-12a2.8 2.8 0 0 0-4-4L4 15v5Z"/>',
    down: '<path d="m7 10 5 5 5-5"/>',
    calendar: '<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M8 3v4M16 3v4M4 10h16M8 14h2M14 14h2"/>',
    layers: '<path d="m3 8 9-5 9 5-9 5-9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"/>',
    play: '<path d="m9 5 10 7-10 7V5Z"/>',
    curve: '<path d="M4 19C15 19 9 5 20 5M4 5v14h16"/>',
    pages: '<path d="M8 3h9l4 4v13H8V3ZM17 3v5h4M4 7H3v14h13"/>'
  }[name]}</svg>`;
  function lifecycle(root) {
    const abort = new AbortController();
    return { on: (el, type, fn) => el.addEventListener(type, fn, { signal: abort.signal }), destroy: () => abort.abort(), emit: (detail) => root.dispatchEvent(new CustomEvent("sl-input-change", { detail, bubbles: true, composed: true })) };
  }
  function status(root, text, error = false) {
    const el = root.querySelector(".gi-status");
    el.textContent = text;
    el.dataset.error = String(error);
  }
  function shell(content, extra = "") {
    return `<div class="gi-shell gl gi-head ${extra}"><span class="lit" aria-hidden="true"></span>${content}</div>`;
  }

  // source/motion.mjs
  function createMotion(root) {
    const win = root.ownerDocument.defaultView, media = win.matchMedia("(prefers-reduced-motion: reduce)"), reduced = () => media.matches;
    const animations = /* @__PURE__ */ new Set(), panels = /* @__PURE__ */ new Set(), ghosts = /* @__PURE__ */ new Set();
    let destroyed = false;
    function play(el, frames, duration = 260, onFinish) {
      if (destroyed || reduced()) {
        onFinish?.();
        return;
      }
      const animation = el.animate(frames, { duration, easing: "cubic-bezier(.3,.7,.2,1)" });
      animations.add(animation);
      const done = () => {
        animations.delete(animation);
        onFinish?.();
      };
      animation.onfinish = done;
      animation.oncancel = done;
      return animation;
    }
    function panel(el) {
      const wrap = root.ownerDocument.createElement("div");
      wrap.className = "gi-disclosure";
      el.before(wrap);
      wrap.append(el);
      el.hidden = false;
      let open = false;
      const measure = () => {
        if (!destroyed) wrap.style.height = (open ? el.getBoundingClientRect().height : 0) + "px";
      };
      const observer = new win.ResizeObserver(measure);
      observer.observe(el);
      const set = (next, instant = false) => {
        open = !!next;
        if (instant) wrap.dataset.instant = "";
        wrap.dataset.open = String(open);
        wrap.inert = !open;
        wrap.setAttribute("aria-hidden", String(!open));
        measure();
        if (instant) {
          void wrap.offsetHeight;
          delete wrap.dataset.instant;
        }
      };
      const api = { set, get open() {
        return open;
      }, destroy() {
        observer.disconnect();
        panels.delete(api);
      } };
      panels.add(api);
      set(false, true);
      return api;
    }
    function items(container, render, animate = true) {
      if (!animate || reduced() || destroyed) {
        render();
        return;
      }
      const origin = (win.getComputedStyle(container).display === "contents" ? container.parentElement : container).getBoundingClientRect(), before = new Map([...container.children].filter((el) => !el.hasAttribute("data-ghost")).map((el) => [el.dataset.key, { el: el.cloneNode(true), rect: el.getBoundingClientRect() }]));
      render();
      for (const el of container.children) {
        const old = before.get(el.dataset.key), rect = el.getBoundingClientRect();
        if (old) {
          before.delete(el.dataset.key);
          const x = old.rect.x - rect.x, y = old.rect.y - rect.y;
          if (Math.abs(x) + Math.abs(y) > 0.5) play(el, [{ transform: `translate(${x}px,${y}px)` }, { transform: "translate(0,0)" }], 360);
        } else play(el, [{ opacity: 0, transform: "translateY(5px) scale(.92)" }, { opacity: 1, transform: "translateY(0) scale(1)" }], 300);
      }
      for (const { el, rect } of before.values()) {
        el.dataset.ghost = "";
        el.inert = true;
        el.setAttribute("aria-hidden", "true");
        Object.assign(el.style, { position: "absolute", left: rect.x - origin.x + "px", top: rect.y - origin.y + "px", width: rect.width + "px", height: rect.height + "px", pointerEvents: "none", margin: "0" });
        container.append(el);
        ghosts.add(el);
        play(el, [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(.9) translateY(-3px)" }], 180, () => {
          el.remove();
          ghosts.delete(el);
        });
      }
    }
    function setIcon(button, name) {
      if (button.dataset.motionIcon === name) return;
      if (!button.dataset.motionIcon) {
        button.dataset.motionIcon = name;
        button.innerHTML = icon(name);
        return;
      }
      const previous = button.querySelector("svg")?.cloneNode(true);
      button.dataset.motionIcon = name;
      button.innerHTML = icon(name);
      const next = button.querySelector("svg");
      play(next, [{ opacity: 0, transform: "translateY(3px)" }, { opacity: 1, transform: "translateY(0)" }], 230);
      if (previous) {
        previous.setAttribute("aria-hidden", "true");
        Object.assign(previous.style, { position: "absolute", inset: "0", margin: "auto", pointerEvents: "none" });
        button.append(previous);
        ghosts.add(previous);
        play(previous, [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-3px)" }], 150, () => {
          previous.remove();
          ghosts.delete(previous);
        });
      }
    }
    function textarea(input) {
      const height = input.getBoundingClientRect().height, top = input.scrollTop;
      input.style.transition = "none";
      input.style.height = "0px";
      const target = Math.max(36, Math.min(132, input.scrollHeight));
      input.style.height = height + "px";
      void input.offsetHeight;
      input.style.removeProperty("transition");
      input.style.height = target + "px";
      input.scrollTop = top;
    }
    const preferenceChanged = () => {
      if (media.matches) for (const a of [...animations]) a.cancel();
    };
    media.addEventListener("change", preferenceChanged);
    return { panel, items, icon: setIcon, textarea, destroy() {
      if (destroyed) return;
      destroyed = true;
      media.removeEventListener("change", preferenceChanged);
      for (const p of [...panels]) p.destroy();
      for (const a of [...animations]) a.cancel();
      for (const el of ghosts) el.remove();
      ghosts.clear();
    } };
  }

  // source/ui.mjs
  function setup(root, markup, className = "") {
    root.querySelector(".gi-stage").innerHTML = shell(markup, className);
    const life = lifecycle(root), motion = createMotion(root);
    let destroyed = false;
    return { life, motion, emit(value, onChange, message, error = false) {
      if (message !== void 0) status(root, message, error);
      onChange?.(value);
      life.emit(value);
    }, api(state, reset, cleanup) {
      return { reset() {
        if (!destroyed) reset();
      }, get state() {
        return state();
      }, destroy() {
        if (destroyed) return;
        destroyed = true;
        cleanup?.();
        motion.destroy();
        life.destroy();
      } };
    } };
  }
  function dismiss(root, life, close) {
    life.on(root, "focusout", (e) => {
      if (e.relatedTarget && !root.querySelector(".gi-shell").contains(e.relatedTarget)) close();
    });
    life.on(root.ownerDocument, "pointerdown", (e) => {
      if (!e.composedPath().includes(root.querySelector(".gi-shell"))) close();
    });
  }
  function picker(root, input, list, life, motion, { getOptions, onPick }) {
    const panel = motion.panel(list), id = "pick-" + crypto.randomUUID();
    let options = [], active = 0, composing = false;
    list.id = id;
    list.setAttribute("role", "listbox");
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-controls", id);
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-expanded", "false");
    const close = (instant = false) => {
      panel.set(false, instant);
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
    };
    const highlight = () => {
      for (const [i, b] of [...list.children].entries()) b.setAttribute("aria-selected", String(i === active));
      if (panel.open && options[active]) input.setAttribute("aria-activedescendant", id + "-" + active);
    };
    const refresh = () => {
      options = getOptions(input.value);
      active = 0;
      list.replaceChildren();
      for (const [i, option] of options.entries()) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "gi-option";
        b.dataset.index = i;
        b.id = id + "-" + i;
        b.tabIndex = -1;
        b.setAttribute("role", "option");
        const label = document.createElement("span"), detail = document.createElement("small");
        label.textContent = option.label;
        detail.textContent = option.detail || "";
        if (option.font) label.style.fontFamily = option.font;
        b.append(label, detail);
        list.append(b);
      }
      panel.set(options.length > 0);
      input.setAttribute("aria-expanded", String(panel.open));
      highlight();
    };
    const pick = (i) => {
      if (!options[i]) return;
      onPick(options[i]);
      close();
      input.focus();
    };
    life.on(list, "pointerdown", (e) => {
      if (e.target.closest("[role=option]")) e.preventDefault();
    });
    life.on(list, "click", (e) => {
      const b = e.target.closest("[data-index]");
      if (b) pick(+b.dataset.index);
    });
    life.on(input, "focus", refresh);
    life.on(input, "input", () => {
      if (!composing) refresh();
    });
    life.on(input, "compositionstart", () => composing = true);
    life.on(input, "compositionend", () => {
      composing = false;
      refresh();
    });
    life.on(input, "keydown", (e) => {
      if (e.isComposing || composing) return;
      if (e.key === "Escape") {
        close();
        return;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!panel.open) refresh();
        else if (options.length) {
          active = (active + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;
          highlight();
        }
      } else if (e.key === "Enter" && panel.open && options[active]) {
        e.preventDefault();
        e.stopImmediatePropagation();
        pick(active);
      }
    });
    dismiss(root, life, () => close());
    return { refresh, close, get open() {
      return panel.open;
    } };
  }

  // source/models.mjs
  function validEmail(value) {
    if (typeof value !== "string" || value.length > 254) return false;
    const parts = value.split("@");
    if (parts.length !== 2 || !parts[0] || parts[0].length > 64 || parts[0].startsWith(".") || parts[0].endsWith(".") || parts[0].includes("..") || /[\s<>,;"()]/u.test(parts[0])) return false;
    const labels = parts[1].split(".");
    return labels.length >= 2 && labels.every((label) => /^[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?$/u.test(label)) && labels.at(-1).length >= 2;
  }

  // source/recipients.mjs
  var contacts = [{ email: "alex@studio.com", name: "Alex" }, { email: "maria@studio.com", name: "Maria" }, { email: "sam@orbit.design", name: "Sam" }];
  function mount(root, { onChange } = {}) {
    const ui = setup(root, `<div class="gi-row recipient-row"><span class="recipient-tokens" style="display:contents"></span><input aria-label="Recipients" placeholder="Add people…" class="recipient-input" autocomplete="off" inputmode="email" spellcheck="false"></div><div class="gi-choices" aria-label="Contact suggestions" hidden></div>`, "recipient-shell"), { life, motion } = ui;
    const input = root.querySelector("input"), list = root.querySelector(".gi-choices"), tokens = root.querySelector(".recipient-tokens");
    let entries = [], composing = false;
    const state = () => ({ draft: input.value, recipients: entries.map((v) => ({ ...v })) });
    const announce = (message) => {
      const bad = entries.filter((v) => !v.valid).length;
      ui.emit(state(), onChange, message || `${entries.length} ${entries.length === 1 ? "recipient" : "recipients"}${bad ? ` · ${bad} needs attention` : " · local format check only"}`, bad > 0);
    };
    const rows = motion.panel(root.querySelector(".recipient-row"));
    rows.set(true, true);
    function paint(animate = true) {
      motion.items(tokens, () => {
        tokens.replaceChildren();
        for (const entry of entries) {
          const chip = document.createElement("span");
          chip.className = "condition recipient-token";
          chip.dataset.key = entry.email;
          chip.dataset.invalid = String(!entry.valid);
          const edit = document.createElement("button");
          edit.type = "button";
          edit.className = "condition-edit gi-chip";
          edit.textContent = entry.email;
          edit.title = entry.email;
          edit.setAttribute("aria-label", "Edit " + entry.email + (entry.valid ? "" : " (invalid)"));
          edit.addEventListener("click", () => {
            input.value = entry.email;
            entries = entries.filter((e) => e !== entry);
            paint();
            announce();
            input.focus();
            choices.close();
          });
          const remove = document.createElement("button");
          remove.type = "button";
          remove.className = "context-remove";
          remove.setAttribute("aria-label", "Remove " + entry.email);
          remove.innerHTML = icon("close");
          remove.addEventListener("click", () => {
            entries = entries.filter((e) => e !== entry);
            paint();
            announce();
            input.focus();
            choices.close();
          });
          chip.append(edit, remove);
          tokens.append(chip);
        }
      }, animate);
    }
    function commit(text = input.value) {
      let duplicate = false, limit = false;
      const pending = text.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean);
      for (const [index, email] of pending.entries()) {
        if (entries.some((e) => e.email.toLowerCase() === email.toLowerCase())) {
          duplicate = true;
          continue;
        }
        if (entries.length >= 8) {
          limit = true;
          text = pending.slice(index).join(", ");
          break;
        }
        entries.push({ email, valid: validEmail(email) });
      }
      input.value = limit ? text : "";
      paint();
      announce(limit ? "Up to eight recipients." : duplicate ? "Duplicate address ignored." : void 0);
      choices.close();
    }
    const choices = picker(root, input, list, life, motion, { getOptions: (value) => contacts.filter((c) => !entries.some((e) => e.email.toLowerCase() === c.email) && [c.email, c.name].some((s) => s.toLowerCase().includes(value.trim().toLowerCase()))).map((c) => ({ key: c.email, label: c.name, detail: c.email })), onPick: (option) => commit(option.key) });
    life.on(input, "compositionstart", () => composing = true);
    life.on(input, "compositionend", () => composing = false);
    life.on(input, "input", () => {
      if (!composing && /[,;\n]/.test(input.value)) commit();
    });
    life.on(input, "paste", (e) => {
      const text = e.clipboardData?.getData("text/plain");
      if (text && /[,;\n]/.test(text)) {
        e.preventDefault();
        input.setRangeText(text, input.selectionStart, input.selectionEnd, "end");
        commit();
      }
    });
    life.on(input, "keydown", (e) => {
      if (composing || e.isComposing) return;
      if (["Enter", ",", ";"].includes(e.key)) {
        e.preventDefault();
        commit();
      } else if (e.key === "Backspace" && !input.value && entries.length) {
        e.preventDefault();
        const last = entries.pop();
        input.value = last.email;
        paint();
        announce();
        choices.close();
      }
    });
    const reset = () => {
      entries = [];
      input.value = "";
      paint(false);
      choices.close(true);
      announce("Add addresses · comma or Enter to confirm");
    };
    reset();
    return ui.api(state, reset);
  }

  // entry-recipients.mjs
  globalThis.SLGlassInputs ??= {};
  globalThis.SLGlassInputs["glass-input-recipients"] = createHost("recipients", mount, void 0);
})();
