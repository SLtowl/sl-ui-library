import {feedback} from './shared.mjs';

export const mount = (root, options = {}) => feedback(root, options, 'empty-state', ui => {
  const prompt = ui.node('div','gfb-copy');
  prompt.append(ui.node('strong','gfb-heading','No saved views'),
    ui.node('span','gfb-secondary','Add a view to find it here later.'));
  const add = ui.button('Add view','gfb-primary');
  const empty = ui.node('div','gfb-empty-face');
  empty.append(ui.badge('tray'),prompt,add);

  const overview = ui.heading('file','Overview','Saved view');
  const remove = ui.iconButton('Remove saved view','close');
  overview.row.append(remove);

  const frame = ui.morph([
    {content:empty,width:296,radius:24},
    {content:overview.row,width:242,radius:20}
  ],'gfb-empty-morph');
  ui.screen.append(frame.shell);

  let saved = false;
  function change(next, target) {
    saved = next;
    frame.show(next ? 1 : 0);
    target.focus({preventScroll:true});
    ui.announce(next ? 'Overview view added' : 'No saved views');
    ui.emit();
  }

  ui.on(add,'click',()=>change(true,remove));
  ui.on(remove,'click',()=>change(false,add));
  return {state:()=>({saved}),reset(){saved=false;frame.show(0,false)}};
});
