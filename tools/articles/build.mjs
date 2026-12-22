import {mkdir,readFile,writeFile,copyFile,rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {articles} from './content.mjs';
import {glassRegistryName} from './library-components.mjs';
import {createHash} from 'node:crypto';
const slugs=new Set(articles.map(a=>a.slug));
if(slugs.size!==articles.length)throw Error('Article slugs must be unique');
for(const a of articles)for(const slug of a.relatedSlugs||[]){
 if(slug===a.slug||!slugs.has(slug))throw Error('Invalid related article '+slug+' in '+a.slug);
}
const own=fileURLToPath(new URL('./',import.meta.url));
const root=path.resolve(own,'../..'),pub=path.join(root,'public');
export const escapeHTML=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const e=escapeHTML;
const route=(lang,slug='')=>`${lang==='ru'?'/ru':''}/docs/${slug?`articles/${slug}/`:''}`;
const indexRoute=lang=>`${lang==='ru'?'/ru':''}/docs/articles/`;
const shortTitles={en:['Button states','Animated buttons','UI components in an AI project','Customize a UI component','Toggle, checkbox, or button?'],ru:['Состояния кнопки','Анимированные кнопки','UI-компоненты в AI-проекте','Настройка UI-компонента','Переключатель, чекбокс или кнопка?']};
const words={en:{back:'Back to Docs',outline:'On this page',articles:'Articles',all:'All articles',preview:'Preview',code:'Code',reset:'Reset',demo:'Interactive demo. No data is sent.',copy:'Copy',sources:'Reference documentation',sourceNote:'Technical documentation behind these examples. You can use the article without opening these links.',related:'More practical guides',try:'Try the interaction',language:'Article language',intro:'Practical guides to UI details, with examples you can try and code you can inspect.'},ru:{back:'Назад к Docs',outline:'На этой странице',articles:'Статьи',all:'Все статьи',preview:'Пример',code:'Код',reset:'Сбросить',demo:'Интерактивное демо. Данные никуда не отправляются.',copy:'Копировать',sources:'Документация к примерам',sourceNote:'Здесь можно проверить технические детали. Для работы с примерами переходить по ссылкам необязательно.',related:'Другие практические разборы',try:'Попробуйте взаимодействие',language:'Язык статьи',intro:'Практические разборы деталей интерфейса с интерактивными примерами и кодом.'}};
function languages(lang,en,ru){return `<nav class="language" aria-label="${words[lang].language}"><span class="language-plate" aria-hidden="true"></span>${[['en','EN',en],['ru','RU',ru]].map(([l,label,href])=>`<a href="${href}" lang="${l}" hreflang="${l}" data-language="${l}" aria-label="${l==='en'?'Read in English':'Читать по-русски'}"${l===lang?' aria-current="page"':''}>${label}</a>`).join('')}</nav>`;}
function page({lang,title,description,url,en,ru,body,article=false}){
return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(title)} · SL UI Library</title><meta name="description" content="${e(description)}"><link rel="canonical" href="https://sltowl.com${url}"><link rel="alternate" hreflang="en" href="https://sltowl.com${en}"><link rel="alternate" hreflang="ru" href="https://sltowl.com${ru}"><link rel="alternate" hreflang="x-default" href="https://sltowl.com${en}"><link rel="icon" href="/favicon.svg?v=20261125" type="image/svg+xml"><meta property="og:type" content="${article?'article':'website'}"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(description)}"><meta property="og:url" content="https://sltowl.com${url}"><meta property="og:site_name" content="SL UI Library"><link rel="stylesheet" href="/site-shell/site.css"><link rel="stylesheet" href="/site-shell/tokens.css"><link rel="stylesheet" href="/articles/docs.css"><link rel="stylesheet" href="/articles/articles.css"><link rel="stylesheet" href="/site-shell/review-header.css" data-review-header><script src="/articles/entry.js" data-article-entry></script><script type="module" src="/articles/runtime.mjs"></script></head><body data-article-page><a class="skip-link" href="#reading">${lang==='ru'?'К содержимому':'Skip to content'}</a><canvas id="field" aria-hidden="true"></canvas>${body}<div class="sr-only" id="announcement" role="status" aria-live="polite"></div></body></html>`;
}
const shell=(lang,toc,content)=>`<div class="docs"><nav class="toc" aria-label="${words[lang].outline}"><b>${words[lang].outline}</b>${toc}</nav><main id="reading" tabindex="-1">${content}</main></div>`;
// Reuse the exact utility Copy markup from the current Docs, not the Matte demo component.
const docsCopyMarkup=(await readFile(path.join(pub,'docs.html'),'utf8')).match(/<button class="term-action copy"[^>]*>[\s\S]*?<\/button>/)[0]
 .replace(/ id="copy"/,'').replace('id="copyText"','data-copy-label');
