import { createServer } from 'node:http';
import { readFile, readdir, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { categories, components } from './public/catalog-data.js';
import {libraryShellFiles} from './public/experiments/library-shell/release-assets.mjs';
import {names as previewNames} from './public/previews/index.js';
import {names as productNames} from './public/previews-product/index.js';
import {configurationReady} from './plugins/sl-ui-library/scripts/analytics-core.mjs';
import {components as glassInputs,assets as glassAssets,packageFiles as glassPackageFiles} from './public/glass-inputs/data.mjs';
import {components as glassToggles,assets as glassToggleAssets,packageFiles as glassTogglePackageFiles} from './public/glass-toggles/data.mjs';
import {components as glassMore,assets as glassMoreAssets,packageFiles as glassMorePackageFiles} from './public/glass-more/data.mjs';
const port = Number(process.env.PORT || 4321);
const root = new URL('./public/', import.meta.url);
let analyticsOrigin='';
try{const config=JSON.parse(await readFile(new URL('analytics/config.json',root),'utf8'));if(configurationReady(config))analyticsOrigin=' '+config.apiHost;}catch{}
const types = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', jsx: 'text/plain; charset=utf-8', json: 'application/json; charset=utf-8', md: 'text/plain; charset=utf-8', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml', mp4: 'video/mp4', webm: 'video/webm', woff2: 'font/woff2', txt: 'text/plain; charset=utf-8', zip: 'application/zip' };
// Explicit local asset allowlist. Menu contours are embedded SVG.
types.jpg='image/jpeg';types.LICENSE=types.txt;
types.ico = 'image/x-icon';types.xml='application/xml; charset=utf-8';
const allowed = new Set(['catalog-fast.mjs','catalog-details.mjs','catalog-details-fast.mjs','site-shell/gallery-shell.mjs','motion/first.mjs','motion/fast.mjs','catalog/first.css','motion/first.css','site-shell/gallery.css','assets/instrument-ui-OFL.txt','index.html', 'library.css', 'library.js', 'component.html', 'category.html', 'catalog.css', 'catalog.js', 'catalog-data.js', 'assets/instrument-sans-variable.woff2']);
for (const file of ['favicon.svg','favicon-32.png','favicon.ico','apple-touch-icon.png','robots.txt']) allowed.add(file);
for (const file of [
  'intro.html', 'catalog.html', 'docs.html', 'assets/home-catalog-preview.webp', 'home-page.mjs', 'catalog-page.mjs', 'docs-page.mjs',
  'site-catalog-data.js', 'site-preview-data.js', 'site-preview-runtime.js', 'media/studio-motion.mp4', 'media/studio-motion.webm',
  'previews/index.js', 'previews-product/index.js', 'previews-product/_shared.js',
]) allowed.add(file);
for (const file of ['catalog-entry.js', 'docs-entry.js', 'legacy-route.js', 'routes.mjs', 'review-header.css', 'review-header.mjs', 'site.css', 'tokens.css', 'shell.mjs', 'dots.mjs', 'sizes.mjs']) allowed.add('site-shell/'+file);
for (const file of [
  'site-catalog-palettes.mjs', 'site-catalog-export.mjs', 'site-palette-export.mjs',
  'batch-presentations.mjs', 'input-presentations.mjs', 'toggle-presentations.mjs', 'checkbox-presentations.mjs',
  'slider-presentations.mjs', 'menu-presentations.mjs', 'navigation-presentations.mjs', 'overlay-presentations.mjs',
  'save-review.css', 'save-custom-color.mjs', 'custom-palette.mjs',
]) allowed.add('experiments/library-shell/'+file);
for (const name of previewNames) allowed.add(`previews/${name}.js`);
for (const name of productNames) allowed.add(`previews-product/${name}.js`);
for(const file of libraryShellFiles)allowed.add('experiments/library-shell/'+file);
for(const file of ['config.json','analytics-core.mjs','site-analytics.mjs','analytics.css','privacy.html'])allowed.add('analytics/'+file);
allowed.add('f0c3b00889fd469999ac3e3c59ebf883.txt'); // Public IndexNow verification file
allowed.add('downloads/sl-ui-library-plugin.zip');
allowed.add('preview-runtime.js');
for (const category of categories) allowed.add(`catalog-batches/${category.id}.js`);
// The catalogue also imports reviewed basic batches beyond the ten category IDs.
const catalogSource=await readFile(new URL('catalog-data.js',root),'utf8');
for(const match of catalogSource.matchAll(/from ['"]\.\/(catalog-batches\/[a-z0-9-]+\.js)['"]/g))allowed.add(match[1]);
for (const file of ['showcase.html', 'showcase.css', 'showcase.js', 'studio-motion.html', 'studio-motion.css', 'studio-motion.js']) allowed.add(file);
allowed.add('assets/menu-icons-v1.png');
allowed.add('preview-data.js');
allowed.add('catalog-batches/approved-local-91.js');
for (const file of ['navigation.js', 'view-data.js', 'source-cache.js']) allowed.add(file);
for (const file of ['index.html', 'copy-button.css', 'copy-button.js', 'review.css', 'preview.js']) allowed.add(`experiments/copy/${file}`);
for (const file of ['index.html', 'like-button.css', 'like-button.js', 'review.css', 'preview.js']) allowed.add(`experiments/like/${file}`);
for (const kind of ['download', 'bookmark', 'playback', 'delete', 'upload', 'share', 'follow']) {
  for (const file of ['index.html', `${kind}-button.css`, `${kind}-button.js`, 'review.css', 'preview.js']) allowed.add(`experiments/${kind}/${file}`);
}
for (const file of ['index.html', 'review.css', 'preview.js']) allowed.add(`experiments/next/${file}`);
for (const file of ['index.html', 'review.css', 'preview.js']) allowed.add(`experiments/final-four/${file}`);
allowed.add('experiments/upload/demo.js');
for (const file of ['index.html', 'next.html', 'next.css', 'next.js', 'slider-studies.js', 'sliders.css', 'sliders.js', 'preview.js']) allowed.add(`experiments/sliders/${file}`);
for (const file of ['index.html', 'next.html', 'next.css', 'next.js', 'menus.css', 'menus.js', 'preview.js']) allowed.add(`experiments/menus/${file}`);
for (const file of ['index.html', 'next.html', 'navigation.css', 'navigation.js', 'next.css', 'next.js']) allowed.add(`experiments/navigation/${file}`);
for (const file of ['index.html', 'next.html', 'modal.html', 'drawer.html', 'sheet.html', 'popover.html', 'tooltip.html', 'confirm.html', 'palette.html', 'document.html', 'quickedit.html', 'tour.html', 'overlays.css', 'overlays.js', 'genie.js', 'next.css', 'next.js', 'review.css', 'review.js']) allowed.add(`experiments/overlays/${file}`);
for (const file of ['index.html', 'checkboxes.css', 'variations.css', 'checkboxes.js', 'preview.js']) allowed.add(`experiments/checkboxes/${file}`);
allowed.add('experiments/download/demo.js');
for (const file of ['index.html', 'inputs.css', 'inputs.js', 'review.css', 'preview.js']) allowed.add(`experiments/inputs/${file}`);
for (const file of ['index.html', 'next.html', 'next.css', 'toggles.css', 'toggles.js', 'review.css', 'preview.js']) allowed.add(`experiments/toggles/${file}`);
for (const variant of components.flatMap(component => component.variants)) {
  allowed.add(`downloads/matte-${variant}.zip`);
  for (const file of ['index.html', 'buttons.css', 'buttons.js', 'example.js', 'Component.jsx', 'NextClient.jsx', 'react-controller.mjs', 'react-font.mjs', 'react-example.jsx', 'next-page.jsx', 'framework-usage.md', 'framework.json', 'preview.js', 'overlays.js', 'genie.js', 'next.js', 'pin.js', 'menu-icons-v1.png', 'instrument-sans-variable.woff2', 'OFL.txt', 'LICENSE']) allowed.add(`packages/${variant}/${file}`);
}
for(const file of ['articles.css','docs.css','runtime.mjs','library-components.mjs','docs-enhancement.mjs','entry.js','language.mjs','source-receipts.json','sitemap.xml'])allowed.add('articles/'+file);
const articleSlugs=['ui-animation-examples','button-ripple-effect','like-button-animation','copy-button-feedback','animated-progress-ring','success-checkmark-animation','typography-sliders','removable-filter-chips','command-palette-search','pagination-controls','archive-confirmation-undo','button-states','animated-buttons','ai-ui-components','customize-ui-components','toggle-checkbox-button','password-inputs','file-upload-feedback','sliders-and-number-inputs','dropdown-menu-keyboard','tabs-and-page-navigation','numeric-input-validation','input-labels-placeholders','dialog-popover-focus','skeleton-empty-states','undo-status-feedback'];
const articleDirectories=['docs/articles','ru/docs','ru/docs/articles',...articleSlugs.flatMap(slug=>['docs/articles/'+slug,'ru/docs/articles/'+slug])];
const directories = new Set(['motion', 'cursors', 'references/cursors', 'catalog', 'docs', 'showcase', 'studio-motion', 'analytics/privacy']);
for(const directory of articleDirectories)directories.add(directory);
for (const directory of directories) allowed.add(directory+'/index.html');
for(const file of glassAssets)allowed.add('glass-inputs/'+file);
for(const component of glassInputs){for(const file of glassPackageFiles)allowed.add('packages/'+component.id+'/'+file);allowed.add('downloads/'+component.id+'.zip');}
for(const file of glassToggleAssets)allowed.add('glass-toggles/'+file);
for(const component of glassToggles){for(const file of glassTogglePackageFiles)allowed.add('packages/'+component.id+'/'+file);allowed.add('downloads/'+component.id+'.zip');}
for(const file of glassMoreAssets)allowed.add('glass-more/'+file);
for(const component of glassMore){for(const file of glassMorePackageFiles)allowed.add('packages/'+component.id+'/'+file);allowed.add('downloads/'+component.id+'.zip');}
// Mirror the release paths used by the static site without serving arbitrary files.
for (const path of ['site-shell/motion-shell.mjs', 'assets/social-preview-v1.jpg',
  'experiments/library-shell/catalog-zip.mjs', 'experiments/library-shell/palette-javascript.mjs',
  'experiments/library-shell/site-cursor.mjs']) allowed.add(path);
const kit = ['browser.mjs','catalog.mjs','destinations.mjs','entry.mjs','finish.mjs',
  'header.mjs','interface.css','lui.css','lui.mjs','motion-queue.mjs','motion-start.mjs',
  'navigation.mjs','pointer.mjs','position.mjs','product-example.mjs','reading-motion.mjs',
  'reading.css','reading.mjs','sections.css','timing.mjs','visit.mjs'];
for (const name of [...kit,'gallery.css']) allowed.add('kit/cde9d5f96f5c608158b5/'+name);
for (const name of [...kit,'book.svg','home-f0d3ca9657b9ef57de0f.mjs','lui-dock.webp',
  'lui.svg','paper-grid.svg','pointer-action.svg','pointer-arrow.svg','pointer-press.svg']) allowed.add('kit/'+name);
for (const name of ['library.mjs','motion-export.mjs','section.css','section.mjs','studio.mjs']) allowed.add('motion/'+name);
const offline = new URL('./plugins/sl-ui-library/assets/',import.meta.url);
const manifest = async name => JSON.parse(await readFile(new URL(name+'.json',offline),'utf8'));
for (const {id,files} of (await manifest('motion')).motions) {
  directories.add('motion/'+id);
  allowed.add('motion/'+id+'.zip');
  for (const name of files) allowed.add('motion/'+id+'/'+name);
}
for (const item of (await manifest('catalog')).components) {
  for (const id of item.variants) {
    allowed.add('downloads/'+id+'.zip');
    if (item.variantCollections?.[id] === 'glass') continue;
    for (const name of item.files[id]) allowed.add('packages/'+id+'/'+name);
  }
}
// Only serve the captured preview folders for this release. Their self-contained
// examples use scripts embedded at build time, so allow only their exact hashes.
for (const sub of ['stills','cards-549629c95637a086','cards-5c222631dab62f70']) {
  const folder = 'motion/'+sub+'/';
  for (const file of await readdir(new URL(folder,root),{withFileTypes:true})) {
    if (file.isFile() && /^[\w-]+\.(webp|jpg|woff2|html)$/.test(file.name)) allowed.add(folder+file.name);
  }
}
const cache = new Map();
createServer(async (req, res) => {
  if (![`127.0.0.1:${port}`, `localhost:${port}`].includes(req.headers.host)) { res.writeHead(403).end(); return; }
  if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405, { Allow: 'GET, HEAD' }).end(); return; }
  const requested = new URL(req.url, `http://127.0.0.1:${port}`);
  let path = requested.pathname.slice(1);
  if (directories.has(path)) {
    res.writeHead(308, {Location: requested.pathname+'/'+requested.search}).end();
    return;
  }
  if (!path || (path.endsWith('/') && directories.has(path.slice(0,-1)))) path += 'index.html';
  if (!allowed.has(path)) { res.writeHead(404).end(); return; }
  try {
    const file = new URL(path, root);
    const info = await stat(file);
    let asset = cache.get(path);
    if (!asset || asset.modified !== info.mtimeMs || asset.size !== info.size) {
      const body = await readFile(file);
      asset = { body, modified: info.mtimeMs, size: info.size, etag: 'W/"' + createHash('sha256').update(body).digest('hex').slice(0, 24) + '"' };
      if (path.startsWith('motion/cards-') && path.endsWith('.html')) {
        const scripts = body.toString('utf8').replace(/\r\n?/g,'\n').matchAll(/<script>([\s\S]*?)<\/script>/gi);
        asset.scripts = Array.from(scripts, ([,source]) => " 'sha256-"+createHash('sha256').update(source).digest('base64')+"'").join('');
      }
      if (/\.(html|css|m?js|txt)$/.test(path)) asset.gzip = gzipSync(body);
      cache.set(path, asset);
    }
    const type = types[path.split('/').pop().split('.').pop()] || 'application/octet-stream';
    const headers = {
      'Content-Type': type, 'Cache-Control': path.endsWith('.woff2') ? 'public, max-age=86400' : 'no-cache', 'ETag': asset.etag, 'Vary': 'Accept-Encoding', 'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'self'; script-src 'self'"+(asset.scripts||'')+"; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; frame-src 'self'; frame-ancestors 'self'; connect-src 'self'"+analyticsOrigin+"; base-uri 'none'; form-action 'none'",
    };
    if (path.endsWith('.zip')) headers['Content-Disposition'] = `attachment; filename="${path.split('/').pop()}"`;
    if (req.headers['if-none-match'] === asset.etag) { res.writeHead(304, headers).end(); return; }
    const acceptsGzip = (req.headers['accept-encoding'] || '').split(',').some(value => /^\s*gzip\s*(?:;\s*q\s*=\s*(?!0(?:\.0*)?\s*$)[\d.]+)?\s*$/.test(value));
    const body = acceptsGzip && asset.gzip ? asset.gzip : asset.body;
    if (body === asset.gzip) headers['Content-Encoding'] = 'gzip';
    headers['Content-Length'] = body.length;
    res.writeHead(200, headers); res.end(req.method === 'HEAD' ? undefined : body);
  } catch { res.writeHead(500).end('Could not load this file.'); }
}).listen(port, '127.0.0.1', () => console.log(`Button library: http://127.0.0.1:${port}/`));
