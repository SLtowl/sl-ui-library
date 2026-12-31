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
const root = document.querySelector('.pb-sync');
const control = SLSync.mount(root, {
  on: true, run: () => wait(500)
});
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Read onChange(on). Pass run, a function that returns a promise, and the status stays on Syncing until it finishes. If it rejects, the switch turns off.
// SLSync.mount(document.querySelector('.pb-sync'), {
//   on: true,
//   run: () => fetch('/api/sync', { method: 'POST' }),
//   onChange: on => { document.querySelector('#sync').checked = on; },
// });
