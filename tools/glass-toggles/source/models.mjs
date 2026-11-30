export function focusClock(duration=25, now=()=>performance.now()){
 let minutes=duration,remaining=duration*60000,started=null;
 const value=()=>Math.max(0,remaining-(started===null?0:now()-started));
 return{start(){if(started===null&&value()>0)started=now();},pause(){remaining=value();started=null;},duration(next){if(![25,50].includes(next))throw TypeError('Choose 25 or 50 minutes');minutes=next;remaining=next*60000;started=started===null?null:now();},reset(){remaining=minutes*60000;started=null;},get state(){return{minutes,remainingMs:value(),running:started!==null&&value()>0};}};
}
export function draftModel(text='A little room for a good idea.'){
 let enabled=true,draft=String(text),saved=draft,revision=0;
 return{edit(value){draft=String(value);if(enabled&&draft!==saved){saved=draft;revision++;}},enable(value){enabled=!!value;if(enabled&&draft!==saved){saved=draft;revision++;}},get state(){return{enabled,draft,saved,revision,dirty:draft!==saved};}};
}
export const clockLabel=ms=>{const seconds=Math.ceil(Math.max(0,ms)/1000);return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;};