const copyButton=(lang,attribute)=>docsCopyMarkup.replace('class="term-action copy"','class="term-action copy docs-copy"').replace('type="button"',`type="button" ${attribute} data-docs-copy`).replace('>Copy</span>',`>${words[lang].copy}</span>`);

const checkbox=(attribute,label)=>`<label class="article-checkbox"><input type="checkbox" ${attribute}><span class="checkbox-box" aria-hidden="true"><svg viewBox="0 0 24 24"><path pathLength="1" d="m5 12 4.5 4.5L19 7"/></svg></span><span>${label}</span></label>`;
// Colour only the small HTML setup snippets. Copy still reads literal textContent.
function setupMarkup(source){
 const tokens=/("[^"\n]*")|(<\/?[\w!-]+|\/?>)|\b(new|false)\b|([\w-]+(?==["]|: ))/g;
 const kinds=['string','tag','keyword','attr'];
 let html='',at=0;
 for(const match of source.matchAll(tokens)){
  const kind=kinds[match.slice(1).findIndex(Boolean)];
  html+=e(source.slice(at,match.index))+`<span class="syntax-${kind}">${e(match[0])}</span>`;
  at=match.index+match[0].length;
 }
 return html+e(source.slice(at));
}
function codePanel(code,lang,label='JavaScript',format=e){return `<div class="code-example"><div class="code-bar"><span>${e(label)}</span>${copyButton(lang,'data-copy')}</div><pre tabindex="0"><code>${format(code)}</code></pre></div>`;}
const aiPrompt='Use a button from SL UI Library for this form. Inspect the complete source and usage notes first. Match our existing color tokens. Keep its keyboard interaction and reduced-motion behavior. Connect the action to our existing save handler; show success only when that handler resolves. List the files you changed and how I can test the result.';
const buttonPair=[['glass-generate','Generate','buttons'],['glass-share','Share','buttons']];
const demoPairs={
 states:buttonPair, motion:buttonPair, palette:buttonPair,
 choice:[['glass-toggle-wifi','Wi-Fi','selection'],['glass-checkbox-task','Task checkbox','checkboxes']],
 typography:[['glass-slider-fontsize','Font size','sliders'],['glass-slider-lineheight','Line height','sliders']],
 filters:[['glass-input-filters','Filter conditions','inputs'],['glass-checkbox-filters','Filter tasks','checkboxes']],
 commands:[['glass-overlay-commands','Find an action','overlays'],['glass-overlay-tooltip','Version history hint','overlays']],
 pagination:[['glass-navigation-pages','File pages','navigation'],['glass-navigation-history','Local page history','navigation']],
 confirm:[['glass-overlay-confirm','Archive confirmation','overlays'],['glass-feedback-undo-snackbar','Undo removal','feedback']],
 password:[['glass-input-password','Password','inputs'],['glass-feedback-inline-validation','Inline validation','feedback']],
 upload:[['glass-input-attachments','Attachments','inputs'],['glass-feedback-upload-progress','Upload progress','feedback']],
 sliders:[['glass-slider-volume','Volume','sliders'],['glass-slider-price','Price range','sliders']],
 menus:[['glass-menu-actions','Quick actions','menus'],['glass-menu-sort','Sort tasks','menus']],
 tabs:[['glass-navigation-tabs','Tabs','navigation'],['glass-navigation-sections','Section navigation','navigation']],
 numbers:[['glass-input-amount','Amount','inputs'],['glass-input-dimensions','Dimensions','inputs']],
 labels:[['glass-input-link','Website link','inputs'],['glass-feedback-inline-validation','Inline validation','feedback']],
 overlays:[['glass-overlay-modal','Project dialog','overlays'],['glass-overlay-popover','Project info','overlays']],
 loading:[['glass-feedback-skeleton-loading','Skeleton loading','feedback'],['glass-feedback-empty-state','Empty state','feedback']],
 undo:[['glass-feedback-undo-snackbar','Undo snackbar','feedback'],['glass-feedback-status-banner','Status banner','feedback']],
};
// Each snippet runs on its own, beside the folder extracted from its ZIP.
function previewCode(id,name){
 return `<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(name)}</title>
<div id="${id}"></div>
<script src="./${id}/buttons.js"></script>
<script>
  ${glassRegistryName(id)}["${id}"].mountPreview(
    document.getElementById("${id}"),
    {
      assetBase: new URL("./${id}/", document.baseURI),
      controls: false
    }
  );
</script>`;
}
function componentCode(items,lang){
 const ru=lang==='ru';
 const tabs=items.map(([id,name],i)=>
  `<button type="button" role="tab" id="tab-${id}" aria-controls="panel-${id}" aria-selected="${i===0}" tabindex="${i===0?0:-1}" data-component-tab="${id}">${e(name)}</button>`).join('');
 const panels=items.map(([id,name],i)=>{
  const note=ru?`Распакуй ZIP в папку ${id} рядом с index.html. Скопируй пример в index.html и открой через локальный сервер.`:`Extract the ZIP into a ${id} folder next to index.html. Paste the example into index.html and open it on a local server.`;
  return `<div role="tabpanel" id="panel-${id}" aria-labelledby="tab-${id}"${i===0?'':' hidden'}>
    <div class="snippet-intro"><p>${e(note)}</p><a href="/downloads/${id}.zip" download="${id}.zip" aria-label="${ru?'Скачать':'Download'} ${e(name)} ZIP">${ru?'Скачать ZIP':'Download ZIP'}</a></div>
    ${codePanel(previewCode(id,name),lang,'index.html',setupMarkup)}
  </div>`;
 }).join('');
 return `<div class="component-code"><div class="demo-tabs component-tabs" role="tablist" aria-label="${ru?'Код компонента':'Component code'}">${tabs}</div>${panels}</div>`;
}
function glassDemo(type,lang){
 const ru=lang==='ru',items=demoPairs[type];
 return `<div class="glass-article-demo"><div class="glass-demo-tools"><div class="swatches" role="group" aria-label="${ru?'Фон примера':'Demo background'}">${[['pastel','Pastel'],['blue','Blue'],['plum','Plum'],['night','Night'],['mono','Mono']].map(([id,title],i)=>`<button type="button" data-glass-scene="${id}" aria-pressed="${i===0}">${title}</button>`).join('')}</div>${type==='motion'?checkbox('data-calm',ru?'Уменьшить движение':'Reduce motion'):''}</div><div class="glass-demo-pair">${items.map(([id,name,category])=>`<div class="glass-demo-cell"><div class="article-glass" data-glass-component="${id}" data-library-component="${id}" aria-label="${name} interactive preview"></div><a class="glass-demo-label" href="/catalog/?cat=${category}&coll=glass&amp;open=${id}" aria-label="${ru?'Открыть код':'Open code for'} ${e(name)}"><b>${e(name)}</b><span>${ru?'Открыть код':'Open code'}</span></a></div>`).join('')}</div><p data-status role="status">${items!==buttonPair&&type!=='choice'?(ru?'Настоящие компоненты каталога. Изменения относятся только к этому примеру.':'Original catalog components. Changes affect this example only.'):(type==='choice'?(ru?'Wi-Fi меняет настройку, Task checkbox отмечает выбранную задачу.':'Wi-Fi changes a setting. Task checkbox selects a task.'):(ru?'Generate показывает ход действия, Share раскрывает варианты.':'Generate shows progress. Share reveals its actions.'))}</p></div>`;
}
function integrationDemo(type,lang){
 const ru=lang==='ru';
 if(type==='sliders')return `<section class="code-example" data-linked-example><h3>${ru?'Связанный слайдер и числовое поле':'Linked range and number input'}</h3><p>${ru?'Учебный пример HTML и JavaScript. Оба поля меняют одно значение.':'Educational HTML and JavaScript example. Both controls edit one value.'}</p><label for="linked-number">${ru?'Значение':'Value'}</label><input id="linked-number" data-linked-number type="number" min="0" max="100" step="1" value="42"><label for="linked-range">${ru?'Диапазон':'Range'}</label><input id="linked-range" data-linked-range type="range" min="0" max="100" step="1" value="42"><output data-linked-output>42</output></section>`;
 if(type==='password')return `<section class="code-example" data-password-example><h3>${ru?'Подпись, placeholder и показ пароля':'Label, placeholder and password reveal'}</h3><p>${ru?'Учебный пример. Используй только вымышленные данные.':'Educational example. Use fictional data only.'}</p><p id="example-purpose-label">${ru?'Назначение':'Purpose'}</p><div class="purpose-segments" data-example-purpose role="group" aria-labelledby="example-purpose-label"><button type="button" data-purpose-option="signin" aria-pressed="true">${ru?'Вход':'Sign in'}</button><button type="button" data-purpose-option="signup" aria-pressed="false">${ru?'Регистрация':'Sign up'}</button></div><label for="example-password">${ru?'Пароль':'Password'}</label><input id="example-password" data-example-password aria-describedby="example-password-help" type="password" autocomplete="current-password" placeholder="${ru?'Введите пароль':'Enter your password'}"><p id="example-password-help">${ru?'Используйте пароль этого аккаунта; при регистрации создайте новый.':'Use the password for this account; create a new one when signing up.'}</p><button type="button" class="reset-action" data-example-reveal aria-controls="example-password" aria-pressed="false">${ru?'Показать пароль':'Show password'}</button></section>`;
 return '';
}
function demo(type,lang){
 const w=words[lang],ru=lang==='ru';let stage='',code='';
 if(demoPairs[type]){stage=glassDemo(type,lang);code=componentCode(demoPairs[type],lang);}
 if(type==='ai'){code=codePanel(aiPrompt,lang,'Prompt');stage=`<div class="prompt-demo"><p>${ru?'Пример запроса агенту':'Example request to your agent'}</p><blockquote>${e(aiPrompt)}</blockquote>${copyButton(lang,'data-copy-prompt',ru?'Скопировать запрос':'Copy prompt')}</div>`;}
 return `<div class="article-demo" data-demo="${type}"><div class="demo-bar"><span class="window-dots" aria-hidden="true">● ● ●</span><div class="demo-tabs" role="tablist" aria-label="${ru?'Режим примера':'Example view'}"><button type="button" role="tab" id="preview-tab" aria-controls="preview-panel" aria-selected="true" tabindex="0" data-tab="preview">${w.preview}</button><button type="button" role="tab" id="code-tab" aria-controls="code-panel" aria-selected="false" tabindex="-1" data-tab="code">${w.code}</button></div><button type="button" class="reset-action" data-reset>${w.reset}</button></div><div id="preview-panel" role="tabpanel" aria-labelledby="preview-tab">${stage}${integrationDemo(type,lang)}</div><div id="code-panel" role="tabpanel" aria-labelledby="code-tab" hidden>${code}</div><p class="demo-note">${w.demo}</p></div>`;
}
function articlePage(a,lang){const c=a[lang],w=words[lang],url=route(lang,a.slug);const toc=`<a class="toc-return" href="${route(lang)}">${w.back}</a><a href="#demo" aria-current="true">${w.try}</a>${c.sections.map(s=>`<a href="#${s.id}">${e(s.title)}</a>`).join('')}<a class="toc-back" href="${indexRoute(lang)}">${w.all}</a>`;
 const content=`<div class="reading-tools">${languages(lang,route('en',a.slug),route('ru',a.slug))}</div><article><h1>${e(c.shortTitle||shortTitles[lang][articles.indexOf(a)]||c.title)}</h1><p class="lead">${e(c.lead)}</p><section class="first-demo" id="demo" aria-label="${w.try}">${demo(a.demo,lang)}</section>${c.sections.map(s=>`<section id="${s.id}"><h2>${e(s.title)}</h2>${s.paragraphs.map(p=>`<p>${e(p)}</p>`).join('')}${s.code?codePanel(s.code,lang,s.codeLanguage||'Code'):''}</section>`).join('')}<section id="sources" class="sources"><h2>${w.sources}</h2><p class="sources-note">${w.sourceNote}</p><ul>${c.sources.map(s=>`<li><a href="${e(s.url)}"><span class="source-publisher">${s.url.includes('mozilla.org')?'MDN Web Docs':s.url.includes('w3.org')?'W3C · WAI':'Documentation'}</span><strong>${e(s.label.replace(/^(MDN|WAI):\s*/,''))}</strong></a></li>`).join('')}</ul></section><section class="article-list"><h2>${w.related}</h2>${(a.relatedSlugs?a.relatedSlugs.map(slug=>articles.find(b=>b.slug===slug)).filter(Boolean):articles.filter(b=>b!==a).slice(0,2)).map(b=>`<a href="${route(lang,b.slug)}"><strong>${e(b[lang].title)}</strong><span>${e(b[lang].description)}</span></a>`).join('')}</section></article>`;
 return page({lang,title:c.title,description:c.description,url,en:route('en',a.slug),ru:route('ru',a.slug),body:shell(lang,toc,content),article:true});}
