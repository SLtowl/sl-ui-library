import {createHash} from 'node:crypto';
import {readFile, readdir, writeFile, mkdir} from 'node:fs/promises';
import {zip} from '../zip.mjs';
import {categories, examples, controls} from '../public/motion/library.mjs';

const web = new URL('../public/', import.meta.url);
const assets = new URL('../plugins/sl-ui-library/assets/', import.meta.url);
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const json = data => JSON.stringify(data)+'\n';
const fail = message => { throw new Error(message); };
const safe = name => /^[\w.-]+$/.test(name) && !name.includes('..');
const compare = (a,b) => a < b ? -1 : a > b ? 1 : 0;
const signature = entries => digest(JSON.stringify([...entries].sort(([a],[b]) => compare(a,b))));

async function filesAt(folder) {
 const names = await readdir(folder, {withFileTypes:true});
 for (const e of names) if (!e.isFile() || !safe(e.name)) fail('Unexpected package entry '+e.name);
 names.sort((a,b)=>compare(a.name,b.name));
 return new Map(await Promise.all(names.map(async e=>[e.name,await readFile(new URL(e.name,folder))])));
}

// A web download starts with a theme-neutral package. The installer ships the
// finished, default design. A browser serializes CSS rules when applying the
// palette, so verify that capture against BOTH input and output receipts.
export async function buildComponents(version, categories, components) {
 const bundle = JSON.parse(await readFile(new URL('source-bundle.json', assets)));
 const receipts = JSON.parse(await readFile(new URL('./exports/receipts.json',import.meta.url)));
 const used = new Set(), variants = new Set();
 await mkdir(new URL('downloads/',web),{recursive:true});
 for (const c of components) {
  c.variants = [...c.variants];
  if (['matte-like','matte-copy','matte-download'].includes(c.id)) {
   const id = 'glass-'+c.id.slice(6);
   c.variantCollections = {...Object.fromEntries(c.variants.map(v=>[v,'matte'])),[id]:'glass'};
   c.variants.push(id);
   c.keywords = [...c.keywords,'glass'];
  }
  c.files = {};
  for (const id of c.variants) {
   if (!safe(id) || variants.has(id)) fail('Unexpected variant '+id);
   variants.add(id);
   const input = c.variantCollections?.[id] === 'glass' ? c.variants[0] : id;
   const raw = await filesAt(new URL('packages/'+input+'/',web));
   const manifest = bundle.packages[id];
   const receipt = receipts[id];
   if (!manifest || !receipt || receipt.input !== signature([...raw].map(([k,b])=>[k,digest(b)]))
       || receipt.output !== signature(Object.entries(manifest))) {
    fail('Re-export the default palette for '+id+' to match its current sources.');
   }
   for (const file of raw.keys()) if (!Object.hasOwn(manifest,file)) fail('Incomplete variant '+id+'/'+file);
   const finished = new Map();
   for (const [name, hash] of Object.entries(manifest)) {
    const item = bundle.blobs[hash];
    if (!safe(name) || !item || !['utf8','base64'].includes(item.encoding)) fail('Bad export '+id+'/'+name);
    const bytes = Buffer.from(item.content,item.encoding);
    if (digest(bytes)!==hash) fail('Incorrect bytes for '+id+'/'+name);
    used.add(hash);
    finished.set(name,bytes);
   }
   c.files[id] = [...finished.keys()].sort(compare);
   const download = c.downloads[id] || './downloads/'+id+'.zip';
   if (!/^\.\/downloads\/[\w-]+\.zip$/.test(download)) fail('Invalid archive path '+download);
   await writeFile(new URL(download,web),zip(input===id ? raw : finished));
  }
 }
 if (variants.size!==Object.keys(bundle.packages).length || variants.size!==Object.keys(receipts).length ||
     used.size!==Object.keys(bundle.blobs).length) fail('Unexpected offline sources');
 await writeFile(new URL('catalog.json',assets),json({schemaVersion:1,version,categories,components}));
 return variants.size;
}

export async function buildMotion(version) {
 const motions = [], packages = {}, blobs = {};
 for (const example of examples) {
  const id = example.id;
  if (!/^[a-z][a-z-]*$/.test(id) || Object.hasOwn(packages,id)) fail('Unexpected animation '+id);
  const entries = await filesAt(new URL('motion/'+id+'/',web));
  for (const file of ['index.html','motion.js','style.css','example.js','OFL.txt','font.woff2']) {
   if (!entries.has(file)) fail('Missing '+id+'/'+file);
  }
  if (!entries.get('motion.js').includes(controls[id].fn)) fail('Missing export for '+id);
  const manifest = packages[id] = {};
  for (const [name, bytes] of entries) {
   const key = manifest[name] = digest(bytes);
   const encoding = /\.(?:js|css|html|txt)$/.test(name) ? 'utf8' : 'base64';
   blobs[key] ??= {encoding,content:bytes.toString(encoding)};
  }
  motions.push({...example,controls:controls[id],files:[...entries.keys()]});
  await writeFile(new URL('motion/'+id+'.zip',web),zip(entries));
 }
 const groups = categories.map(c=>({...c,count:motions.filter(m=>m.category===c.id).length}));
 if (groups.reduce((n,c)=>n+c.count,0)!==motions.length) fail('Uncategorized Motion example');
 await writeFile(new URL('motion.json',assets),json({schemaVersion:1,version,categories:groups,motions}));
 await writeFile(new URL('motion-source-bundle.json',assets),json({schemaVersion:1,packages,blobs}));
 return motions.length;
}
