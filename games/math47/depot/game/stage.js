// Scene backdrop and the floating guide. Coordinates are CSS pixels.
(()=>{
const canvas=document.querySelector('#stage'),ctx=canvas.getContext('2d')
function scenery(){
 const w=innerWidth,h=innerHeight,d=devicePixelRatio,sty=getComputedStyle(document.body)
 canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.scale(d,d)
 const ink=sty.getPropertyValue('--a'),glow=sty.getPropertyValue('--hi')
 const gradient=ctx.createRadialGradient(w*.7,h*.38,0,w*.7,h*.38,w*.88)
 gradient.addColorStop(0,sty.getPropertyValue('--panel'));gradient.addColorStop(1,sty.getPropertyValue('--bg'))
 ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h)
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
 return '<g transform="translate(56 171)"><g id="guideBot" data-ga-art-actor class="'+pose+'"><path stroke="#fff5be" stroke-width="7" stroke-linecap="round" d="M-12 23L-29 '+(pose==='work'||pose==='celebrate'?'5':'28')+' M12 23L29 '+(pose==='react'||pose==='celebrate'?'5':'28')+'"/><rect x="-17" y="9" width="34" height="30" rx="12" fill="'+colour+'" stroke="#261b3d" stroke-width="4"/><rect x="-31" y="-27" width="62" height="46" rx="19" fill="'+colour+'" stroke="#261b3d" stroke-width="5"/><rect x="-23" y="-20" width="46" height="33" rx="13" fill="#261b3d"/><path d="M-10 -12v6M10 -12v6 '+smile+'" fill="none" stroke="'+colour+'" stroke-linecap="round" stroke-width="4"/></g></g>'
}
window.__GA_LIFE__=()=>{
 const el=document.querySelector('#guideBot')
 if(!el)return {actors:[]}
 const rect=el.getBoundingClientRect(),world=document.querySelector('[data-ga-world]').getBoundingClientRect()
 return {actors:[{id:'guide',role:'npc',revision,state:pose,action,x:rect.left+rect.width/2-world.left,y:rect.top-world.top,height:rect.height}]}
}
})()
;(()=>{
 const stage=document.getElementById('stage'),c=stage.getContext('2d')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let start=-2000,last=-100,base=null,actor,waves,birds
 window.stageAction=(action,s)=>{
  start=action?performance.now():-2000
  actor=document.getElementById('guideBot')
  waves=document.querySelectorAll('.wave');birds=document.querySelectorAll('.bob')
  
 }
 function snapshot(){
  base=document.createElement('canvas');base.width=stage.width;base.height=stage.height
  base.getContext('2d').drawImage(stage,0,0)
 }
 snapshot();addEventListener('resize',snapshot)
 function animate(t){
  requestAnimationFrame(animate)
  if(document.documentElement.dataset.gaState==='paused')return
  const quiet=reduced.matches, dt=quiet?1:Math.min(1,Math.max(0,(t-start)/600))
  const pop=Math.sin(dt*Math.PI)*(1-dt)
  if(actor){
   actor.setAttribute('transform','translate(0 '+(quiet?0:8*Math.sin(t/340)-24*pop)+') rotate('+(quiet?0:30*pop)+')')
   // Keep the reading still as the guide reacts, including on a live motion setting change.
   for(const el of waves)el.setAttribute('transform','translate('+(quiet?0:18*Math.sin(t/540))+',0)')
   for(const el of birds)el.setAttribute('transform','translate(0,'+(quiet?0:11*Math.sin(t/490))+')')
  }
  // Use a common timeline for particles. Never accumulate the delay of a skipped frame.
  const tick=Math.floor(t/64)*64
  if(tick===last)return
  last=tick
  const w=innerWidth,h=innerHeight
  c.globalAlpha=1;c.drawImage(base,0,0,w,h)
  if(quiet)return
  c.fillStyle=getComputedStyle(document.body).getPropertyValue('--hi')
  // Keep the court continuous beneath the controls. Dim the drifting
  // lights as they approach a reading and extinguish them before its edge.
  const margins=[...document.querySelectorAll('aside, #clue, header, .bar')]
    .map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height)
  const radius=Math.max(3,Math.min(9,w/165))
  for(let i=0;i<72;i++){
   const x=(w*(i*.618%1)+tick*.026)%w,y=h*(i*.3827%1)+Math.sin(tick/710+i)*18
   const gap=Math.min(...margins.map(r=>Math.max(r.left-x,x-r.right,r.top-y,y-r.bottom)))
   if(gap<=radius)continue
   c.globalAlpha=.36*Math.min(1,(gap-radius)/24)
   c.beginPath();c.arc(x,y,radius,0,Math.PI*2);c.fill()
  }

 }
 requestAnimationFrame(animate)
})()
