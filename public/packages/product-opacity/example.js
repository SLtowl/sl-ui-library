// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-opacity');
const control = SLOpacity.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass value from 0 to 100, set --sd-color on the root and read onChange(value).
// SLOpacity.mount(document.querySelector('.pb-opacity'), {
//   onChange: value => { layer.style.opacity = value / 100; },
// });
