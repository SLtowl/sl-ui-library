// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-addons');
const control = SLAddons.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Set each price with data-price in the markup, pass base for the starting amount and read onChange({ total, selected }).
// SLAddons.mount(document.querySelector('.pb-addons'), {
//   base: 15,
//   onChange: ({ total }) => { document.querySelector('#amount').value = total; },
// });
