import {icon,lifecycle,status,shell,cancelError} from './shared.mjs';
import {createMotion} from './motion.mjs';
export function mount(root,{onSubmit,onChange,contexts=[]}={}){
 const life=lifecycle(root);let selected=[],pending=false,request,generation=0,destroyed=false,composing=false;
 root.querySelector('.gi-stage').innerHTML=shell(`<div class="gi-row prompt-row"><textarea class="prompt-text" rows="1" aria-label="Prompt" placeholder="Your next idea…" spellcheck="false"></textarea><button type="button" class="bead" data-context aria-label="Add context" aria-expanded="false">${icon('plus')}</button><button type="button" class="bead dark" data-submit aria-label="Submit prompt" disabled>${icon('up')}</button></div><div class="context-list"></div><div class="gi-choices" data-context-menu hidden></div><input type="file" data-file hidden multiple>`);
 const input=root.querySelector('textarea'),submit=root.querySelector('[data-submit]'),add=root.querySelector('[data-context]'),menu=root.querySelector('[data-context-menu]'),files=root.querySelector('[data-file]'),list=root.querySelector('.context-list');
 const motion=createMotion(root),choices=motion.panel(menu),contextPanel=motion.panel(list);
 const snapshot=()=>({text:input.value,context:selected.map(c=>({...c}))});
 const resize=()=>motion.textarea(input);
 const changed=()=>{submit.disabled=!pending&&!input.value.trim();onChange?.(snapshot());life.emit(snapshot());};
 const close=(instant=false)=>{choices.set(false,instant);add.setAttribute('aria-expanded','false');};
 const paint=(animate=true)=>{motion.items(list,()=>{list.replaceChildren();for(const c of selected){const item=document.createElement('div');item.className='context-token';item.dataset.key=c.id;const name=document.createElement('span');name.textContent=c.name;const remove=document.createElement('button');remove.type='button';remove.className='context-remove';remove.setAttribute('aria-label','Remove '+c.name);remove.innerHTML=icon('close');remove.addEventListener('click',()=>{selected=selected.filter(v=>v.id!==c.id);paint();changed();input.focus();});item.append(name,remove);list.append(item);}},animate);contextPanel.set(selected.length>0,!animate);};
 const attach=c=>{if(selected.some(v=>v.id===c.id))return;if(selected.length>=4){status(root,'Up to four context items per prompt.',true);return;}selected.push({...c});paint();changed();close();input.focus();};
 for(const c of contexts){const b=document.createElement('button');b.type='button';b.className='gi-option';b.textContent=c.name;life.on(b,'click',()=>attach(c));menu.append(b);}
 const choose=document.createElement('button');choose.type='button';choose.className='gi-option';choose.textContent='Choose a local file';life.on(choose,'click',()=>files.click());menu.append(choose);
 function paintPending(){submit.disabled=!pending&&!input.value.trim();submit.setAttribute('aria-label',pending?'Cancel submission':'Submit prompt');motion.icon(submit,pending?'close':'up');root.dataset.pending=String(pending);}
 function cancel(message='Cancelled · draft kept'){generation++;request?.abort();request=undefined;pending=false;paintPending();status(root,message);}
 async function send(){
  if(pending){cancel();return;}if(composing||!input.value.trim())return;
  if(typeof onSubmit!=='function'){status(root,'Submission is unavailable.',true);return;}
  close();const captured=snapshot(),version=++generation;request=new AbortController();pending=true;paintPending();status(root,'Working · your draft stays here');
  try{const result=await onSubmit(captured,{signal:request.signal});if(destroyed||version!==generation)return;status(root,typeof result?.message==='string'?result.message:'Completed · draft kept');}
  catch(error){if(destroyed||version!==generation)return;status(root,cancelError(error)?'Cancelled · draft kept':'Could not complete · your draft is safe',!cancelError(error));}
  finally{if(!destroyed&&version===generation){request=undefined;pending=false;paintPending();}}
 }
 life.on(input,'input',()=>{resize();changed();});life.on(input,'compositionstart',()=>composing=true);life.on(input,'compositionend',()=>{composing=false;resize();changed();});
 life.on(input,'keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&!e.isComposing&&!composing){e.preventDefault();if(!pending)send();}});
 life.on(submit,'click',send);life.on(add,'click',()=>{choices.set(!choices.open);add.setAttribute('aria-expanded',String(choices.open));});
 life.on(root,'keydown',e=>{if(e.key==='Escape'&&!e.isComposing){if(choices.open){close();add.focus();}else if(pending)cancel();}});
 life.on(root,'focusout',e=>{if(e.relatedTarget&&!root.querySelector('.gi-shell').contains(e.relatedTarget))close();});
 life.on(root.ownerDocument,'pointerdown',e=>{if(!e.composedPath().includes(root.querySelector('.gi-shell')))close();});
 life.on(files,'change',()=>{for(const file of files.files){if(file.size>10*1024*1024){status(root,'Choose files smaller than 10 MB.',true);continue;}attach({id:'file:'+file.name+':'+file.size+':'+file.lastModified,name:file.name,file});}files.value='';});
 const reset=()=>{cancel('Add context · Ctrl/⌘ + Enter to capture a local draft');input.value='';selected=[];paint(false);close(true);resize();changed();};reset();
 return{reset,destroy(){if(destroyed)return;destroyed=true;generation++;request?.abort();motion.destroy();life.destroy();list.replaceChildren();},get state(){return{...snapshot(),pending};}};
}
