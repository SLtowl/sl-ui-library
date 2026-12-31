// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-password');
const control = SLPassword.mount(root, {
  native: false
});
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Read onChange({ value, valid }); send the password only when valid is true. Pass rules as { label, test(value) } to replace the built-in three.
// SLPassword.mount(document.querySelector('.pb-password'), {
//   onChange: ({ valid }) => {
//     document.querySelector('#create').disabled = !valid;
//   },
// });
