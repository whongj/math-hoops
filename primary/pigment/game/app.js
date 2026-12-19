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
function delivery(){return ""}

function vial(x,qty,scale,tone,pattern,name,last){
 const steps=scale.max/scale.unit,h=177*qty/scale.max
 const pouring=last==='add',draining=last==='less'
 // A top dropper, a graduated vessel and its bottom tap are one connected object.
 const spout='<path d="M-5 263H-100V307" fill="none" stroke="#eae6ed" stroke-width="23" stroke-linejoin="round"/>'+
  '<path d="M-5 263H-100V307" fill="none" stroke="'+(draining?tone:'#9084a7')+'" stroke-width="11" stroke-linejoin="round"/>'
 const drop='<path d="M0 -25Q-27 11 0 17Q27 11 0 -25" fill="'+tone+'" stroke="#fffaef" stroke-width="3"/>'
 const catchCup='<path d="M-129 359H-71L-79 397H-121Z" fill="#f6ebff"/>'+
  (draining?group(-100,330,drop,.7)+rect(-117,369,34,20,tone,6):'')
 const bottle=rect(-65,123,130,221,'#fffaf6',29)+rect(-55,138,110,189,'#ded6f1',17)+
  '<g class="liquid">'+rect(-54,316-h,108,h,tone)+rect(-54,316-h,108,h,'url(#'+pattern+')')+'</g>'+
  '<g class="graduations">'+many(steps+1,i=>rect(-54,316-177*i/steps,i%5&&i!==steps?16:29,3,'#423454'))+'</g>'+
  rect(-72,116,144,13,'#fff6ea',6)
 const pipette='<g transform="translate(30 48) rotate(-53)">'+rect(-49,-6,35,13,'#fff6dc',5)+rect(-29,-15,67,32,'#fff3dc',8)+rect(-22,-10,44,22,tone,6)+rect(14,-18,37,38,'#2f2149',15)+'</g>'
 const valve=dot(-14,263,25,'#352945')+rect(-47,254,67,17,'#ffeeb2',8)
 const reflect=pattern==='lines'?'scale(-1 1)':''
 return group(x,0,'<g transform="'+reflect+'">'+spout+catchCup+bottle+pipette+valve+
  (pouring?group(7,174,drop,.94):'')+'</g>'+
  rect(-71,356,154,53,'#2c1d45',20)+label(5,391,name+' '+qty+' mL',27))
}
function palette(q,mix){
 const paint=q?mix:'#dbcee7'
 return dot(360,201,107,'#fffae7')+dot(360,201,96,'#c5b9d1')+
  '<path d="M273 204Q283 120 337 126C399 118 441 140 445 193C446 265 392 266 375 270Q293 298 273 204" fill="'+paint+'"/>'+
  dot(319,174,16,'#fff8e88f')+dot(338,158,7,'#fff8e88f')+
  '<g transform="translate(372 197) rotate(36)">'+rect(-11,-125,22,126,'#a95939',11)+
  rect(-14,-21,28,32,'#e6ddbe',3)+'<path d="M-15 8Q-23 26 0 57Q24 26 15 8Z" fill="#413050"/>'+
  '<path d="M-10 24Q-8 42 0 49Q13 34 11 23Z" fill="'+paint+'"/></g>'+label(345,62,'试色盘',30)
}
// Verification consumes the sample. Accepted paint is sealed and used on
// the print. Other mixes return to the workbench with the measured quantities.
function paintResult(s,mix){
 const q=s.x+s.y,pass=s.end==='pass'
 const liquid=q?mix:'#ded6f1'
 const can=rect(-98,-61,196,142,'#ece2d0',23)+rect(-98,-39,196,95,liquid,7)+
  rect(-104,-78,208,29,'#332542',11)+rect(-92,-87,184,16,'#ffd465',7)+
  '<path d="M-83 -58Q0 46 83 -58" fill="none" stroke="#352941" stroke-width="8"/>'+
  rect(-73,4,146,46,'#fff8e9',10)+label(0,36,q+' mL',30,'#332542')
 const print=rect(-100,-108,200,216,'#d59b65',12)+rect(-88,-96,176,192,'#fff6da',5)+
  many(7,i=>'<g transform="rotate('+i*360/7+')"><ellipse cy="-40" rx="17" ry="37" fill="'+mix+'"/></g>')+
  dot(0,0,21,'#f8b52e')+dot(-5,-5,8,'#ffdd72')
 const cup=rect(-76,-64,152,131,'#e6e1f2',10)+rect(-63,-51,126,104,liquid,7)+
  rect(-86,-74,171,20,'#fff9e5',8)+many(4,i=>rect(-63,i*20-37,22,4,'#301f48'))
 const tray=rect(290,246,277,77,'#efe7ff',21)+rect(306,258,245,50,liquid,14)+
  label(426,295,q+' mL',30,'#211832')
 return rect(0,0,720,432,'#553c76')+rect(0,271,720,161,'#37264a')+
  label(365,60,pass?'封罐印花':s.remaining===0?'本轮结束 · 送回调色台':'送回调色台',32)+
  (pass?group(184,203,can)+group(521,197,print):
   (q?'<path d="M269 174Q374 150 375 282" stroke="'+mix+'" stroke-width="23" fill="none"/>':'')+
   '<g transform="translate(206 176) rotate(59)">'+cup+'</g>'+tray)+
  label(115,396,'黄 '+s.x+' mL',27,'#ffe167')+label(594,396,'蓝 '+s.y+' mL',27,'#a9dcff')
}
window.View={
 help:'点上面的滴管加一格，点下面的阀门减一格。先看每格是多少毫升。可反复调整，点中央试色盘才算一次验色。预测关先调黄色，再记录预测。最后一关还要回答一个问题，选择答案不改变用量。',
 draw(s,b,p){
  const r=Lesson.recipe(s),q=s.x+s.y,f=q?s.x/q:.5,mix='rgb('+[Math.round(54+201*f),Math.round(138+69*f),Math.round(228-184*f)].join()+')'
  // Keep the same scale when the next order uses the same dropper.
  const scale={unit:r.unit,max:r.total}
  for(const direction of [-1,1]){
   for(let i=s.i+direction;Lesson.levels[i]?.unit===r.unit;i+=direction)
    scale.max=Math.max(scale.max,Lesson.levels[i].total)
  }
  const patterns='<defs><pattern id="dots" patternUnits="userSpaceOnUse" width="27" height="27">'+dot(10,10,4,'#b5642c')+'</pattern><pattern id="lines" patternUnits="userSpaceOnUse" width="22" height="22"><path d="M0 22L22 0" stroke="#cce5ff" stroke-width="4"/></pattern></defs>'
  const scene=s.end?paintResult(s,mix):patterns+rect(0,0,720,432,'#553c76')+many(7,i=>dot(83+i*103,190+Math.sin(i*7)*127,39,'#695087'))+rect(0,322,720,110,'#3b2556')+
  palette(q,mix)+vial(149,s.x,scale,'#ffcd38','dots','黄',s.action?.endsWith('Y')?s.action.slice(0,-1):'')+
  vial(558,s.y,scale,'#428be7','lines','蓝',s.action?.endsWith('B')?s.action.slice(0,-1):'')
  const props=p('addY',89,8,138,132,'')+p('lessY',11,166,142,120,'')+
   p('addB',490,8,145,132,'')+p('lessB',567,166,142,120,'')+p('go',253,94,214,229,'')
  const predict=r.predict&&s.pred===null
  const option=(id,value)=>{
   const selected=s.reason===value
   return '<button aria-pressed="'+selected+'" class="'+(selected?'sel':'')+'" data-ga-action="'+id+'"><span data-ga-preview data-ga-impact="low">'+(selected?'✓ ':'')+Lesson.labels[id]+'</span></button>'
  }
  const panel='<div class="formula">每格 '+r.unit+' 毫升　满管 '+scale.max+' 毫升</div>'+(predict?row(b('reserve')):'')+
   (r.explain?'想一想，调对后怎样多配同一种颜色？'+row(option('scale',1),option('add',2)):'')
  return {scene,panel,props,clue:Lesson.describe(s)+(s.end?'':predict?'先预测黄色用量。':r.explain?'调两管纠正错色，再答题。':s.turn?'再看两色刻度。':'按刻度调色。'),guide:!s.i?'先点黄管下方减黄，看看刻度。':predict?'先量好你预测的黄色。':!s.x?'点加黄开始量取。':'调两管用量，留意刻度。'}
 }}
