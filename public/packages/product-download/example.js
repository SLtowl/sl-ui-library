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
async function simulate({ progress, signal }) {
  for (let i = 1; i <= 24; i++) {
    await wait(80, signal);
    progress(i / 24);
  }
}
const root = document.querySelector('.pb-download');
const control = SLDownload.mount(root, {
  onDownload: simulate, onOpen: api => api.reset(), resetAfter: 4000
});
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass onDownload({ signal, progress }); call progress(0…1) as bytes arrive and resolve when the file is saved. Clicking during the download aborts the signal. onOpen() runs from Open file.
// SLDownload.mount(document.querySelector('.pb-download'), {
//   // Report progress as it arrives; the bar eases toward it. The signal aborts when the person cancels.
//   onDownload: async ({ signal, progress }) => {
//     const response = await fetch('/files/report.pdf', { signal });
//     const total = Number(response.headers.get('content-length')) || 0, reader = response.body.getReader(), parts = [];
//     for (let got = 0; ;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); got += value.length; if (total) progress(got / total); }
//     window.lastFile = URL.createObjectURL(new Blob(parts));
//   },
//   onOpen: () => window.open(window.lastFile),
// });
