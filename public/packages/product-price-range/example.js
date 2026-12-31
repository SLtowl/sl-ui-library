// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-pricerange');
const control = SLPriceRange.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass from and to, then read onChange({ from, to }).
// SLPriceRange.mount(document.querySelector('.pb-pricerange'), {
//   onChange: ({ from, to }) => { filterProducts(from, to); },
// });
