import {frame,text,range} from './shared.mjs';
import {timeLabel} from './models.mjs';

const heights=[12,20,30,18,38,48,28,16,36,54,42,22,32,50,60,40,24,44,32,18,30,48,38,22,54,64,44,28,40,56,34,20,30,46,32,18,26,40,28,14];
const glyph='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="gp-play-symbol" d="m9 6 9 6-9 6Z"/><path class="gp-pause-symbol" d="M9 6v12M16 6v12"/></svg>';

export function mount(root,options={}){
 const duration=options.duration??84,initial=options.initial??Math.min(14,duration);
 if(!Number.isFinite(duration)||duration<.01)throw new RangeError('Duration must be at least0.01 seconds.');
 if(!Number.isFinite(initial))throw new TypeError('Initial time must be finite.');
 if(options.onChange!==undefined&&typeof options.onChange!=='function')throw new TypeError('onChange must be a function.');
 const ui=frame(root,'playback'),win=root.ownerDocument.defaultView,doc=root.ownerDocument,calm=win.matchMedia('(prefers-reduced-motion: reduce)');
 const initialTime=Math.max(0,Math.min(duration,initial));let time=initialTime,playing=false,raf=0,last=0,seeking,hover,paintAt=0,visuals=[];
 const snapshot=()=>({time:Number(time.toFixed(2)),duration,playing});
 const emit=reason=>{const state=snapshot();options.onChange?.(structuredClone(state));root.dispatchEvent(new CustomEvent('sl-playback-change',{bubbles:true,composed:true,detail:{...state,reason}}));};
 const control=range(ui,{label:'Playback position',min:0,max:duration,step:.01,value:time,format:value=>timeLabel(value)+' of '+timeLabel(duration),onInput:value=>seek(value)});
 const wave=text(ui,'div','gp-wave',''),base=text(ui,'div','gp-wave-bars',''),played=text(ui,'div','gp-wave-bars gp-played',''),progress=text(ui,'div','gp-progress',''),bars=[];
 wave.setAttribute('aria-hidden','true');
 // Keep stems legible at component widths; reduce their count instead of crushing them.
 function fitWave(){
  const count=Math.max(2,Math.min(heights.length,Math.floor((wave.clientWidth+2)/5)));
  if(bars[0]?.length===count)return;
  bars.length=0;
  for(const layer of[base,played]){
   layer.replaceChildren();const group=[];
   for(let i=0;i<count;i++){const height=heights[Math.round(i*(heights.length-1)/(count-1))],bar=text(ui,'i','','');bar.style.setProperty('--rest',String((10+height*.32)/24));layer.append(bar);group.push(bar);}bars.push(group);
  }
  wavePaint();
 }
 progress.append(played);wave.append(base,progress);control.element.prepend(wave);
 const row=text(ui,'div','gp-row',''),button=text(ui,'button','gp-play',''),clock=text(ui,'div','gp-clock',''),elapsed=text(ui,'span','gp-elapsed',''),total=text(ui,'span','gp-total',timeLabel(duration)),tip=text(ui,'span','gp-tip',''),markerLayer=text(ui,'span','gp-marker','');
 markerLayer.setAttribute('aria-hidden','true');markerLayer.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect y="24" width="4" height="32" rx="2" fill="white" stroke="rgba(30,40,65,.18)" stroke-width="1"/></svg>';const marker=markerLayer.querySelector('rect');
 clock.setAttribute('aria-hidden','true');tip.setAttribute('aria-hidden','true');clock.append(elapsed,total);control.element.append(markerLayer,tip);button.type='button';button.innerHTML=glyph;button.setAttribute('aria-label','Play preview');
 const label=text(ui,'span','gp-sr',options.title??'Playback');row.append(label,button,control.element,clock);ui.body.append(row);
 function wavePaint(){
  const focus=hover??(playing?control.value/duration:undefined),active=focus!==undefined&&!calm.matches;
  for(let i=0;i<(bars[0]?.length||0);i++){const distance=i/(bars[0].length-1)-(focus??0),lift=active?Math.exp(-distance*distance/.011)*1.15:0;for(const group of bars)group[i].style.setProperty('--lift',String(lift));}
  const p=seeking!==undefined?control.value/duration:hover??control.value/duration;
  tip.style.left=`calc(${p*100}% + ${14-28*p}px)`;tip.textContent=timeLabel(p*duration);
  control.element.dataset.preview=String(hover!==undefined||seeking!==undefined);
 }

 function paint(){
  control.set(time);const p=control.value/duration;progress.style.right=(100-p*100)+'%';
  marker.style.x=`calc(${p*100}% + ${12-28*p}px)`;
  elapsed.textContent=timeLabel(control.value);
  root.dataset.playing=String(playing);button.setAttribute('aria-label',playing?'Pause preview':'Play preview');
  wavePaint();paintAt=win.performance.now();
 }
 const leaveClock=()=>{delete root.dataset.clock;};
 // Keep clock mode on pause for an exact freeze; user seek/reset restores seek easing.
 const cancel=()=>{win.cancelAnimationFrame(raf);raf=0;if(visuals.length&&ui.alive)paint();for(const animation of visuals)animation.cancel();visuals=[];};
 const syncTime=()=>{if(playing&&seeking===undefined){const now=win.performance.now();time=Math.min(duration,time+Math.max(0,now-last)/1000);last=now;}};
 const schedule=()=>{if(ui.alive&&playing&&seeking===undefined&&!raf){
  last=win.performance.now();root.dataset.clock='true';paint();
  const p=time/duration,timing={duration:Math.max(1,(duration-time)*1000),easing:'linear',fill:'both'};
  // One shared timeline for continuous playback; never restart a seek transition per frame.
  visuals=[marker.animate([{x:`calc(${p*100}% + ${12-28*p}px)`},{x:'calc(100% - 16px)'}],timing),progress.animate([{right:(100-p*100)+'%'},{right:'0%'}],timing)];
  for(const animation of visuals)animation.startTime=last;
  raf=win.requestAnimationFrame(tick);
 }};
 function seek(value,notify=true){
  cancel();leaveClock();time=value;last=win.performance.now();if(time>=duration)playing=false;paint();schedule();if(notify)emit('seek');
 }
 function tick(now){
  raf=0;if(!ui.alive||!playing||seeking!==undefined)return;
  time=Math.min(duration,time+Math.max(0,now-last)/1000);last=now;
  if(time>=duration){playing=false;cancel();paint();ui.status('Preview finished');emit('ended');return;}
  // Native/readout and waveform updates need no per-frame layout writes.
  if(now-paintAt>=80)paint();raf=win.requestAnimationFrame(tick);
 }
 function setPlaying(value){
  if(!ui.alive)return;syncTime();cancel();playing=!!value;
  if(playing&&time>=duration)time=0;
  paint();schedule();
 }
 function finishSeek(event){if(seeking===undefined||(event?.pointerId!==undefined&&event.pointerId!==seeking))return;seeking=undefined;wavePaint();schedule();}
 ui.on(button,'click',()=>{setPlaying(!playing);ui.status(playing?'Silent preview playing':'Preview paused');emit('toggle');});
 ui.on(control.input,'keydown',event=>{
  const directions={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageDown:-10,PageUp:10};
  if(event.key in directions||event.key==='Home'||event.key==='End'){hover=undefined;wavePaint();}
  if(!(event.key in directions))return;event.preventDefault();
  const delta=directions[event.key]*(event.shiftKey&&event.key.startsWith('Arrow')?10:1);
  seek(Math.max(0,Math.min(duration,time+delta)));
 });
 const pointerRatio=x=>{const r=control.element.getBoundingClientRect();return Math.max(0,Math.min(1,(x-r.left-14)/Math.max(1,r.width-28)));};
 ui.on(control.input,'pointerdown',event=>{if(seeking!==undefined||event.button>0)return;syncTime();cancel();leaveClock();seeking=event.pointerId;hover=pointerRatio(event.clientX);wavePaint();});
 ui.on(control.input,'pointermove',event=>{hover=pointerRatio(event.clientX);wavePaint();});
 ui.on(control.input,'pointerleave',()=>{hover=undefined;wavePaint();});
 ui.on(control.input,'focus',()=>{control.element.dataset.focus='true';});
 ui.on(control.input,'blur',()=>{delete control.element.dataset.focus;});
 ui.on(calm,'change',wavePaint);
 ui.on(doc,'pointerup',finishSeek,{capture:true});ui.on(doc,'pointercancel',finishSeek,{capture:true});
 ui.on(win,'blur',()=>{seeking=undefined;hover=undefined;setPlaying(false);});
 ui.on(doc,'visibilitychange',()=>{if(doc.hidden){seeking=undefined;setPlaying(false);}});
 ui.dispose(()=>{cancel();seeking=undefined;hover=undefined;delete root.dataset.playing;delete root.dataset.clock;});
 const waveSize=new win.ResizeObserver(fitWave);waveSize.observe(wave);ui.dispose(()=>waveSize.disconnect());
 fitWave();ui.status('Silent local preview');paint();
 return{
  get state(){return structuredClone(snapshot());},
  set(value){if(!ui.alive)return;if(!Number.isFinite(value))throw new TypeError('Time must be finite.');seek(Math.max(0,Math.min(duration,value)),false);},
  setPlaying,
  reset(){if(!ui.alive)return;cancel();leaveClock();playing=false;seeking=undefined;hover=undefined;time=initialTime;paint();ui.status('Silent local preview');},
  destroy(){ui.destroy();}
 };
}
