// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-notifications');
const control = SLNotifications.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Read onChange(on). Pass on: false to start muted.
// SLNotifications.mount(document.querySelector('.pb-notifications'), {
//   on: true,
//   onChange: on => { document.querySelector('#alerts').checked = on; },
// });
