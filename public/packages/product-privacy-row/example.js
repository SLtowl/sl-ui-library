// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-privacyrow');
const control = SLPrivacyRow.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Read onChange(isPrivate). Pass private: true to start on and text to rename the two lines under the title.
// SLPrivacyRow.mount(document.querySelector('.pb-privacyrow'), {
//   private: false,
//   onChange: isPrivate => { document.querySelector('#private').checked = isPrivate; },
// });
