// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-checklist');
const control = SLChecklist.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Read onChange({ done, total }). Keep one line per number in the heading when you change the number of steps.
// SLChecklist.mount(document.querySelector('.pb-checklist'), {
//   onChange: ({ done, total }) => { if (done === total) finishSetup(); },
// });
