// Same scene contract as Glass Buttons; no component state is reset by a colour edit.
const rgb = hex => [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
const hsl = ([r,g,b]) => {
  const max=Math.max(r,g,b),min=Math.min(r,g,b),l=(max+min)/2,d=max-min;
  if(!d)return [0,0,l];
  const s=l>.5?d/(2-max-min):d/(max+min);
  return [(max===r?(g-b)/d+(g<b?6:0):max===g?(b-r)/d+2:(r-g)/d+4)*60,s,l];
};
const hue = (h,s,l) => `hsl(${(h+360)%360} ${Math.round(s*100)}% ${Math.round(l*100)}%)`;
const lum = hex => rgb(hex).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
const valid = value => /^#[0-9a-f]{6}$/i.test(value);
export function attachScene(tile, initial='pastel') {
  const off=new AbortController(),on=(target,type,fn)=>target.addEventListener(type,fn,{signal:off.signal});
  let busyTimer;
  try{CSS.registerProperty({name:'--c',syntax:'<color>',inherits:true,initialValue:'transparent'});}catch{}
  function setScene(value){
    if(value && typeof value==='object'){
      if(!Array.isArray(value.stops)||!value.stops.length||!value.stops.every(valid))throw new TypeError('Scene stops must be HEX colours.');
      const [a,b=a,c=a]=value.stops,solid=!!value.solid,[h]=hsl(rgb(a));
      const dark=solid?lum(a)<.45:(lum(a)+lum(b)+lum(c))/3<.4;
      tile.style.setProperty('--c1',a);tile.style.setProperty('--c2',solid?a:b);tile.style.setProperty('--c3',solid?a:c);
      tile.style.setProperty('--tile',solid?a:dark?hue(h,.3,.08):hue(h,.45,.94));
      tile.dataset.scene='custom';tile.dataset.solid=solid?'1':'';tile.dataset.tone=dark?'dark':'light';
    }else if(valid(value)){
      const [h,s,l]=hsl(rgb(value)),dark=lum(value)<.4,sat=Math.max(.45,s);
      tile.style.setProperty('--c1',value);
      tile.style.setProperty('--c2',hue(h+38,sat,dark?Math.max(.35,l):Math.min(.72,l+.08)));
      tile.style.setProperty('--c3',hue(h-38,sat,dark?Math.max(.3,l-.05):Math.min(.78,l+.14)));
      tile.style.setProperty('--tile',dark?hue(h,.3,.08):hue(h,.5,.93));
      tile.dataset.scene='custom';tile.dataset.solid='';tile.dataset.tone=dark?'dark':'light';
    }else{
      if(!['pastel','night','mono','vivid'].includes(value))throw new TypeError('Unknown Glass scene.');
      for(const token of ['--c1','--c2','--c3','--tile'])tile.style.removeProperty(token);
      tile.dataset.scene=value;tile.dataset.solid='';tile.dataset.tone=value==='night'?'dark':'light';
    }
  }
  on(tile,'pointerenter',()=>tile.classList.add('live'));
  on(tile,'pointerleave',()=>tile.classList.remove('live'));
  on(tile,'pointermove',event=>{
    const surface=event.target.closest('[class$="-head"]');
    if(!surface)return;
    const r=surface.getBoundingClientRect();
    surface.style.setProperty('--mx',event.clientX-r.left+'px');surface.style.setProperty('--my',event.clientY-r.top+'px');
  });
  const pause=()=>{tile.classList.add('busy');clearTimeout(busyTimer);busyTimer=setTimeout(()=>tile.classList.remove('busy'),750);};
  on(tile,'focusin',pause);on(tile,'input',pause);on(tile,'click',pause);
  const io=new IntersectionObserver(entries=>entries.forEach(entry=>tile.classList.toggle('away',!entry.isIntersecting)));
  io.observe(tile);setScene(initial);
  return {setScene,destroy(){off.abort();io.disconnect();clearTimeout(busyTimer);tile.classList.remove('live','busy','away');}};
}
