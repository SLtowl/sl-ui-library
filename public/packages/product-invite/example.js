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
const root = document.querySelector('.pb-invite');
const control = SLInvite.mount(root, {
  roles: ['Editor', 'Viewer'], onInvite: (_, { signal }) => wait(400, signal)
});
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass onInvite({ email, role }, { signal }); resolve once the invitation is sent. Set roles to the choices your app has; the role pill cycles through them.
// SLInvite.mount(document.querySelector('.pb-invite'), {
//   roles: ['Editor', 'Viewer'],
//   // Send the invitation. Throw to show the error and keep the address.
//   onInvite: async ({ email, role }, { signal }) => {
//     const response = await fetch('/api/invites', { method: 'POST', body: JSON.stringify({ email, role }), signal });
//     if (!response.ok) throw new Error('Invite failed');
//   },
// });
