import {feedback} from './shared.mjs';
export const mount = (root, options = {}) => feedback(root, options, 'retry-panel', ui => {
  const info=ui.heading('alert','Preview unavailable','Try again to load the sample.');
  info.icon.classList.add('gfb-ring');
  const retry=ui.button('Try again','gfb-primary');
  const actions=ui.node('div','gfb-actions');
  actions.append(retry);
  ui.screen.append(ui.panel(info.row,actions));
  let phase='error', timer;
  const labels={
    error:['alert','Preview unavailable','Try again to load the sample.','Try again'],
    waiting:['sync','Loading preview…','Checking the sample again.','Cancel retry'],
    loaded:['check','Preview ready','The sample is available again.','Show error']
  };
  function transition(next) {
    phase=next;
    paint(true);
    if(next==='loaded') ui.draw(info.icon);
    else ui.effect(info.icon,[{opacity:.35,transform:'scale(.87) rotate(-12deg)'},{opacity:1,transform:'none'}],{duration:280});
    ui.announce(labels[next][1]);
    ui.emit();
  }
  function paint(withMotion=false) {
    const [icon,title,detail,action]=labels[phase];
    ui.glyph(info.icon,icon);
    ui.swap(info.label,title,withMotion);
    ui.swap(info.note,detail,withMotion);
    info.icon.dataset.running=String(phase==='waiting');
    retry.textContent=action;
  }
  ui.on(retry,'click',()=>{
    ui.cancel(timer);
    if(phase==='error'){
      timer=ui.after(750,()=>transition('loaded'));
      transition('waiting');
    }else transition('error');
  });
  return {state:()=>({phase}),reset(){phase='error';paint()}};
});
