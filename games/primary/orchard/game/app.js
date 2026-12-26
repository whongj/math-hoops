// Shared drawing primitives. Geometry and labels use the current rule state.
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const group=(x,y,body,k=1)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+body+'</g>'
const rect=(x,y,w,h,fill,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'"/>'
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const label=(x,y,t,size=30,color='#fffbee')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" fill="'+color+'">'+t+'</text>'
const row=(...items)=>'<div class="controls">'+items.join('')+'</div>'
const viewBox=body=>'<svg viewBox="0 0 720 432" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>'
// A prop is one actual object in the 720 × 432 drawing. Native buttons
// provide identical pointer, touch and keyboard activation. There is no
// second control bank for the same moves. Keep all art inside its hit box.
function propsFor(allowed){
 return (id,x,y,w,h,art,title=Lesson.labels[id],which='',accessible=title)=>{
  if(!allowed.includes(id))return ''
  const style='left:'+x/7.2+'%;top:'+y/4.32+'%;width:'+w/7.2+'%;height:'+h/4.32+'%'
  const image=art?'<svg aria-hidden="true" viewBox="0 0 '+w+' '+h+'">'+art+'</svg>':''
  return '<button type="button" class="prop '+which+'" style="'+style+'" data-ga-action="'+id+'" data-move="'+id+'" data-ga-world-object="'+id+'" aria-label="'+accessible+'" aria-describedby="guide">'+image+
   '<span data-ga-preview data-ga-impact="'+(id==='go'?'high':'low')+'">'+title+'</span></button>'
 }
}
const wheel=(x,y)=>group(x,y,dot(0,0,16,'#0c2635')+dot(0,0,8,'#d3f0ed')+dot(0,0,4,'#71879a'))
// A parked lorry carries the student's current order.
function lorry(cargo){
 return rect(9,54,173,34,'#ee6744',9)+rect(116,18,50,57,'#ffbd46',10)+
  '<path d="M152 18L180 46V72H146Z" fill="#ffbd46"/><path d="M131 28H151L168 48H131Z" fill="#164b63"/>'+
  rect(169,62,15,10,'#fff8bb',4)+wheel(47,87)+wheel(146,87)+cargo
}
function delivery(s,name){
 if(s.end==='fail')return '<g transform="rotate(-10 562 287)">'+rect(485,252,163,61,'#8f3528',15)+label(566,295,'退回 ↶',33)+'</g>'
 if(!s.end)return ''
 const wheels=[134,482].map(x=>group(x,115,dot(0,0,36,'#172d42')+dot(0,0,19,'#abc9ce')+dot(0,0,9,'#295369'))).join('')
 if(name==='orchard'||name==='market'||name==='festival'){
  const count=name==='orchard'?s.n:name==='market'?s.q:s.loaded
  const cargo=many(count,i=>group(63+(i%6)*62,38-68*Math.floor(i/6),name==='orchard'?basket(Lesson.split(s).x,Lesson.split(s).y):name==='market'?product(Lesson.bill(s).g.item):rect(-81,-88,162,135,'#e69948',6)+rect(-15,-88,30,80,'#ffe08d'),name==='market'?.48:.27))
  return group(62,183,rect(10,56,574,65,'#eb7048',14)+rect(404,-52,158,142,'#ffb84a',25)+rect(469,-32,81,76,'#204963',20)+rect(541,69,41,23,'#fff9bf',9)+wheels+cargo+label(279,101,count+({market:' 件到货',festival:' 盒出发',orchard:' 篮送达'})[name],30))
 }
 if(name==='pigment')return group(360,210,'<path d="M-91 -88Q0 -147 91 -88V21L0 108L-91 21Z" fill="none" stroke="#fff6b0" stroke-width="10"/><path d="M-57 -4L-8 41L67 -49" stroke="#fff6b0" fill="none" stroke-width="16"/>')
 if(name==='warehouse')return rect(110,99,500,189,'#cb8444',16)+rect(309,99,102,189,'#f7c366')+rect(155,152,159,81,'#fff5c3',6)+label(235,205,s.cargo.length+' 块 ✓',36,'#664228')
 return group(360,310,rect(-214,-36,428,73,'#196441',30)+label(0,12,s.a+s.b+' 件 · 已签收',37))
}

const apple='<path d="M0 -10C-19 -25 -27 2 -12 15Q-5 21 0 17Q12 23 18 4C24 -12 9 -20 0 -10" fill="#e94435"/><path d="M1 -10Q-2 -23 14 -22Q14 -10 1 -10" fill="#416631"/><path d="M-11 -6l-2 5" stroke="#ffd9b0" stroke-width="4" stroke-linecap="round"/>'
const pear='<path d="M-7 -10Q0 -23 7 -10C8 0 19 2 15 13Q12 22 0 21Q-22 21 -13 4Z" fill="#ffcd37"/><path d="M0 -14l4 -9" stroke="#73402e" stroke-width="4"/>'+dot(-7,6,3,'#fffaac')
function produce(a,b){
 const n=a+b,cols=Math.min(6,n),scale=Math.min(.85,3.7/cols,2.3/Math.ceil(n/cols))
 return many(n,i=>group((i%cols-(cols-1)/2)*scale*38,-Math.floor(i/cols)*scale*35,i<a?apple:pear,scale))
}
function basket(a,b){
 return '<path d="M-85 -12Q-70 -150 0 -137Q70 -150 85 -12" fill="none" stroke="#a6612d" stroke-width="12"/>'+
 rect(-99,-63,198,79,'#794328',17)+group(0,-77,produce(a,b))+
 '<path d="M-103 -45H103L88 18Q0 35 -88 18Z" fill="#dc8a42"/>'+many(7,i=>rect(-80+i*25,-39,10,55,'#efaa56',5))+rect(-108,-54,216,16,'#ffc26a',7)+rect(-64,-32,128,45,'#512e23',15)+group(-40,-10,apple,.73)+group(22,-10,pear,.73)+label(-12,0,a,27)+label(49,0,b,27)
}
delivery=s=>{
 if(s.end==='fail')return rect(510,354,190,60,'#8f3528',15)+label(636,395,'退回',30)+
  '<path d="M549 385H570Q587 386 581 403M548 385L564 371M548 385L564 400" fill="none" stroke="#ffedac" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'
 if(!s.end)return ''
 const {x,y}=Lesson.split(s),tiers=Math.ceil(s.n/6)
 const rack=rect(85,236-60*tiers,382,60*tiers+12,'#153d3e',8)+
  many(tiers,i=>rect(85,233-60*i,382,7,'#ffce7c',3))+
  many(s.n,i=>group(118+63*(i%6),226-60*Math.floor(i/6),basket(x,y),.27))
 const wheels=[196,544].map(x=>group(x,298,dot(0,0,36,'#172d42')+dot(0,0,19,'#abc9ce')+dot(0,0,9,'#295369'))).join('')
 return rack+rect(72,239,574,65,'#eb7048',14)+rect(475,131,149,142,'#ffb84a',25)+rect(531,151,81,76,'#204963',20)+rect(603,252,41,23,'#fff9bf',9)+wheels+label(341,284,s.n+' 篮送达',37)
}
// Empty baskets hang on either side of the workbench. The full order only
// moves to the vehicle after a successful delivery. A return keeps every bin.
function spare(sign){
 const stroke=d=>' <path d="'+d+'" stroke="#fff" stroke-width="8" stroke-linecap="round"/>'
 const stack=many(3,i=>group(72,89-i*19,'<path d="M-55 -25H55L42 8H-42Z" stroke="#6d391c" stroke-width="4" fill="#e9a454"/>'+rect(-59,-33,118,12,'#ffcc78',6)))
 return stack+dot(72,55,36,'#132d3b')+
  dot(72,55,32,sign>0?'#117258':'#983e29')+stroke('M55 55h34'+(sign>0?'M72 38v34':''))
}
function binsFor(s,f,width,height){
 const cols=s.n<=3?s.n:Math.min(6,Math.ceil(s.n/(s.n<=8?2:3)))
 const rows=Math.ceil(s.n/cols),w=width/cols,h=height/rows,k=Math.min(w/226,h/187,1)
 const art=f.baskets.map(([a,b],i)=>group((i%cols+.5)*w,(Math.floor(i/cols)+.5)*h+54*k,basket(s.packed?a:0,s.packed?b:0),k)).join('')
 // Aim at an actual handle, including when the rack has an even column count.
 return {art,handleX:(Math.ceil(cols/2)-.5)*w}
}
window.View={
 help:'点「分装」木牌或上面的果篮就能分装。两边的空篮可以改变篮数，已分装的水果会重新分配。点前两篮挪苹果。预订时先调篮数，再记下预测。点黄车交货。',
 draw(s,b,prop){
 const l=Lesson.levels[s.i],f=Lesson.split(s),rest=s.packed?f.rest:[f.a,f.b]
 const tree=group(0,0,rect(-12,0,24,120,'#875531')+dot(0,0,75,'#367d45')+dot(-13,-25,62,'#59963d')+many(5,i=>group(i*20-50,Math.sin(i*4)*40,apple,.65)))
 const bg=rect(0,0,720,432,'#abe4e1')+dot(568,58,42,'#fff8bc')+'<path d="M0 146Q140 34 380 108T720 71V432H0" fill="#84bc60"/>'+many(6,i=>group(25+i*139,91+(i%2)*9,tree,.7))+rect(0,155,720,295,'#356a44')+many(7,i=>rect(i*108,157,105,275,'#497d4d',8))
 const ready=!document.querySelector('#welcome').hidden
 const wide=ready||s.end||l.skew||l.compare&&!s.packed
 const width=wide?(l.skew&&!s.end?500:610):380, x=(720-width)/2
 const {art:bins,handleX}=binsFor(s,f,width,s.end?180:l.skew&&s.packed?127:160)
 const center=l.predict&&!s.pred?'guess':s.packed?'fix':'pack'
 const moveBins=!ready&&!s.end&&(!s.packed||l.skew)
 const sceneBins=moveBins||s.end==='pass'?'':group(x,s.end?150:144,bins)
 const plank=rect(0,307,720,13,'#294d30')+
  (moveBins&&center!=='fix'?rect(x-6,283,width+12,53,'#733b24',9)+rect(x-6,278,width+12,10,'#ffd184',5)+
   [x+21,x+width-21].map(n=>dot(n,311,6,'#ad7854')).join(''):rect(x-6,304,width+12,10,'#ffda8c',4))
 const arrow='<path d="M0 -21V12M-14 0L0 14L14 0" stroke-width="8" stroke="#fffacf" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
 const props=(moveBins?prop(center,x,102,width,center==='fix'?181:232,group(0,center==='fix'?-3:15,bins)+(center==='pack'?group(handleX,21,dot(0,0,25,'#235641')+arrow):'')):'')+
  prop('minus',7,139,141,142,spare(-1))+prop('plus',572,139,141,142,spare(1))+
  prop('go',513,308,194,119,lorry(group(47,36,apple,1.15)+group(86,34,pear,1.05)+rect(9,52,106,36,'#853320',6)))
 const banner=rect(123,20,484,78,'#fff9db',39)+label(209,70,s.packed?'还剩':'库存',32,'#234739')+group(316,57,apple,1.35)+label(375,70,rest[0],38,'#234739')+group(480,58,pear,1.28)+label(543,70,rest[1],38,'#234739')
 const why=value=>{
  const id='why'+value,chosen=s.why===value
  return '<button data-ga-action="'+id+'" aria-pressed="'+chosen+'" class="'+(chosen?'sel':'')+'"><span data-ga-preview data-ga-impact="low">'+(chosen?'✓ ':'')+Lesson.labels[id]+'</span></button>'
 }
 const panel='<div class="formula"><span>苹果 '+f.a+'</span><span>梨 '+f.b+'</span><span>当前 '+s.n+' 篮</span></div>'+
  (l.reason?'<div>为什么能分完？</div>'+row(why(1),why(2)):'')+
  (s.packed&&(!s.msg.startsWith('每篮')||l.skew)?'<div>'+(l.skew?'前两篮各有 '+f.baskets[0][0]+'、'+f.baskets[1][0]+' 个苹果':'每篮 '+f.x+' 个苹果、'+f.y+' 个梨')+'</div>':'')
 const history=s.trials.length?' <span class="trials">分完记录　'+s.trials.join('、')+' 篮</span>':''
 const clue=(l.compare?'试两种能分完的装法，交出篮数多的。':l.skew?'把前两篮调成一样多。':l.predict?'先预订篮数，再分装，交出最多篮。':'每篮一样，全分完，篮数最多。')+history
 const closed=s.end==='fail'&&s.remaining===0
 const shutters=rect(0,101,720,331,'#521f2d')+many(8,i=>rect(0,108+40*i,720,34,'#88402e',4))+
  rect(164,102,392,43,'#fff1cc',15)+label(360,133,'本轮结束 · 对照各篮',29,'#52263a')
 return {scene:bg+(s.end?'':plank)+(closed?shutters:'')+sceneBins+banner,props,clue:s.packed&&!s.i&&!s.end?'调篮数，分完后交货。'+history:clue,panel,guide:s.msg||(l.predict?'先调篮数，记下预测。':'先点「分装」果篮，看还剩多少。')}
 }}
