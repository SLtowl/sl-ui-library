// Original Docs interactions and shared header stay mounted through an in-place translation.
import '../docs-page.mjs';
import './runtime.mjs';
const translations=new Map([
 ['Copy','Копировать'],['Copied','Скопировано'],['Failed','Не удалось'],['Download ZIP','Скачать ZIP'],
 ['In Windows PowerShell 5, run the two commands separately','В Windows PowerShell 5 выполните две команды отдельно'],
 ['A ZIP copy does not update by itself. Download it again for new components','ZIP-копия не обновляется автоматически. Для новых компонентов скачайте её заново'],
]);
const reverse=new Map([...translations].map(([a,b])=>[b,a]));
const translate=()=>{
 const map=document.documentElement.lang==='ru'?translations:reverse;
 for(const el of document.querySelectorAll('#note,#copyText,#download-zip')){
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let node;
  while((node=walker.nextNode())){const value=map.get(node.textContent.trim());if(value)node.textContent=value;}
 }
};
translate();document.addEventListener('sl-languagechange',translate);
new MutationObserver(translate).observe(document.querySelector('.docs main'),{subtree:true,childList:true,characterData:true});
