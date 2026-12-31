// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-selectall');
const control = SLSelectAll.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Read onChange(selected), a list of the chosen item names. Add or remove rows in the markup; keep --i counting from 0.
// SLSelectAll.mount(document.querySelector('.pb-selectall'), {
//   onChange: selected => { document.querySelector('#count').textContent = selected.length; },
// });
