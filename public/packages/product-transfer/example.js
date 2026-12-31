// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-transfer');
const control = SLTransfer.mount(root, {
  max: 2400
});
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass max for the available balance and read onChange({ amount, currency, valid, over }). Call setMax(value) whenever the balance changes. Without max there is no meter and no Max button.
// SLTransfer.mount(document.querySelector('.pb-transfer'), {
//   max: 2400,
//   onChange: ({ amount, currency, valid }) => {
//     document.querySelector('#send').disabled = !valid;
//   },
// });
