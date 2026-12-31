// Scene backdrop and the floating guide. Coordinates are CSS pixels.
(()=>{
const canvas=document.querySelector('#stage'),ctx=canvas.getContext('2d',{alpha:false})
function scenery(){
 const w=innerWidth,h=innerHeight,d=devicePixelRatio,sty=getComputedStyle(document.body)
 canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.scale(d,d)
 const ink=sty.getPropertyValue('--a'),glow=sty.getPropertyValue('--hi')
 // Chart depth bands are static. Paint them only when the viewport changes.
 ctx.fillStyle=sty.getPropertyValue('--bg')
 ctx.fillRect(0,0,w,h)
 const depth=(level,paint)=>{
  ctx.beginPath()
  ctx.moveTo(0,0)
  ctx.lineTo(w,0)
  ctx.lineTo(w,h*(level-.08))
  ctx.bezierCurveTo(w*.68,h*(level+.15),w*.54,h*(level-.25),w*.27,h*level)
  ctx.quadraticCurveTo(w*.12,h*(level+.12),0,h*(level+.05))
  ctx.closePath()
  ctx.fillStyle=paint
  ctx.fill()
 }
 depth(.82,'#102039')
 depth(.63,'#12253e')
 depth(.44,'#152a44')
 depth(.25,sty.getPropertyValue('--panel'))
 const line=(x,y,b,c)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(b,c);ctx.stroke()}
 const ring=(x,y,r)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke()}
 ctx.strokeStyle=ink;ctx.globalAlpha=.08
 if(document.body.className==='bridge'){
  for(let x=0;x<w;x+=24)line(x,0,x,h)
  for(let y=0;y<h;y+=24)line(0,y,w,y)
  ctx.lineWidth=3
  for(let i=-1;i<6;i++){
   const x=i*w/4,y=h*.97
   line(x,y,x+w/8,y-100);line(x+w/8,y-100,x+w/4,y);ring(x,y,9)
   line(x,y-100,x+w/4,y-100);line(x,y,x+w/4,y)
  }
 }else if(document.body.className==='chance'){
  ctx.strokeStyle=glow;ctx.lineWidth=2
  for(let j=0;j<100;j++){
   const x=(j*137.13)%w,y=(j*j*11.17)%h,r=6+j%13
   if(j%2)ring(x,y,r)
   else{line(x-r,y,x+r,y);line(x,y-r,x,y+r)}
  }
  for(let i=0;i<6;i++)ring(w*.85,h*.87,50+i*16)
 }else{
  ctx.lineWidth=2
  for(const [x,y,r] of [[.14,.27,150],[.82,.7,180],[.54,.98,115],[.98,.03,98]]){
   ring(x*w,y*h,r);ring(x*w,y*h,r-12);ring(x*w,y*h,r*.6)
   for(let i=0;i<60;i++){
    const a=i*Math.PI/30,b=i%5?5:22
    line(w*x+Math.sin(a)*r,h*y+Math.cos(a)*r,w*x+Math.sin(a)*(r+b),h*y+Math.cos(a)*(r+b))
   }
  }
 }
}
scenery();addEventListener('resize',scenery)
let revision=0,action=null,pose='idle'
window.courtGuide=(s,a)=>{
 if(a){revision++;action=a.id;pose=s.end==='fail'?'fail':s.end?'celebrate':s.turn%2?'work':'react'}
 else if(!s.turn){pose='idle';action=null}
 const smile=pose==='fail'?'M-9 8Q0 0 9 8':pose==='celebrate'?'M-11 3Q0 20 11 3Z':'M-8 4Q0 11 8 4'
 const colour=pose==='fail'?'#ff997f':pose==='celebrate'?'#8df5bc':'#fff0b9'
 return '<g transform="translate(73 64)"><g id="guideBot" data-ga-art-actor class="'+pose+'"><path stroke="#fff5be" stroke-width="7" stroke-linecap="round" d="M-12 23L-29 '+(pose==='work'||pose==='celebrate'?'5':'28')+' M12 23L29 '+(pose==='react'||pose==='celebrate'?'5':'28')+'"/><rect x="-17" y="9" width="34" height="30" rx="12" fill="'+colour+'" stroke="#261b3d" stroke-width="4"/><rect x="-31" y="-27" width="62" height="46" rx="19" fill="'+colour+'" stroke="#261b3d" stroke-width="5"/><rect x="-23" y="-20" width="46" height="33" rx="13" fill="#261b3d"/><path d="M-10 -12v6M10 -12v6 '+smile+'" fill="none" stroke="'+colour+'" stroke-linecap="round" stroke-width="4"/></g></g>'
}
window.__GA_LIFE__=()=>{
 const el=document.querySelector('#guideBot')
 if(!el)return {actors:[]}
 const rect=el.getBoundingClientRect(),world=document.querySelector('[data-ga-world]').getBoundingClientRect()
 return {actors:[{id:'guide',role:'npc',revision,state:pose,action,x:rect.left+rect.width/2-world.left,y:rect.top-world.top,height:rect.height}]}
}
})()
// Move only the guide during a reaction. Use elapsed presentation time, not a
// compositor animation that keeps advancing after the simulation pauses.
;(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let actor,frame,elapsed,last
 const paused=()=>document.hidden||document.documentElement.dataset.gaState==='paused'
 function stop(){
  cancelAnimationFrame(frame)
  actor?.style.removeProperty('transform')
  actor=null
 }
 function paint(){
  const t=Math.min(1,elapsed/520)
  const rise=Math.sin(Math.PI*Math.sqrt(t))
  actor.style.transform='translateY('+(-14*rise*100/128)+'%) rotate('+(14*rise)+'deg)'
 }
 function step(){
  if(!actor||paused())return
  const now=performance.now()
  elapsed+=Math.max(0,now-last)
  last=now
  if(elapsed>=520||!actor.isConnected)return stop()
  paint()
  frame=requestAnimationFrame(step)
 }
 function sync(){
  cancelAnimationFrame(frame)
  if(!actor||paused())return
  last=performance.now()
  frame=requestAnimationFrame(step)
 }
 window.stageAction=action=>{
  stop()
  if(!action||reduced.matches)return
  actor=document.querySelector('#scene .navigator')
  if(!actor)return
  elapsed=0
  paint()
  sync()
 }
 reduced.addEventListener('change',()=>{if(reduced.matches)stop()})
 document.addEventListener('visibilitychange',sync)
 new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-ga-state']})
})()
// Small ripples drift behind the map. Keep the chart sharp and redraw only
// the patches covered by the previous crests. No continuous animation loop.
;(()=>{
 const canvas=document.getElementById('stage'),ctx=canvas.getContext('2d')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const base=document.createElement('canvas'),patches=[]
 let timer
 function restore(){
  ctx.save()
  ctx.resetTransform()
  ctx.globalAlpha=1
  for(const box of patches)ctx.drawImage(base,...box,...box)
  patches.length=0
  ctx.restore()
 }
 let busyUntil=0,waterStep=0
 function prioritizeInput(){busyUntil=performance.now()+220}
 for(const event of ['pointerdown','pointerup','keydown','click']){
  document.addEventListener(event,prioritizeInput,{capture:true,passive:true})
 }
 function tide(){
  if(performance.now()<busyUntil)return
  restore()
  const width=innerWidth,height=innerHeight,d=devicePixelRatio
  const time=++waterStep*.12
  const size=Math.max(6,Math.min(14,width/80))
  const banks=Array.from(document.querySelectorAll('header,aside,.bar,#clue'),e=>e.getBoundingClientRect())
  ctx.save()
  ctx.strokeStyle='#8debd9'
  ctx.lineCap='round'
  ctx.lineWidth=Math.max(2,size*.32)
  for(let i=0;i<80;i++){
   const x=(width*((i*.618)%1)+time*22)%(width+size*2)-size
   const y=height*((i*.3827)%1)+Math.sin(time*1.7+i)*13
   const gap=Math.min(...banks.map(r=>Math.max(r.left-x,x-r.right,r.top-y,y-r.bottom)))
   if(gap<size)continue
   ctx.globalAlpha=.4*Math.min(1,(gap-size)/18)
   ctx.beginPath()
   ctx.moveTo(x-size,y)
   ctx.quadraticCurveTo(x-size*.5,y+size*.6,x,y)
   ctx.quadraticCurveTo(x+size*.5,y-size*.6,x+size,y)
   ctx.stroke()
   const pad=Math.ceil(size*d*1.4)+2
   patches.push([Math.floor(x*d)-pad,Math.floor(y*d)-pad,2*pad,2*pad])
  }
  ctx.restore()
 }

 document.addEventListener('voyagestart',()=>{
  waterStep=0
  busyUntil=performance.now()+220
  restore()
  sync()
 })
 function sync(){
  clearInterval(timer)
  if(document.documentElement.dataset.gaState==='ready'){
   waterStep=0
   restore()
  }
  if(reduced.matches){
   ctx.save()
   ctx.resetTransform()
   ctx.globalCompositeOperation='copy'
   ctx.globalAlpha=1
   ctx.drawImage(base,0,0)
   ctx.restore()
   patches.length=0
   return
  }
  if(document.hidden||document.documentElement.dataset.gaState==='paused')return
  timer=setInterval(tide,120)
 }
 function resize(){
  patches.length=0
  base.width=canvas.width
  base.height=canvas.height
  base.getContext('2d').drawImage(canvas,0,0)
  sync()
 }
 resize()
 addEventListener('resize',resize)
 document.addEventListener('visibilitychange',sync)
 reduced.addEventListener('change',sync)
 new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-ga-state']})
})()
