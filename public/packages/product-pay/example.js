// Standalone preview only. All service responses here are simulated.
function wait(ms, signal) {
  if (signal?.aborted) return Promise.reject(signal.reason);
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', cancel);
      resolve();
    }, ms);
    function cancel() {
      clearTimeout(timer);
      reject(signal.reason);
    }
    signal?.addEventListener('abort', cancel, { once: true });
  });
}
const root = document.querySelector('.pb-pay');
const control = SLPay.mount(root, {
  onPay: ({ signal }) => wait(500, signal), resetAfter: 2600
});
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass onPay({ amount, signal }); resolve once the payment is confirmed, reject when it is declined. The bar waits for your answer.
// SLPay.mount(document.querySelector('.pb-pay'), {
//   // Charge through your payment provider. Resolve when it is confirmed, throw when it is declined.
//   onPay: async ({ amount, signal }) => {
//     const response = await fetch('/api/pay', { method: 'POST', body: JSON.stringify({ amount }), signal });
//     if (!response.ok) throw new Error('Card declined');
//   },
// });
