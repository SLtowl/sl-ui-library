// Site-wide Glass presentation, shared by all HTML, React and Next.js adapters.
export const presentationCSS=`
@media(forced-colors:none){::selection{background:#dce4ed;color:#2e3b49;text-shadow:none}}
.bead.dark:not(:disabled):is(:hover,:focus-visible){background:var(--inv-h);color:var(--inv-ink)}
.bead.dark:focus-visible{outline-color:var(--inv-ink)}
:host([data-fill-preview]){height:100%}
:host([data-fill-preview]) .tile{height:var(--sl-glass-preview-height)!important;min-height:var(--sl-glass-preview-height)!important}
:host([data-fill-preview]) :is(.gi-stage,.gt-stage,.gc-stage,.gs-stage,.gm-stage,.gn-stage,.go-stage){height:100%!important;min-height:100%!important}
`;
