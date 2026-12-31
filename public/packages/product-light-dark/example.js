// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-lightdark');
const control = SLLightDark.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass target for the surface the night spreads over and read onChange(on) to apply your theme. Pass on to start in dark mode.
// SLLightDark.mount(document.querySelector('.pb-lightdark'), {
//   target: document.body,
//   onChange: on => { document.documentElement.dataset.theme = on ? 'dark' : 'light'; },
// });
