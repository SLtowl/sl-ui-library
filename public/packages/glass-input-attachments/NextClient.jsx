'use client';
import {useEffect,useRef} from 'react';
import './buttons.js';
const initialScene = "pastel";
const fontAssets={"instrument-sans-variable.woff2":new URL("./instrument-sans-variable.woff2",import.meta.url).href,"jetbrainsmono-cyrillic.woff2":new URL("./jetbrainsmono-cyrillic.woff2",import.meta.url).href,"jetbrainsmono-latin.woff2":new URL("./jetbrainsmono-latin.woff2",import.meta.url).href,"notoserif-cyrillic.woff2":new URL("./notoserif-cyrillic.woff2",import.meta.url).href,"notoserif-latin.woff2":new URL("./notoserif-latin.woff2",import.meta.url).href};
/** Same original controller as the live catalogue. demo=false enables the application API; supply real callbacks explicitly. */
export default function GlassInput({options={},demo=true,className,style}){
 const host=useRef(null),latest=useRef(options);latest.current=options;
 useEffect(()=>{let disposed=false,controller;const current=latest.current,live=Object.fromEntries(Object.entries(current).map(([key,value])=>[key,typeof value==='function'?(...args)=>latest.current[key]?.(...args):value]));fetch(new URL('./buttons.css',import.meta.url)).then(response=>{if(!response.ok)throw Error('Styles unavailable');return response.text();}).then(cssText=>{if(disposed)return;const api=globalThis.SLGlassInputs["glass-input-attachments"];controller=api[demo?'mountPreview':'mount'](host.current,{scene:initialScene,fontAssets,cssText,...live,assetBase:current.assetBase||new URL('./',import.meta.url)});}).catch(()=>{if(!disposed)host.current.textContent='Styles could not load.';});return()=>{disposed=true;controller?.destroy();};},[demo]);
 return <div ref={host} className={className} style={style} aria-label="Attachments"/>;
}
