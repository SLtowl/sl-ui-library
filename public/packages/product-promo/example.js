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
const root = document.querySelector('.pb-promo');
const control = SLPromo.mount(root, {
  onApply: async (code, { signal }) => {
    await wait(400, signal);
    if (code !== 'SPRING20') throw new Error('Unknown code');
    return { label: '-20%' };
  }
});
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass onApply(code, { signal }); resolve with { label: '−20%' } for a good code, throw for a bad one. Hovering an applied code offers Remove code; onRemove(code) runs then.
// SLPromo.mount(document.querySelector('.pb-promo'), {
//   // Check the code. Return the text to show, throw if it does not work.
//   onApply: async (code, { signal }) => {
//     const response = await fetch('/api/promo?code=' + encodeURIComponent(code), { signal });
//     if (!response.ok) throw new Error('Unknown code');
//     const { percent } = await response.json();
//     return { label: '−' + percent + '%' };
//   },
//   onRemove: code => fetch('/api/promo', { method: 'DELETE' }),
// });
