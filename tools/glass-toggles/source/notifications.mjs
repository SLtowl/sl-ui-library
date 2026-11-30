import {shell,switchControl,setSwitch,lifecycle,announce,changed,panel} from './shared.mjs';
export function mount(root,options={}){
 const life=lifecycle(root);let enabled=false,channels=['in-app'];
 root.querySelector('.gt-stage').innerHTML=shell(switchControl('Notifications','bell')+'<div class="gt-panel" hidden><div class="gt-channels" role="group" aria-label="Notification channels"><button class="gt-chip" type="button" data-channel="email" aria-pressed="false">Email</button><button class="gt-chip" type="button" data-channel="in-app" aria-pressed="true">In-app</button></div></div>','gt-notifications');
 const button=root.querySelector('[role=switch]'),content=root.querySelector('.gt-panel'),disclosure=panel(root,content,life);
 function paint(instant=false){setSwitch(button,enabled);disclosure.set(enabled,instant);for(const b of content.querySelectorAll('[data-channel]'))b.setAttribute('aria-pressed',String(channels.includes(b.dataset.channel)));announce(root,enabled?(channels.length?channels.map(x=>x==='email'?'Email':'In-app').join(' + ')+' · preview only':'No channels selected · preview only'):'Notifications off · preferences kept');}
 const emit=()=>changed(root,options,{enabled,channels:[...channels]});
 life.on(button,'click',()=>{enabled=!enabled;paint();emit();});
 for(const b of content.querySelectorAll('button'))life.on(b,'click',()=>{const id=b.dataset.channel;channels=channels.includes(id)?channels.filter(x=>x!==id):[...channels,id];paint();emit();});
 life.on(root,'keydown',event=>{if(event.key==='Escape'&&disclosure.open&&content.contains(root.getRootNode().activeElement)){event.preventDefault();enabled=false;paint();emit();button.focus();}});
 const reset=()=>{enabled=!!options.initial;channels=['in-app'];paint(true);};reset();return{reset,get state(){return{enabled,channels:[...channels]};},destroy(){life.destroy();disclosure.destroy();}};
}
