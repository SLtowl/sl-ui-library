import {feedback} from './shared.mjs';
export const mount = (root, options = {}) => feedback(root, options, 'connection-status', ui => {
  const info = ui.heading('wifi','You’re connected','Live updates are available.');
  const change = ui.button('Go offline');
  const actions = ui.node('div','gfb-actions');
  const actionLabel = ui.node('span','gfb-action-label','Go offline');
  change.replaceChildren(actionLabel);
  const chip = ui.node('span','gfb-pill');
  const chipLabel = ui.node('span','gfb-chip-label','Online');
  chip.append(chipLabel);
  chip.style.marginRight = 'auto';
  actions.append(chip,change);
  ui.screen.append(ui.panel(info.row,actions));
  let connected = true;
  function paint(withMotion = false) {
    ui.swapGlyph(info.icon,connected?'wifi':'offline',withMotion);
    ui.swap(info.label,connected?'You’re connected':'You’re offline',withMotion);
    ui.swap(info.note,connected?'Live updates are available.':'Reconnect to resume updates.',withMotion);
    ui.swap(chipLabel,connected?'Online':'Offline',withMotion);
    const action = connected?'Go offline':'Reconnect';
    change.setAttribute('aria-label',action);
    ui.swap(actionLabel,action,withMotion);
  }
  ui.on(change,'click',()=>{
    connected=!connected;
    paint(true);
    ui.announce(connected?'You’re connected':'You’re offline');
    ui.emit();
  });
  return {state:()=>({connected}),reset(){connected=true;paint()}};
});
