import {feedback} from './shared.mjs';
export const mount = (root, options = {}) => feedback(root, options, 'inline-validation', ui => {
  const label = ui.node('label','gfb-field-label');
  const input = ui.node('input','gfb-field');
  input.type = 'text';
  input.placeholder = 'e.g. Website launch';
  input.maxLength = 40;
  input.autocomplete = 'off';
  label.append(ui.node('span','', 'Project name'),input);
  const message = ui.node('div','gfb-message');
  const id = 'gfb-validation-' + (++serial);
  message.id = id;
  input.setAttribute('aria-describedby',id);
  const sign = ui.node('span','gfb-icon');
  const copy = ui.node('span','');
  message.append(sign,copy);
  const validate = ui.button('Check name','gfb-primary');
  const actions = ui.node('div','gfb-actions');
  actions.append(validate);
  const form = ui.panel(label,message,actions);
  ui.screen.append(form);
  let phase = 'idle';

  function paint(withMotion = false) {
    const invalid = phase === 'invalid';
    sign.dataset.empty = String(phase === 'idle');
    ui.glyph(sign, invalid ? 'alert' : 'check');
    input.setAttribute('aria-invalid',String(invalid));
    ui.swap(copy, invalid ? 'Enter at least three characters.' : phase === 'valid' ? 'Looks good' : 'Use at least three characters.', withMotion);
  }
  function check() {
    if (input.disabled) return;
    phase = input.value.trim().length >= 3 ? 'valid' : 'invalid';
    paint(true);
    if (phase === 'valid') ui.draw(sign);
    else ui.effect(sign,[{transform:'translateX(-4px)'},{transform:'translateX(2px)'},{transform:'none'}],{duration:260});
    ui.announce(phase === 'valid' ? 'Looks good' : 'Enter at least three characters.');
    ui.emit();
  }
  ui.on(validate,'click',check);
  ui.on(input,'keydown',event=>{if(event.key==='Enter'&&!event.isComposing){event.preventDefault();check()}});
  ui.on(input,'input',()=>{if(phase!=='idle'){phase='idle';paint()}});
  return {state:()=>({phase,name:input.value}),reset(){phase='idle';input.value='';paint()},disabled(value){input.disabled=value}};
});
let serial = 0;
