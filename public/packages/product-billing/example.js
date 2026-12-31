// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-billing');
const control = SLBilling.mount(root, {
  prices: { monthly: '$15', yearly: '$12' },
  notes: { monthly: 'Save 20% with Yearly', yearly: 'You save $36 a year' }
});
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass prices and notes for your plan and read onChange(period), which gives 'monthly' or 'yearly'. Set --bl-text and --bl-note on the root to match a dark page.
// SLBilling.mount(document.querySelector('.pb-billing'), {
//   prices: { monthly: '$15', yearly: '$12' },
//   notes: { monthly: 'Save 20% with Yearly', yearly: 'You save $36 a year' },
//   onChange: period => { document.querySelector('#plan').value = period; },
// });
