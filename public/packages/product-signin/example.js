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
const root = document.querySelector('.pb-signin');
const control = SLSignIn.mount(root, {
  onSend: (_, { signal }) => wait(300, signal),
  onVerify: async (code, { signal }) => {
    await wait(300, signal);
    if (code !== '123456') throw new Error('Wrong code');
  },
  resetAfter: 3200
});
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass onSend(email, { signal }) to email the code and onVerify(code, { signal }) to check it. Throw from onVerify for a wrong code.
// SLSignIn.mount(document.querySelector('.pb-signin'), {
//   // Email the code. Throw to show the error and keep the address.
//   onSend: async (email, { signal }) => {
//     const response = await fetch('/api/auth/send', { method: 'POST', body: JSON.stringify({ email }), signal });
//     if (!response.ok) throw new Error('Could not send');
//   },
//   // Check the code. Throw when it is wrong.
//   onVerify: async (code, { signal }) => {
//     const response = await fetch('/api/auth/verify', { method: 'POST', body: JSON.stringify({ code }), signal });
//     if (!response.ok) throw new Error('Wrong code');
//   },
// });
