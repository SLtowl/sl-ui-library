import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
const translations={
 'SL UI Library Setup for Codex and Claude Code':'Установка SL UI Library для Codex и Claude Code','On this page':'На этой странице','Connect your agent':'Подключите агента','Ask for a component':'Попросите компонент','Take one by hand':'Перенесите вручную','What you get':'Что входит в пакет',
 'Use the 529 components through your AI agent, or copy them into any project by hand':'Используйте 529 компонентов через AI-агента или переносите код в проект вручную',
 'One command for Claude Code or Codex':'Команда для Claude Code или Codex','Ask in your words':'Опишите своими словами','Name the component and how it should look':'Назовите компонент и опишите его внешний вид','Open the code, copy it or download the ZIP':'Откройте код, скопируйте файлы или скачайте ZIP',
 'No account or official marketplace listing is required. Run the command once, then start a new task':'Аккаунт библиотеки и официальный маркетплейс не нужны. Выполните команду, затем начните новую задачу',
 'Upload the ZIP in Claude under Customize, then Plugins':'Загрузите ZIP в Claude через Customize, затем Plugins',
 'Start a new task after installing and ask in your own words. The agent picks the component and fits it to your design':'После установки начните новую задачу и опишите, что нужно. Агент подберёт компонент и адаптирует его под ваш дизайн',
 'Add a like button from SL UI Library. Use a violet background and light text, and keep its animation and keyboard interaction.':'Добавь кнопку Like из SL UI Library. Используй фиолетовый фон и светлый текст, сохрани анимацию и управление с клавиатуры.',
 'Added the Like button with your violet palette. The heart animation and keyboard support are kept as they are in the library.':'Добавлена кнопка Like с фиолетовой палитрой. Анимация сердца и работа с клавиатурой сохранены.',
 'Every component also works without an agent':'Любой компонент можно использовать без агента','Find a component':'Найдите компонент','Search by name, or browse the categories in the catalog':'Ищите по названию или просматривайте категории каталога','Try it':'Попробуйте',
 'Click, type and switch palettes. Everything you see is the real component':'Нажимайте, вводите текст и меняйте палитры. Перед вами настоящий компонент',
 'Take the code':'Заберите код','Press Open code to copy a file, or download the ZIP to keep all its files together':'Нажмите Open code, чтобы скопировать файл, или скачайте ZIP со всем пакетом',
 'Each component comes as plain files with no runtime dependencies':'Обычный экспорт содержит самостоятельные файлы без зависимостей выполнения',
 'The markup, ready to paste.':'Разметка, готовая к переносу.','Scoped styles with palette and motion tokens you can edit':'Изолированные стили с настройками палитры и движения','The interaction and keyboard support, no framework needed':'Взаимодействие и клавиатура без необходимости во фреймворке','A component wrapper around the same behaviour.':'Обёртка компонента с тем же поведением.','A page example for the App Router.':'Пример страницы для App Router.',
};
export async function enhanceDocs({pub,languages,articleLinks}){
 const file=path.join(pub,'docs.html');let original=await readFile(file,'utf8');
 original=original.replace(/<!-- article-links:start -->[\s\S]*?<!-- article-links:end -->/g,'').replace(/<!-- article-language:start -->[\s\S]*?<!-- article-language:end -->/g,'').replace(/<!-- article-assets:start -->[\s\S]*?<!-- article-assets:end -->/g,'');
 // Only bounded additions and the controller entrypoint change in the approved English Docs source.
 const base=original.replace(/src="(?:\.\/|\.\.\/|\/)articles\/docs-enhancement.mjs"/,'src="./docs-page.mjs"');
 function localized(lang){
  let html=base;
  if(lang==='ru'){
   html=html.replace('data-route="docs/"','data-route="ru/docs/"').replace('<html lang="en">','<html lang="ru">').replace('<h1>Docs</h1>','<h1>Документация</h1>');
   html=html.replace('<title>Docs · SL UI Library</title>','<title>Документация · SL UI Library</title>');
   html=html.replace(/https:\/\/sltowl.com\/docs\//g,'https://sltowl.com/ru/docs/');
   // Translate text nodes only, never CSS, code, script content or URL attributes.
   html=html.replace(/(<style\b[\s\S]*?<\/style>|<script\b[\s\S]*?<\/script>)|>([^<]+)</g,(match,protectedBlock,text)=>protectedBlock||'>'+Object.entries(translations).reduce((value,[en,ru])=>value.replaceAll(en,ru),text)+'<');
  }
  const root=lang==='ru'?'/ru/docs/':'/docs/';
  if(lang==='ru'){html=html.replaceAll('Install SL UI Library in Codex or Claude Code, try a starter prompt, or copy a component into an HTML, CSS, JavaScript, React or Next.js project.','Установите SL UI Library в Codex или Claude Code, попробуйте стартовый запрос или перенесите компонент в проект на HTML, React или Next.js.');}
  html=html.replace('</head>',`<!-- article-assets:start --><link rel="stylesheet" href="/articles/articles.css"><link rel="alternate" hreflang="en" href="https://sltowl.com/docs/"><link rel="alternate" hreflang="ru" href="https://sltowl.com/ru/docs/"><link rel="alternate" hreflang="x-default" href="https://sltowl.com/docs/"><!-- article-assets:end --></head>`);
  html=html.replace('<body data-journey="docs">','<body data-journey="docs" data-enhance-docs>');
  html=html.replace(/(<h1>)/,`<!-- article-language:start --><div class="reading-tools docs-tools"><span></span>${languages(lang,'/docs/','/ru/docs/')}</div><!-- article-language:end -->$1`);
  html=html.replace('</main>',`<!-- article-links:start --><section id="articles" class="article-list"><h2>${lang==='ru'?'Статьи':'Articles'}</h2><p>${lang==='ru'?'Практические разборы с настоящими компонентами библиотеки.':'Practical guides with original library components.'}</p>${articleLinks(lang)}<a class="all-articles" href="${root}articles/">${lang==='ru'?'Все статьи':'All articles'}</a></section><!-- article-links:end --></main>`);
  html=html.replace('src="./docs-page.mjs"','src="/articles/docs-enhancement.mjs"');
  return html;
 }
 const english=localized('en');await writeFile(file,english);
 for(const lang of ['en','ru']){
  let html=lang==='en'?english:localized('ru');
  html=html.replace(/(\b(?:href|src|poster)=["'])(\.\.?\/)/gi,(_,prefix,directory)=>prefix+(lang==='ru'?(directory==='./'?'../../':'../../../'):(directory==='./'?'../':'../../')));
  const directory=path.join(pub,lang==='ru'?'ru/docs':'docs');await mkdir(directory,{recursive:true});await writeFile(path.join(directory,'index.html'),html);
 }
}
