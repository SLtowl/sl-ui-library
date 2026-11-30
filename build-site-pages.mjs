
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {components as library} from './public/catalog-data.js';
import {components as glassInputs} from './public/glass-inputs/data.mjs';
import {components as glassToggles} from './public/glass-toggles/data.mjs';
import {components as glassMore} from './public/glass-more/data.mjs';

const root = new URL('./public/', import.meta.url);
const pages = ['catalog', 'docs', 'showcase', 'studio-motion', 'analytics/privacy'];
for (const route of pages) {
  const source = await readFile(new URL(route + '.html', root), 'utf8');
  // Each public page sits one level deeper than its source.
  const rebase = (_, prefix, directory) => prefix + (directory === './' ? '../' : '../../');
  const page = source
    .replace(/(\b(?:href|src|poster)=["'])(\.\.?\/)/gi, rebase)
    .replace(/(\burl\(\s*['"]?)(\.\.?\/)/gi, rebase);
  const folder = new URL(route + '/', root);
  await mkdir(folder, {recursive:true});
  await writeFile(new URL('index.html', folder), page);
}

const homeFile = new URL('index.html', root);
const home = await readFile(homeFile, 'utf8');
const componentCount = new Set([...library, ...glassInputs, ...glassToggles, ...glassMore].map(item => item.id)).size;
const countSlot = /(<p class="lead">)\d+(?= interactive components)/;
if (!countSlot.test(home)) throw new Error('Missing homepage component count');
const updatedHome = home.replace(countSlot, (_, start) => start + componentCount);
if (updatedHome !== home) await writeFile(homeFile, updatedHome);
console.log('Built clean site routes for ' + componentCount + ' website components.');
