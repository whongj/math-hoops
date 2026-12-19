// Original vector court. Project the same ball-centre curve used by the rule engine.
window.makeView=function(canvas){
 const g=canvas.getContext('2d'),{arc}=Hoops
 let w,H,X,Y,sx,sy,floor,bg,stamp
 function fit(){
  const r=canvas.getBoundingClientRect(),scale=Math.min(devicePixelRatio||1,2)
  w=r.width; H=r.height;canvas.width=Math.round(w*scale);canvas.height=Math.round(H*scale);g.setTransform(scale,0,0,scale,0,0)
  floor=H*.86;sx=w/8.2;sy=H*.141;X=x=>w*.145+sx*x;Y=y=>floor-sy*y;stamp=null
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
  const mx=w*.849,my=H*.178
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
 function player(p){
  g.save();g.translate(X(0),floor);const unit=sy/51;g.scale(unit,unit)
  const skin='#fca46c',a=Math.sin(Math.PI*Math.min(1,p*1.8))
  const leg=(x,y,end)=>{line([[-15,-40],[x,y],[end,-4]],'#0b2033',10);line([[end-3,-3],[end+8,-3]],'#eeeede',6)}
  leg(-29,-22,-38);leg(2,-23,-4)
  line([[-19,-72],[-5,-86],[-6,-97]],skin,7)
  line([[-18,-66],[-16,-40]],'#091f2b',25)
  line([[-18,-66],[-16,-43]],'#bded54',21)
  circ(-18,-81,10,skin);circ(-21,-85,10,'#102031');circ(-29,-80,5,'#102031')
  circ(-12,-81,1.2,'#142527');line([[-9,-78],[-7,-77]],skin,3)
  text('7',-17,-55,'#142d29',15)
  line([[-12,-68],[2+a*4,-77-a*6],[4+a*5,-94-a*8],[9+a*5,-98-a*3]],skin,7)
  g.restore()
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
 function draw(c,h,k,result,phase=0,reveal=false){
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
   text('('+h+', '+k+')',X(h),Y(k)-23,lime,w<500?11:14)
  }
  player(phase)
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
  ball(bx,by,Math.max(6,sy*.17),phase*9)
 }
 return {fit,draw,point(e){const b=canvas.getBoundingClientRect();return [(e.clientX-b.left-X(0))/sx,(floor-e.clientY+b.top)/sy]}}
}
