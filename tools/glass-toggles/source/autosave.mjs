import {shell,switchControl,setSwitch,lifecycle,announce,changed} from './shared.mjs';import {draftModel} from './models.mjs';
export function mount(root,options={}){
 const life=lifecycle(root);let model;
 root.querySelector('.gt-stage').innerHTML=shell(switchControl('Auto-save','file')+'<div class="gt-draft"><label>Example draft<input aria-label="Example draft" type="text" maxlength="200" spellcheck="false" autocomplete="off"></label></div>','gt-autosave');
 const button=root.querySelector('[role=switch]'),input=root.querySelector('input');
 function paint(){const s=model.state;setSwitch(button,s.enabled);announce(root,s.dirty?'Unsaved changes · kept in this preview':s.enabled?'Saved in memory · revision '+s.revision:'Auto-save off · last saved draft kept');}
 const emit=()=>changed(root,options,model.state);
 life.on(input,'input',()=>{model.edit(input.value);paint();emit();});life.on(button,'click',()=>{model.enable(!model.state.enabled);paint();emit();});
 const reset=()=>{model=draftModel(options.text??'A little room for a good idea.');input.value=model.state.draft;paint();};reset();return{reset,get state(){return model.state;},destroy(){life.destroy();}};
}
