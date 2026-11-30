import {shell,switchControl,setSwitch,lifecycle,announce,changed} from './shared.mjs';
export function mount(root,options={}){
 const life=lifecycle(root);root.querySelector('.gt-stage').innerHTML=shell(switchControl('Wi-Fi','wifi'),'gt-wifi');const button=root.querySelector('[role=switch]');let enabled=false;
 function paint(){setSwitch(button,enabled);announce(root,enabled?'Wi-Fi on · preview only':'Wi-Fi off · preview only');}
 life.on(button,'click',()=>{enabled=!enabled;paint();changed(root,options,{enabled});});
 const reset=()=>{enabled=!!options.initial;paint();};reset();return{reset,get state(){return{enabled};},destroy(){life.destroy();}};
}
