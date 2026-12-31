// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-copy');
const control = SLCopyLink.mount(root, {
  link: 'https://example.com/invite/8fK2'
});
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Put the address in data-link or pass link. The button writes it to the clipboard on click and shows Copy failed if the browser refuses.
// SLCopyLink.mount(document.querySelector('.pb-copy'), {
//   // The address to copy. data-link on the element works too.
//   link: 'https://example.com/invite/8fK2',
// });
