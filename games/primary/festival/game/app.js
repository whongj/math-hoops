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

const gear=dot(0,0,21,'#ffbd42')+many(8,i=>'<g transform="rotate('+45*i+')">'+rect(-5,-26,10,13,'#ffbd42',2)+'</g>')+dot(0,0,13,'#b3632b')+dot(0,0,8,'#24374d')
const axle='<g transform="rotate(40)">'+rect(-9,-22,18,44,'#719bc1',4)+rect(-7,-22,8,39,'#daeff6',4)+rect(-14,-25,28,10,'#97c9db',4)+rect(-14,17,28,10,'#97c9db',4)+'</g>'
const bookmark='<path d="M-14 -23H14V24L0 13L-14 24Z" fill="#ed6c49"/>'+dot(0,-17,3,'#ffe0ab')+label(0,8,'京',19)
const sticker=dot(0,0,24,'#fff2bd')+dot(0,0,20,'#37aa91')+'<path fill="#fff3ce" d="M-15 6H14L8 -4L1 1L-4 -8Z"/>'+dot(7,-8,4,'#ffcf52')
function dispatchBackdrop(gift){
 const lantern=rect(-2,0,4,46,'#682c2a')+rect(-7,67,14,23,'#e5943c')+rect(-12,27,24,46,'#ffc958',3)+rect(-23,32,46,36,'#b73025',12)+rect(-13,32,26,36,'#ee5933',10)
 const city=rect(0,0,720,432,'#fcdaa1')+dot(639,60,43,'#fff9de')+
  '<path d="M0 120L130 54L218 110L381 65L490 113L572 64L720 114V202H0Z" fill="#b2aaa0"/>'+
  rect(0,112,720,184,'#942f29')+many(10,i=>rect(i*78,125,53,100,'#c95735',6))+
  '<path d="M-25 30Q90 108 360 17Q648 107 745 30L708 121H12Z" fill="#c27730"/><path d="M-10 39Q138 110 360 25Q621 110 730 39L704 107H16Z" fill="#e9a939"/>'+
  many(35,i=>dot(i*21,111,8,'#f8cb57'))+rect(0,120,720,8,'#237464')+group(670,114,lantern)
 const factory=rect(0,0,720,432,'#173245')+many(9,i=>rect(i*83,10,75,142,'#346287',5)+rect(i*83,19,75,68,'#4e88a9',5))+
  '<path d="M0 10L100 120L200 10L300 120L400 10L500 120L600 10L700 120" stroke="#203e55" stroke-width="14" fill="none"/>'+
  rect(0,110,720,28,'#213f56')+many(19,i=>rect(i*40,114,20,6,'#ffce55',2))+
  rect(638,0,7,54,'#29394d')+rect(670,0,7,54,'#29394d')+rect(626,47,62,28,'#f19937',9)+
  '<path d="M656 74V86C685 96 653 117 646 98" stroke="#ffd165" stroke-width="7" fill="none"/>'
 return (gift?city:factory)+rect(0,251,720,181,gift?'#643832':'#132b40')+
  many(16,i=>rect(i*48,256,44,175,gift?'#7f4838':'#214057',5))
}
function freightBox(gift,w,d){
 const top=gift?'#ffcf78':'#b1e9ed',side=gift?'#b3352e':'#2873a4',front=gift?'#d95337':'#549dc5'
 const box='<path fill="'+side+'" d="M0 0l'+d+' -'+d/2+'v-24L0 -24Z"/>'+
  '<path fill="'+top+'" d="M0 -24l'+d+' -'+d/2+'h-'+w+'L-'+w+' -24Z"/>'+
  rect(-w,-24,w,24,front,2)+rect(-w+5,-18,13,8,'#fffae0',2)+rect(-9,-24,5,24,'#ffc347')
 return '<g stroke="#382e3d" stroke-width="1.3" stroke-linejoin="round">'+box+'</g>'
}
function cargoPlan(s,l){
 const [a,b,h]=l.sizes[s.carrier],[x,y,z]=l.box
 const cols=Math.floor(a/x),rows=Math.floor(b/y)
 const layers=Math.ceil(s.loaded/(rows*cols)),width=a*11+b*7,depth=b*7
 const cells=many(s.loaded,i=>{
  const col=i%cols,row=Math.floor(i/cols)%rows,layer=Math.floor(i/(cols*rows))
  const carton='<g class="parcel" data-layer="'+layer+'">'+freightBox(s.i,x*11,y*7)+'</g>'
  return group((col+1)*x*11+(rows-1-row)*y*7,-24*layer-(rows-1-row)*y*3.5,carton)
 })
 return {a,h,z,layers,width,depth,cells}
}
function pallet(s,l){
 // This is the proposal, not a fit verdict. Keep a common scale for the
 // case and its contents, including material outside the dashed outline.
 const {a,h,z,layers,width,depth,cells}=cargoPlan(s,l)
 const factor=Math.min(1.48,266/width,101/(Math.max(h,layers*z)*12+depth/2))
 const rim=h*12
 const edge=(top)=>'<path d="M0 '+(-top)+'h'+(a*11)+'l'+depth+' -'+depth/2+'h-'+(a*11)+'Z"/>'
 const frame='<g fill="none" stroke="#fffed2" stroke-width="'+3/factor+'" stroke-dasharray="7 4">'+edge(0)+edge(rim)+
  [0,a*11].map(v=>'<path d="M'+v+' 0v-'+rim+'M'+(v+depth)+' '+(-depth/2)+'v-'+rim+'"/>').join('')+'</g>'
 const guide=rect(359,81,300,43,'#152c42',15)+label(509,112,'虚线内高 '+h+' · 盒高 '+z,25)
 return group(515-width*factor/2,227,cells+frame,factor)+guide
}
// Move the actual stack from the draft onto the bed. The two destinations
// use different footprints, and only the first needs a second layer.
const returnStamp=delivery
delivery=(s,name)=>{
 if(s.end!=='pass')return returnStamp(s,name)
 const {width,depth,cells,layers}=cargoPlan(s,Lesson.dispatch(s))
 const scale=Math.min(339/width,126/(24*layers+depth/2))
 const load=group(265-width*scale/2,235,'<g class="shipment">'+cells+'</g>',scale)
 const wheels=[196,544].map(x=>group(x,298,wheel(0,0),2.18)).join('')
 return rect(72,239,574,65,'#eb7048',14)+rect(466,131,158,142,'#ffb84a',25)+
  rect(531,151,81,76,'#204963',20)+rect(603,252,41,23,'#fff9bf',9)+wheels+
  '<g class="flatbed">'+rect(86,235,361,10,'#ffd082',4)+'</g>'+load+
  label(341,284,s.loaded+' 盒出发',30)
}
// A scale model of each available container. Proportions come from the inner
// dimensions. Selection moves this frame onto the vehicle without judging it.
function crate(l,j){
 const [a,b,h]=l.sizes[j],k=123/(a+b*.45),w=k*a,d=k*b*.45,t=Math.min(55,k*h*1.7)
 const face=(pts,c)=>'<polygon points="'+pts+'" fill="'+c+'" stroke="#fdebab" stroke-width="3" stroke-linejoin="round"/>'
 return group(25,73,face('0,0 '+w+',0 '+(w+d)+','+(-d*.57)+' '+d+','+(-d*.57),'#125173')+
  face('0,0 0,'+(-t)+' '+w+','+(-t)+' '+w+',0',j?'#2a9089':'#b27532')+
  face(w+',0 '+w+','+(-t)+' '+(w+d)+','+(-t-d*.57)+' '+(w+d)+','+(-d*.57),j?'#1e625d':'#713f24')+
  face('0,'+(-t)+' '+d+','+(-t-d*.57)+' '+(w+d)+','+(-t-d*.57)+' '+w+','+(-t),'#19394c'))
}
function workBin(s){
 const gift=!!s.i,marks=gift?[bookmark,sticker]:[gear,axle]
 const unstowed=s.n-s.loaded
 const hopper='<path d="M13 106H183L168 193L139 242H54L25 193Z" fill="'+(gift?'#ad3e26':'#22617b')+'" stroke="#ffdb80" stroke-width="6" stroke-linejoin="round"/>'+
  rect(17,97,162,16,'#ffdb80',8)+group(59,148,marks[0])+group(136,148,marks[1])
 const bays=many(4,i=>rect(13+i*43,296,40,104,gift?'#67372c':'#183048',5))
 const stack=many(unstowed,i=>group(42+i%4*43,314+Math.floor(i/4)*16,freightBox(gift,48,22),.53))
 const belt=rect(9,367,177,45,'#184051',11)+many(8,i=>dot(21+i*22,410,8,'#e0a449'))+
  '<path d="M167 371L190 389L167 408" stroke="#ffcd61" stroke-width="7" fill="none"/>'
 return hopper+label(100,280,s.n+' 盒',29)+bays+stack+(unstowed>1&&s.carrier!==null?belt:'')+
  (s.front?dot(22,302,8,'#ffdc64'):'')
}
function hauler(full){
 const cab='<path d="M208 271L232 241H270V323H209Z" fill="#ffb640"/><path d="M218 273L237 251H260V273Z" fill="#123855"/>'+rect(208,287,23,12,'#fff9ca',4)
 return cab+rect(207,306,193,21,'#923e2b',6)+wheel(246,327)+wheel(363,327)+
  rect(266,250,132,55,full?'#9e392a':'#425764',6)+
  (full?rect(262,246,140,10,'#ffdc84',4)+rect(267,297,130,10,'#ffbf58',4):'')
}
function freightPreview(s,l){
 const chosen=s.carrier!==null
 const mission=rect(201,112,497,56,'#15283f',18)+
   label(449,151,'均分成最多盒 · 一次全部运走',31,'#ffdf8c')
 if(!chosen)return workBin(s)+mission+
  [0,1].map(j=>group(248+j*239,207,crate(l,j))+label(335+j*239,199,l.sizes[j].join('×'),28)).join('')
 const alt=1-s.carrier,full=s.loaded&&s.loaded===s.n
 const rotate=group(293,159,'<g transform="rotate('+(s.rotated?90:0)+')">'+
  rect(s.rotated?-46:-58,s.rotated?-32:-39,s.rotated?92:116,s.rotated?64:78,s.i?'#c85133':'#4da0cc',10)+
  rect(-9,-37,18,73,'#ffcb65',4)+rect(-36,-18,18,24,'#fffeec',3)+'</g>')+
  '<path d="M230 174Q199 147 247 124L241 144M247 124L225 121" stroke="#ffe49a" stroke-width="7" fill="none" stroke-linecap="round"/>'
 const dock=rect(229,285,467,20,'#102337',8)+rect(387,285,300,11,'#eba048',4)+wheel(444,309)+wheel(494,309)
 return workBin(s)+rotate+dock+hauler(full)+group(50,24,pallet(s,l),.99)+
  group(542,298,crate(l,alt),.8)
}
function freightProps(s,l,p){
 const box=j=>'甲乙'[j]+l.carrier
 const choose=(j,x,y,w,h)=>p(j?'caseB':'caseA',x,y,w,h,'',box(j), '',l.cases[j])
 const bin=p('plus',11,107,174,135,'')
 if(s.carrier===null)return bin+choose(0,226,172,217,170)+choose(1,467,172,217,170)
 return bin+p('rotate',208,102,188,116,'')+p('place',419,105,288,183,'')+
   p('loadAll',10,276,176,144,'')+p('go',207,240,190,108,'')+choose(1-s.carrier,524,310,182,109)
}
function returnPallet(s){
 const boxes=many(s.n,i=>group(114+i%6*59,270-Math.floor(i/6)*24*1.15,freightBox(!!s.i,40,16),1.15))
 const arrow='<path d="M620 206Q609 103 453 171L483 124M453 171L514 196" fill="none" stroke="#fff0ba" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>'
 return rect(41,271,439,39,'#994826',7)+rect(41,270,439,14,'#ffc981',5)+boxes+arrow+label(259,345,'退回工作台 · '+s.n+' 盒',28)
}
window.View={
 help:'点料斗加一盒，也可填盒数。按「余料入首盒」会把台上余料放入第一盒，再点可放回。点甲或乙选容器。点样盒，一起平转。点容器装一盒。可逐盒装卸，多盒时也可点传送带装全部。草稿可撤回，虚线框表示容器内壁，超出的盒子也会照画。核对后点货车确认发货。',
 invalid(s,field){
  document.getElementById('freight-draft').innerHTML=rect(103,143,514,137,'#142942',22)+label(360,225,field.title,32)
  document.querySelector('#scene .seal text').textContent='待填盒数'
 },
 input(s,key,raw){
  const n=Number(raw)
  if(key!=='n'||!/^\d+$/.test(raw)||n>Math.min(...Lesson.dispatch(s).stock))return null
  return Array(Math.abs(n-s.n)).fill(n>s.n?'plus':'minus')
 },
 draw(s,b,p){
  const l=Lesson.dispatch(s),gift=!!s.i,icons=gift?[bookmark,sticker]:[gear,axle]
  const banner=rect(126,20,476,71,gift?'#50332c':'#123149',32)+many(2,i=>group(171+i*214,56,icons[i])+label(278+i*214,67,l.items[i]+' '+l.stock[i],31))
  const limit=Math.min(...l.stock),selected=s.carrier!==null
  const field='<input aria-label="分装盒数" title="盒数填 0 到 '+limit+' 的整数" data-step="n" type="text" autocomplete="off" inputmode="numeric" value="'+s.n+'" style="width:64px;min-height:46px;border:0;border-radius:10px;font:inherit;font-weight:bold;text-align:center">'
  const alt=1-s.carrier
  const details=selected?'拟装 '+l.cases[s.carrier]+' · 另选 '+l.cases[alt]:''
  const panel=details+row(b('minus'),field,b('front',s.front?'sel':'',s.front?'放回余料':'余料入首盒'),selected?b('unload'):'')
  const scene=dispatchBackdrop(gift)+(s.end==='pass'?'':s.end==='fail'?returnPallet(s):'<g id="freight-draft">'+freightPreview(s,l)+'</g>')+banner
  const reviewFit=!s.end&&s.n>0&&s.loaded===s.n
  const clue=(s.end?(s.end==='pass'?'已发货，每盒 ':'退回，每盒 '):selected?'盒 ':'全用完，每盒 ')+l.box.join('×')+' cm'+(reviewFit?' · 能装下吗？':'')
  return {scene,props:freightProps(s,l,p),panel,clue,guide:'点左边的料斗加一盒。'}
 }
}
