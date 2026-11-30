import {frame,surface,button,content,finish} from './shared.mjs';
import {validIndex} from './models.mjs';
export function mount(root,options={}){
 const ui=frame(root,'steps',options),labels=options.labels||['Details','Delivery','Review'];
 const demo=ui.node('div','gn-demo gn-step-demo'),nav=surface(ui,'gn-stepbar');
 nav.setAttribute('role','navigation');nav.setAttribute('aria-label','Setup steps');
 const segments=Array.from({length:2},()=>{const line=ui.node('span','gn-step-connector'),fill=ui.node('i','');line.setAttribute('aria-hidden','true');line.append(fill);nav.append(line);return{line,fill};});
 const buttons=labels.map((name,i)=>{const b=button(ui,name),circle=ui.node('span','gn-step-circle',String(i+1));circle.setAttribute('aria-hidden','true');b.prepend(circle);ui.on(b,'click',()=>set(i));nav.append(b);return b;});
 const panel=surface(ui,'gn-preview'),c=content(ui,panel,'',''),footer=ui.node('div','gn-between');
 const prev=button(ui,'Previous',{graphic:'left'}),next=button(ui,'Next',{graphic:'right'});
 footer.append(prev,next);demo.append(nav,panel,footer);ui.stage.append(demo);let selected=0;
 function measure(){if(!ui.alive)return;segments.forEach(({line},i)=>{const left=buttons[i].offsetLeft+buttons[i].offsetWidth/2+20,right=buttons[i+1].offsetLeft+buttons[i+1].offsetWidth/2-20;line.style.left=left+'px';line.style.width=Math.max(0,right-left)+'px';});}
 const observer=new ResizeObserver(measure);observer.observe(nav);buttons.forEach(b=>observer.observe(b));ui.dispose(()=>observer.disconnect());void ui.doc.fonts.ready.then(measure);
 ui.on(prev,'click',()=>set(selected-1));ui.on(next,'click',()=>set(selected+1));
 function paint(){buttons.forEach((b,i)=>{b.dataset.current=String(i===selected);b.removeAttribute('aria-current');if(i===selected)b.setAttribute('aria-current','step');});segments.forEach(({fill},i)=>{fill.style.transform='scaleX('+(selected>i?1:0)+')';});measure();prev.disabled=selected===0;next.disabled=selected===2;c.strong.textContent=labels[selected];c.p.textContent=['Choose the project name and purpose.','Set where the local draft belongs.','Review your choices before continuing.'][selected];ui.status('Step '+(selected+1)+' of 3 · local preview');}
 function set(i){if(!validIndex(i,3)||i===selected)return false;const direction=i>selected?1:-1;selected=i;paint();ui.reveal(c.wrap,direction);ui.emit({selected,step:labels[selected]});return true;}
 return finish(ui,{state:()=>({selected,step:labels[selected]}),set,reset(){selected=0;paint();}});
}
