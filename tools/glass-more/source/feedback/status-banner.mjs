import {feedback} from './shared.mjs';

export const mount = (root, options = {}) => feedback(root, options, 'feedback-banner', ui => {
  const info = ui.heading('clock','Maintenance at 6 PM','The workspace will be read-only for 15 minutes.');
  const close = ui.iconButton('Dismiss maintenance notice','close');
  info.row.append(close);
  const show = ui.button('Show notice');
  const small = ui.node('div','gfb-notice-face');
  small.append(show);

  const frame = ui.morph([
    {content:info.row,width:296,radius:22},
    {content:small,width:148,radius:26}
  ],'gfb-banner-morph');
  ui.screen.append(frame.shell);

  let shown = true;
  function change(next,target) {
    shown = next;
    frame.show(next ? 0 : 1);
    target.focus({preventScroll:true});
    ui.announce(next ? 'Maintenance at 6 PM. The workspace will be read-only for 15 minutes.' : 'Notice dismissed');
    ui.emit();
  }
  ui.on(close,'click',()=>change(false,show));
  ui.on(show,'click',()=>change(true,close));
  return {state:()=>({shown}),reset(){shown=true;frame.show(0,false)}};
});
