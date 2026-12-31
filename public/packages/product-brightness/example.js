// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-brightness');
const control = SLBrightness.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass value from 0 to 100 and read onChange(value).
// SLBrightness.mount(document.querySelector('.pb-brightness'), {
//   onChange: value => { screen.brightness = value / 100; },
// });
