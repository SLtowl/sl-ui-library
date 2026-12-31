import {initialEntry} from '/kit/cde9d5f96f5c608158b5/visit.mjs'
import {openSection} from '/kit/cde9d5f96f5c608158b5/navigation.mjs'
import {openLanding} from '/kit/cde9d5f96f5c608158b5/entry.mjs'
export function mount(visit){




const sw = document.querySelector('.art');
const get = name => sw.querySelector('.' + name);
const title=document.querySelector('h1');
const character=title.querySelector('.character');
const peek=document.body.dataset.detail==='peek';
const face=character.querySelector(peek?'.peek':'.orbit');
const head=face.querySelector('.head'), look=face.querySelector('.look');
const lids=[...face.querySelectorAll('.lid')], pupils=[...face.querySelectorAll('.pupil')];
const shut=[...face.querySelectorAll('.shut')],laugh=face.querySelector('.laugh'),gleam=face.querySelector('.gleam');
const quiet=window.matchMedia('(prefers-reduced-motion: reduce)');
const base=get('base'),tray=get('tray'),glass=get('ground'),lower=get('lowLines').firstElementChild,upper=get('upperLines').firstElementChild;
const underblue=get('underblue');
const toggle=get('control'),thumb=get('disc'),activeColor=get('activeColor');
const launch=get('launch'),glyph=get('launch-icon'),tick=get('done');
const search=get('find'),input=search.elements.q,erase=get('erase');
const lens=get('lens'),glint=get('glint'),sample=get('sample');
const railMark=sample.firstElementChild,railCaret=sample.lastElementChild;
let searchPointer=null,glintAt=null,editing=false,composing=false;
const flyer=get('flyer'),trail=get('flight-line');
const damp=(x=0)=>({x,v:0,a:0});
const focusInk=damp(),fold=damp(), searchPress=damp(), slider=damp(1), over=damp(), overLaunch=damp(), down=damp(), buttonPress=damp(), hoverBoard=damp();
let frame=0,previous=0,on=true,drag=null,assembled=false,skipClick=false;
let pressUntil=0,stillTimer=0,flyAt=null,depart=null,hovered='',pressed=false,wasMoving=false,fitPreview=false;
const noMotion=()=>quiet.matches || document.hidden;
const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=(x)=>Math.min(1,Math.max(0,x));
const move=(el,y,h=700)=>el.style.transform=`translate3d(0,${(y*100/h).toFixed(4)}%,0)`;
const previousValues=new Map();
function changed(k,...a){
 const old=previousValues.get(k);if(old&&old.every((n,i)=>n===a[i]))return false;
 previousValues.set(k,a);return true;
}
function guides(el,anchors,opacity){
 el.style.opacity=opacity.toFixed(3);
 if(opacity<.01)return;
 el.setAttribute('d',anchors.map(([x,y,z])=>`M${x} ${y.toFixed(2)}V${z.toFixed(2)}`).join(' '));
}
// The two keys need their own small layers, not a pair of 680x700 surfaces.
for(const key of [toggle,launch]){
  key.parentNode.classList.remove('moving');
  key.parentNode.style.transform='';
  key.classList.add('moving');
}
function drawKit(){
  const f=fold.x,baseY=lerp(-26,-2,f),floor=lerp(148,36,f);
  const plate=baseY-3*hoverBoard.x*(1-f);
  const front=lerp(-143,-24,f),searchY=lerp(-231,-55.32,f);
  const one=front-6.5*over.x+10*down.x;
  const two=front-7*overLaunch.x+11*buttonPress.x;
  const sy=searchY+lerp(15.5,7.5,f)*searchPress.x;
  if(changed('plate',plate))move(tray,plate-64,490);
  if(changed('control',one))move(toggle,one,137);
  if(changed('launch',two))move(launch,two,137);
  if(changed('layers',f)){
    move(glass,floor-64,490);
    underblue.style.opacity=(1-.87*f).toFixed(3);
    // Start one dash earlier under each opaque face. A short hover lift can
    // then expose a little more of the guide without rebuilding its path.
    guides(lower,[[-231,baseY+50.5,floor+24],[-111,baseY+148.5,floor+122],[237,baseY+1.5,floor-25]],.72*(1-fade((f-.55)/.43)));
    guides(upper,[[-205,searchY+83,baseY+31],[-64,front+104,baseY+88],[138,front+24,baseY+8]],.75*(1-fade((f-.35)/.56)));
  }
  if(changed('search',sy)){
   search.style.transform=`translate3d(-9.15355%,${sy/.96}%,0) matrix(.91,-.37,.666,.54,0,0)`;
 }
 const k=slider.x;
 if(changed('switch',k)){
   const p=(k-.5)*57;
   thumb.setAttribute('transform',`translate(${p*.91} ${-p*.37})`);
   activeColor.style.opacity=String(fade(k));
 }
 return two-9.58;
}
// Slide the printed caret to the input's first character, then hand off to the browser.
// Everything below shares the same 422 x 96 face, including the real input padding.
function drawSearchInk(){
 const t=focusInk.x;
 if(!changed('ink',t))return;
 const travel=fade(t/.695), reveal=clamp((t-.77)/.23);
 if(changed('travel',travel)){
   const x=lerp(33,-211+422*.21,travel);
   const width=lerp(101,8,travel);
   railMark.setAttribute('x',x-lerp(14,5,travel)-width);
   railMark.setAttribute('width',width);
   railMark.setAttribute('opacity',1-fade((travel-.45)/.55));
   railCaret.setAttribute('transform',`translate(${x} 0) scale(${1-.5*travel} ${1-.17*travel})`);
 }
 const ink=1-fade((t-.705)/.07);
 if(changed('printed-caret',ink))railCaret.setAttribute('opacity',ink);
 if(changed('real-caret',t>=.77))input.classList.toggle('caret-ready',t>=.77);
 if(changed('hint',reveal))input.style.maskPosition=((1-reveal)*100).toFixed(2)+'% 0';
}
function animateSearch(now){
 drawSearchInk();
 const p=searchPress.x;
 if(changed('lens',p)){
   // The handle pivots about the optical center as the key travels down.
   lens.setAttribute('transform',`translate(-157 -4) rotate(${15+24*p}) scale(${1+.155*p}) translate(157 4)`);
 }
 if(glintAt===null)return false;
 const t=noMotion()?1:clamp((now-glintAt)/580);
 glint.setAttribute('transform',`translate(${lerp(-326,326,1-(1-t)**1.55)} 0)`);
 if(t===1)glintAt=null;
 return glintAt!==null;
}
function pushSearch(){
 if(noMotion())return;
 const now=performance.now();
 pressUntil=now+132;
 if(glintAt===null)glintAt=now;
 sync();
}
function resetFlight(){
 clearTimeout(stillTimer);
 flyAt=null;trail.style.opacity=0;flyer.style.opacity=0;
 glyph.style.opacity=1;glyph.removeAttribute('transform');tick.style.opacity=0;
}
function flight(now,y){
 if(flyAt===null)return false;
 const elapsed=Math.max(0,now-flyAt),x=141.214;
 if(noMotion()||elapsed>=1410){resetFlight();return false}
 const raise=fade(elapsed/136),draw=fade((elapsed-330)/300),reset=fade((elapsed-910)/190);
 const returned=fade((elapsed-1040)/315);
 // A short curved takeoff in the plane of the button. Cap the trajectory inside the stage.
 const t=clamp((elapsed-55)/828);
 const startY=y+2;
 const endY=Math.min(y-159,-269);
 const pos=(s)=>{
   const a=1-s;
   return [x+3*a*a*s*51+3*a*s*s*121+s*s*s*158,
      startY+3*a*a*s*(-66)+3*a*s*s*(-16)+s*s*s*(endY-startY)];
 };
 const [px,py]=pos(t);
 const [nx,ny]=pos(t+.0005);
 const bank=Math.atan2(ny-py,nx-px)*180/Math.PI+45;
 const scale=(.92+.17*Math.sin(t*Math.PI))*(1-.84*fade((t-.63)/.37));
 flyer.style.opacity=String(raise*(1-fade((t-.79)/.21)));
 const ink=fade((t-.33)/.17);
 flyer.style.color='rgb('+[Math.round(249-229*ink),Math.round(253-194*ink),255].join(',')+')';
 flyer.firstElementChild.setAttribute("fill",'rgb('+[Math.round(20+235*ink),Math.round(70+185*ink),Math.round(237+18*ink)].join(',')+')');
 flyer.setAttribute('transform',`translate(${px} ${py}) rotate(${bank}) scale(${scale} ${scale*lerp(.7,1,raise)})`);
 const pts=[];
 for(let j=0;j<=20;j++){const s=lerp(Math.max(0,t-.44),Math.max(0,t-.085),j/20);pts.push(pos(s).join(','))}
 trail.setAttribute('d','M'+pts.join('L'));
 trail.style.opacity=String(.73*fade((t-.13)/.19)*(1-fade((t-.65)/.35)));
 tick.style.opacity=String((1-reset)*fade((elapsed-310)/130));
 tick.firstElementChild.style.strokeDashoffset=String(1-draw);
 glyph.style.opacity=String(1-raise+returned);
 glyph.setAttribute('transform',`translate(${-9*(1-returned)*raise} ${6*(1-returned)*raise}) scale(${1-.16*(1-returned)*raise})`);
 return true;
}
function render(now){
 frame=0;
 const dt=Math.max(0,Math.min(.25,(now-previous)/1000));previous=now;
 let moving=false;
 const step=(state,value,rate)=>{if(approach(state,value,rate,dt))moving=true};
 step(buildSign,+fitPreview,10.5);
 
 drawLinks();
 if(glide(fold,+(assembled||fitPreview),dt))moving=true;
 const pushing=!noMotion()&&(searchPointer!==null||now<pressUntil);
 step(searchPress,+pushing,pushing?28:18);
 step(focusInk,+editing,editing?14:16);
 if(animateSearch(now))moving=true;
 step(over,!noMotion()&&(hovered==='toggle'||drag)?1:0,21);
 step(overLaunch,!noMotion()&&(hovered==='launch')?1:0,19);
 step(hoverBoard,!noMotion()&&hovered==='base'?1:0,20);
 step(down,!noMotion()&&drag?1:0,32);
 const elapsed=flyAt===null?Infinity:now-flyAt;
 step(buttonPress,!noMotion()&&(pressed||elapsed<90)?1:0,34);
 if(!drag?.moved && glide(slider,+on,dt))moving=true;
 const y=drawKit();
 const flying=flight(now,y),eyes=followEyes(dt,now),lighting=lightFrame(now);
 if(!noMotion()&&(moving||flying||eyes||lighting))frame=requestAnimationFrame(render);
 else if(wasMoving){sw.classList.remove('ready');wasMoving=false}
}
function sync(layers=true){
 if(noMotion()){
   cancelAnimationFrame(frame);frame=0;render(performance.now());return
 }
 if(layers&&!wasMoving){sw.classList.add('ready');wasMoving=true}
 if(!frame){
   previous=performance.now();frame=requestAnimationFrame(render);
 }
}
function effect(positive=true){
 if(!noMotion()){
   pulse();react();happy=positive;
 }
 sync();
}
function registerHover(button,value){
 button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovered=value;sync()}});
 button.addEventListener('pointerleave',e=>{if(hovered===value){hovered='';sync()}});
 button.addEventListener('keydown',e=>{if(e.repeat&&[' ','Enter'].includes(e.key))e.preventDefault()});
}
registerHover(toggle,'toggle');registerHover(launch,'launch');registerHover(base,'base');
base.addEventListener('click',()=>{
 assembled=!assembled;
 base.setAttribute('aria-pressed',String(assembled));
 base.setAttribute('aria-label',assembled?'Separate the controls':'Assemble the controls');
 effect(assembled);
});
function setOn(next){
 on=next;toggle.setAttribute('aria-checked',String(on));
 document.body.toggleAttribute('data-off',!on);
 effect(on);
}
toggle.addEventListener('click',e=>{
 if(e.detail>0&&skipClick){skipClick=false;return}
 setOn(!on)
});
toggle.addEventListener('keydown',e=>{
 if(['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'].includes(e.key)){
    e.preventDefault();setOn(['ArrowRight','ArrowUp'].includes(e.key));
 }
});
toggle.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||drag)return;
 const scale=sw.getBoundingClientRect().width/680;
 skipClick=false;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:55.51*scale,dy:-22.57*scale,from:slider.x,moved:false};
 toggle.setPointerCapture(e.pointerId);
 toggle.setAttribute('data-dragging','');sync();
});
function scrub(e){
 if(!drag||e.pointerId!==drag.id)return;
 const {x,y,dx,dy,from}=drag;
 const delta=((e.clientX-x)*dx+(e.clientY-y)*dy)/(dx*dx+dy*dy);
 if(!drag.moved&&Math.abs(delta)*Math.hypot(dx,dy)<3)return;
 drag.moved=true;
 slider.x=clamp(from+delta);slider.v=slider.a=0;sync();
}
function release(e){
 if(!drag||e.pointerId!==drag.id)return;
 if(e.type==='pointerup')scrub(e);
 skipClick=drag.moved;
 drag=null;toggle.removeAttribute('data-dragging');
 if(skipClick&&e.type==='pointerup')setOn(slider.x>=.5);else sync();
}
toggle.addEventListener('pointermove',scrub);
for(const evt of ['pointerup','pointercancel','lostpointercapture'])toggle.addEventListener(evt,release);
function updateSearch(){
 const q=input.value.trim();
 erase.hidden=!input.value;search.classList.toggle('filled',!!input.value);
 launch.setAttribute('aria-label',q?'Search components':'Fly the paper plane');
 editing=search.matches(':focus-within')||!!input.value||composing;
 const hint=sw.clientWidth<500?'Search':'Search components';
 if(input.placeholder!==hint)input.placeholder=hint;
 if(input.value||composing){
   // Typing, pasting or IME can interrupt the effect on its very first frame.
   focusInk.x=1;focusInk.v=0;drawSearchInk();
 }
 sync();
}
search.addEventListener('pointerdown',e=>{
 if(e.button!==0 || !e.isPrimary || e.target.closest('button'))return;
 searchPointer=e.pointerId;
 pushSearch();
 if(e.target!==input){
   e.preventDefault();
   input.focus({preventScroll:true});
 }
});
function liftSearch(e){
 if(e.pointerId!==searchPointer)return;
 searchPointer=null;
 if(e.type==='pointercancel')pressUntil=0;
 sync();
}
visit.on(window,'pointerup',liftSearch,true);
visit.on(window,'pointercancel',liftSearch,true);
search.addEventListener('focusin',e=>{
 if(e.target===input&&searchPointer===null&&!editing)pushSearch();
 updateSearch();
});
search.addEventListener('focusout',()=>queueMicrotask(updateSearch));
input.addEventListener('input',updateSearch);
input.addEventListener('compositionstart',()=>{composing=true;updateSearch()});
input.addEventListener('compositionend',()=>{composing=false;updateSearch()});
search.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!e.isComposing){e.preventDefault();document.activeElement.blur()}
});
erase.addEventListener('pointerdown',e=>e.preventDefault());
erase.addEventListener('click',()=>{input.value='';input.focus({preventScroll:true});updateSearch()});
function takeOff(){
 if(depart!==null||flyAt!==null&&!input.value.trim())return;
 const query=input.value.trim();
 if(!noMotion())flyAt=performance.now();
 else if(!query){
   clearTimeout(stillTimer);
   glyph.style.opacity=0;tick.style.opacity=1;tick.firstElementChild.style.strokeDashoffset=0;
   stillTimer=setTimeout(resetFlight,720);
 }
 effect(true);
 if(query){
   const url=new URL(search.action);
   url.searchParams.set('q',query);
   depart=setTimeout(()=>{depart=null;openSection(url)},noMotion()?0:650);
 }
}
search.addEventListener('submit',e=>{
 e.preventDefault();if(input.value.trim())takeOff();else input.focus({preventScroll:true});
});
launch.addEventListener('pointerdown',e=>{if(e.button===0){pressed=true;sync()}});
function releasePress(){if(pressed){pressed=false;sync()}}
visit.on(window,'pointerup',releasePress,true);
visit.on(window,'pointercancel',releasePress,true);
launch.addEventListener('click',takeOff);

