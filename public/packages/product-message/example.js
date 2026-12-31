// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-message');
const control = SLMessage.mount(root, {
  onSend: async text => {
    if (text.trim().toLowerCase() === 'fail') throw new Error('Refused');
  }
});
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass onSend(text, { signal }) and throw to keep the text and mark it as not sent. Enter sends, Shift + Enter adds a line.
// SLMessage.mount(document.querySelector('.pb-message'), {
//   onSend: async (text, { signal }) => {
//     const response = await fetch('/api/messages', { method: 'POST', body: JSON.stringify({ text }), signal });
//     if (!response.ok) throw new Error('Not sent');
//   },
// });
