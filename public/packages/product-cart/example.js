// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-cart');
const control = SLCart.mount(root, {
  max: 9
});
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass onChange(quantity) to update the cart; 0 means removed. Set max to limit the quantity.
// SLCart.mount(document.querySelector('.pb-cart'), {
//   max: 9,
//   // Called after every change. 0 means the item left the cart.
//   onChange: quantity => fetch('/api/cart/42', { method: 'PUT', body: JSON.stringify({ quantity }) }),
// });
