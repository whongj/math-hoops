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

function product(item){
 const shape=item==='背包'?'<path d="M-23-35Q0-71 23-35" fill="none" stroke="#592d51" stroke-width="8"/>'+rect(-47,-36,94,90,'#3a659b',32)+rect(-37,5,74,37,'#78bbe3',13)+rect(-26,13,52,4,'#183452',2):
 item==='水杯'?rect(-26,-41,52,96,'#58b2a7',17)+rect(-28,-52,56,23,'#1a5267',7)+dot(0,3,16,'#fcedbd'):
 item==='彩笔'?many(5,i=>rect(-45+i*18,-46+i*4,15,92,['#e84d5d','#ffa13a','#66aa60','#4f7de1','#79467d'][i],6))+rect(-51,3,102,47,'#184658',8)+label(0,36,'彩笔',24):
 rect(-40,-50,80,104,'#d05240',7)+rect(-34,-48,75,96,'#ff9346',6)+rect(-35,-50,9,101,'#b84136')+dot(6,-10,23,'#ffdc70')+'<path d="M-22 35L0 5L12 17L30-3V35" fill="#226759"/>'
 return shape
}
// The basket moves to the chosen shop. Each item, not just its price, is
// put back on the counter when the order is rejected.
function goodsInHand(s){
 const {g}=Lesson.bill(s),k=Math.min(.74,145/(s.q*80))
 return many(s.q,j=>group((j-(s.q-1)/2)*k*80,0,product(g.item),k))
}
function cartAtShop(s){
 return group(s.shop?605:115,339,rect(-83,-8,166,40,'#432640',11)+group(0,-23,goodsInHand(s))+
  '<path d="M-93 -7H93L76 51H-76Z" fill="#ce5037" stroke="#fff2ab" stroke-width="5"/>'+
  many(8,i=>rect(-69+i*19,2,8,34,'#772f30',3))+wheel(-53,62)+wheel(53,62))
}
function register(){
 return rect(9,54,127,92,'#285364',10)+rect(18,12,109,57,'#e5f0df',10)+
  rect(28,21,89,37,'#202840',4)+many(3,i=>rect(37+26*i,28,17,21,'#8de6af',2))+
  rect(2,112,140,68,'#385367',6)+rect(19,116,106,8,'#172737',4)+
  many(8,i=>rect(18+i%4*29,74+18*Math.floor(i/4),22,13,i===7?'#ffb244':'#e0ebe6',3))
}
// Out of attempts: close the till but keep both shops' prices and the
// returned order visible for comparison. An ordinary return stays open.
function closedTill(){
 const shutter=rect(0,0,158,168,'#20374d',8)+
  many(9,j=>rect(7,7+j*17,144,14,'#68828e',3))+
  rect(57,133,44,16,'#142841',6)
 const chain='<path d="M18 56L79 15L140 56" fill="none" stroke="#fff0b1" stroke-width="5" stroke-linejoin="round"/>'
 const sign=rect(1,52,156,62,'#792b3b',7)+label(79,95,'本轮结束',33)
 return group(281,121,shutter+chain+sign)
}
const shippedOrder=delivery
delivery=(s,name)=>s.end==='fail'?group(s.shop?594:124,364,
 goodsInHand(s)+'<path d="M63 9Q125 -32 53 -72L21 -83M21 -83L50 -42M21 -83L68 -94" stroke="#ffe695" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'+
 rect(-80,15,158,47,'#682535',17)+label(0,50,'退回 ↶',28)):s.end==='pass'?'<g class="arrival">'+group(0,26,shippedOrder(s,name))+'</g>':''
window.View={
 help:'点商品选店，购物车会跟过去。再点同一件商品多买，点车少买。换店仍是整单采购。点收银机结账。标价每次调一元。毛利是卖出实收减去进价。',
 draw(s,b,p){
 const {g,income}=Lesson.bill(s),{money,off}=Lesson
 const shopX=j=>j?448:36
 const store=j=>group(shopX(j),57,rect(0,0,236,219,s.shop===j?'#ffdb85':'#fff9db',12)+
  rect(0,0,236,51,'#773b45',12)+label(118,34,'甲乙'[j]+'店 · '+off(g.rates[j]),28)+
  '<g class="store-price">'+label(118,81,'原价 '+money(g.prices[j]),27,'#582b36')+'</g>'+group(118,127,product(g.item),.77)+rect(0,169,236,53,'#783b40',3))
 const stocked=s.shop!==null&&!s.end
 const scene=rect(0,0,720,432,'#d99b68')+rect(0,290,720,142,'#874034')+
  many(14,i=>rect(i*52,0,53,49,i%2?'#f56b52':'#fff7dc',16))+store(0)+store(1)+
  (stocked?cartAtShop(s)+group(288,141,register()):s.end==='fail'&&s.remaining===0?closedTill():'')
 const props=[0,1].map(j=>p(s.shop===j?'more':j?'B':'A',shopX(j),87,236,197,'')).join('')+
  p('less',s.shop?513:22,306,187,115,'')+p('go',294,130,132,197,'')
 const why=(id,title,value)=>{
  const on=s.why===value
  return '<button aria-pressed="'+on+'" class="'+(on?'sel':'')+'" data-ga-action="'+id+'"><span data-ga-preview data-ga-impact="low">'+(on?'✓ ':'')+title+'</span></button>'
 }
 const opening=!s.i&&s.shop===null
 const panel=(s.shop!==null?'<div class="receipt">'+'甲乙'[s.shop]+'店 · '+g.item+' × '+s.q+'</div>':'')+
 (g.sale&&s.shop!==null?row(b('cut'),'<b>'+money(s.tag)+'</b>',b('raise'))+'实收 '+money(income)+'/件':'')+
 (g.why&&s.shop!==null?'　进货看什么？'+row(why('rate','折数低',1),why('pay','实付少',2)):'')
 const compare=s.compared?'比过两店，核对小票再结账。':'再选'+'乙甲'[s.shop]+'店比实付。'
 const sale=g.sale?'每件标价 '+money(s.tag)+'，'+off(g.sale)+'实收 '+money(income)+'。':''
 const clue=s.end?((s.end==='pass'?'已到货 '+s.q+' 件'+g.item+'。':'整单退回，核对数量和实付。')+sale):g.sale?money(g.budget)+'内按最低价进'+g.need+'件'+g.item+'。'+off(g.sale)+'卖，毛利≥'+money(g.margin)+'/件，标价最低。':Lesson.describe(s)+(s.shop!==null&&!s.end?compare:'')
 return {scene,clue,panel,props,guide:opening?'先选乙店，点画册看小票。':'点商品选店，再点可多买。'}
 }}
