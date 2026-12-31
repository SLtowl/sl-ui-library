// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-zoom');
const control = SLZoom.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass value as a percentage from 25 to 200 and read onChange(value).
// SLZoom.mount(document.querySelector('.pb-zoom'), {
//   onChange: value => { canvas.style.scale = value / 100; },
// });
