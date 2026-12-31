// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-lock');
const control = SLLock.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Read onChange(isPrivate). Pass private: true to start locked and text to rename the two words. Set --lk-text on the root to match a dark page.
// SLLock.mount(document.querySelector('.pb-lock'), {
//   private: false,
//   onChange: isPrivate => { document.querySelector('#private').checked = isPrivate; },
// });
