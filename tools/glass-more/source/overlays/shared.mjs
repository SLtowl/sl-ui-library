import{clamp}from'./models.mjs';
const mounted=new WeakMap();let serial=0;
const paths={plus:'<path d="M12 5v14M5 12h14"/>',file:'<path d="M6 3h8l4 4v14H6Z M14 3v5h4M9 12h6M9 16h4"/>',folder:'<path d="M3 7V5h7l3 3h8v12H3Z"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',archive:'<rect x="3" y="3" width="18" height="4" rx="1.5"/><path d="M5 7v14h14V7M9 12h6"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',edit:'<path d="m14 4 6 6M4 20l4-1L21 6l-4-4L4 15Z"/>',flag:'<path d="M5 21V3m0 1c4-4 10 4 14 0v9c-4 4-10-4-14 0"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',check:'<path d="m5 12 4.5 4.5L19 7"/>',left:'<path d="m14 5-7 7 7 7"/>',right:'<path d="m10 5 7 7-7 7"/>',undo:'<path d="M4 10h10a6 6 0 0 1 0 12M4 10l5-5M4 10l5 5"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>'};
export const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]||paths.file}</svg>`;
export const active=root=>{let a=root.getRootNode().activeElement;while(a?.shadowRoot?.activeElement)a=a.shadowRoot.activeElement;return a;};
export function frame(root,kind,options={},config={}){
 if(options.onChange!==undefined&&typeof options.onChange!=='function')throw TypeError('onChange must be a function.');
 if(options.disabled!==undefined&&typeof options.disabled!=='boolean')throw TypeError('disabled must be boolean.');
 mounted.get(root)?.destroy();const doc=root.ownerDocument,win=doc.defaultView,stage=root.querySelector('.go-stage');if(!stage)throw Error('Overlay stage is missing.');stage.replaceChildren();stage.tabIndex=-1;
 const abort=new AbortController(),media=win.matchMedia('(prefers-reduced-motion: reduce)'),animations=new Set(),timers=new Set(),disposers=[];let alive=true,isOpen=false,disabled=!!options.disabled,version=0,anchorBusy=false,feedbackTimer,feedbackRestore;
 const node=(tag,cls,text='')=>{const e=doc.createElement(tag);e.className=cls;e.textContent=text;return e;},on=(el,type,fn,extra={})=>el.addEventListener(type,fn,{...extra,signal:abort.signal});
 const space=node('div','go-workspace go-kind-'+kind),context=node('div','go-context'),trigger=node('button','go-launch gl'),triggerContent=node('span','go-launch-content'),graphic=node('span','go-icon');trigger.type='button';graphic.innerHTML=icon(config.graphic||'file');triggerContent.append(graphic,node('span','go-label',config.label||'Open preview'));trigger.append(node('span','lit'),triggerContent);trigger.disabled=disabled;const launches=node('div','go-launches');launches.append(trigger);context.append(launches);const feedbackCaption=node('p','go-feedback-caption');feedbackCaption.hidden=true;launches.append(feedbackCaption);
 const layer=node('div','go-layer'),backdrop=node('div','go-backdrop'),panel=node('section','go-panel go-shell gl '+(config.panelClass||'')),inner=node('div','go-panel-content');panel.id='go-'+(++serial);panel.tabIndex=-1;panel.setAttribute('role',config.tooltip?'tooltip':'dialog');if(!config.tooltip)panel.setAttribute('aria-label',config.title||config.label||'Local overlay');if(config.modal!==false&&!config.tooltip)panel.setAttribute('aria-modal','true');trigger.setAttribute('aria-controls',panel.id);trigger.setAttribute('aria-expanded','false');if(!config.tooltip)trigger.setAttribute('aria-haspopup','dialog');panel.append(node('span','lit'),inner);layer.append(backdrop,panel);layer.hidden=true;layer.inert=true;layer.setAttribute('aria-hidden','true');space.append(context,layer);stage.append(space);if(config.anchored)space.dataset.anchored='true';
 const ui={root,stage,space,context,launches,trigger,layer,backdrop,panel,inner,doc,win,media,options,node,on,id:panel.id,restoring:false,get alive(){return alive},get open(){return isOpen},get disabled(){return disabled},get state(){return{kind,open:isOpen,disabled,...(ui.read?.()||{})}},read:()=>({}),beforeOpen:()=>{},afterClose:()=>{},paint:()=>{},position:null,initialFocus:()=>inner.querySelector('input:not(:disabled),textarea:not(:disabled),button:not(:disabled),[tabindex="0"]')||panel,
  status(text){const e=root.querySelector('.go-status');if(e&&e.textContent!==text){const prior=e.textContent;e.textContent=text;if(prior)ui.reveal(e,3,220)}},emit(){if(!alive)return;const detail=structuredClone(ui.state);options.onChange?.(structuredClone(detail));root.dispatchEvent(new CustomEvent('sl-overlay-change',{bubbles:true,composed:true,detail}));},timer(fn,delay){const id=win.setTimeout(()=>{timers.delete(id);if(alive)fn()},delay);timers.add(id);return id;},clearTimer(id){win.clearTimeout(id);timers.delete(id)},dispose(fn){disposers.push(fn)},
  animate(e,frames,duration=280,delay=0){const running=e.getAnimations();if(running.length){const current=win.getComputedStyle(e),first={...frames[0]};if('opacity'in first)first.opacity=Number(current.opacity);if('transform'in first)first.transform=current.transform;frames=[first,...frames.slice(1)]}for(const a of running){a.cancel();animations.delete(a)}if(media.matches||ui.restoring)return null;const a=e.animate(frames,{duration,delay,fill:'backwards',easing:'cubic-bezier(.3,.7,.2,1)'});animations.add(a);a.onfinish=()=>animations.delete(a);return a;},
  reveal(e,shift=7,duration=320,delay=0){return ui.animate(e,[{opacity:0,transform:`translateY(${shift}px)`},{opacity:1,transform:'none'}],duration,delay)},
  clearFeedback(){ui.clearTimer(feedbackTimer);feedbackRestore?.();feedbackRestore=null;feedbackCaption.hidden=true;feedbackCaption.textContent='';space.dataset.feedback='false';},
  feedback(text,{target=trigger,caption='',changeLabel=true}={}){if(!alive)return;ui.clearFeedback();const content=target.querySelector('.go-launch-content'),label=content.querySelector('.go-label'),graphic=content.querySelector('.go-icon'),original={text:label.textContent,icon:graphic.innerHTML,min:target.style.minWidth},restore=()=>{label.textContent=original.text;graphic.innerHTML=original.icon;target.style.minWidth=original.min};feedbackRestore=restore;const begin=()=>{if(!alive||isOpen)return;feedbackRestore=restore;target.style.minWidth='min('+win.getComputedStyle(target).width+',100%)';if(changeLabel){label.textContent=text;graphic.innerHTML=icon('check')}feedbackCaption.textContent=caption;feedbackCaption.hidden=!caption;space.dataset.feedback='true';const closing=!layer.hidden&&!media.matches,delay=closing?(config.morph?215:70):0;if(!config.morph||!closing){if(Number(win.getComputedStyle(content).opacity)<.001)for(const a of content.getAnimations()){a.cancel();animations.delete(a)}ui.reveal(content,8,310,delay);}if(caption)ui.reveal(feedbackCaption,5,300,delay);if(changeLabel){const path=graphic.querySelector('path');if(path)ui.animate(path,[{strokeDasharray:'24',strokeDashoffset:24},{strokeDasharray:'24',strokeDashoffset:0}],380,delay)}feedbackTimer=ui.timer(()=>{feedbackRestore?.();feedbackRestore=null;space.dataset.feedback='false';ui.reveal(content,4,280)},1400);};begin();},
  setOpen(next,{notify=true,focus=true,restore=true,immediate=false}={}){if(!alive||typeof next!=='boolean'||next&&disabled||next===isOpen)return false;const wasHidden=layer.hidden,from=wasHidden?0:Number(win.getComputedStyle(layer).opacity),launchFrom=Number(win.getComputedStyle(launches).opacity),innerComputed=win.getComputedStyle(inner),innerStyle={opacity:innerComputed.opacity,transform:innerComputed.transform},contents=[...launches.querySelectorAll('.go-launch-content')].map(e=>{const style=win.getComputedStyle(e);return{e,opacity:Number(style.opacity),transform:style.transform}}),hadFocus=panel.contains(active(root)),customSnapshot=ui.motionSnapshot?.();ui.stopMotion();isOpen=next;const revision=++version;space.dataset.open=String(next);trigger.setAttribute('aria-expanded',String(next));if(config.tooltip){if(next)trigger.setAttribute('aria-describedby',panel.id);else trigger.removeAttribute('aria-describedby');}layer.hidden=false;space.dataset.overlayPresent='true';layer.inert=!next;layer.setAttribute('aria-hidden',String(!next));if(config.modal!==false&&!config.tooltip)context.inert=next;
   if(next){ui.clearFeedback();ui.beforeOpen();ui.paint();ui.place();}else ui.afterClose();
   const swap=!config.anchored;layer.style.opacity=next?'1':'0';launches.style.opacity=swap&&next?'0':'1';inner.style.transform='none';inner.style.opacity=next?'1':'0';for(const c of contents){c.e.style.opacity=swap&&next?'0':'1';c.e.style.transform='none'}const settle=()=>{if(!alive||version!==revision)return;layer.hidden=!isOpen;space.dataset.overlayPresent=String(isOpen);if(!isOpen)context.inert=false;};
   if(ui.transition){ui.transition({next,immediate,settle,wasHidden,customSnapshot,innerStyle,contents});}else if(media.matches||immediate){settle()}else{const a=ui.animate(layer,[{opacity:from},{opacity:next?1:0}],300);if(a)a.onfinish=()=>{animations.delete(a);settle()};if(swap){ui.animate(launches,[{opacity:launchFrom},{opacity:next?0:1}],300);for(const c of contents)ui.animate(c.e,[{opacity:c.opacity,transform:c.transform},{opacity:next?0:1,transform:'none'}],next?110:260,next?0:65)}const shift=config.direction==='right'?'translateX(18px)':config.direction==='bottom'?'translateY(18px)':'translateY(10px)';ui.animate(inner,[{opacity:wasHidden&&next?0:Number(innerStyle.opacity),transform:wasHidden&&next?shift:innerStyle.transform},{opacity:next?1:0,transform:next?'none':shift}],next?280:130,next&&wasHidden?65:0);}
   if(next&&focus&&!config.tooltip){ui.initialFocus()?.focus({preventScroll:true});}else if(!next&&restore&&hadFocus){if(trigger.isConnected&&!trigger.disabled)trigger.focus({preventScroll:true});else stage.focus({preventScroll:true});}if(notify)ui.emit();return true;},
  place(){if(!alive||!isOpen||anchorBusy)return;anchorBusy=true;try{if(ui.position){ui.position();return}if(!config.anchored)return;const w=space.getBoundingClientRect(),b=trigger.getBoundingClientRect(),sx=w.width/space.clientWidth||1,sy=w.height/space.clientHeight||1,width=panel.offsetWidth,height=panel.scrollHeight,x=(b.left-w.left)/sx+(b.width/sx-width)/2,y=(b.top-w.top)/sy,above=y-8,below=space.clientHeight-y-b.height/sy-8;const topPreferred=config.prefer==='above';const topSide=topPreferred?above>=height||above>below:below<height&&above>below;const room=Math.max(28,topSide?above:below);panel.style.maxHeight=Math.floor(room)+'px';const h=Math.min(height,room);panel.style.left=Math.round(clamp(x,0,space.clientWidth-width))+'px';panel.style.top=Math.round(clamp(topSide?y-8-h:y+b.height/sy+8,0,space.clientHeight-h))+'px';panel.dataset.side=topSide?'above':'below';}finally{anchorBusy=false}},
  setDisabled(value){disabled=value;trigger.disabled=value;if(value&&isOpen)ui.setOpen(false,{notify:false,immediate:true});},
  stopMotion(){for(const a of animations){a.onfinish=null;a.cancel()}animations.clear()},
  cancel(){for(const id of timers)win.clearTimeout(id);timers.clear();ui.stopMotion();},
  destroy(){if(!alive)return;ui.clearFeedback();ui.cancel();if(isOpen)ui.setOpen(false,{notify:false,immediate:true});alive=false;abort.abort();for(const fn of disposers)fn();context.inert=false;mounted.delete(root);stage.replaceChildren();}
 };
 if(config.morph)containerTransform(ui);
 if(!config.manualTrigger)on(trigger,'click',()=>ui.setOpen(!isOpen));
 on(backdrop,'pointerdown',event=>{if(event.target===backdrop&&isOpen)ui.setOpen(false)});
 on(stage,'keydown',event=>{if(!isOpen)return;if(event.key==='Escape'){event.preventDefault();event.stopPropagation();ui.setOpen(false);return}if(event.key!=='Tab'||config.modal===false||config.tooltip)return;const focusable=[...panel.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea:not(:disabled),a[href],[tabindex="0"]')].filter(e=>e.tabIndex>=0&&!e.hidden&&e.getClientRects().length&&!e.closest('[hidden]'));if(!focusable.length){event.preventDefault();panel.focus();return}const first=focusable[0],last=focusable.at(-1),at=active(root);if(event.shiftKey&&(at===first||!focusable.includes(at))){event.preventDefault();last.focus()}else if(!event.shiftKey&&(at===last||!focusable.includes(at))){event.preventDefault();first.focus()}});
 if(config.anchored)on(doc,'pointerdown',event=>{if(!isOpen)return;const path=event.composedPath();if(!path.includes(panel)&&!path.includes(trigger))ui.setOpen(false)});
 const observer=new ResizeObserver(()=>ui.place());observer.observe(space);observer.observe(panel);observer.observe(trigger);disposers.push(()=>observer.disconnect());on(media,'change',()=>{if(!media.matches)return;ui.stopMotion();version++;layer.style.opacity=isOpen?'1':'0';layer.hidden=!isOpen;space.dataset.overlayPresent=String(isOpen);launches.style.opacity=isOpen&&!config.anchored?'0':'1';for(const e of launches.querySelectorAll('.go-launch-content')){e.style.opacity=isOpen&&!config.anchored?'0':'1';e.style.transform='none'}inner.style.transform='none';inner.style.opacity=isOpen?'1':'0';context.inert=isOpen&&config.modal!==false&&!config.tooltip;ui.settleMotion?.();});void doc.fonts.ready.then(()=>{if(alive)ui.place()});mounted.set(root,ui);return ui;
}
export function button(ui,label,{graphic,cls=''}={}){const b=ui.node('button','go-button '+cls);b.type='button';if(graphic){const i=ui.node('span','go-icon');i.innerHTML=icon(graphic);b.append(i)}b.append(ui.node('span','go-label',label));return b;}
export function header(ui,title,{close=true}={}){const h=ui.node('div','go-header');h.append(ui.node('strong','go-title',title));if(close){const b=button(ui,'Close',{graphic:'close',cls:'go-icon-only'});b.setAttribute('aria-label','Close '+title.toLocaleLowerCase());b.querySelector('.go-label').hidden=true;ui.on(b,'click',()=>ui.setOpen(false));h.append(b)}ui.inner.append(h);return h;}
export function row(ui,parent,label,value){const r=ui.node('div','go-row');r.append(ui.node('span','go-muted',label),ui.node('span','go-row-value',value));parent.append(r);return r;}
export function field(ui,label,{placeholder='',value='',max=64}={}){const l=ui.node('label','go-field'),input=ui.node('input','go-input');input.type='text';input.value=value;input.placeholder=placeholder;input.maxLength=max;l.append(ui.node('span','go-field-label',label),input);return{label:l,input};}
export function finish(ui,{read,reset,paint,validate=()=>false,write=()=>{}}){ui.read=read;ui.paint=paint;const initialDisabled=!!ui.options.disabled;const restore=()=>{ui.restoring=true;ui.clearFeedback();ui.cancel();reset();paint();if(ui.open)ui.setOpen(false,{notify:false,restore:false,immediate:true});ui.setDisabled(initialDisabled);ui.layer.hidden=true;ui.layer.inert=true;ui.layer.style.opacity='0';ui.context.inert=false;ui.space.dataset.open='false';ui.space.dataset.overlayPresent='false';ui.launches.style.opacity='1';for(const e of ui.launches.querySelectorAll('.go-launch-content')){e.style.opacity='1';e.style.transform='none'}ui.trigger.setAttribute('aria-expanded','false');ui.settleMotion?.();ui.restoring=false;};restore();return{get state(){return structuredClone(ui.state)},set(patch){if(!ui.alive||!patch||typeof patch!=='object'||Array.isArray(patch)||Object.keys(patch).some(k=>!['open','disabled','value'].includes(k))||patch.open!==undefined&&typeof patch.open!=='boolean'||patch.disabled!==undefined&&typeof patch.disabled!=='boolean'||'value'in patch&&!validate(patch.value)||(patch.disabled??ui.disabled)&&patch.open===true)return false;const before=JSON.stringify(ui.state);if(patch.disabled!==undefined)ui.setDisabled(patch.disabled);if(patch.open!==undefined)ui.setOpen(patch.open,{notify:false});if('value'in patch)write(patch.value);paint();ui.place();ui.refreshMotion?.();const changed=JSON.stringify(ui.state)!==before;if(changed)ui.emit();return changed;},reset(){if(ui.alive)restore()},destroy(){ui.destroy()}};}

// The surface grows in layout coordinates. Text stays at its natural size.
function containerTransform(ui) {
  const surface = ui.node('div', 'go-morph gl');
  surface.setAttribute('aria-hidden', 'true');
  surface.append(ui.node('span', 'lit'));
  ui.space.prepend(surface);
  ui.space.dataset.morph = 'true';

  const properties = ['left', 'top', 'width', 'height', 'borderRadius'];
  const destination = () => {
    const element = ui.open ? ui.panel : ui.morphLaunch?.() ?? ui.trigger;
    const bounds = element.getBoundingClientRect();
    const workspace = ui.space.getBoundingClientRect();
    const scaleX = workspace.width / ui.space.clientWidth || 1;
    const scaleY = workspace.height / ui.space.clientHeight || 1;
    return {
      left: (bounds.left - workspace.left) / scaleX + 'px',
      top: (bounds.top - workspace.top) / scaleY + 'px',
      width: bounds.width / scaleX + 'px',
      height: bounds.height / scaleY + 'px',
      borderRadius: ui.win.getComputedStyle(element).borderRadius
    };
  };

  let movement;
  ui.motionSnapshot = () => {
    const style = movement?.playState === 'running' ? ui.win.getComputedStyle(surface) : surface.style;
    return Object.fromEntries(properties.map(property => [property, style[property]]));
  };
  ui.settleMotion = () => {
    if (!ui.alive) return;
    Object.assign(surface.style, destination());
    surface.dataset.moving = 'false';
  };

  let endMovement;
  function animateBounds(from, target, duration) {
    Object.assign(surface.style, target);
    const animation = ui.animate(surface, [from, target], duration);
    movement = animation;
    animation.effect.updateTiming({easing: ui.open ? 'cubic-bezier(.25,.68,.2,1)' : 'cubic-bezier(.44,.05,.23,1)'});
    const cleanup = animation.onfinish;
    animation.onfinish = () => {
      cleanup();
      if (movement === animation) endMovement();
    };
  }

  ui.transition = ({next, immediate, settle, wasHidden, customSnapshot, innerStyle, contents}) => {
    const target = destination();
    surface.dataset.moving = 'true';
    ui.launches.style.opacity = '1';
    ui.layer.style.opacity = '1';

    endMovement = () => {
      settle();
      if (!ui.open) ui.layer.style.opacity = '0';
      ui.settleMotion();
    };

    if (ui.media.matches || immediate || ui.restoring) {
      Object.assign(surface.style, target);
      endMovement();
      return;
    }

    animateBounds(customSnapshot, target, 480);

    for (const content of contents) {
      ui.animate(content.e, [
        {opacity: content.opacity, transform: content.transform},
        {opacity: next ? 0 : 1, transform: 'none'}
      ], next ? 100 : 220, next ? 0 : 215);
    }

    const opacity = wasHidden && next ? 0 : Number(innerStyle.opacity);
    const entering = next && opacity < .001;
    ui.animate(ui.inner, [
      {opacity, transform: entering ? 'translateY(5px)' : innerStyle.transform},
      {opacity: next ? 1 : 0, transform: 'none'}
    ], next ? 245 : 105, next ? 185 : 0);
  };

  ui.refreshMotion = () => {
    if (!ui.alive) return;
    if (movement?.playState !== 'running') {
      ui.settleMotion();
      return;
    }
    if (ui.media.matches) return;
    const target = destination();
    const changed = properties.some(property => Math.abs(parseFloat(target[property]) - parseFloat(surface.style[property])) > .5);
    if (!changed) return;
    const visible = ui.motionSnapshot();
    const remaining = movement.effect.getComputedTiming().endTime - Number(movement.currentTime);
    animateBounds(visible, target, Math.max(90, remaining));
  };
  const observer = new ResizeObserver(ui.refreshMotion);
  ui.observeMorphTarget = element => observer.observe(element);
  for (const element of [ui.space, ui.trigger, ui.panel]) ui.observeMorphTarget(element);
  ui.dispose(() => observer.disconnect());
  ui.settleMotion();
}
