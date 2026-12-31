// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-color');
const control = SLColor.mount(root);
control.set('#2D6AF6');
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Read onChange({ hex, valid }). Pass palette as a list of #RRGGBB to replace the ready colors. Call set(value) to start with a color.
// const color = SLColor.mount(document.querySelector('.pb-color'), {
//   onChange: ({ hex, valid }) => {
//     if (valid) document.documentElement.style.setProperty('--brand', hex);
//   },
// });
// color.set('#2D6AF6');
