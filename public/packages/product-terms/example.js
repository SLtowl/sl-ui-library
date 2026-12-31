// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-terms');
const control = SLTerms.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Read onChange(checked), or state.checked before sending the form.
// SLTerms.mount(document.querySelector('.pb-terms'), {
//   onChange: checked => { document.querySelector('#continue').disabled = !checked; },
// });
