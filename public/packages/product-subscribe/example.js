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
const root = document.querySelector('.pb-subscribe');
const control = SLSubscribe.mount(root, {
  onSubscribe: (_, { signal }) => wait(500, signal), resetAfter: 2600
});
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass onSubscribe(email, { signal }); resolve once your mailing service accepts the address, reject to let the person try again.
// SLSubscribe.mount(document.querySelector('.pb-subscribe'), {
//   // Send the address to your mailing service. Resolve when it is accepted, throw to show the error.
//   onSubscribe: async (email, { signal }) => {
//     const response = await fetch('/api/subscribe', { method: 'POST', body: JSON.stringify({ email }), signal });
//     if (!response.ok) throw new Error('Subscribe failed');
//   },
// });
