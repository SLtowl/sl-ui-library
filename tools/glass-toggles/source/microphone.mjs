import {shell,icon,setSwitch,lifecycle,announce,changed} from './shared.mjs';
export function mount(root,options={}){
 const life=lifecycle(root);let enabled=false;
 root.querySelector('.gt-stage').innerHTML=shell('<button class="gt-mic-button" type="button" role="switch" aria-label="Microphone" aria-checked="false"><span class="gt-icon-bead">'+icon('mic')+'</span><span class="gt-mic-text">Muted</span><span class="gt-bars" aria-hidden="true"><i style="--bar:8px"></i><i style="--bar:16px"></i><i style="--bar:22px"></i><i style="--bar:12px"></i><i style="--bar:6px"></i></span></button>','gt-microphone');
 const button=root.querySelector('button'),text=root.querySelector('.gt-mic-text');function paint(){setSwitch(button,enabled);text.textContent=enabled?'Mic on':'Muted';announce(root,'Local demo · no microphone access');}
 life.on(button,'click',()=>{enabled=!enabled;paint();changed(root,options,{enabled});});const reset=()=>{enabled=!!options.initial;paint();};reset();return{reset,get state(){return{enabled};},destroy(){life.destroy();}};
}