function articleLinks(lang){return articles.map(a=>`<a href="${route(lang,a.slug)}"><strong>${e(a[lang].title)}</strong><span>${e(a[lang].description)}</span></a>`).join('');}
async function save(url,html){const dest=path.join(pub,url,'index.html');await mkdir(path.dirname(dest),{recursive:true});await writeFile(dest,html);}
await mkdir(path.join(pub,'articles'),{recursive:true});
for(const [src,dst] of [['assets/docs.css','articles/docs.css'],['articles.css','articles/articles.css'],['runtime.mjs','articles/runtime.mjs'],['entry.js','articles/entry.js'],['language.mjs','articles/language.mjs'],['library-components.mjs','articles/library-components.mjs'],['docs-enhancement.mjs','articles/docs-enhancement.mjs']])await copyFile(path.join(own,src),path.join(pub,dst));
// Verify original package bytes via library reads or pinned Glass bundles; retain source receipts.
const receipts=[];
for(const variant of new Set(Object.values(demoPairs).flat().map(([id])=>id))){
 for(const name of ['index.html','buttons.css','buttons.js','example.js']){
  const actual=await readFile(path.join(pub,'packages',variant,name));
  const sha256=createHash('sha256').update(actual).digest('hex');
  if(name==='buttons.js'){
   const pinned=JSON.parse(await readFile(path.join(root,variant.startsWith('glass-toggle-')?'tools/glass-toggles/compiled-receipts.json':variant.startsWith('glass-input-')?'tools/glass-inputs/compiled-receipts.json':'tools/glass-more/compiled-receipts.json'),'utf8'));
   if(sha256!==pinned.bundles[variant])throw Error('Glass controller differs from compiled source: '+variant);
  }
  receipts.push({componentId:variant,variant,file:name,sha256});
 }
}
await rm(path.join(pub,'articles/library-sources.mjs'),{force:true});
await writeFile(path.join(pub,'articles/source-receipts.json'),JSON.stringify(receipts,null,2)+'\n');
for(const lang of ['en','ru']){

 await save(indexRoute(lang),page({lang,title:lang==='ru'?'UI-компоненты с примерами и кодом':'UI component guides with live demos and code',description:lang==='ru'?'Попробуйте анимированные кнопки, поля ввода и меню. В статьях есть интерактивные примеры, код и ссылки на компоненты SL UI Library.':'Explore animated buttons, form inputs, sliders and menus. Try the live demos, inspect the code and open each component in SL UI Library.',url:indexRoute(lang),en:indexRoute('en'),ru:indexRoute('ru'),body:shell(lang,`<a class="toc-return" href="${route(lang)}">${words[lang].back}</a>`,`<div class="reading-tools">${languages(lang,indexRoute('en'),indexRoute('ru'))}</div><h1>${words[lang].articles}</h1><p class="lead">${words[lang].intro}</p><div class="article-list index-list">${articleLinks(lang)}</div>`)}));
 for(const a of articles)await save(route(lang,a.slug),articlePage(a,lang));
}
// A local fragment for the release coordinator; it is deliberately not the site's root sitemap.
const urls=['en','ru'].flatMap(l=>[route(l),indexRoute(l),...articles.map(a=>route(l,a.slug))]);
await writeFile(path.join(pub,'articles/sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(url=>`<url><loc>https://sltowl.com${url}</loc></url>`).join('')}</urlset>`);
console.log(`Built bilingual Docs, article indexes and ${articles.length*2} article pages.`);

await (await import('./enhance-docs.mjs')).enhanceDocs({pub,articles,languages,articleLinks});
