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
const root = document.querySelector('.pb-delete');
const control = SLDelete.mount(root, {
  onDelete: ({ signal }) => wait(400, signal), resetAfter: 2400
});
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass onDelete({ signal }); resolve once the item is gone, reject to put the button back. The confirmation closes by itself after a few seconds.
// SLDelete.mount(document.querySelector('.pb-delete'), {
//   // Delete for real. Resolve when it is done, throw to show the error.
//   onDelete: async ({ signal }) => {
//     const response = await fetch('/api/projects/42', { method: 'DELETE', signal });
//     if (!response.ok) throw new Error('Delete failed');
//   },
// });
