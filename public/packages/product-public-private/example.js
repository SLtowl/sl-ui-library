// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-publicprivate');
const control = SLPublicPrivate.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Read onChange(value), which gives 'public' or 'private'. Pass value to start on Private.
// SLPublicPrivate.mount(document.querySelector('.pb-publicprivate'), {
//   value: 'public',
//   onChange: value => { document.querySelector('#visibility').value = value; },
// });
