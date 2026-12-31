// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-dnd');
const control = SLDoNotDisturb.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Read onChange(on). Pass on: true to start silenced.
// SLDoNotDisturb.mount(document.querySelector('.pb-dnd'), {
//   on: false,
//   onChange: on => { document.querySelector('#quiet').checked = on; },
// });
