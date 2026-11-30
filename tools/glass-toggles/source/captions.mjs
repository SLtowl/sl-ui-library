import {shell,switchControl,setSwitch,lifecycle,announce,changed,panel,segments} from './shared.mjs';
export function mount(root,options={}){
 const life=lifecycle(root);let enabled=false,language='en';
 root.querySelector('.gt-stage').innerHTML=shell(switchControl('Subtitles','subtitles')+'<div class="gt-panel gt-caption-panel" hidden><div class="gt-caption-controls"></div><p class="gt-caption-line"></p></div>','gt-captions');
 const button=root.querySelector('[role=switch]'),content=root.querySelector('.gt-panel'),line=root.querySelector('.gt-caption-line'),disclosure=panel(root,content,life),snapshot=()=>({enabled,language});
 const group=segments(root,{label:'Subtitle language',choices:[{id:'en',label:'English'},{id:'es',label:'Spanish'}],value:language,onChange:next=>{language=next;paint();changed(root,options,snapshot());},life});root.querySelector('.gt-caption-controls').append(group.element);
 function paint(instant=false){setSwitch(button,enabled);group.set(language);line.textContent=language==='en'?'Make room for a good idea.':'Haz espacio para una buena idea.';line.lang=language;disclosure.set(enabled,instant);announce(root,enabled?'Example subtitles · '+(language==='en'?'English':'Spanish'):'Subtitles off · language kept');}
 life.on(button,'click',()=>{enabled=!enabled;paint();changed(root,options,snapshot());});
 const reset=()=>{enabled=false;language='en';paint(true);};reset();return{reset,get state(){return snapshot();},destroy(){life.destroy();disclosure.destroy();}};
}
