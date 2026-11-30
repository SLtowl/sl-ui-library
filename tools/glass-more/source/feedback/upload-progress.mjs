import {feedback} from './shared.mjs';
export const mount = (root, options = {}) => feedback(root, options, 'upload-progress', ui => {
  const file = ui.heading('upload','Design-assets.zip','2.4 MB · sample file');
  const meter = ui.node('div','gfb-meter');
  meter.setAttribute('role','progressbar');
  meter.setAttribute('aria-label','Upload progress');
  meter.setAttribute('aria-valuemin','0');
  meter.setAttribute('aria-valuemax','100');
  const fill=ui.node('span','');
  meter.append(fill);
  const line=ui.node('div','gfb-percent');
  const label=ui.node('span',''), percent=ui.node('span','');
  line.append(label,percent);
  const control=ui.button('Start upload','gfb-primary');
  const actions=ui.node('div','gfb-actions');
  actions.append(control);
  ui.screen.append(ui.panel(file.row,line,meter,actions));
  let phase='ready', progress=0, timer;
  const stepTime=135;
  const duration=stepTime*13;

  function paint(withMotion=false) {
    const names={ready:'Ready',uploading:'Uploading…',complete:'Upload complete',cancelled:'Upload cancelled'};
    label.textContent=names[phase];
    control.textContent=phase==='uploading'?'Cancel upload':phase==='complete'?'Upload again':phase==='cancelled'?'Restart upload':'Start upload';
    percent.textContent=progress+'%';
    meter.style.setProperty('--gfb-progress',String(progress/100));
    meter.setAttribute('aria-valuenow',String(progress));
    meter.dataset.running=String(phase==='uploading');
    ui.swapGlyph(file.icon,phase==='complete'?'check':'upload',withMotion);
  }
  function step() {
    progress=Math.min(100,progress+8);
    if(progress===100) phase='complete';
    else timer=ui.after(stepTime,step);
    paint(phase==='complete');
    if(phase==='complete'){
      ui.announce('Upload complete');
      ui.emit();
    }
  }
  ui.on(control,'click',()=>{
    ui.cancel(timer);
    const cancelling=phase==='uploading';
    const from=cancelling?getComputedStyle(fill).transform:'scaleX(0)';
    phase=cancelling?'cancelled':'uploading';
    progress=0;
    paint(true);
    if(cancelling){
      ui.effect(fill,[{transform:from},{transform:'scaleX(0)'}],{duration:290});
    }else{
      ui.effect(fill,[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration,easing:'linear'});
      timer=ui.after(stepTime,step);
    }
    ui.announce(label.textContent);
    ui.emit();
  });
  return {state:()=>({phase,progress}),reset(){phase='ready';progress=0;paint()}};
});
