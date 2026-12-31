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
const root = document.querySelector('.pb-username');
const control = SLUsername.mount(root, {
  check: async (name, { signal }) => {
    await wait(350, signal);
    return !['anna', 'alex', 'studio', 'admin', 'design'].includes(name);
  }
});
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass check(name, { signal }) and return true for free, false for taken, or { free, suggest: [names] }. Read onChange({ name, free }).
// SLUsername.mount(document.querySelector('.pb-username'), {
//   check: async (name, { signal }) => (await fetch('/api/username?name=' + encodeURIComponent(name), { signal })).json(),
//   onChange: ({ free }) => { document.querySelector('#next').disabled = !free; },
// });
