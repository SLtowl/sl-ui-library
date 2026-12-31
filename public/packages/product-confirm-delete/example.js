// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-confirmdelete');
const control = SLConfirmDelete.mount(root, {
  resetAfter: 1500
});
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass onConfirm for the real deletion. Pass resetAfter in milliseconds if the form should return afterwards.
// SLConfirmDelete.mount(document.querySelector('.pb-confirmdelete'), {
//   onConfirm: () => deleteProject(),
// });
