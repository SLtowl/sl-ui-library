// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-budget');
const control = SLBudget.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass value and read onChange(value).
// SLBudget.mount(document.querySelector('.pb-budget'), {
//   onChange: value => { document.querySelector('#budget').value = value; },
// });
