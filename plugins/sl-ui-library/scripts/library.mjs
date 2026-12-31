// Keep the established component CLI and its opt-in settings unchanged.
// Motion has a separate namespace. Ordinary component lookups never parse
// its source bundle, and the two Feedback categories don't collide.
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { run as components } from './components.mjs'

const readJSON = async name => JSON.parse(await readFile(new URL('../assets/' + name, import.meta.url), 'utf8'))
const commands = [
  'motion list [category]', 'motion search <query>', 'motion inspect <id>',
  'motion read <id> [filename]', 'motion install <id> <new-directory>'
]
const fail = message => { throw new Error(message) }
const integration = {
  source: 'Read motion.js and its header for the reusable function and options.',
  example: 'index.html, style.css, example.js and local assets demonstrate the default setup.',
  check: 'Preserve reduced motion, keyboard access and cleanup. Check rapid reversals on the target element. Connect actual application state before indicating success.'
}

async function motion([action, ...args]) {
  if (!action || action === 'help') return {commands, integration}
  const {schemaVersion, categories, motions} = await readJSON('motion.json')
  if (schemaVersion !== 1 || !Array.isArray(motions)) fail('Unknown Motion schema')
  const [id, file] = args
  if (action === 'list' || action === 'search') {
    const query = args.join(' ').toLowerCase().trim()
    if (action === 'search' && !query) fail('Usage: motion search <query>')
    if (action === 'list' && (args.length > 1 || (args.length && !categories.some(c => c.id === id)))) {
      fail('Unknown Motion category')
    }
    const terms = query.split(/\s+/)
    const results = motions.filter(m => {
      if (action === 'list') return !id || id === m.category
      const text = [m.id, m.name, m.category, m.description, m.tags, m.action, m.controls.fn].join(' ').toLowerCase()
      return terms.every(term => term === 'motion' || text.includes(term))
    }).map(({id, name, category, description}) => ({id, name, category, description}))
    return {categories, count: results.length, motions: results}
  }
  if (!['inspect','read','install'].includes(action)) fail('Unknown Motion command. Run motion help.')
  const row = motions.find(m => m.id === id) ?? fail('Unknown Motion ID')
  if (action === 'inspect' && args.length === 1) return {...row, integration}
  if (action === 'inspect' || (action === 'read' ? args.length > 2 : args.length !== 2)) {
    fail('Invalid arguments. Run motion help.')
  }
  const bundle = await readJSON('motion-source-bundle.json')
  // Reuse the component exporter's file validation, integrity checks and
  // exclusive creation, without treating an animation as a UI component.
  const data = {catalog: {schemaVersion, components: [{id, variants:[id]}]}, bundle}
  const result = await components([action, id, action === 'read' ? file ?? 'motion.js' : file], data)
  if (action === 'read') return result
  const {installed, destination, files} = result
  return {installed, id, destination, files, integration}
}

export async function run(args) {
  if (args[0] === 'motion') return motion(args.slice(1))
  const result = await components(args)
  if (!args.length || args[0] === 'help') {
    result.commands.push(...commands)
    result.userWorkflow = 'Describe a component or an animation. Use motion help for the separate animation catalog.'
  } else if (args[0] === 'search') {
    const found = await motion(args)
    result.motionCount = found.count
    result.motions = found.motions
  }
  return result
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const result = await run(process.argv.slice(2))
    console.log(JSON.stringify(result, null, 2))
    if (result?.status === 'needs-review') process.exitCode = 2
  } catch (error) {
    const message = error.code === 'EEXIST' ? 'Destination already exists. Nothing was overwritten.' : error.message
    console.error(JSON.stringify({error: message}))
    process.exitCode = 1
  }
}
