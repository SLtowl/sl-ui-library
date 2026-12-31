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
const root = document.querySelector('.pb-upload');
const control = SLUpload.mount(root, {
  pick: () => new File([''], 'preview.pdf', { type: 'application/pdf' }),
  onUpload: (_, context) => simulate(context)
});
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass onUpload(file, { signal, progress }); call progress(0…1) while sending and resolve when the server has it. Set accept to limit file types.
// SLUpload.mount(document.querySelector('.pb-upload'), {
//   accept: 'image/*,.pdf',
//   // Send the file; report progress as it goes. Throw to show Upload failed.
//   onUpload: (file, { signal, progress }) => new Promise((resolve, reject) => {
//     const xhr = new XMLHttpRequest();
//     xhr.upload.onprogress = event => event.lengthComputable && progress(event.loaded / event.total);
//     xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error('Upload failed')));
//     xhr.onerror = () => reject(new Error('Upload failed'));
//     signal.addEventListener('abort', () => xhr.abort());
//     xhr.open('POST', '/api/upload'); xhr.send(file);
//   }),
// });
