// The upstream Product examples are recipes for an existing application.
// Keep the wiring as a reference, but never invoke its URLs, globals or
// unrelated form controls when opening the exported standalone document.
const delay = `function wait(ms, signal) {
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
}`

const transfer = `async function simulate({ progress, signal }) {
  for (let i = 1; i <= 24; i++) {
    await wait(80, signal);
    progress(i / 24);
  }
}`

const options = {
  subscribe: "onSubscribe: (_, { signal }) => wait(500, signal), resetAfter: 2600",
  pay: "onPay: ({ signal }) => wait(500, signal), resetAfter: 2600",
  'copy-link': "link: 'https://example.com/invite/8fK2'",
  delete: "onDelete: ({ signal }) => wait(400, signal), resetAfter: 2400",
  follow: "onFollow: (_, { signal }) => wait(350, signal)",
  cart: "max: 9",
  download: "onDownload: simulate, onOpen: api => api.reset(), resetAfter: 4000",
  upload: "pick: () => new File([''], 'preview.pdf', { type: 'application/pdf' }),\n  onUpload: (_, context) => simulate(context)",
  promo: `onApply: async (code, { signal }) => {
    await wait(400, signal);
    if (code !== 'SPRING20') throw new Error('Unknown code');
    return { label: '-20%' };
  }`,
  invite: "roles: ['Editor', 'Viewer'], onInvite: (_, { signal }) => wait(400, signal)",
  signin: `onSend: (_, { signal }) => wait(300, signal),
  onVerify: async (code, { signal }) => {
    await wait(300, signal);
    if (code !== '123456') throw new Error('Wrong code');
  },
  resetAfter: 3200`,
  card: "onLink: (_, { signal }) => wait(300, signal), resetAfter: 3600",
  search: `items: ['Subscribe', 'Download', 'Email sign-in', 'Toggle', 'Tabs', 'Slider'],
  suggest: ['Subscribe', 'Email sign-in', 'Slider']`,
  phone: "country: 'GB'",
  password: "native: false",
  username: `check: async (name, { signal }) => {
    await wait(350, signal);
    return !['anna', 'alex', 'studio', 'admin', 'design'].includes(name);
  }`,
  message: `onSend: async text => {
    if (text.trim().toLowerCase() === 'fail') throw new Error('Refused');
  }`,
  date: "min: new Date()",
  transfer: "max: 2400",
  billing: `prices: { monthly: '$15', yearly: '$12' },
  notes: { monthly: 'Save 20% with Yearly', yearly: 'You save $36 a year' }`,
  sync: "on: true, run: () => wait(500)",
  'confirm-delete': "resetAfter: 1500"
}
const notes = {
  signin:'Use the test code 123456',
  promo:'Try SPRING20',
  card:'Use test data only',
  upload:'A sample file is simulated',
  download:'No file is downloaded',
  'copy-link':'Copies a sample link'
}

export function productFile(id, file, text) {
  const name = id.slice('product-'.length)
  if (file === 'index.html') {
    const note = notes[name] || 'No data is sent'
    return text.replace('</body>', '  <small style="position:fixed;inset:auto 12px 12px;text-align:center;color:#555;font:13px/1.4 system-ui;pointer-events:none">Local preview · '+note+'</small>\n</body>')
  }
  if (file !== 'example.js') return text
  const mount = text.match(/(SL[A-Za-z0-9]+)\.mount\(document\.querySelector\('(\.pb-[a-z0-9-]+)'\)/)
  if (!mount) throw Error('Unexpected Product mount for '+id)
  const preset = options[name] || ''
  const simulate = preset.includes('simulate')
  const snippet = text.trimEnd().split(/\r?\n/).map(line=>line?'// '+line:'//').join('\n')
  return [
    '// Standalone preview only. All service responses here are simulated.',
    ...(simulate || preset.includes('wait(') ? [delay] : []),
    ...(simulate ? [transfer] : []),
    "const root = document.querySelector('"+mount[2]+"');",
    'const control = '+mount[1]+'.mount(root'+(preset?', {\n  '+preset+'\n}':'')+');',
    ...(name==='color'?["control.set('#2D6AF6');"]:[]),
    "window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });",
    '',
    '// Application wiring example. Replace the preview above with your own',
    '// handlers, endpoints and form elements before using this in a project.',
    snippet, ''
  ].join('\n')
}
