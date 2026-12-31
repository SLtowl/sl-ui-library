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
const root = document.querySelector('.pb-follow');
const control = SLFollow.mount(root, {
  onFollow: (_, { signal }) => wait(350, signal)
});
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass onFollow(following, { signal }). The button changes at once; reject and it changes back with a shake.
// SLFollow.mount(document.querySelector('.pb-follow'), {
//   // Save the new state. Throw to undo it on the button.
//   onFollow: async (following, { signal }) => {
//     const response = await fetch('/api/follow', { method: following ? 'POST' : 'DELETE', signal });
//     if (!response.ok) throw new Error('Follow failed');
//   },
// });
