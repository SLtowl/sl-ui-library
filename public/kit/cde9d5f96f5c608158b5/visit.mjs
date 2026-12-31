// One lifetime per visible section. The document, location and browser
// history are shared. Each visit owns its controls, timers and observers.
// A layout read after appending each card forces a synchronous reflow.
// Share the layout viewport for the current render, including orientation
// changes, and leave the visual viewport (pinch zoom) to the browser.
export const viewport={width:0,height:0}
if(typeof window!=='undefined'){
  function measure(){
    viewport.width=window.innerWidth
    viewport.height=window.innerHeight
  }
  measure()
  window.addEventListener('resize',measure,{capture:true,passive:true})
  window.addEventListener('pageshow',event=>{if(event.persisted)measure()})
}

class Visit {
  constructor(from,restoring){
    this.from=from
    this.restoring=restoring
    this.controller=new AbortController()
    this.signal=this.controller.signal
    this.waiting=[]
  }
  on(target,type,callback,options={}){
    if(typeof options==='boolean')options={capture:options}
    target.addEventListener(type,callback,{...options,signal:this.signal})
  }
  leave(callback){
    if(this.signal.aborted)callback()
    else this.signal.addEventListener('abort',callback,{once:true})
  }
  watch(observer){
    this.leave(()=>observer.disconnect())
    return observer
  }
  ready(callback){
    if(this.signal.aborted)return
    if(!this.waiting)callback()
    else this.waiting.push(callback)
  }
  show(){
    const work=this.waiting
    if(!work||this.signal.aborted)return
    this.waiting=null
    for(const callback of work)callback()
  }
}

export let visit=new Visit(null,false)
const initial=visit
if(typeof document==='undefined'||document.readyState==='complete')initial.show()
else document.addEventListener('DOMContentLoaded',()=>initial.show(),{once:true})

export function beginVisit(from,restoring){
  visit.controller.abort()
  visit=new Visit(from,restoring)
  return visit
}

// Read row bounds once before mounting previews. A tall desktop or tablet
// may expose four rows while the standard phone only exposes three items.
export function visibleCount(cards){
  let count=0
  for(const card of cards){
    if(card.getBoundingClientRect().top>=innerHeight)break
    count++
  }
  return count
}

// Preloading an entry is inert. Only the first server document boots
// itself. Every later visit calls mount on the already imported module.
export function initialEntry(url,mount){
  if(visit===initial&&[...document.scripts].some(node=>node.src===url&&node.hasAttribute('data-kit-entrypoint'))){
    return mount(initial)
  }
}
