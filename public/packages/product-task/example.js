// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-task');
const control = SLTask.mount(root);
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Read onChange(checked) to save the task.
// SLTask.mount(document.querySelector('.pb-task'), {
//   onChange: checked => { saveTask(checked); },
// });
