// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-permissions');
const control = SLPermissions.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // List rows from the lowest level to the highest in the markup and read onChange(selected).
// SLPermissions.mount(document.querySelector('.pb-permissions'), {
//   onChange: selected => { savePermissions(selected); },
// });
