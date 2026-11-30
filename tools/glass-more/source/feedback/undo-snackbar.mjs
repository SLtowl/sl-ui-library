import {feedback} from './shared.mjs';

export const mount = (root, options = {}) => feedback(root, options, 'undo-snackbar', ui => {
  const file = ui.heading('file','Moodboard.pdf','Saved file');
  const remove = ui.button('Remove');
  file.row.append(remove);

  const removedFile = ui.heading('tray','File removed','Moodboard.pdf');
  const restore = ui.button('Undo');
  removedFile.row.classList.add('gfb-undo-face');
  removedFile.row.append(restore);

  const frame = ui.morph([
    {content:file.row,width:296,radius:23},
    {content:removedFile.row,width:244,radius:30}
  ],'gfb-undo-morph');
  ui.screen.append(frame.shell);

  let removed = false;
  function change(next, target) {
    removed = next;
    frame.show(next ? 1 : 0);
    target.focus({preventScroll:true});
    ui.announce(next ? 'File removed. Undo available.' : 'File restored');
    ui.emit();
  }

  ui.on(remove,'click',()=>change(true,restore));
  ui.on(restore,'click',()=>change(false,remove));
  return {state:()=>({removed}),reset(){removed=false;frame.show(0,false)}};
});
