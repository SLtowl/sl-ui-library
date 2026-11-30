import './entry.js';
import {mountLanguageSwitcher} from './language.mjs';
import {mountHeader} from '../site-shell/shell.mjs';
import {mountDots} from '../site-shell/dots.mjs';
import {mountLibraryComponents} from './library-components.mjs';
let ru=document.documentElement.lang==='ru';
document.addEventListener('sl-languagechange',()=>{ru=document.documentElement.lang==='ru';});
if(!document.querySelector('#site-header'))mountHeader('Docs');
if(!document.body.hasAttribute('data-enhance-docs'))mountDots(document.getElementById('field'));
const library=await mountLibraryComponents();
const say=text=>{document.getElementById('announcement').textContent=text;};
const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function tabGroup(container,attribute,activate){
 const tabs=[...container.querySelectorAll(`[${attribute}]`)];
 const select=button=>{for(const b of tabs){const chosen=b===button;b.setAttribute('aria-selected',String(chosen));b.tabIndex=chosen?0:-1;document.getElementById(b.getAttribute('aria-controls')).hidden=!chosen;}activate?.(button);};
 for(const b of tabs)b.addEventListener('click',()=>select(b));
 container.addEventListener('keydown',event=>{const active=tabs.indexOf(event.target);if(active<0||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const i=event.key==='Home'?0:event.key==='End'?tabs.length-1:(active+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;select(tabs[i]);tabs[i].focus();});
 return select;
}
document.querySelectorAll('.install-term .demo-tabs').forEach(group=>tabGroup(group,'data-install'));
// Docs utility Copy feedback; live Glass examples retain their original local controllers.
const copyTimers=new WeakMap();
for(const button of document.querySelectorAll('[data-docs-copy]')){
 const label=button.querySelector('[data-copy-label]');
 button.addEventListener('click',async()=>{
  if(button.getAttribute('aria-busy')==='true')return;
  clearTimeout(copyTimers.get(button));delete button.dataset.state;button.setAttribute('aria-busy','true');
  try{
   const text=button.hasAttribute('data-copy')?button.closest('.code-example').querySelector('code').textContent:button.closest('.prompt-demo').querySelector('blockquote').textContent;
   await navigator.clipboard.writeText(text);button.dataset.state='done';label.textContent=ru?'Скопировано':'Copied';say(label.textContent);
  }catch{label.textContent=ru?'Не удалось':'Failed';say(ru?'Не удалось скопировать. Выделите код и скопируйте вручную.':'Copy failed. Select the code and copy it manually.');}
  finally{button.removeAttribute('aria-busy');}
  copyTimers.set(button,setTimeout(()=>{delete button.dataset.state;label.textContent=ru?'Копировать':'Copy';},1800));
 });
}
const demo=document.querySelector('[data-demo]');
if(demo){
 const type=demo.dataset.demo,status=demo.querySelector('[data-status]');
 let initialStatus=status?.textContent,timer;
 document.addEventListener('sl-languagecommit',()=>{initialStatus=status?.textContent;});
 const motion=demo.querySelector('[data-calm]');
 const selectTab=tabGroup(demo.querySelector('.demo-tabs'),'data-tab');
 const updateStatus=text=>{if(status)status.textContent=text;};
 const reset=()=>{
  clearTimeout(timer);selectTab(demo.querySelector('[data-tab=preview]'));updateStatus(initialStatus);
  library.resetDemo();
  if(motion){motion.checked=false;library.setCalm(false);}
  const sw=demo.querySelector('[role=switch]');if(sw)sw.setAttribute('aria-checked','false');
  const option=demo.querySelector('[data-option]');if(option)option.checked=false;
  say(ru?'Пример сброшен':'Example reset');
 };
 demo.querySelector('[data-reset]').addEventListener('click',reset);
 demo.querySelector('[data-calm]')?.addEventListener('change',event=>library.setCalm(event.target.checked));
 addEventListener('pagehide',()=>clearTimeout(timer),{once:true});
}
const toc=[...document.querySelectorAll('.toc a[href^="#"]')];
const sections=toc.map(a=>document.getElementById(a.hash.slice(1))).filter(Boolean);
let scheduled=false;
function mark(){scheduled=false;let current=sections[0];for(const section of sections)if(section.getBoundingClientRect().top<innerHeight*.35)current=section;for(const a of toc)if(a.hash==='#'+current?.id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');}
addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(mark);}},{passive:true});mark();

mountLanguageSwitcher(lang=>{
 ru=lang==='ru';
 for(const button of document.querySelectorAll('[data-docs-copy]')){clearTimeout(copyTimers.get(button));delete button.dataset.state;button.querySelector('[data-copy-label]').textContent=ru?'Копировать':'Copy';}
 mark();
});
