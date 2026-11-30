import {feedback} from './shared.mjs';
export const mount = (root, options = {}) => feedback(root, options, 'autosave-status', ui => {
  const draft = ui.heading('file','Meeting notes','Version 1');
  const edit = ui.button('Edit draft');
  draft.row.append(edit);
  const status=ui.node('div','gfb-pill');
  const dot=ui.node('span','gfb-dot'), label=ui.node('span','');
  status.append(dot,label);
  const card=ui.panel(draft.row);
  ui.screen.append(card,status);
  let version=1, phase='saved', debounce, finish;
  const labels={changed:'Unsaved changes',saving:'Saving…',saved:'All changes saved'};
  function paint(withMotion=false){
    ui.swap(draft.note,'Version '+version,withMotion);
    ui.swap(label,labels[phase],withMotion);
    status.dataset.pending=String(phase!=='saved');
  }
  function change(next) {
    phase=next;
    paint(true);
    if(next==='saved') ui.effect(dot,[{transform:'scale(.7)'},{transform:'scale(1.35)',offset:.55},{transform:'none'}],{duration:315});
    ui.announce(labels[phase]);
    ui.emit();
  }
  ui.on(edit,'click',()=>{
    ui.cancel(debounce);
    ui.cancel(finish);
    version++;
    debounce=ui.after(370,()=>{
      finish=ui.after(600,()=>change('saved'));
      change('saving');
    });
    change('changed');
  });
  return {state:()=>({phase,version}),reset(){version=1;phase='saved';paint()}};
});
