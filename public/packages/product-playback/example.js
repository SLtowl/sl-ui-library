// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-playback');
const control = SLPlayback.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass value and total in seconds and read onChange(value). Call set(value) as the media plays.
// SLPlayback.mount(document.querySelector('.pb-playback'), {
//   onChange: value => { video.currentTime = value; },
// });
