import {shell,switchControl,setSwitch,lifecycle,announce,changed,panel} from './shared.mjs';import {focusClock,clockLabel} from './models.mjs';
export function mount(root,options={}){
 const life=lifecycle(root),clock=focusClock();let active=false,timer;
 root.querySelector('.gt-stage').innerHTML=shell(switchControl('Focus','focus').replace('<span class="gt-track"','<span class="gt-timer" aria-hidden="true">25:00</span><span class="gt-track"')+'<div class="gt-panel" hidden><button class="gt-duration" type="button" data-duration="25" aria-pressed="true">25 min</button><button class="gt-duration" type="button" data-duration="50" aria-pressed="false">50 min</button></div>','gt-focus');
 const button=root.querySelector('[role=switch]'),label=root.querySelector('.gt-timer'),content=root.querySelector('.gt-panel'),disclosure=panel(root,content,life);
 const snapshot=()=>({enabled:active,...clock.state});
 function tick(){label.textContent=clockLabel(clock.state.remainingMs);if(active&&!clock.state.running){active=false;clearInterval(timer);timer=undefined;paint();changed(root,options,snapshot());}}
 function schedule(){clearInterval(timer);timer=undefined;if(active)timer=setInterval(tick,250);}
 function paint(instant=false){setSwitch(button,active);label.textContent=clockLabel(clock.state.remainingMs);disclosure.set(active,instant);for(const b of content.querySelectorAll('button'))b.setAttribute('aria-pressed',String(Number(b.dataset.duration)===clock.state.minutes));announce(root,active?'Local focus timer · '+clock.state.minutes+' min':clock.state.remainingMs===0?'Session complete · local demo':'Focus paused · local timer only');}
 life.on(button,'click',()=>{active=!active;if(active){if(clock.state.remainingMs===0)clock.reset();clock.start();}else clock.pause();schedule();paint();changed(root,options,snapshot());});
 for(const b of content.querySelectorAll('button'))life.on(b,'click',()=>{clock.duration(Number(b.dataset.duration));paint();changed(root,options,snapshot());});
 const reset=()=>{clearInterval(timer);timer=undefined;active=false;clock.pause();clock.duration(25);clock.reset();paint(true);};reset();return{reset,get state(){return snapshot();},destroy(){clearInterval(timer);life.destroy();disclosure.destroy();}};
}
