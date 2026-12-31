// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-seats');
const control = SLSeats.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass value, rate, betterRate and betterFrom, then read onChange({ seats, price }).
// SLSeats.mount(document.querySelector('.pb-seats'), {
//   onChange: ({ seats, price }) => { updatePlan(seats, price); },
// });
