// Loaded on demand in the static candidate. The editor and ZIP use the
// same defaults function. User text and settings never go into a request.
import {configuredSource, controls} from './library.mjs'

export function customize(id, original, query) {
  const marker = '\n' + controls[id].fn + '.defaults = '
  const end = original.lastIndexOf(marker)
  if (end < 1) throw new Error('Expected defaults in the Motion export')
  return configuredSource(id, original.slice(0, end), Object.fromEntries(new URLSearchParams(query)))
}

export async function download(id, query, signal) {
  if (!Object.hasOwn(controls, id)) throw new Error('Unknown animation')
  const [response, {readZip, writeZip}] = await Promise.all([
    fetch(new URL('./' + id + '.zip', import.meta.url), {signal}),
    import('../experiments/library-shell/catalog-zip.mjs')
  ])
  if (!response.ok) throw new Error('Missing Motion archive')
  const bytes = new Uint8Array(await response.arrayBuffer())
  const files = await readZip(bytes, {signal})
  const source = new TextDecoder('utf-8', {fatal:true}).decode(files.get('motion.js'))
  const configured = customize(id, source, query)
  signal.throwIfAborted()
  const zip = configured === source ? new Blob([bytes], {type:'application/zip'}) :
    writeZip(files.set('motion.js', new TextEncoder().encode(configured)))
  const link = document.createElement('a')
  const url = URL.createObjectURL(zip)
  link.href = url
  link.download = 'sl-motion-' + id + '.zip'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(url), 30000)
}
