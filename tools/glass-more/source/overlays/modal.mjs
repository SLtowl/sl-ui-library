import {frame, header, button, field, finish, icon} from './shared.mjs';
import {validText} from './models.mjs';

export function mount(root, options = {}) {
  if (options.initialName !== undefined && !validText(options.initialName)) {
    throw TypeError('initialName must be a non-empty string of at most64 characters.');
  }

  const ui = frame(root, 'modal', options, {
    label: 'New project', title: 'New project', graphic: 'plus', morph: true, manualTrigger: true
  });
  header(ui, 'New project');
  const fieldGroup = field(ui, 'Project name', {placeholder: 'Website launch'});
  const actions = ui.node('div', 'go-actions');
  const cancel = button(ui, 'Cancel');
  const create = button(ui, 'Create', {cls: 'dark'});
  ui.inner.append(fieldGroup.label, actions);
  actions.append(cancel, create);

  let name = options.initialName || 'Untitled project';
  let count = 0;
  let phase = 'idle';
  let phaseTimer;

  const content = ui.trigger.querySelector('.go-launch-content');
  const label = content.querySelector('.go-label');
  const graphic = content.querySelector('.go-icon');
  const caption = ui.launches.querySelector('.go-feedback-caption');
  // Reserve room for the confirmation so the glass has the same landing width throughout.
  ui.trigger.style.inlineSize = 'min(184px, 100%)';

  function setPhase(next, text, glyph) {
    phase = next;
    label.textContent = text;
    graphic.innerHTML = icon(glyph);
    if (next === 'creating') ui.trigger.setAttribute('aria-disabled', 'true');
    else ui.trigger.removeAttribute('aria-disabled');
  }

  function clearResult() {
    ui.clearTimer(phaseTimer);
    setPhase('idle', 'New project', 'plus');
    caption.hidden = true;
    caption.textContent = '';
  }

  function showCreated() {
    ui.clearTimer(phaseTimer);
    setPhase('created', 'Project created', 'check');
    caption.textContent = name;
    caption.hidden = false;
    paint();
    ui.reveal(content, 4, 240);
    ui.reveal(caption, 4, 240);
    phaseTimer = ui.timer(() => {
      clearResult();
      ui.reveal(content, 3, 220);
    }, 2300);
  }

  function paint() {
    create.disabled = !validText(fieldGroup.input.value);
    const status = count === 1 ? 'Project created in this preview' : count + ' projects created in this preview';
    ui.status(count ? status : 'Create a project · local example');
  }

  function commit() {
    if (!ui.open || !validText(fieldGroup.input.value)) return;
    const calm = ui.media.matches;
    name = fieldGroup.input.value;
    count++;
    if (!calm) setPhase('creating', 'Creating…', 'clock');
    ui.setOpen(false, {notify: false});
    if (calm) showCreated();
    else phaseTimer = ui.timer(showCreated, 650);
    ui.emit();
  }

  ui.beforeOpen = () => {
    clearResult();
    fieldGroup.input.value = '';
  };
  ui.on(ui.trigger, 'click', () => {
    if (phase !== 'creating') ui.setOpen(true);
  });
  ui.on(ui.media, 'change', () => {
    if (ui.media.matches && phase === 'creating') showCreated();
  });
  ui.initialFocus = () => fieldGroup.input;
  ui.on(fieldGroup.input, 'input', paint);
  ui.on(cancel, 'click', () => ui.setOpen(false));
  ui.on(create, 'click', commit);
  ui.on(fieldGroup.input, 'keydown', event => {
    if (event.key !== 'Enter' || event.isComposing) return;
    event.preventDefault();
    commit();
  });

  return finish(ui, {
    read: () => ({name, count, draft: fieldGroup.input.value}),
    paint,
    reset() {
      clearResult();
      name = options.initialName || 'Untitled project';
      count = 0;
      fieldGroup.input.value = '';
    },
    validate: validText,
    write(value) {
      name = value;
      fieldGroup.input.value = value;
    }
  });
}
