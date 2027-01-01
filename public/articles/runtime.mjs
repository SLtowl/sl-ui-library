import '/analytics/site-analytics.mjs';
import {initialEntry} from '/kit/cde9d5f96f5c608158b5/visit.mjs'
import {mountGuideMenu} from '/kit/cde9d5f96f5c608158b5/reading.mjs';
import {mountLanguageSwitcher} from './language.mjs';
import {mountReviewHeader} from '../site-shell/review-header.mjs';
import {mountLibraryComponents} from './library-components.mjs';
export async function mount(visit){






let ru=document.documentElement.lang==='ru';
visit.on(document,'sl-languagechange',()=>{ru=document.documentElement.lang==='ru';});
if(!document.querySelector('#site-header'))mountReviewHeader({current:'Docs'});
mountGuideMenu();
const hosts=[...document.querySelectorAll('[data-glass-component]')]
        const finish=hosts.length?import('/kit/cde9d5f96f5c608158b5/finish.mjs'):null
        const library=await mountLibraryComponents(visit.signal);if(visit.signal.aborted)return;
        if(finish){const mod=await finish;if(visit.signal.aborted)return;mod.finishGuideExamples(hosts)}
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
   await navigator.clipboard.writeText(text);
   if(button.isConnected)document.dispatchEvent(new Event('sl-article-copied'));
   button.dataset.state='done';label.textContent=ru?'Скопировано':'Copied';say(label.textContent);
  }catch{button.dataset.state='fail';label.textContent=ru?'Не удалось':'Failed';say(ru?'Не удалось скопировать. Выделите код и скопируйте вручную.':'Copy failed. Select the code and copy it manually.');}
  finally{button.removeAttribute('aria-busy');}
  copyTimers.set(button,setTimeout(()=>{delete button.dataset.state;label.textContent=ru?'Копировать':'Copy';},1800));
 });
}
for(const demo of document.querySelectorAll('[data-demo]')){
 const motion=demo.querySelector('[data-calm]');
 const selectTab=tabGroup(demo.querySelector('.demo-tabs'),'data-tab');
 const componentTabs=demo.querySelector('.component-tabs');
 const selectComponent=componentTabs&&tabGroup(componentTabs,'data-component-tab',async button=>{
  const panel=document.getElementById(button.getAttribute('aria-controls'));
  const source=panel.querySelector('[data-motion-file]');
  if(!source||source.dataset.loaded)return;
  source.dataset.loaded='pending';
  source.textContent=ru?'Загрузка…':'Loading…';
  try{
   const response=await fetch(source.dataset.motionFile,{signal:visit.signal});
   if(!response.ok)throw Error('Unavailable');
   const code=await response.text();
   if(visit.signal.aborted)return;
   source.textContent=code;
   source.dataset.loaded='ready';
   panel.querySelector('[data-docs-copy]').disabled=false;
  }catch{
   delete source.dataset.loaded;
   source.textContent=ru?'Выбери файл ещё раз или скачай ZIP.':'Select this file again or download the ZIP.';
  }
 });
 const reset=()=>{
  selectTab(demo.querySelector('[data-tab=preview]'));
  selectComponent?.(componentTabs.querySelector('[data-component-tab]'));
  library.resetDemo();
  const frame=demo.querySelector('iframe[src^="/motion/"]');
  if(frame)frame.src=frame.getAttribute('src');
  if(motion){motion.checked=false;library.setCalm(false);}
  const sw=demo.querySelector('[role=switch]');if(sw)sw.setAttribute('aria-checked','false');
  const option=demo.querySelector('[data-option]');if(option)option.checked=false;
  say(ru?'Пример сброшен':'Example reset');
 };
 demo.querySelector('[data-reset]').addEventListener('click',reset);
 demo.querySelector('[data-calm]')?.addEventListener('change',event=>library.setCalm(event.target.checked));
}
const toc=[...document.querySelectorAll('.toc a[href^="#"]')];
const sections=toc.map(a=>document.getElementById(a.hash.slice(1))).filter(Boolean);
let marked,scheduled=false;
function mark(){scheduled=false;let current=sections[0];for(const section of sections)if(section.getBoundingClientRect().top<innerHeight*.35)current=section;
        if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)current=sections.at(-1)
        if(marked===current)return
        marked=current
        for(const a of toc)if(a.hash==='#'+current?.id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');}
visit.on(window,'scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(mark);}},{passive:true});mark();

visit.on(window,'resize',mark,{passive:true})
        mountLanguageSwitcher(lang=>{marked=null;
 ru=lang==='ru';
 for(const button of document.querySelectorAll('[data-docs-copy]')){clearTimeout(copyTimers.get(button));delete button.dataset.state;button.querySelector('[data-copy-label]').textContent=ru?'Копировать':'Copy';}
 mark();
});

const linked=document.querySelector('[data-linked-example]');
if(linked){
 const range=linked.querySelector('[data-linked-range]'),number=linked.querySelector('[data-linked-number]'),output=linked.querySelector('output');let accepted=42;
 const commit=value=>{accepted=Math.max(0,Math.min(100,Math.round(value)));range.value=number.value=String(accepted);output.value=String(accepted);};
 range.addEventListener('input',()=>commit(range.valueAsNumber));
 number.addEventListener('input',()=>{if(number.value!==''&&Number.isFinite(number.valueAsNumber)&&number.validity.valid){accepted=number.valueAsNumber;range.value=String(accepted);output.value=String(accepted);}});
 number.addEventListener('change',()=>commit(Number.isFinite(number.valueAsNumber)?number.valueAsNumber:accepted));
 number.addEventListener('keydown',e=>{if(e.key==='Enter'){commit(Number.isFinite(number.valueAsNumber)?number.valueAsNumber:accepted);}if(e.key==='Escape'){e.preventDefault();commit(accepted);}});
 document.querySelector('[data-reset]')?.addEventListener('click',()=>commit(42));
}
const reveal=document.querySelector('[data-example-reveal]');
if(reveal){const input=document.querySelector('[data-example-password]');reveal.addEventListener('click',()=>{const show=input.type==='password';input.type=show?'text':'password';reveal.setAttribute('aria-pressed',String(show));});document.querySelector('[data-reset]')?.addEventListener('click',()=>{input.value='';input.type='password';reveal.setAttribute('aria-pressed','false');});}


const purpose=document.querySelector('[data-example-purpose]');
if(purpose){
 let selectedPurpose='signin';
 const updatePurpose=()=>{const input=document.querySelector('[data-example-password]'),ru=document.documentElement.lang==='ru',signup=selectedPurpose==='signup';input.autocomplete=signup?'new-password':'current-password';input.placeholder=signup?(ru?'Создайте пароль':'Create a password'):(ru?'Введите пароль':'Enter your password');for(const button of purpose.querySelectorAll('[data-purpose-option]'))button.setAttribute('aria-pressed',String(button.dataset.purposeOption===selectedPurpose));};
 for(const button of purpose.querySelectorAll('[data-purpose-option]'))button.addEventListener('click',()=>{selectedPurpose=button.dataset.purposeOption;updatePurpose();});
 visit.on(document,'sl-languagechange',updatePurpose);
 document.querySelector('[data-reset]')?.addEventListener('click',()=>{selectedPurpose='signin';updatePurpose();});
}


}
await initialEntry(import.meta.url,mount)
