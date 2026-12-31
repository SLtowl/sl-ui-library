// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-remember');
const control = SLRemember.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Read onChange(checked) or state.checked when the form is sent.
// SLRemember.mount(document.querySelector('.pb-remember'), {
//   onChange: checked => { document.querySelector('#remember').value = checked; },
// });
