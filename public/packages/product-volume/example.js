// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-volume');
const control = SLVolume.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass value from 0 to 100 and read onChange(value).
// SLVolume.mount(document.querySelector('.pb-volume'), {
//   onChange: value => { player.volume = value / 100; },
// });
