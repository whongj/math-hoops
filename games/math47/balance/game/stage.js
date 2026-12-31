// Scene backdrop and the floating guide. Coordinates are CSS pixels.
(()=>{
const canvas=document.querySelector('#stage'),ctx=canvas.getContext('2d')
function scenery(){
 const w=innerWidth,h=innerHeight,d=devicePixelRatio,sty=getComputedStyle(document.body)
 canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.scale(d,d)
 const ink=sty.getPropertyValue('--a'),glow=sty.getPropertyValue('--hi')
 // Use two solid clock-face tones instead of a full-screen gradient.
 ctx.fillStyle=sty.getPropertyValue('--bg');ctx.fillRect(0,0,w,h)
 ctx.fillStyle='#2c2343'
 ctx.beginPath();ctx.arc(w*.7,h*.38,w*.42,0,Math.PI*2);ctx.fill()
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
;(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')

 // Restore only the small rectangles previously covered by floating dust.
 const stage=document.getElementById('stage'),ctx=stage.getContext('2d')
 const still=document.createElement('canvas')
 let marks=[],lastPhase
 function cacheRoom(){
  still.width=stage.width;still.height=stage.height
  still.getContext('2d').drawImage(stage,0,0)
  marks=[];lastPhase=null
 }
 cacheRoom();addEventListener('resize',cacheRoom)
 function dust(phase){
  if(phase===lastPhase)return
  lastPhase=phase
  const w=stage.width,h=stage.height,r=Math.ceil(Math.max(3*devicePixelRatio,Math.min(9*devicePixelRatio,w/165)))
  ctx.save();ctx.resetTransform();ctx.globalAlpha=1
  for(const [x,y,d] of marks)ctx.drawImage(still,x,y,d,d,x,y,d,d)
  marks=[]
  if(phase!==null){
   ctx.fillStyle='#ffb87a';ctx.globalAlpha=.32
   ctx.beginPath()
   for(let i=0;i<54;i++){
    const x=Math.round((w*(i*.618%1)+phase*4.8*devicePixelRatio)%w)
    const y=Math.round(h*(i*.3827%1)+Math.sin(phase/4+i)*18*devicePixelRatio)
    ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,2*Math.PI)
    marks.push([x-r-1,y-r-1,2*r+2])
   }
   ctx.fill()
  }
  ctx.restore()
 }
 let actor,sparks,timer,react,tick,raf,started,drift=0,driftAt=0
 function paint(){
  if((document.hidden||document.documentElement.dataset.gaState==='paused')&&!reduced.matches)return
  // Prioritize the moving lock and guide before refreshing the backdrop.
  if(reduced.matches||!react||tick>=20)dust(reduced.matches?null:Math.floor(tick/6))
  const dt=react&&!reduced.matches?Math.min(1,tick/20):1
  const pop=dt===1?0:Math.sin(dt*Math.PI)*(1-dt)
  if((react&&tick<=20)||reduced.matches)actor.style.transform=`translateY(${-100*24*pop/128}%) rotate(${30*pop}deg)`
  if(!reduced.matches){
   const now=performance.now()
   if((react&&tick<3)||now-driftAt<90)return
   drift+=Math.min(120,now-driftAt)/360
   driftAt=now
  }else drift=0
  const y=reduced.matches?0:Math.round(16*Math.sin(drift))
  const offset=`translateY(${y}px)`
  if(sparks.style.transform!==offset)sparks.style.transform=offset
 }
 function cancel(){
  clearTimeout(timer)
  cancelAnimationFrame(raf)
 }
 function schedule(){
  cancel()
  if(!actor||!sparks||document.hidden)return
  if(reduced.matches){paint();return}
  const t=Math.floor((performance.now()-started)/30)
  if(t!==tick){
   tick=tick<20&&t>=20?20:t
   paint()
  }
  if(react&&tick<20)raf=requestAnimationFrame(schedule)
  else timer=setTimeout(schedule,90)
 }
 document.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button!==0||reduced.matches)return
  if(!event.target.closest('[data-ga-action],[data-brass]'))return
  cancel()
  timer=setTimeout(schedule,120)
 },{passive:true})
 window.stageAction=(action,state)=>{
  actor=document.querySelector('.guideTile')
  sparks=document.getElementById('sparks')
  react=!!action
  started=performance.now()
  // Time spent reading the cover must not carry over into the first move.
  // Keep the existing drift through subsequent actions in the same room.
  if(!react&&!state.turn){
   drift=0
   driftAt=started
   if(sparks)sparks.style.transform='translateY(0px)'
  }
  tick=-1
  schedule()
 }
 document.addEventListener('visibilitychange',schedule)
 reduced.addEventListener('change',schedule)
})()
