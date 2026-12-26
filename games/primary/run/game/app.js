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

const racePath=(d,fill,stroke='none',width=0)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round"/>'
function sportsField(){
 const pennant='<path d="M0 0V56" stroke="#223550" stroke-width="4"/><path d="M0 0L36 11L0 23Z" fill="#f54338"/>'
 return rect(0,0,720,432,'#87dbeb')+dot(638,49,34,'#ffe595')+
  many(15,i=>rect(i*55-19,85-23*Math.sin(i*4),43,77,'#6cb5c8',6))+
  rect(0,108,720,75,'#225675')+many(20,i=>rect(i*37,115,29,32,i%4?'#5081a0':'#fbcf63',4))+
  group(121,55,pennant)+group(594,55,pennant)+rect(0,167,720,265,'#4eaa77')+
  many(7,i=>rect(i*117,169,58,265,'#60b981'))+
  rect(-175,295,1070,446,'#ad3c39',213)+many(6,i=>'<rect x="'+(-175+i*32)+'" y="'+(298+i*32)+'" width="'+(1070-i*64)+'" height="428" rx="210" fill="none" stroke="#ffc592" stroke-width="3"/>')+
  many(12,i=>rect(622+(i%3)*22,306+Math.floor(i/3)*22,22,22,(i+Math.floor(i/3))%2?'#162f49':'#fff9e4'))
}
function trailMap(){
 const hill='M-30 136L107 31L229 124L290 65L387 118L486 36L635 105L720 59V432H-30Z'
 const fir=rect(-4,0,8,33,'#6f472f')+racePath('M0 -37L-21 7H-12L-27 20H27L12 7H20Z','#208061')
 const gate=rect(-60,-45,120,66,'#ab4533')+rect(-23,-28,46,54,'#64352e',14)+
  racePath('M-80 -66Q0 -37 80 -66L58 -37H-58Z','#e09733')+rect(-48,-86,96,27,'#b7452e')+
  racePath('M-69 -99Q-35 -85 0 -117Q36 -85 69 -99L46 -77H-46Z','#f6ad3c')
 const route='M-22 363Q164 400 205 292T380 243T590 167Q644 108 755 130'
 return rect(0,0,720,432,'#ffe7b4')+dot(634,59,47,'#ffd278')+racePath(hill,'#8db396')+
  racePath('M0 272Q140 64 354 143T720 137V432H0Z','#b9d88f')+
  racePath('M401 432C460 270 653 388 553 208Q543 112 748 109L739 490H401Z','#5dbaba')+
  many(8,i=>rect(520+(i*73)%184,330+(i*17)%90,28,5,'#bdeadc',2))+
  racePath(route,'none','#fff4cb',32)+'<path d="'+route+'" fill="none" stroke="#926947" stroke-dasharray="10 9" stroke-width="4"/>'+
  many(7,i=>group(i*109,107+i%3*19,fir,.7))+group(89,403,gate,.81)+group(611,391,fir)+group(658,376,fir,.77)
}
function kitIllustration(i,j,number){
 const colour=i?(j?'#167e74':'#b74928'):(j?'#234fb5':'#c02b36')
 const bib=rect(-32,-10,64,43,'#fffaf0',5)+label(0,23,number,33,'#1f3546')
 const backpack=rect(-30,-54,60,77,'#684636',14)+rect(-20,-46,40,23,'#fff2c0',8)+rect(-57,-29,114,71,'#e29747',15)+
  rect(-47,-41,94,93,colour,19)+rect(-47,-34,94,32,'#ffffff33',13)+rect(-36,-38,12,35,'#ffc157',4)+rect(24,-38,12,35,'#ffc157',4)
 const vest=racePath('M-58 -9Q-36 -18 -41 -52L-18 -57Q0 -25 18 -57L41 -52Q36 -18 58 -9L47 53H-47Z',colour,'#fff8db',5)+
  racePath('M-42 40H42M-23 -49Q0 -12 23 -49','none','#ffce6b',5)
 return (i?backpack:vest)+bib
}
function roster(s,l,j){
 const n=j?s.b:s.a,colour=j?(s.i?'#0a766b':'#2451b0'):(s.i?'#b74928':'#be2432')
 const count=Number.isInteger(n)?n:0
 // Each recruit joins the line in the team's kit. The last row grows
 // person by person, including when an exact count was typed.
 // The larger roster determines the scale of BOTH teams. If one team
 // switches to a denser line, an equal-size person still means one runner.
 const largest=Math.max(...[s.a,s.b].filter(Number.isInteger),1)
 const cols=largest>60?10:largest>30?6:largest>12?5:3,rows=Math.ceil(count/cols)
 const k=Math.min(1.15,76/(cols*22),116/(Math.ceil(largest/cols)*33))
 const kit=dot(0,-9,6,'#ffd9a8')+rect(-7,-15,14,5,'#31283c',3)+
  racePath('M-6 -3L-9 6M6 -3L10 3','none','#f6c48d',3)+
  racePath('M-4 6L-5 14M4 6L5 14','none','#132847',4)+
  rect(-6,-4,12,13,colour,3)+rect(-3,0,6,4,'#fffaf1')
 const id='member-'+j
 const line='<defs><g id="'+id+'">'+kit+'</g></defs>'+many(count,i=>{
  const x=(j?-76:80)+((i%cols)-(cols-1)*.5)*22*k,y=40+(Math.floor(i/cols)-(rows-1)*.5)*33*k
  return '<use href="#'+id+'" transform="translate('+x+' '+y+') scale('+k+')"/>'
 })
 const trait=s.i?rect(-68,-50,136,151,colour,24)+rect(-58,-43,116,34,'#ffe08b',8)+rect(-65,29,130,67,'#212b5533',20):
  racePath('M-76 -10Q-46 -14 -53 -51L-25 -59Q0 -24 25 -59L53 -51Q47 -16 76 -10L64 101H-64Z',colour,'#fff7df',5)+
  racePath('M-62 90H62','none','#ffcf76',6)
 const name=label(0,s.i?-17:-14,l.teams[j],28,s.i?'#3a2734':'#fff7df')
 return group(j?30:-31,15,trait+name+rect(-41,-6,82,45,'#fff7db',6)+label(0,27,n,31,'#1c3146'))+
  line
}
function teamArt(s,l){
 return group(121,139,roster(s,l,0))+group(605,300,roster(s,l,1))
}
// A shop is a stall with the team's merchandise on its counter. Choosing
// one moves the goods to the van. Switching stores returns the first stock.
function kiosk(s,l,j){
 const selected=s.store===j,paint=j?'#22669e':'#bc3b23'
 const discount='仅'+l.teams[j][0]+(j?s.i?'七五折':'八五折':'八折')
 const roof=many(8,i=>rect(1+i*25,0,25,24,i%2?'#ffdf98':paint,6))
 const sign=rect(5,19,191,44,'#3e2134',6)+label(101,52,discount,30)
 const wood=rect(10,53,181,73,'#825139',5)+rect(18,63,165,58,'#452b35',5)+
  rect(2,115,196,19,'#e5a969',3)+rect(9,130,182,7,'#673923',3)
 const stock='<g class="stock">'+[0,1].map(i=>group(i?165:36,91,kitIllustration(s.i,i,''),.44)).join('')+'</g>'
 const stocked=selected?
  '<path d="M32 90L47 105L73 73" fill="none" stroke="#9bedaf" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>'+label(124,102,'甲乙'[j]+'店',32,'#fff5d2'):
  stock+rect(64,67,73,46,paint,4)
 return wood+stocked+sign+roof
}
function activeVan(s){
 if(s.store===null)return ''
 const left=!s.store
 const load='<g class="load">'+[0,1].map(j=>group(45+j*60,23,kitIllustration(s.i,j,''),.46)).join('')+'</g>'
 const vehicle=rect(13,39,175,62,'#8a3224',6)+rect(147,5,41,42,'#ffc65a',8)+
  '<path d="M177 5L212 44V98H168Z" fill="#ffc65a"/><path d="M157 14H174L197 42H157Z" fill="#193c55"/>'+
  wheel(50,104)+wheel(175,104)+load
 return group(left?463:256,182,'<g transform="scale('+(left?'-1':'1')+' 1)">'+vehicle+'</g>')+
  '<path d="'+(left?'M353 317Q295 310 233 347L238 323M233 347L259 352':'M378 317Q480 327 488 218L469 235M488 218L502 240')+'" stroke="#fff9bc" fill="none" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'
}
function field(key,title,value,max,decimal){
 return '<input data-step="'+key+'" type="text" autocomplete="off" aria-label="'+title+'" title="'+title+'填 0 到 '+max+' 的'+(decimal?'金额，最多两位小数':'整数')+'" inputmode="'+(decimal?'decimal':'numeric')+'" value="'+value+'" style="width:'+(decimal?128:50)+'px;min-height:46px;border:0;border-radius:10px;font:inherit;font-weight:bold;text-align:center">'
}
function procurement(s,l,b){
 if(s.editing!==null){
  const title='甲乙'[s.editing]+'店整单'
  return '<div class="qty">'+title+' '+field('cents',title,s.cents===null?'':s.cents/100,1999.99,true)+' 元</div>'+
   row(b('hundred'),b('ten'),b('unit'))+row(b('jiao'),b('fen'),b(s.cents===null?'zero':'erase'))+row(b('save','primary'))
 }
 function counter(j){
  const tag=l.teams[j].slice(0,1)
  const name='<label style="display:flex;align-items:center;justify-content:space-evenly;flex:1.6;padding:0;gap:4px">'+tag+field(j?'b':'a',tag+'人数',j?s.b:s.a,99,false)+'</label>'
  return row(name,b(j?'lessB':'minus','','减1人'),b(j?'oneB':'one','','加1人'))
 }
 const offers=row(...s.offers.map((v,j)=>b(j?'quoteB':'quoteA','','甲乙'[j]+(v===null?'报价':Lesson.yuan(v)))))
 return counter(0)+counter(1)+offers
}
function receipt(s){
 const bought=s.end==='pass'
 const parcel=(j,n)=>group(j?525:196,180,
  (bought?rect(-125,-56,250,137,'#8c532e',12)+rect(-118,-69,236,129,'#fab857',9)+rect(-17,-69,34,129,'#e18a36')+
    many(3,i=>group(31*i-31,i*8-21,kitIllustration(s.i,j,n),.7))+rect(-125,24,250,48,'#0a5e43',6)+label(0,58,n+' 件',32):
    rect(-126,-62,252,138,'#fffcde',15)+group(-47,3,kitIllustration(s.i,j,n),.91)+
    '<path d="M87 28Q45 -60 9 -12M5 -42L6 -9L39 -4" fill="none" stroke="#b03b2b" stroke-width="13" stroke-linejoin="round"/>'))
 return parcel(0,s.a)+parcel(1,s.b)
}
window.View={
 help:'点队服加 3 人，也能填人数或逐人增减。点报价可填写该店整单金额，选「收好报价」返回，不填也可以。每店只给标出的那队打折。点商店柜台上的货，整单从这家采购。点货车确认整单。撤回可还原上次修改。',
 invalid(s,field){
  const key=field.dataset.step
  if(key==='cents')return
  document.getElementById('team-art').innerHTML=teamArt({...s,[key]:'？'},Lesson.order(s))
  document.querySelector('#scene .seal text').textContent='填 0 到 99'
 },
 input:(s,key,raw)=>Lesson.input(s,key,raw),
 draw(s,b,p){
  const l=Lesson.order(s)
  const header=rect(131,18,467,77,'#142940',16)+label(365,69,l.total+' 人 · 整单只选一家店',32)
  const budget=rect(243,100,233,60,'#152e47',26)+label(360,140,'预算 '+Lesson.yuan(l.budget),30)
  // A single supply road joins the lower west shop to the upper east one.
  // The two teams line up in the opposite corners, beside their starting kit.
  const road='M161 369C245 369 252 231 357 231S449 181 553 181'
  const track=racePath(road,'none','#35505c',58)+
   '<path d="'+road+'" fill="none" stroke="#ffe5a3" stroke-dasharray="17 13" stroke-width="6"/>'
  const stalls=[[12,282],[506,104]]
  const resting=s.editing!==null||!document.querySelector('#welcome').hidden
  const shop=j=>resting||s.store===j?group(...stalls[j],kiosk(s,l,j)+(s.store===j?'':label(100,101,'甲乙'[j]+'店',27,'#fff'))):''
  const deal=shop(0)+shop(1)+activeVan(s)
  const scene=(s.i?trailMap():sportsField())+header+(s.end?receipt(s):
   track+'<g id="team-art">'+teamArt(s,l)+'</g>'+budget+deal)
  const props=p('plus',12,103,159,153,'','加3人','',l.teams[0]+'加3人')+
   p('addB',555,264,159,153,'','加3人','',l.teams[1]+'加3人')+
   p('pickA',...stalls[0],201,138,kiosk(s,l,0),'甲店','stall','选甲店整单采购')+
   p('pickB',...stalls[1],201,138,kiosk(s,l,1),'乙店','stall','选乙店整单采购')+
   p('go',249,177,221,161,'','确认整单',s.store?'van-right':'van-left')
  // Let pupils compare their running total with the order before picking a
  // shop. Neither the split nor the price is checked until the van leaves.
  const guide=s.a&&s.b&&s.store===null&&s.editing===null?'已填'+(s.a+s.b)+'人 · 目标'+l.total+'人':''
  return {scene,props,clue:l.teams.map(t=>t[0]).join('')+' '+l.ratio.join('∶')+'，每人一件'+l.goods+'，10元。',panel:procurement(s,l,b),guide}
 }
}
