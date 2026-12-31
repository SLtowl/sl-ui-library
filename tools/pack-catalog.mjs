// Regenerate the gallery entry with esbuild 0.28.2. The normal build only
// verifies the checked-in result. No runtime package or CDN is required.
import {readFile, writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {relative, resolve, sep} from 'node:path'
import {createRequire} from 'node:module'

const site=fileURLToPath(new URL('../public/',import.meta.url))
const entry='catalog-fast.mjs'
const lock=new URL('./exports/catalog-fast.json',import.meta.url)
const file=path=>resolve(site,path)
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const signature=async paths=>Object.fromEntries(await Promise.all(
  paths.map(async path=>[path,digest(await readFile(file(path)))])))

export async function checkCatalogEntry(){
  const saved=JSON.parse(await readFile(lock))
  const current=await signature(Object.keys(saved))
  for(const path in current)if(current[path]!==saved[path]){
    throw Error('Rebuild the catalog after editing '+path+' with node tools/pack-catalog.mjs')
  }
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const esbuild=createRequire(import.meta.url)(process.env.SL_ESBUILD_PATH||'esbuild')
  if(esbuild.version!=='0.28.2')throw Error('Use esbuild 0.28.2 to regenerate this file')
  const bundled=await esbuild.build({
    absWorkingDir:site,write:false,format:'esm',target:'es2022',platform:'browser',
    bundle:true,metafile:true,minify:true,charset:'utf8',legalComments:'inline',
    stdin:{resolveDir:site,sourcefile:'first-screen.mjs',contents:[
      "import './packages/glass-generate/buttons.js'",
      "import './packages/glass-share/buttons.js'",
      "import './packages/glass-record/buttons.js'",
      "export {mount} from './catalog-page.mjs'",
      "import {loadPreview} from './site-preview-data.js'",
      "import {components} from './glass-more/data.mjs'",
      "export async function warmCatalog(slots){",
      " const tasks=['copy','download','like'].slice(0,Math.max(0,slots-3)).map(id=>loadPreview(id))",
      " for(const item of components.filter(c=>c.category==='buttons').slice(3,Math.max(3,slots-3)))",
      "   tasks.push(import('/packages/'+item.id+'/buttons.js'))",
      " await Promise.all(tasks)",
      "}"
    ].join('\n')},
    plugins:[{name:'shared-shell',setup(build){
      build.onResolve({filter:/.*/},args=>{
        const key=args.path.startsWith('/')?args.path:'/'+relative(site,resolve(args.resolveDir,args.path)).split(sep).join('/')
        // Never create a second visit, header, pointer or editor instance.
        if(args.kind==='dynamic-import'||/^\/kit\/.+\/(visit|entry|header|pointer|browser)\.mjs$/.test(key)
            ||key==='/site-shell/review-header.mjs')return {path:key,external:true}
        return {path:file(key.slice(1))}
      })
      // Only the catalog has a fixed resting width. Leave the package,
      // its standalone demo and every expanded measurement untouched.
      build.onLoad({filter:/glass-(generate|share|record)[\\/]buttons\.js$/},async args=>{
        const original=await readFile(args.path,'utf8')
        const assign='el.style.width = '
        if(original.split(assign).length!==2||!original.includes('function mount(hostRoot,'))
          throw Error('Check the initial Glass sizing in '+args.path)
        return {loader:'js',contents:original.replace(assign,
          'const fixed=k==="a" && hostRoot.getRootNode().host?.dataset.kitRest; el.style.width = fixed || ')}
      })
      build.onLoad({filter:/site-preview-data\.js$/},async args=>({
        loader:'js',
        // Preserve per-example network requests instead of globbing 440 previews.
        contents:(await readFile(args.path,'utf8')).replaceAll("import("+String.fromCharCode(96)+"./previews",
          "import("+String.fromCharCode(96)+"/previews")
      }))
    }}]
  })
  const inputs=Object.keys(bundled.metafile.inputs).filter(p=>p!=='first-screen.mjs').sort()
  if(inputs.length>44||inputs.some(p=>p.startsWith('../')||p.startsWith('previews/')&&p!=='previews/index.js'))
    throw Error('Unexpected static inputs to the catalog bundle')
  const bytes=bundled.outputFiles[0].contents
  await writeFile(file(entry),bytes)
  await writeFile(lock,JSON.stringify(await signature([...inputs,entry]),null,2)+'\n')
  console.log('Packed',inputs.length,'modules into',bytes.length,'bytes')
}
