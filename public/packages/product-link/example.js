// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-link');
const control = SLLink.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Read onChange({ url, host, valid }); url always includes https://. Pass icon(url) to return an image for the site badge.
// SLLink.mount(document.querySelector('.pb-link'), {
//   onChange: ({ url, valid }) => {
//     if (valid) document.querySelector('#website').value = url;
//   },
// });
