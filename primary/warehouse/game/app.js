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

// The floor picker and the drawing share this isometric projection. A click
// on the current layer moves the preview; only the drop key packs a block.
function projection(s){
 const [L,W,H]=Lesson.room(s)
 const k=Math.min(70,398/(L+W),204/(H+.44*(L+W)))
 const point=(x,y,z)=>[360+k*(x-y-(L-W)/2),180+k*((x+y-(L+W)/2)*.44-z+H/2)]
 function floor(x,y){
  const d=(x-360)/k,q=((y-180)/k+s.z-H/2)/.44
  const u=(L+d+q)/2,v=(W-d+q)/2
  if(u<0||u>L||v<0||v>W)return null
  // Use the tapped cell as the origin, independent of where within the
  // cell the finger lands. The nearest edge can clamp a longer footprint.
  // Tapping a placed block of the same shape recalls its occupied origin.
  const {size}=Lesson.block(s),[l,w]=size
  const col=Math.min(L-1,Math.floor(u)),row=Math.min(W-1,Math.floor(v))
  const existing=s.cargo[Lesson.collision(s,{at:[col,row,s.z],size:[1,1,1]})]
  if(existing&&existing.size[0]===l&&existing.size[1]===w)return existing.at.slice(0,2)
  const start=[Math.max(0,Math.min(L-l,col)),Math.max(0,Math.min(W-w,row))]
  const collides=(x,y)=>Lesson.collision(s,{at:[x,y,s.z],size})>=0
  if(!collides(...start))return start
  // If necessary slide only within the same cell's possible footprints.
  // No automatic rotation, layer choice, support check or placement.
  let closest=start,distance=Infinity
  for(let x=Math.max(0,col+1-l);x<=Math.min(col,L-l);x++){
   for(let y=Math.max(0,row+1-w);y<=Math.min(row,W-w);y++){
    const d=(x-col)**2+(y-row)**2
    if(d<distance&&!collides(x,y)){closest=[x,y];distance=d}
   }
  }
  return closest
 }
 return {point,scale:k,floor}
}
// On touch screens the browser may snap an empty-floor tap to the nearby
// drop button. Keep the original point, but only act on a completed click.
const floorScene=document.getElementById('scene')
let floorTap=null
floorScene.addEventListener('pointerdown',event=>{
 floorTap=null
 if(event.pointerType!=='touch'||!event.isPrimary)return
 const {clientX:x,clientY:y,pointerId}=event
 const svg=document.elementFromPoint(x,y)?.closest('#scene>svg')
 if(svg?.querySelector('.target-layer'))floorTap={x,y,pointerId,svg}
})
floorScene.addEventListener('pointercancel',()=>{floorTap=null})
floorScene.addEventListener('click',event=>{
 const tap=floorTap?.pointerId===event.pointerId&&floorTap?.svg.isConnected?floorTap:null
 floorTap=null
 const svg=tap?.svg||event.target.closest('#scene>svg')
 if(!svg||document.documentElement.dataset.gaState!=='playing')return
 const s=window.__GA__.state()
 if(s.i<2||s.end||!Lesson.actions(s).includes('put'))return
 const pt=new DOMPoint(tap?.x??event.clientX,tap?.y??event.clientY).matrixTransform(svg.getScreenCTM().inverse())
 const cell=projection(s).floor(pt.x,pt.y)
 if(!cell)return
 if(tap)event.stopPropagation()
 // Use the same one-cell movements as touch buttons and keyboard controls.
 const dims=Lesson.room(s)
 for(const [axis,id] of ['x','y'].entries()){
  const count=(cell[axis]+dims[axis]-s[id])%dims[axis]
  for(let i=0;i<count;i++)document.querySelector('#panel [data-ga-action='+id+']').click()
 }
})
function depot(s,prop){
 const [L,W,H]=Lesson.room(s), b=Lesson.block(s),level=Lesson.levels[s.i]
 const {point,scale}=projection(s)
 const occupied=Lesson.collision(s,b)>=0
 const line=(a,b,c='#a2d9fd')=>'<path d="M'+a+'L'+b+'" stroke="'+c+'" stroke-width="2" stroke-dasharray="6 4"/>'
 const face=(ps,fill)=>'<polygon points="'+ps.join(' ')+'" stroke="#112644" stroke-width="2" fill="'+fill+'"/>'
 let art=rect(0,0,720,432,'#174372')+many(21,i=>rect(i*36,0,1,432,'#27557e'))+many(13,i=>rect(0,i*36,720,1,'#27557e'))
 art+=face([point(0,0,0),point(L,0,0),point(L,W,0),point(0,W,0)],'#428aae')
 for(let z of [0,H]){
  for(let i of [0,L])art+=line(point(i,0,z),point(i,W,z))
  for(let i of [0,W])art+=line(point(0,i,z),point(L,i,z))
 }
 for(let i=0;i<=L;i++)art+=line(point(i,0,0),point(i,W,0))
 for(let i=0;i<=W;i++)art+=line(point(0,i,0),point(L,i,0))
 const cube=({at:[x,y,z],size:[l,w,h]},moving)=>{
  const A=point(x,y,z+h),B=point(x+l,y,z+h),C=point(x+l,y+w,z+h),D=point(x,y+w,z+h),E=point(x+l,y+w,z),F=point(x+l,y,z),G=point(x,y+w,z)
  if(moving&&occupied){
   const edge=pts=>'<polygon points="'+pts.join(' ')+'" fill="none" stroke="#ffad45" stroke-width="6" stroke-linejoin="round" stroke-dasharray="10 6"/>'
   return edge([D,C,E,G])+edge([B,C,E,F])+edge([A,B,C,D])
  }
  return '<g opacity="'+(moving?.8:1)+'">'+face([D,C,E,G],moving?'#ec7827':'#147991')+face([B,C,E,F],moving?'#ffab38':'#27b5be')+face([A,B,C,D],moving?'#ffe19b':'#94e5e6')+line(point(x+.5*l,y,z+h),point(x+.5*l,y+w,z+h),'#fff9df')+'</g>'
 }
 for(const c of s.cargo.slice().sort((a,b)=>a.at.reduce((sum,x,i)=>sum+x-b.at[i],0)))art+=cube(c,false)
 if(s.i>=2&&Lesson.actions(s).includes('put')){
  const corners=[[0,0],[L,0],[L,W],[0,W]].map(([x,y])=>point(x,y,s.z))
  art+='<polygon class="target-layer" points="'+corners.join(' ')+'" fill="#7bfaff18" stroke="#b9f4ff" stroke-width="3" stroke-dasharray="8 5"/>'
 }
 // Pick up the block itself. Its target follows the projected centre.
 // Leave the adjacent empty floor available to move the preview.
 let placement=''
 if(!s.end&&Lesson.actions(s).includes('put')){
  const mid=point(...b.at.map((n,i)=>n+b.size[i]/2))
  const w=s.i<2?310:122,h=s.i<2?199:108
  const x=Math.max(176,Math.min(544-w,mid[0]-w/2))
  const y=Math.max(64,Math.min(340-h,mid[1]-h/2))
  const load=cube(b,true)
  if(document.querySelector('#welcome').hidden){
   placement=prop('put',x,y,w,h,group(-x,-y,load),occupied?'已占':'放下','carried',
    occupied?'已占，点按检查重叠位置':'放下箱中橙色积木')
  }else art+=load
 }
 for(let i of [0,L])for(let j of [0,W])art+=line(point(i,j,0),point(i,j,H),'#e6fbff')
 if(s.action==='put'&&!s.end&&s.msg&&s.msg===Lesson.issue(s)){
  art+='<path d="M185 85L212 112M212 85L185 112" stroke="#ff7857" stroke-width="12" stroke-linecap="round"/>'
 }
 // The closed case stays transparent. Show the seams of the actual placement.
 if(s.end==='pass'){
  const edges=[point(0,0,H),point(L,0,H),point(L,W,H),point(0,W,H)]
  art+='<polygon points="'+edges.join(' ')+'" stroke="#ffcf6e" stroke-width="10" fill="#f2ffe624" stroke-linejoin="round"/>'+
   [point(0,W,H),point(L,W,H),point(L,0,H)].map(([x,y])=>rect(x-8,y-6,16,H*scale+12,'#ffbf53',5)).join('')+
   group(...point(L,W,H/2),rect(-23,-18,46,36,'#1d3847',6)+rect(-14,-9,28,18,'#ffe080',4))
 }
 art+=label(355,43,'内尺寸 '+[L,W,H].join(' × ')+' 厘米',30)+label(120,389,'第 '+(s.z+1)+' 层',28)+label(601,389,level.predict&&!s.pred?'先预测':'目标 '+level.target+' 块',28)
 return {art,placement,occupied}
}
function provision(s){
 const [l,w,h]=Lesson.block(s).size,k=Math.min(122/(l+w),85/(h+.4*(l+w)))
 const pt=(x,y,z)=>[72+k*(x-y-(l-w)/2),91+k*((x+y-(l+w)/2)*.4-z+h/2)]
 const face=(fill,...points)=>'<polygon points="'+points.join(' ')+'" fill="'+fill+'" stroke="#492f2c" stroke-width="3"/>'
 return '<ellipse cx="72" cy="128" rx="68" ry="22" fill="#092d4b"/>'+
  face('#e36e22',pt(0,w,0),pt(l,w,0),pt(l,w,h),pt(0,w,h))+
  face('#ffa831',pt(l,0,0),pt(l,w,0),pt(l,w,h),pt(l,0,h))+
  face('#ffe4a2',pt(0,0,h),pt(l,0,h),pt(l,w,h),pt(0,w,h))+
  '<path d="M20 54C24 7 124 7 124 47L105 39M124 47L132 26" fill="none" stroke="#fff6c5" stroke-width="8" stroke-linecap="round"/>'
}
function lid(){
 return '<path d="M18 70L46 48H134L111 70Z" fill="#452e32"/>'+rect(18,70,94,63,'#d9873c',4)+
  '<path d="M111 71L134 48V109L111 133Z" fill="#924826"/><path d="M44 48L20 14H107L134 48Z" fill="#ffca77"/>'+
  rect(52,69,25,39,'#ffe498',3)+rect(61,14,25,34,'#ffeeaa',2)
}
delivery=s=>{
 if(s.end==='pass')return group(620,179,dot(0,0,46,'#116149')+
  '<path d="M-23 -1L-6 16L24 -17" fill="none" stroke="#feffb8" stroke-width="12" stroke-linecap="round"/>')+label(618,278,'已合盖',30)
 // Block the dispatch chute. Packed pieces stay where the player put them.
 const closed=s.remaining===0
 const gate=group(557,103,rect(0,0,145,166,'#12283e',7)+
  many(7,i=>rect(6,6+22*i,133,19,'#637c8e',3))+
  '<path d="M46 38H98L121 61V111L98 134H46L23 111V61Z" fill="#ae3b2a" stroke="#fff4ce" stroke-width="5"/>'+
  rect(40,78,64,16,'#fff4ce',5))
 return (s.cargo.length<Lesson.levels[s.i].target?group(10,108,provision(s)):'')+
  (closed?gate:group(559,123,lid())+'<path d="M645 284Q707 168 582 125L604 112M582 125L598 154" fill="none" stroke="#ff7052" stroke-width="12" stroke-linecap="round"/>')+
  rect(536,286,177,54,'#903e34',10)+label(624,323,closed?'本轮结束':'退回重装',30)
}
window.View={
 help:'点左边积木旋转，点箱中橙块放下，点右边箱盖封箱。从第三关起，点当前层的空格选起点。遇到边界或已占位置，积木会尽量贴齐空位。也能沿长、沿宽或升层，每次一格，到边后回到起点。青色已放好，橙色虚线表示重叠。取出可撤回最近一块，清空后可换箱。',
 draw(s,b,prop){
 const l=Lesson.levels[s.i],a=Lesson.actions(s),d=Lesson.block(s)
 const controls=(...ids)=>ids.some(k=>a.includes(k))?row(...ids.filter(k=>a.includes(k)).map(k=>{
  const axis='xyz'.indexOf(k)
  if(axis>=0&&s[k]===Lesson.room(s)[axis]-1)return b(k,'',['长归零','宽归零','回底层'][axis])
  if(!['size','edge'].includes(k))return b(k)
  const chosen=s.reason===(k==='edge'?2:1)
  return '<button aria-pressed="'+chosen+'" data-ga-action="'+k+'" class="'+(chosen?'sel':'')+'"><span data-ga-preview data-ga-impact="low">'+(chosen?'✓ ':'')+Lesson.labels[k]+'</span></button>'
 })):''
 let panel='<div class="formula">积木 '+d.size.join('×')+' 厘米</div>'
 if(l.predict&&!s.pred)panel+='预计 '+s.n+' 块'+controls('less','more','guess')
 else panel+=controls('x','y',...(s.i===1?[]:['z']))+controls('remove','swap')+(a.includes('edge')?'判断能否装下，要看什么？'+controls('size','edge'):'')
 const floorTip=s.z?(s.cargo.length?'上层已对齐，点橙块放下。':'下层还空，点左边回底层。'):(s.cargo.length?'底层已放好，点左边升层。':'先放底层，点升层再放上层。')
 const clue=s.end==='pass'?'沿金色封条，看看积木怎么拼成一箱。':s.end?'对照空位和积木方向，再试一次。':l.predict&&!s.pred?(l.other?'另一箱 '+l.other.join('×')+' 厘米。任选一个预测，锁定后可换箱。':'先预测可以放几块，再摆放验证。'):s.cargo.length===l.target?'全部放好，检查后封箱。':s.i===1?floorTip:!s.turn&&s.i===0?'先旋转，让积木对齐箱底。':'目标 '+l.target+' 块。'+(Lesson.issue(s)?'先调整摆向。':'点箱中橙块放下。')
 const lift=rect(15,22,113,125,'#12344d',6)+many(2,i=>rect(21,76+i*59,100,8,'#f5b356',3))+
  rect(38,s.z?31:91,67,39,'#ffa736',4)+
  '<path d="M73 42V109M56 '+(s.z?'91L73 109L90 91':'60L73 42L90 60')+'" stroke="#fffbe7" fill="none" stroke-width="8"/>'
 const {art,placement,occupied}=depot(s,prop)
 const props=prop('rotate',9,106,144,190,provision(s))+
  (s.i===1?prop('z',9,110,144,202,lift,s.z?'回底层':'升层'):'')+
  placement+prop('go',567,132,144,191,lid())
 const instruction=occupied?'位置已占，点空格移位选起点。':'点空格选起点，点橙块放下。'
 const location=s.end==='fail'&&s.remaining===0?'封箱次数用完。对照空位和积木方向，再试一次。':
  !s.end&&l.reason&&s.cargo.length===l.target&&!s.reason?'已放好，先选理由再封箱。':
  !s.end&&s.i>=2&&a.includes('put')?instruction+'坐标 '+d.at.join('、')+'。':clue
 return {scene:art,props,panel,clue:location,guide:!s.i?'点左边积木旋转。':'长、宽、高按顺序标出。'}
 }}
