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
const root = document.querySelector('.pb-cardplate');
const control = SLCardPlate.mount(root, {
  onLink: (_, { signal }) => wait(300, signal), resetAfter: 3600
});
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass onLink({ number, expiry, cvc, brand, last4 }, { signal }); hand the values straight to your payment provider and never store them yourself. Throw to mark the card as refused.
// SLCardPlate.mount(document.querySelector('.pb-cardplate'), {
//   // Hand the card to your payment provider. Throw when it is refused.
//   onLink: async (card, { signal }) => {
//     const response = await fetch('/api/cards', { method: 'POST', body: JSON.stringify(card), signal });
//     if (!response.ok) throw new Error('Refused');
//   },
// });
