import {feedback} from './shared.mjs';
export const mount = (root, options = {}) => feedback(root, options, 'skeleton-loading', ui => {
  const body=ui.heading('image','Weekly summary','Three updates ready to review');
  const skeleton=ui.node('div','gfb-skeleton');
  const lines=ui.node('div','gfb-copy');
  lines.append(ui.node('span',''),ui.node('span',''),ui.node('small','gfb-loading-label','Loading summary…'));
  const indicator=ui.node('span','gfb-loading-mark');
  indicator.append(ui.node('i','gfb-loading-spinner'));
  skeleton.append(indicator,lines);
  skeleton.setAttribute('aria-hidden','true');
  const slot=ui.node('div','gfb-slot');
  slot.append(body.row,skeleton);
  const reload=ui.button('Reload summary');
  const action=ui.node('div','gfb-actions');
  action.append(reload);
  ui.screen.append(ui.panel(slot,action));
  let loading=false, runs=0;
  function paint(withMotion=false){
    const incoming=loading?skeleton:body.row;
    const outgoing=loading?body.row:skeleton;
    ui.stop(incoming);
    ui.stop(outgoing);
    incoming.hidden=false;
    outgoing.hidden=!withMotion||ui.reduced.matches;
    body.row.setAttribute('aria-hidden',String(loading));
    slot.setAttribute('aria-busy',String(loading));
    reload.textContent=loading?'Cancel reload':'Reload summary';
    if(outgoing.hidden)return;
    ui.effect(outgoing,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-4px)'}],{duration:135},
      ()=>{outgoing.hidden=true});
    ui.effect(incoming,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:270,delay:75});
  }
  let timer;
  ui.on(reload,'click',()=>{
    ui.cancel(timer);
    loading=!loading;
    paint(true);
    ui.announce(loading?'Loading summary':'Reload cancelled');
    if(loading) timer=ui.after(950,()=>{
      loading=false;
      runs++;
      paint(true);
      ui.announce('Summary loaded');
      ui.emit();
    });
    ui.emit();
  });
  return {state:()=>({loading,runs}),reset(){loading=false;runs=0;paint()}};
});
