// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-textsize');
const control = SLTextSize.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass value in pixels from 12 to 24 and read onChange(value).
// SLTextSize.mount(document.querySelector('.pb-textsize'), {
//   onChange: value => { document.documentElement.style.fontSize = value + 'px'; },
// });
