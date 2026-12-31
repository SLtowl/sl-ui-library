// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-rating');
const control = SLRating.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass value from 1 to 5 and read onChange(value).
// SLRating.mount(document.querySelector('.pb-rating'), {
//   onChange: value => { saveRating(value); },
// });
