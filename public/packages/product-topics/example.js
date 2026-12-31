// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-topics');
const control = SLTopics.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Read onChange(selected), a list of the chosen topic names. Add or remove chips in the markup.
// SLTopics.mount(document.querySelector('.pb-topics'), {
//   onChange: selected => { saveTopics(selected); },
// });
