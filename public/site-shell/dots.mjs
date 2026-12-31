// Preserve the Docs field's spring and click wave, but repaint only the
// cells under the pointer, their settling neighbours and any live waves.
export function mountDots(canvas){
  const ctx=canvas.getContext('2d')
  const calm=matchMedia('(prefers-reduced-motion: reduce)')
  const styles=getComputedStyle(document.documentElement)
  const probe=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
  function rgb(name){
    probe.fillStyle=styles.getPropertyValue(name).trim()
    probe.fillRect(0,0,1,1)
    return probe.getImageData(0,0,1,1).data.slice(0,3)
  }
  const gap=26,reach=200,base=rgb('--n8'),blue=rgb('--b9')
  const colors=Array.from({length:101},(_,i)=>{
    const c=base.map((n,k)=>Math.round(n+(blue[k]-n)*i/100))
    return 'rgba('+c+','+(.55+.0045*i)+')'
  })
  let cols,rows,dpr,offsetX,offsetY,vx,vy,energy,dirty,frame=0,pointer,resize
  const waves=[]
  function include(x,y,r){
    const l=Math.floor((x-r)/gap),t=Math.floor((y-r)/gap)
    const b=Math.ceil((y+r)/gap),right=Math.ceil((x+r)/gap)
    if(!dirty)dirty={l,t,b,right}
    else{
      dirty.l=Math.min(l,dirty.l);dirty.t=Math.min(t,dirty.t)
      dirty.b=Math.max(b,dirty.b);dirty.right=Math.max(right,dirty.right)
    }
  }
  function wake(){
    if(!frame&&!document.hidden&&!calm.matches)frame=requestAnimationFrame(draw)
  }
  function draw(now){
    frame=0
    while(waves.length&&now-waves[0].start>=900)waves.shift()
    for(const wave of waves){
      wave.age=now-wave.start
      wave.radius=wave.age*.75
      include(wave.x,wave.y,wave.radius+60)
    }
    if(pointer)include(pointer.x,pointer.y,reach)
    if(!dirty)return
    const left=Math.max(0,dirty.l),top=Math.max(0,dirty.t)
    const right=Math.min(cols,dirty.right),bottom=Math.min(rows,dirty.b)
    dirty=null
    ctx.clearRect(left*gap,top*gap,(right-left)*gap,(bottom-top)*gap)
    ctx.fillStyle=colors[0]
    ctx.beginPath()
    let busy=false
    for(let row=top;row<bottom;row++)for(let col=left;col<right;col++){
      const i=row*cols+col,x=(col+.5)*gap,y=(row+.5)*gap
      let tx=0,ty=0,power=0
      if(pointer){
        const dx=x-pointer.x,dy=y-pointer.y,sq=dx*dx+dy*dy
        if(sq<reach*reach){
          const dist=Math.sqrt(sq)
          power=(1-dist/reach)**2
          const push=18*power/(dist||1)
          tx=dx*push;ty=dy*push
        }
      }
      for(const wave of waves){
        const dx=x-wave.x,dy=y-wave.y,dist=Math.sqrt(dx*dx+dy*dy)
        const delta=Math.abs(dist-wave.radius)
        if(delta>=60)continue
        const k=(1-delta/60)*(1-wave.age/900),push=14*k/(dist||1)
        tx+=dx*push;ty+=dy*push;power=Math.max(power,k)
      }
      if(power||energy[i]){
        vx[i]=(vx[i]+(tx-offsetX[i])*.12)*.76
        vy[i]=(vy[i]+(ty-offsetY[i])*.12)*.76
        offsetX[i]+=vx[i];offsetY[i]+=vy[i]
        energy[i]+=(power-energy[i])*.14
        if(!power&&energy[i]<.002){
          energy[i]=vx[i]=vy[i]=offsetX[i]=offsetY[i]=0
        }else{
          if(Math.abs(offsetX[i]-tx)>.05||Math.abs(offsetY[i]-ty)>.05||
             Math.abs(vx[i])>.05||Math.abs(vy[i])>.05||Math.abs(power-energy[i])>.01)busy=true
          // Include the previous displaced pixels in the next clear.
          include(x,y,Math.max(Math.abs(offsetX[i]),Math.abs(offsetY[i]))+4)
        }
      }
      if(energy[i]<=.02){
        ctx.moveTo(x+1.1,y)
        ctx.arc(x,y,1.1,0,2*Math.PI)
      }
    }
    ctx.fill()
    for(let row=top;row<bottom;row++)for(let col=left;col<right;col++){
      const i=row*cols+col,e=energy[i]
      if(e<=.02)continue
      ctx.fillStyle=colors[Math.round(e*100)]
      ctx.beginPath()
      ctx.arc((col+.5)*gap+offsetX[i],(row+.5)*gap+offsetY[i],1.1+2.4*e,0,2*Math.PI)
      ctx.fill()
    }
    if(busy||waves.length)wake()
  }
  function layout(){
    cancelAnimationFrame(frame)
    frame=0;waves.length=0;pointer=null
    dpr=Math.min(devicePixelRatio||1,2)
    canvas.width=innerWidth*dpr;canvas.height=innerHeight*dpr
    ctx.setTransform(dpr,0,0,dpr,0,0)
    cols=Math.ceil(innerWidth/gap+.5);rows=Math.ceil(innerHeight/gap+.5)
    const buffer=()=>new Float32Array(cols*rows)
    offsetX=buffer();offsetY=buffer();vx=buffer();vy=buffer();energy=buffer()
    dirty={l:0,t:0,right:cols,b:rows}
    draw(performance.now())
  }
  addEventListener('pointermove',e=>{
    if(calm.matches||e.pointerType==='touch')return
    pointer={x:e.clientX,y:e.clientY};wake()
  },{passive:true})
  document.documentElement.addEventListener('pointerleave',()=>{pointer=null;wake()})
  addEventListener('pointerdown',e=>{
    if(calm.matches||e.target.closest('a,button,sl-preview'))return
    if(waves.length>=4)waves.shift()
    waves.push({x:e.clientX,y:e.clientY,start:performance.now()})
    wake()
  },{passive:true})
  addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(layout,160)},{passive:true})
  calm.addEventListener('change',layout)
  layout()
}
