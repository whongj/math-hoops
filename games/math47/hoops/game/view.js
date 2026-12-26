// Original vector court. Project the same ball-centre curve used by the rule engine.
window.makeView=function(canvas){
 const g=canvas.getContext('2d'),{arc}=Hoops
 let w,H,X,Y,sx,sy,floor,bg,stamp,span,actors=[],subjects=[],action=null,revision=0,start=0
 function fit(){
  const r=canvas.getBoundingClientRect(),scale=devicePixelRatio||1
  w=r.width; H=r.height;canvas.width=Math.round(w*scale);canvas.height=Math.round(H*scale);g.setTransform(scale,0,0,scale,0,0)
  const overlay=document.querySelector('aside').getBoundingClientRect()
  span=innerWidth>960?overlay.left-8:w
  floor=H*.86;sx=span/8.2;sy=H*.141;X=x=>span*.145+sx*x;Y=y=>floor-sy*y;stamp=null
 }
 function line(points,color,width=1,dash=[]){
  g.beginPath();g.setLineDash(dash);g.lineWidth=width;g.strokeStyle=color;g.lineJoin=g.lineCap='round'
  for(const [x,y] of points)g.lineTo(x,y);g.stroke();g.setLineDash([])
 }
 function rect(x,y,a,b,c){g.fillStyle=c;g.fillRect(x,y,a,b)}
 function circ(x,y,r,c){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill()}
 function text(str,x,y,c='#e7fafa',size=12,pos='center'){
  g.fillStyle=c;g.font='bold '+size+'px system-ui,sans-serif';g.textAlign=pos;g.textBaseline='middle';g.fillText(str,x,y)
 }
 function city(){
  const sky=g.createLinearGradient(0,0,0,H)
  ;['#102639','#29546b','#bb7766','#ff985d'].forEach((c,i)=>sky.addColorStop([0,.35,.63,.83][i],c))
  rect(0,0,w,H,sky)
  let n=891
  const rand=()=>((n=n*16807%2147483647)/2147483647)
  for(let i=0;i<78;i++)circ(rand()*w,rand()*H*.45,rand()*1.05,'#fff9')
  const mx=span*.849,my=H*.178
  for(let i=3;i;i--)circ(mx,my,H*(.048+.017*i),'#ffe7ab0a')
  circ(mx,my,H*.048,'#fff0bf')
  for(let j=0;j<2;j++){
   for(let x=-5;x<w;){
    const width=w*(.02+.046*rand()),y=H*(.53+j*.14+rand()*.17)
    const c=j?'#102d39':'#405068'
    rect(x,y,width,H-y,c)
    if(rand()>.6){rect(x+width*.22,y-6,width*.5,8,c);rect(x+width*.5,y-20,1,22,c);circ(x+width*.5,y-20,1.2,'#ff967f')}
    for(let m=x+3;m<x+width-3;m+=6)for(let k=y+6;k<floor;k+=8)if(rand()>.64)rect(m,k,2.5,3,rand()>.5?'#ffd0918a':'#87dbde69')
    x+=width-1
   }
  }
  rect(0,0,w,floor,'#0418252a')
  for(let i=0;i<8;i++)line([[X(i),Y(5.35)],[X(i),floor]],'#dbfaff29')
  for(let i=1;i<6;i++){line([[X(0),Y(i)],[X(6.85),Y(i)]],'#f4fffc29');if(i>2)text(i+'',X(0)-12,Y(i),'#fff9de',11)}
  rect(0,floor,w,H-floor,'#204954');rect(0,floor,w,2,'#92dfbf')
  for(let i=-1;i<8;i++)line([[X(i),floor],[X(i)+(i-3)*5,H]],'#65afb753')
  for(let i=0;i<7;i++)text(i+(i===6?' m':''),X(i),floor+H*.081,'#edf7ef',11)
  line([[0,H-3],[w,H-3]],'#75bfb88a',2)
  bg=document.createElement('canvas');bg.width=canvas.width;bg.height=canvas.height
  bg.getContext('2d').drawImage(canvas,0,0);stamp=w
 }
 function player(p,pose,kick){
  g.save();g.translate(X(0),floor);const unit=Math.min(sy/51,span*.00305);g.scale(unit,unit)
  const skin='#fca46c',a=Math.sin(Math.PI*Math.min(1,p*1.8))
  const lean=pose==='fail'?-5:pose==='celebrate'?6:pose==='work'?kick*6:0
  const leg=(x,y,end)=>{line([[-15,-40],[x,y],[end,-4]],'#0b2033',10);line([[end-3,-3],[end+8,-3]],'#eeeede',6)}
  leg(-29,-22,-38);leg(2,-23,-4)
  g.translate(0,-lean)
  line([[-19,-72],[-5,-86],[-6,-97]],skin,7)
  line([[-18,-66],[-16,-40]],'#091f2b',25)
  line([[-18,-66],[-16,-43]],'#bded54',21)
  circ(-18,-81,10,skin);circ(-21,-85,10,'#102031');circ(-29,-80,5,'#102031')
  circ(-12,-81,1.2,'#142527');line([[-9,-78],[-7,-77]],skin,3)
  text('7',-17,-55,'#142d29',15)
  line([[-12,-68],[2+a*4+kick*8,-77-a*6-kick*6],[4+a*5,-94-a*8],[9+a*5,-98-a*3]],skin,7)
  g.restore()
  const bounds=canvas.getBoundingClientRect(),left=bounds.x+X(0),base=bounds.y+floor
  const box=(dx,dy,width,height)=>({x:left+dx*unit,y:base+dy*unit,width:width*unit,height:height*unit})
  actors=[{id:'seven',role:'player',state:pose,revision,action,x:X(0)-18*unit,y:floor-(81+lean)*unit,height:94*unit}]
  const foot={x:left-4*unit,y:base}
  subjects=[{id:'seven',kind:'actor',layer:canvas,bounds:box(-44,-104-lean,62,104+lean),
   face:box(-28,-91-lean,20,20),root:{x:0,y:0},height:2,contact:{point:foot,surface:{...foot}}}]
 }
 function ball(x,y,r,spin){
  g.save();g.translate(x,y);g.rotate(spin)
  circ(0,0,r+1.4,'#291b1a');circ(0,0,r,'#ff772b')
  g.beginPath();g.arc(0,0,r,0,7);g.clip()
  g.strokeStyle='#522417';g.lineWidth=1.25;g.beginPath()
  g.moveTo(-r,0);g.lineTo(r,0);g.moveTo(0,-r);g.lineTo(0,r)
  for(let s of [-1,1]){g.moveTo(s*r*.94,-r);g.quadraticCurveTo(-s*r*.12,0,s*r*.94,r)}
  g.stroke();circ(-r*.35,-r*.47,r*.21,'#ffe38b88');g.restore()
 }
 function draw(c,h,k,result,phase=0,reveal=false,pressed=false,showBall=false){
  if(!w)fit()
  if(stamp!==w)city();else g.drawImage(bg,0,0,w,H)
  const f=arc(h,k),lime='#d4ff62',orange='#ff7341',x=X(c.d),y=Y(3),r=sx*.22,tx=X(2)
  const pop=result?.hit&&phase>.82?Math.sin(Math.PI*(phase-.82)/.18):0
  line([[x+r+6,floor],[x+r+6,y-36]],'#142934',8)
  line([[x+r+4,y-38],[x+r+4,y+6]],'#d5f6ee',5)
  for(let i=0;i<=6;i++){
   const dx=r*(i/3-1)
   line([[x+dx,y],[x-dx*.6+pop*6,y+sy*.46+pop*7]],'#f7fbdfb8',1.3)
  }
  line([[x-r,y],[x+r,y]],orange,4)
  text(c.d+' m',x+1,y-52,'#fffbc9',w<500?11:14)
  if(!result&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const t=(performance.now()%10800)/10800,px=w*(1.1-t*1.2),py=H*(.08+t*.19)
   line([[px,py],[px+22,py-4]],'#fff8',1);circ(px,py,2,'#fff8ba')
  }
  if(c.min){
   const block=(v,up)=>{
    const b=Y(v),sz=up?-1:1
    rect(tx-6,up?0:b,12,up?b:floor-b,'#152f3d')
    for(let t=b+sz*6;t>0&&t<floor;t+=sz*11)line([[tx-4,t],[tx+4,t+5]],'#ff8f4c',2)
    line([[tx-10,b],[tx+10,b]],'#ffae6e',5)
    text(v+'m',tx-16,b+sz*10,'#fff7ca',w<500?11:13,'right')
   }
   block(c.min,false);if(c.max)block(c.max,true)
  }
  const dots=(start,end,color,dash)=>{
   const pts=[];for(let i=0;i<=100;i++){let t=start+(end-start)*i/100;pts.push([X(t),Y(f.y(t))])}line(pts,color,2.6,dash)
  }
  const end=Math.min(6.8,h+Math.sqrt(k/-f.a))
  if(!result&&c.i<5){
   dots(0,end,lime,[5,7])
   line([[X(h),Y(k)+9],[X(h),floor]],'#e4ffd476',1,[3,5])
   circ(X(h),Y(k),matchMedia('(prefers-reduced-motion: reduce)').matches?15:17+5*Math.sin(performance.now()/370),'#cdff593a');circ(X(h),Y(k),9,lime);circ(X(h),Y(k),4,'#1a363a')
   const nearRim=Math.abs(X(h)-x)<66&&Math.abs(Y(k)-23-(y-52))<26
   text('('+h+', '+k+')',X(h)-(nearRim?72:0),Y(k)-23,lime,w<500?11:14)
  }
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches
  const t=still?0:performance.now(),age=still?0:t-start
  const pose=result?(phase<.82?'react':result.hit?'celebrate':'fail'):action&&age<320?'work':'idle'
  const kick=pose==='work'?Math.min(1,Math.max(0,1-age/320)):0
  player(phase,pressed?'work':pose,pressed?1:kick)
  const screen=canvas.getBoundingClientRect()
  subjects.push({id:'basket',kind:'target',layer:canvas,bounds:{x:screen.left+x-r,y:screen.top+y-3,width:r*2,height:sy*.46+5}})
  // Running lights on the court sideline and a travelling glint around the rim.
  const length=w/24
  for(let i=0;i<24;i++){
   const lx=(t/13+i*length)%w
   rect(lx,H-13,length*.56,10,i%3?'#7cf3da':'#ffcc75')
  }
  // Subtle light bands follow the skyline as the court stays in play.
  for(let i=0;i<25;i++){
   const px=(i*.237*w+t*.018)%w,py=H*(.23+.29*(i%5)/5)+4*Math.sin(t*.004+i)
   line([[px,py],[px+w*.025,py-2]],'#edf9ff85',2)
  }
  const glint=(t/990)%1
  circ(x-r+glint*2*r,y,3,'#ffeab6')
  if(kick>0){
   const focusX=c.i<5?X(h):X(0),focusY=c.i<5?Y(k):Y(2)
   g.beginPath();g.arc(focusX,focusY,16+24*(1-kick),0,Math.PI*2)
   g.strokeStyle=action==='wait'?'#fffbe2':lime;g.lineWidth=3;g.stroke()
  }
  let bx=X(0),by=Y(2)
  if(result){
   const t=Math.min(phase/.82,1),distance=result.stop*t,fall=Math.max(0,(phase-.82)/.18)
   dots(0,distance,result.hit?lime:'#ffbd8f',[5,5])
   bx=X(distance);by=Y(f.y(distance))
   if(fall>0){by+=fall*fall*sy*.94;bx+=result.hit?0:-fall*sx*.38}
   if(reveal&&result.hit)for(let i=0;i<18;i++){
    const a=i*2.4,rad=26+i%5*7
    rect(x+Math.cos(a)*rad,y+Math.sin(a)*rad,4,5,[lime,'#fff3bd',orange][i%3])
   }
  }
  if(showBall&&!result&&c.i>=2&&c.i<5){
   // How much space remains above the defender at x = 2?
   if(c.min){
    const actual=Y(f.y(2)),safe=f.y(2)>c.min+1e-9&&(!c.max||f.y(2)<c.max-1e-9)
    line([[tx+13,Y(c.min)],[tx+13,actual]],safe?lime:orange,3)
    circ(tx+13,actual,4,safe?lime:orange)
   }
  }
  if(showBall&&result&&reveal){
   const cx=result.hit?x:X(result.stop),cy=result.hit?y:Y(f.y(result.stop))
   g.save()
   g.beginPath();g.arc(cx,cy,Math.max(18,sy*.48),0,Math.PI*2)
   g.strokeStyle=result.hit?lime:'#ff8864';g.lineWidth=4;g.stroke()
   if(result.hit)line([[cx-8,cy-8],[cx-2,cy-2],[cx+10,cy-16]],lime,3)
   else for(const d of [-1,1])line([[cx-8,cy+8*d],[cx+8,cy-8*d]],'#ff8864',3)
   g.restore()
  }
  if(pressed){
   g.beginPath();g.arc(bx,by,Math.max(12,sy*.28),0,Math.PI*2)
   g.strokeStyle=lime;g.lineWidth=3;g.stroke()
  }
  if(showBall&&!result)showLaunch(bx,by)
  ball(bx,by,Math.max(6,sy*.17),phase*9)
 }
 window.__GA_LIFE__=()=>({actors})
 window.__GA_ART_STAGE__=()=>({scene:'roof',subjects})
 function react(id){action=id;revision++;start=performance.now()}
 function reset(){action=null;start=0}
 // Both hit regions use CSS pixels and follow the ball centre after resize.
 function launchTag(){
  return {x:Math.min(X(0)+40,X(2)-36),y:Y(2)+Math.min(50,sy*1.16)}
 }
 function onBall(e){
  const b=canvas.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top
  const tag=launchTag()
  return Math.hypot(x-X(0),y-Y(2))<=Math.max(24,sy*.24)
     ||(Math.abs(x-tag.x)<=32&&Math.abs(y-tag.y)<=16)
 }
 function showLaunch(x,y){
  const tag=launchTag()
  line([[x+6,y+12],[tag.x-12,tag.y]],'#d7ff9e',2)
  g.beginPath();g.arc(x,y,Math.max(16,sy*.195),0,Math.PI*2)
  g.strokeStyle='#d7ff9e';g.lineWidth=2;g.stroke()
  g.fillStyle='#09292f'
  g.beginPath();g.roundRect(tag.x-31,tag.y-12,62,24,10);g.fill();g.stroke()
  text('点球出手',tag.x,tag.y,'#eaffb0',13)
 }

 return {onBall,fit,draw,react,reset,point(e){const b=canvas.getBoundingClientRect();return [(e.clientX-b.left-X(0))/sx,(floor-e.clientY+b.top)/sy]}}
}
