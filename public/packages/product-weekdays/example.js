// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-weekdays');
const control = SLWeekdays.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Read onChange(days), a list of the chosen day names.
// SLWeekdays.mount(document.querySelector('.pb-weekdays'), {
//   onChange: days => { saveSchedule(days); },
// });
