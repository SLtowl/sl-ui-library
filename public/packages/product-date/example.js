// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-date');
const control = SLDate.mount(root, {
  min: new Date()
});
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Read onChange({ date, iso, valid }). Pass min and max as Date objects to limit the days that can be chosen.
// SLDate.mount(document.querySelector('.pb-date'), {
//   min: new Date(),
//   onChange: ({ iso, valid }) => {
//     if (valid) document.querySelector('#due').value = iso;
//   },
// });
