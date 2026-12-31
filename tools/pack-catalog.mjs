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

// All ten reviewed Glass packages have the same frame, host and CSS.
// Keep per-package closures, markup and handlers. Fail closed if any
// supposedly common byte changes so a new design cannot be aliased.
async function packButtons(paths){
  let frame
  const actions=[], registrations=[]
  for(const path of paths){
    const id=path.split('/')[1]
    const raw=await readFile(file(path),'utf8')
    const start=raw.indexOf('    root.addEventListener("pointermove"')
    const first=raw.indexOf('\n    });\n',start)+9
    const last=raw.indexOf('    root.addEventListener("pointerdown"',first)
    const mark='globalThis.SLGlassMore["'+id+'"] = createHost({ ...'
    const key=raw.indexOf(mark,last)
    const css=raw.indexOf(', "css": ',key)
    if(start<0||first<=start||last<=first||key<=last||css<=key||
       !raw.startsWith('(() => {')||!raw.trimEnd().endsWith('})();')){
      throw Error('Unexpected Glass package structure in '+path)
    }
    const data=raw.slice(key+mark.length,css)
    if(!data.startsWith('{ "family": "buttons"'))throw Error('Unexpected Glass options in '+path)
    registrations.push('registerSL('+JSON.stringify(id)+','+data+'});')
    actions.push('case '+JSON.stringify(id)+': {\n'+raw.slice(first,last)+'\nbreak;\n}')
    const shared=(raw.slice(0,first)+'/* unique behavior */\n'+raw.slice(last,key)+
      'globalThis.SLGlassMore[buttonId] = createHost({ ...{...options'+raw.slice(css))
      .replace('  // derived/'+id+'.mjs','')
      .replace('  // entry-'+id+'.mjs','')
    if(frame&&shared!==frame)throw Error('Split the diverging Glass template in '+path)
    frame=shared
  }
  if(frame.split('el.style.width = ').length!==2||!frame.includes('function mount(hostRoot,'))
    throw Error('Check initial Glass sizing')
  return frame.trimEnd().slice(0,-5)
    .replace('(() => {','function registerSL(buttonId,options){')
    .replace('/* unique behavior */',()=> 'switch(buttonId){\n'+actions.join('\n')+'\n}')
    .replace('el.style.width = ','const fixed=k==="a" && hostRoot.getRootNode().host?.dataset.kitRest; el.style.width = fixed || ')+
    '}\n'+registrations.join('\n')
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const esbuild=createRequire(import.meta.url)(process.env.SL_ESBUILD_PATH||'esbuild')
  if(esbuild.version!=='0.28.2')throw Error('Use esbuild 0.28.2 to regenerate this file')
  // Keep search metadata, non-Glass renderers and color editors off the
  // interactive path. All records come from the same generated catalog.
  const {components,categories}=await import('../public/site-catalog-data.js')
  const {components:glass}=await import('../public/glass-more/data.mjs')
  const buttons=glass.filter(c=>c.category==='buttons').map(c=>'packages/'+c.id+'/buttons.js')
  const registrations=await packButtons(buttons)
  const index=components.map(({id,name,category,collection})=>({id,name,category,collection}))
  const pack=(contents,first=false,shared=false,early=false)=>esbuild.build({
    absWorkingDir:site,write:false,format:'esm',target:'es2022',platform:'browser',
    bundle:true,metafile:true,minify:true,charset:'utf8',legalComments:'inline',
    stdin:{resolveDir:site,sourcefile:'first-screen.mjs',contents},
    plugins:[{name:'shared-shell',setup(build){
      // ESM evaluates the dependencies of a re-export before the entry's
      // own statements. Register the Glass hosts as the first dependency,
      // otherwise the first three cards fall back to three network imports.
      if(first){
        build.onResolve({filter:/^sl:glass$/},()=>({path:'buttons',namespace:'sl'}))
        build.onLoad({filter:/.*/,namespace:'sl'},()=>({contents:registrations,loader:'js'}))
      }
      build.onResolve({filter:/.*/},args=>{
        const key=args.path.startsWith('/')?args.path:'/'+relative(site,resolve(args.resolveDir,args.path)).split(sep).join('/')
        // Keep the settings module out of the render-blocking preview.
        // Both entry points share one instance of the Motion index.
        if(key==='/motion/studio.mjs'||key==='/motion/library.mjs')return {path:key,external:true}
        if(!early&&key.endsWith('/motion-start.mjs'))return {path:'/motion/first.mjs',external:true}
        if(key==='/catalog-details.mjs'&&args.kind==='dynamic-import')
          return {path:'/catalog-details-fast.mjs',external:true}
        if(!shared&&(/^\/kit\/.+\/browser\.mjs$/.test(key)||
            /^\/site-shell\/(review-header|motion-shell)\.mjs$/.test(key)))
          return {path:'/site-shell/gallery-shell.mjs',external:true}
        // Never create a second visit, header, pointer or editor instance.
        if(args.kind==='dynamic-import'||/^\/kit\/.+\/(visit|entry|timing|pointer)\.mjs$/.test(key))return {path:key,external:true}
        return {path:file(key.slice(1))}
      })
      if(first)build.onLoad({filter:/site-catalog-data\.js$/},()=>({
        contents:'export const components='+JSON.stringify(index)+',categories='+JSON.stringify(categories)
      }))
      build.onLoad({filter:/site-preview-data\.js$/},async args=>({
        loader:'js',
        // Preserve per-example network requests instead of globbing 440 previews.
        contents:(await readFile(args.path,'utf8'))
          .replace('const raw=new Map()', "import copy from './previews/copy.js';import download from './previews/download.js';import like from './previews/like.js';const raw=new Map([['copy',Promise.resolve(copy)],['download',Promise.resolve(download)],['like',Promise.resolve(like)]])")
          .replaceAll("import("+String.fromCharCode(96)+"./previews",
          "import("+String.fromCharCode(96)+"/previews")
      }))
    }}]
  })
  const first=await pack([
    "import 'sl:glass'",
    "export {mount,warmCatalog} from './catalog-page.mjs'"
  ].join('\n'),true)
  const more=await pack("export * from './catalog-details.mjs'",false)
  const prefix='./kit/cde9d5f96f5c608158b5/'
  const shell=await pack("export * from './site-shell/review-header.mjs';export * from '"+prefix+"browser.mjs'",false,true)
  const start=await pack("export * from '"+prefix+"motion-start.mjs'",false,false,true)
  const motion=await pack("export {mount} from './motion/section.mjs'")
  const inputs=[...new Set([first,more,shell,start,motion].flatMap(chunk=>Object.keys(chunk.metafile.inputs)))]
    .filter(p=>p!=='first-screen.mjs'&&p!=='sl:buttons').concat(buttons).sort()
  if(inputs.length>55||inputs.some(p=>p.startsWith('../')||p.startsWith('previews/')&&!/^previews\/(index|copy|like|download)\.js$/.test(p)))
    throw Error('Unexpected static inputs to the catalog bundle')
  const chunks={[entry]:first,'catalog-details-fast.mjs':more,'site-shell/gallery-shell.mjs':shell,'motion/first.mjs':start,'motion/fast.mjs':motion}
  for(const [name,chunk] of Object.entries(chunks)){
    const bytes=chunk.outputFiles[0].contents
    await writeFile(file(name),bytes)
    console.log(name,bytes.length,'bytes')
  }
  const outputs=Object.keys(chunks)
  // Collapse adjacent style sheets only. Preserve the original cascade,
  // relative URLs, search styles and all cross-section header rules.
  const groups={
    'catalog/first.css':['site-shell/tokens.css','site-shell/review-header.css','glass-inputs/catalog.css','glass-toggles/catalog.css','glass-more/catalog.css'],
    'motion/first.css':['motion/section.css'],
    'site-shell/gallery.css':[prefix.slice(2)+'gallery.css']
  }
  for(const [out,files] of Object.entries(groups)){
    const css=(await Promise.all(files.map(name=>readFile(file(name),'utf8')))).join('\n')
    const result=await esbuild.transform(css,{loader:'css',target:['chrome110','firefox115','safari16'],minify:true})
    if(result.warnings.length)throw Error(JSON.stringify(result.warnings).slice(0,200))
    await writeFile(file(out),result.code)
    inputs.push(...files)
    outputs.push(out)
  }
  await writeFile(lock,JSON.stringify(await signature([...inputs.sort(),...outputs]),null,2)+'\n')
}
