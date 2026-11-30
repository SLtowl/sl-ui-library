import {icon} from './shared.mjs';

// Native values commit immediately. These effects only follow the new state.
export function createMotion(root){
 const win=root.ownerDocument.defaultView,media=win.matchMedia('(prefers-reduced-motion: reduce)'),reduced=()=>media.matches;
 const animations=new Set(),panels=new Set(),ghosts=new Set();let destroyed=false;
 function play(el,frames,duration=260,onFinish){
  if(destroyed||reduced()){onFinish?.();return;}
  const animation=el.animate(frames,{duration,easing:'cubic-bezier(.3,.7,.2,1)'});animations.add(animation);
  const done=()=>{animations.delete(animation);onFinish?.();};animation.onfinish=done;animation.oncancel=done;return animation;
 }
 function panel(el){
  const wrap=root.ownerDocument.createElement('div');wrap.className='gi-disclosure';el.before(wrap);wrap.append(el);el.hidden=false;
  let open=false;
  const measure=()=>{if(!destroyed)wrap.style.height=(open?el.getBoundingClientRect().height:0)+'px';};
  const observer=new win.ResizeObserver(measure);observer.observe(el);
  const set=(next,instant=false)=>{open=!!next;if(instant)wrap.dataset.instant='';wrap.dataset.open=String(open);wrap.inert=!open;wrap.setAttribute('aria-hidden',String(!open));measure();if(instant){void wrap.offsetHeight;delete wrap.dataset.instant;}};
  const api={set,get open(){return open;},destroy(){observer.disconnect();panels.delete(api);}};panels.add(api);set(false,true);return api;
 }
 function items(container,render,animate=true){
  if(!animate||reduced()||destroyed){render();return;}
  const origin=(win.getComputedStyle(container).display==='contents'?container.parentElement:container).getBoundingClientRect(),before=new Map([...container.children].filter(el=>!el.hasAttribute('data-ghost')).map(el=>[el.dataset.key,{el:el.cloneNode(true),rect:el.getBoundingClientRect()}]));
  render();
  for(const el of container.children){const old=before.get(el.dataset.key),rect=el.getBoundingClientRect();if(old){before.delete(el.dataset.key);const x=old.rect.x-rect.x,y=old.rect.y-rect.y;if(Math.abs(x)+Math.abs(y)>.5)play(el,[{transform:`translate(${x}px,${y}px)`},{transform:'translate(0,0)'}],360);}else play(el,[{opacity:0,transform:'translateY(5px) scale(.92)'},{opacity:1,transform:'translateY(0) scale(1)'}],300);}
  for(const {el,rect}of before.values()){
   el.dataset.ghost='';el.inert=true;el.setAttribute('aria-hidden','true');Object.assign(el.style,{position:'absolute',left:rect.x-origin.x+'px',top:rect.y-origin.y+'px',width:rect.width+'px',height:rect.height+'px',pointerEvents:'none',margin:'0'});container.append(el);ghosts.add(el);
   play(el,[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.9) translateY(-3px)'}],180,()=>{el.remove();ghosts.delete(el);});
  }
 }
 function setIcon(button,name){
  if(button.dataset.motionIcon===name)return;
  if(!button.dataset.motionIcon){button.dataset.motionIcon=name;button.innerHTML=icon(name);return;}
  const previous=button.querySelector('svg')?.cloneNode(true);button.dataset.motionIcon=name;button.innerHTML=icon(name);
  const next=button.querySelector('svg');play(next,[{opacity:0,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],230);
  if(previous){previous.setAttribute('aria-hidden','true');Object.assign(previous.style,{position:'absolute',inset:'0',margin:'auto',pointerEvents:'none'});button.append(previous);ghosts.add(previous);play(previous,[{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-3px)'}],150,()=>{previous.remove();ghosts.delete(previous);});}
 }
 function textarea(input){
  const height=input.getBoundingClientRect().height,top=input.scrollTop;
  input.style.transition='none';input.style.height='0px';const target=Math.max(36,Math.min(132,input.scrollHeight));input.style.height=height+'px';void input.offsetHeight;input.style.removeProperty('transition');input.style.height=target+'px';input.scrollTop=top;
 }
 const preferenceChanged=()=>{if(media.matches)for(const a of [...animations])a.cancel();};media.addEventListener('change',preferenceChanged);
 return{panel,items,icon:setIcon,textarea,destroy(){if(destroyed)return;destroyed=true;media.removeEventListener('change',preferenceChanged);for(const p of [...panels])p.destroy();for(const a of [...animations])a.cancel();for(const el of ghosts)el.remove();ghosts.clear();}};
}
