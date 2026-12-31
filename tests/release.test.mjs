import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {components,categories} from '../public/catalog-data.js';
import {components as siteCatalog} from '../public/site-catalog-data.js';
import {components as glassInputs} from '../public/glass-inputs/data.mjs';
import {components as glassToggles} from '../public/glass-toggles/data.mjs';
import {components as glassMore} from '../public/glass-more/data.mjs';

const root=new URL('../',import.meta.url);
const text=path=>readFile(new URL(path,root),'utf8');
const json=async path=>JSON.parse(await text(path));

test('release versions and public component counts agree with the catalog',async()=>{
  const pkg=await json('package.json');
  const pluginCatalog=await json('plugins/sl-ui-library/assets/catalog.json');
  for(const path of ['plugin.json','.codex-plugin/plugin.json','.claude-plugin/plugin.json','assets/catalog.json']){
    assert.equal((await json(`plugins/sl-ui-library/${path}`)).version,pkg.version,path);
  }
  const readme=await text('README.md');
  const guide=await text('docs/agents.md');
  const notes=await text(`docs/releases/v${pkg.version}.md`);
  assert.ok(guide.includes(`**Version ${pkg.version}**`));
  assert.ok(guide.includes(`releases/v${pkg.version}.md`));
  assert.ok(notes.startsWith('# SL UI Library '+pkg.version));
  const motion=await json('plugins/sl-ui-library/assets/motion.json');
  assert.equal(motion.version,pkg.version);
  assert.equal(motion.motions.length,133);
  assert.equal(motion.categories.length,9);
  for(const command of ['codex plugin marketplace upgrade sl-ui-library','codex plugin add sl-ui-library@sl-ui-library','claude plugin marketplace update sl-ui-library','claude plugin update sl-ui-library@sl-ui-library']) assert.ok(notes.includes(command),command);
  const websiteCatalog = [...siteCatalog, ...glassInputs, ...glassToggles, ...glassMore];
  const websiteCount = new Set(websiteCatalog.map(component => component.id)).size;
  const pluginVariantCount = pluginCatalog.components.flatMap(component => component.variants).length;
  const russianReadme = await text('README.ru.md');

  assert.equal(websiteCount, websiteCatalog.length, 'website component IDs must be unique');
  assert.equal(websiteCount, components.length + 90, '90 approved Glass components');
  assert.deepEqual(pluginCatalog.components.map(c=>c.id).sort(), [...websiteCatalog.map(c=>c.id)].sort());
  assert.equal(pluginVariantCount,534);
  assert.ok(readme.includes(`${websiteCount} components and ${motion.motions.length} animations`));
  assert.ok(russianReadme.includes(`${websiteCount} компонентов и ${motion.motions.length} анимации`));
  for(const doc of [readme,russianReadme])for(const name of ['components','motion']){
    for(const ext of ['.mp4','.webp','-still.webp']){
      const path='docs/media/'+name+ext;
      assert.ok(doc.includes(path),path);
      assert.ok((await readFile(new URL(path,root))).length>10000,path);
    }
  }
  assert.ok(notes.includes(`${websiteCount} interactive components on the website`), 'README website count');
  assert.ok(notes.includes(`${websiteCount} интерактивных компонентов на сайте`), 'Russian README website count');
  assert.ok(notes.includes(`The offline plugin includes ${pluginCatalog.components.length} components and ${pluginVariantCount} export variants`), 'README offline plugin count');
  assert.ok(notes.includes(`В офлайн-плагине ${pluginCatalog.components.length} компонентов и ${pluginVariantCount} вариант`), 'Russian README offline plugin count');
  for(const category of categories){
    const count=websiteCatalog.filter(c=>c.category===category.id).length;
    assert.ok(notes.includes(`| ${category.label} | ${count} |`),category.id);
  }
  assert.doesNotMatch(readme,/awaiting owner review|Nothing added yet|Local development snapshot/);
  const manifest=await json('plugins/sl-ui-library/.codex-plugin/plugin.json');
  assert.ok(manifest.interface.longDescription.includes(`${pluginCatalog.components.length} interactive components`));
  for(const format of ['HTML','CSS','JavaScript','React','Next.js'])assert.ok(manifest.interface.longDescription.includes(format),format);
  assert.ok(manifest.interface.longDescription.includes('isolated client widgets'));
  assert.ok((await text('public/showcase.html')).includes(`${websiteCount} components.`));
});
