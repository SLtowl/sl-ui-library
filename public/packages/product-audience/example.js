// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-audience');
const control = SLAudience.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Read onChange(isPrivate). Pass private: true to start with only you and text to rename the two lines. Replace the letters in the markup with your people. Set --au-note on the root to match a dark page.
// SLAudience.mount(document.querySelector('.pb-audience'), {
//   private: false,
//   onChange: isPrivate => { document.querySelector('#private').checked = isPrivate; },
// });