const link=document.querySelector('.actions .components-link');
const modules=link.querySelector('.modules'),loose=modules.querySelector('.loose');
const buildSign=damp();
let pointedLink=null,keyboardLink=null;
function drawLinks(){
 const u=buildSign.x;
 if(changed('modules',u)){
   // Quarter turn with a little extra room between the four modules in transit.
   const angle=90*fade(u), scale=1+.12*Math.sin(Math.PI*u);
   modules.setAttribute('transform',`translate(12 12) rotate(${angle}) scale(${scale}) translate(-12 -12)`);
   loose.setAttribute('transform',`rotate(${45*(1-fade((u-.18)/.78))} 17.95 6.05)`);
 }
}
function previewLink(){
 const active=!!(pointedLink||keyboardLink);
 link.toggleAttribute('data-preview',active);
 fitPreview=active&&!noMotion();
 sync();
}
{
 link.addEventListener('pointerenter',e=>{
   if(e.pointerType==='mouse'||e.pointerType==='pen'){pointedLink=link;previewLink()}
 });
 function leave(){
   if(pointedLink===link){pointedLink=null;previewLink()}
 }
 link.addEventListener('pointerleave',leave);
 link.addEventListener('pointercancel',leave);
 link.addEventListener('pointerdown',e=>{
   if(e.pointerType==='touch'&&e.isPrimary){pointedLink=link;previewLink()}
 });
 link.addEventListener('pointerup',e=>{if(e.pointerType==='touch')leave()});
 link.addEventListener('focus',()=>{
   if(link.matches(':focus-visible')){keyboardLink=link;pointedLink=null;previewLink()}
 });
 link.addEventListener('blur',()=>{
   if(keyboardLink===link){keyboardLink=null;previewLink()}
 });
}
function stopGestures(){
 pressUntil=0;searchPointer=null;fitPreview=false;
 pointedLink=keyboardLink=null;
 link.removeAttribute('data-preview');
 drag=null;pressed=skipClick=false;hovered='';
 toggle.removeAttribute('data-dragging');resetFlight();sync();
}
visit.on(window,'blur',stopGestures);
visit.on(quiet,'change',stopGestures);
sw.addEventListener('click',e=>{
 if(e.target===sw&&assembled)base.click();
});
visit.on(document,'keydown',e=>{
 if(e.key==='Escape'&&!search.contains(e.target)&&assembled)base.click();
});
visit.on(window,'resize',updateSearch);
visit.on(window,'pageshow',()=>{resetFlight();updateSearch();sync(false)});
visit.on(document,'visibilitychange',()=>{if(document.hidden)stopGestures()});
// Exact critically damped solution. Keep velocity across a reversal, without any overshoot.
function approach(state,goal,rate,dt) {
  if(quiet.matches || document.hidden){state.x=goal;state.v=0;return false}
  const dx=state.x-goal, speed=state.v + rate*dx, decay=Math.exp(-rate*dt);
  state.x=goal+(dx+speed*dt)*decay;
  state.v=(state.v-rate*speed*dt)*decay;
  if(Math.abs(state.x-goal)<.00045 && Math.abs(state.v)<.009){state.x=goal;state.v=0;return false}
  return true;
}
function fade(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
// Three cascaded dampers keep both velocity and acceleration continuous when reversed.
function glide(s,goal,dt){
  if(quiet.matches || document.hidden){s.x=goal;s.v=s.a=0;return false}
  const w=13.1, d=s.x-goal, c=s.v+w*d, b=(s.a+2*w*s.v+w*w*d)/2;
  const decay=Math.exp(-w*dt), q=d+c*dt+b*dt*dt, dq=c+2*b*dt;
  s.x=goal+decay*q;
  s.v=decay*(dq-w*q);
  s.a=decay*(2*b-2*w*dq+w*w*q);
  if(Math.abs(s.x-goal)<.0004 && Math.abs(s.v)<.008 && Math.abs(s.a)<.1){
    s.x=goal;s.v=s.a=0;return false
  }
  return true;
}

const field=document.querySelector('.backdrop');
// Centers on the projected grid have opposite row/column parity.
// Scatter a few pairs along each edge, leaving the headline clear.
const pattern=[
  [-5,0,1],[-6,-1,.65],[-4,-3,.8],[-2,-5,1],[-3,-6,.58],
  [0,-7,.65],[2,-7,.94],[3,-6,.56],[5,-4,.74],[6,-1,.54],
  [5,0,.9],[4,3,1],[5,4,.58],[2,5,.8],[0,7,.55],
  [-1,6,.93],[-3,6,.66],[-4,5,.88],[-5,4,.54]
];
const sparks=pattern.map(([x,y,strength])=>{
  const el=document.createElement('i');
  field.appendChild(el);
  return {x,y,strength,el,value:0,from:0,delay:0};
});
let litAt=null;
function clearLights(){
  litAt=null;
  for(const s of sparks){s.el.style.opacity='0';s.value=s.from=0}
}
// The grid and the plate shadows are static textures. Rasterize them when
// the scene changes size so WebKit can move the plates without repainting
// a full-window gradient mask and three large blurs on every frame.
const paper=document.createElement('canvas');
const paperInk=paper.getContext('2d');
function paintGrid(w,h,x,y,step){
  const mobile=matchMedia('(max-width:760px)').matches;
  const rx=mobile?w*.74:Math.min(innerWidth*.39,710),ry=h*(mobile ? .37 : .6);
  const left=Math.max(0,Math.floor(x-rx)),top=Math.max(0,Math.floor(y-ry));
  const width=Math.min(w,Math.ceil(x+rx))-left,height=Math.min(h,Math.ceil(y+ry))-top;
  if(!paperInk||width<=0||height<=0||step<=0)return;
  const scale=Math.min(devicePixelRatio||1,2,Math.sqrt(2200000/(width*height)),4096/height);
  if(!changed('grid',w,h,x,y,step,rx,ry,scale))return;
  paper.width=Math.ceil(width*scale);
  paper.height=Math.ceil(height*scale);
  const ctx=paperInk;
  ctx.scale(paper.width/width,paper.height/height);
  ctx.translate(x-left,y-top);
  function ellipse(a,b,stops){
    ctx.save();
    ctx.scale(a,b);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    for(const [at,color] of stops)g.addColorStop(at,color);
    ctx.fillStyle=g;
    ctx.fillRect((left-x-1)/a,(top-y-1)/b,(width+2)/a,(height+2)/b);
    ctx.restore();
  }
  ellipse(.30*w,.41*h,[[0,'#edf4ff90'],[1,'#edf4ff00']]);
  const rows=Math.ceil((ry+rx/2)/step);
  ctx.beginPath();
  for(let row=-rows;row<=rows;row++){
    const cy=row*step;
    ctx.moveTo(-rx,cy-rx/2);ctx.lineTo(rx,cy+rx/2);
    ctx.moveTo(-rx,cy+rx/2);ctx.lineTo(rx,cy-rx/2);
  }
  ctx.strokeStyle='rgba(173,200,255,.44)';
  ctx.lineWidth=.6*step/56;
  ctx.stroke();
  ctx.globalCompositeOperation='destination-in';
  ellipse(rx,ry,mobile?[[0,'#000'],[.64,'#0008'],[1,'#0000']]:[[0,'#000'],[.49,'#000a'],[.88,'#0000']]);
  Object.assign(paper.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
  if(!paper.parentNode)field.prepend(paper);
  field.classList.add('painted');
}
function paintShadows(em){
  if(!Number.isFinite(em))return;
  if(!changed('shadows',em))return;
  for(const el of sw.querySelectorAll('.under')){
    const tile=document.createElement('canvas'),ctx=tile.getContext('2d');
    if(!ctx?.roundRect)return;
    // Half resolution is sufficient for the soft edges. The surface of
    // each plate is still drawn by the original full-resolution vector.
    const pad=Math.ceil(em*7),w=468,h=256;
    tile.width=w/2+pad;
    tile.height=h/2+pad;
    ctx.scale(.5,.5);
    ctx.translate(pad,pad);
    function rect(spread=0){
      ctx.beginPath();
      ctx.roundRect(-spread,-spread,w+2*spread,h+2*spread,43+spread);
      ctx.fill();
    }
    function shadow(x,y,blur,spread,color){
      ctx.save();
      ctx.translate(-tile.width*2,0);
      ctx.shadowOffsetX=tile.width+x*em/2;
      ctx.shadowOffsetY=y*em/2;
      ctx.shadowBlur=blur*em/2;
      ctx.shadowColor=color;
      rect(spread*em);
      ctx.restore();
    }
    if(el===underblue)shadow(-1.85,2.1,3.8,.16,'#062bdc50');
    else{
      shadow(-1,1.1,1,.1,'#0626a836');
      shadow(-1,1.8,3.2,.05,'#295fe249');
    }
    ctx.globalCompositeOperation='destination-out';
    rect();
    Object.assign(tile.style,{left:-pad*100/w+'%',top:-pad*100/h+'%',width:tile.width*200/w+'%',height:tile.height*200/h+'%'});
    el.replaceChildren(tile);
    el.classList.add('painted');
  }
}
function placeLights(){
  const box=field.getBoundingClientRect(), art=sw.getBoundingClientRect();
  const cx=art.left-box.left+art.width/2, cy=art.top-box.top+art.height/2;
  const unit=Math.round(art.width*.0875), grid=document.body.dataset.paper==='grid';
  const em=parseFloat(getComputedStyle(underblue).fontSize)*680/art.width;
  field.style.setProperty('--pitch',unit+'px');
  field.style.setProperty('--field-x',cx+'px');
  field.style.setProperty('--field-y',cy+'px');
  if(grid)paintGrid(box.width,box.height,cx,cy,unit);
  paintShadows(em);
  for(const s of sparks){
    const x=cx+s.x*unit, y=cy+s.y*unit/2;
    const left=grid?x-unit:box.width/2+24*Math.floor((x-box.width/2)/24);
    const top=grid?y-unit/2:box.height/2+24*Math.floor((y-box.height/2)/24);
    Object.assign(s.el.style,{left:left+'px',top:top+'px',width:(grid?unit*2:24)+'px',height:(grid?unit:24)+'px'});
    const dist=Math.hypot(s.x,s.y*.71);
    s.delay=100+Math.max(0,dist-4.4)*104+(1-s.strength)*70;
    s.peak=s.strength*(grid ? .125 : .17);
  }
}
function pulse(){
  if(quiet.matches||document.hidden){clearLights();return}
  if(!on && litAt===null)return;
  for(const s of sparks)s.from=s.value;
  litAt=performance.now();
}
function lightFrame(now){
  if(litAt===null)return false;
  if(quiet.matches||document.hidden){clearLights();return false}
  const t=now-litAt;
  let pending=false;
  for(const s of sparks){
    const local=t-s.delay;
    const rise=on ? s.peak*fade(local/265)*(1-fade((local-265)/690)) : 0;
    const value=Math.max(s.from*(1-fade(t/225)),rise);
    if(value!==s.value){s.el.style.opacity=value.toFixed(4);s.value=value}
    if(value>0 || (on && local<=0))pending=true;
  }
  if(!pending)litAt=null;
  return pending;
}
const resize=new ResizeObserver(placeLights);
resize.observe(field);resize.observe(sw);

// Face reactions share the switch clock. No periodic or idle redraws.
const gazeX={x:0,v:0}, gazeY={x:0,v:0}, shelter={x:0,v:0};
let lookX=.66,lookY=.18,hideTo=0,near=false,peekTimer=0,reacted=null,happy=false;
let centerX=0,centerY=0,unit=1;
function locateFace(){
  const bounds=character.getBoundingClientRect();
  unit=bounds.width;
  centerX=bounds.left+unit*.5;
  centerY=bounds.top+unit*(peek ? .49 : .45);
}
function resetFace(){
  clearTimeout(peekTimer);reacted=null;near=false;hideTo=0;
  lookX=.66;lookY=.18;sync();
}
function lookAt(px,py){
  if(quiet.matches||document.hidden)return;
  const dx=(px-centerX)/unit, dy=(py-centerY)/unit;
  const radius=Math.hypot(dx,dy);
  const distance=Math.hypot(radius,1.15);
  lookX=dx/distance;lookY=dy/distance;
  // Hysteresis keeps a stationary pointer from repeatedly scaring the character.
  if(peek && !near && radius<.63){
    near=true;hideTo=1;clearTimeout(peekTimer);
    peekTimer=setTimeout(()=>{hideTo=.32;sync()},560);
  }else if(peek && near && radius>.90){
    near=false;hideTo=0;clearTimeout(peekTimer);
  }
  if(!frame)sync(false);
}
function react(){
  if(quiet.matches||document.hidden)return;
  // Keep a rapid series of clicks from restarting the same blink.
  const now=performance.now();
  if(reacted!==null && now-reacted<440)return;
  happy=on;reacted=now;
}
function followEyes(dt,now){
  const x=approach(gazeX,lookX,19,dt), y=approach(gazeY,lookY,19,dt);
  const h=approach(shelter,hideTo,hideTo>.6?23:14,dt);
  const gx=+gazeX.x.toFixed(3),gy=+gazeY.x.toFixed(3),duck=shelter.x;
  const curious=peek?0:1-fade(Math.hypot(gx,gy)/.72);
  const t=reacted===null?1e5:now-reacted;
  const pulse=(start,rise,hold,fall)=>fade((t-start)/rise)*(1-fade((t-start-rise-hold)/fall));
  const squint=happy?pulse(95,120,235,170):pulse(45,72,22,135);
  if(!changed('face',gx,gy,duck,happy,t)&&reacted===null)return x||y||h;
  if(peek){
    const hop=happy?pulse(100,175,62,310):0;
    if(changed('pose',gx,duck,hop))
      head.setAttribute('transform','translate('+(gx*2.1)+' '+(duck*41-hop*8)+') rotate('+(gx*3.4)+' 50 65)');
    if(changed('look',gx,gy))
      look.setAttribute('transform','translate('+(gx*1.7)+' '+(gy*1.3)+')');
    if(changed('blink',squint)){
      const smile=fade((squint-.48)*2);
      for(const lid of lids){
        lid.setAttribute('transform','scale(1 '+(1-squint*.97)+')');
        lid.setAttribute('opacity',1-smile);
      }
      laugh.setAttribute('opacity',smile);
    }
  }else{
    for(const [i,lid] of lids.entries()){
      const closed=happy && i===0?0:squint;
      lid.setAttribute('transform','scale(1 '+(1-closed*.94)+')');
      lid.setAttribute('opacity',1-fade((closed-.58)*2.4));
      shut[i].setAttribute('opacity',fade((closed-.58)*2.4));
    }
    const flash=happy?pulse(160,120,70,330):0;
    gleam.setAttribute('opacity',flash);
    gleam.setAttribute('transform','translate(95 21) scale('+(flash*.65+.35)+') translate(-95 -21)');
  }
  if(changed('pupils',gx,gy))for(const [i,iris] of pupils.entries()){
    const spread=peek?3.95:7.4;
    const x=gx*spread+(i===0?1:-1)*(.64+2.4*curious)*(1-Math.abs(gx));
    const y=gy*(peek?4.7:7.2);
    iris.setAttribute('transform','translate('+x+' '+y+') scale('+(1+.16*curious)+')');
  }
  if(t>=700)reacted=null;
  return x||y||h||reacted!==null;
}
const measureFace=new ResizeObserver(locateFace);
measureFace.observe(title);
visit.on(window,'resize',locateFace);
visit.on(window,'scroll',locateFace,{passive:true});
visit.on(window,'pointermove',e=>{
  if(e.pointerType==='mouse')lookAt(e.clientX,e.clientY);
},{passive:true});
visit.on(window,'pointerdown',e=>{
  if(e.pointerType==='mouse'||quiet.matches)return;
  lookAt(e.clientX,e.clientY);
  if(!peek && Math.hypot(e.clientX-centerX,e.clientY-centerY)<unit*.68){
    happy=true;reacted=performance.now();sync();
  }
},{passive:true});
function releaseLook(e){
  if(e.pointerType==='mouse')return;
  clearTimeout(peekTimer);
  peekTimer=setTimeout(()=>{near=false;hideTo=0;lookX=.66;lookY=.18;sync()},400);
}
visit.on(window,'pointerup',releaseLook,{passive:true});
visit.on(window,'pointercancel',releaseLook,{passive:true});
visit.on(document.documentElement,'pointerleave',e=>{if(e.pointerType==='mouse')resetFace()});
visit.on(window,'blur',resetFace);
visit.on(document,'visibilitychange',()=>{if(document.hidden)resetFace()});
visit.on(quiet,'change',resetFace);
locateFace();
followEyes(0,performance.now());
updateSearch();placeLights();sync(false);

visit.ready(()=>{
      if(!openLanding())return
      fold.x=1
      drawKit()
      sync()
    })
    visit.leave(()=>{
      resize.disconnect()
      measureFace.disconnect()
      clearTimeout(depart)
      clearTimeout(stillTimer)
      clearTimeout(peekTimer)
      cancelAnimationFrame(frame)
    })
}
initialEntry(import.meta.url,mount)
