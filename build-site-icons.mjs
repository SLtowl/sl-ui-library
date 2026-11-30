import {readFile,writeFile} from 'node:fs/promises';

const root=new URL('./public/',import.meta.url);
const revision='20261125';
const homepageIcons='<link rel="icon" type="image/png" sizes="180x180" href="/apple-touch-icon.png"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">';
const pageIcons=`<link rel="icon" href="/favicon.ico?v=${revision}" sizes="16x16 32x32 48x48"><link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png?v=${revision}"><link rel="icon" type="image/svg+xml" sizes="any" href="/favicon.svg?v=${revision}"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=${revision}">`;
const routes=['catalog','docs','showcase','studio-motion','analytics/privacy'];
const pages=['index.html','intro.html','category.html','component.html',...routes.map(route=>route+'.html'),...routes.map(route=>route+'/index.html')];
for(const name of pages){
 const icons=name==='index.html'?homepageIcons:pageIcons;
 const file=new URL(name,root);
 const html=await readFile(file,'utf8');
 let updated=html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i,head=>head
  .replace(/\s*<link\b(?=[^>]*\brel\s*=\s*["'](?:icon|shortcut icon|apple-touch-icon)["'])[^>]*>/gi,'')
  .replace(/<\/head>/i,icons+'</head>'));
 // The legacy privacy page uses HTML's optional head/body tags.
 if(!updated.includes(icons)&&!/<head\b/i.test(html))updated=html.replace(/(?=<(?:main|body)\b)/i,icons);
 if(!updated.includes(icons))throw Error('Could not add favicon: '+name);
 if(updated!==html)await writeFile(file,updated);
}
console.log(`Connected approved favicon to ${pages.length} existing site pages.`);
