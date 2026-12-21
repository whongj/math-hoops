// Illustration primitives for a 720 x 432 live instrument. No raster assets.
(()=>{
const P=Expedition,T=Trip
const {abs,min,max,sin,cos,PI,round,floor,ceil,sqrt}=Math
const ink='#162542',light='#fff4d6',gold='#ffd06d',mint='#77efd7',rose='#ff8277',sky='#8accff',slate='#324867'
const escape=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const g=(x,y,parts,extra='')=>'<g transform="translate('+x+' '+y+')" '+extra+'>'+parts+'</g>'
const rotate=(a,x,y,parts)=>'<g transform="rotate('+a+' '+x+' '+y+')">'+parts+'</g>'
const obj=(i,parts)=>'<g class="object" data-ga-world-object data-tool="'+i+'">'+parts+'</g>'
const box=(x,y,w,h,fill,r=6,stroke='none',sw=3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>'
const dot=(x,y,r,fill,stroke='none',sw=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>'
const path=(d,fill='none',stroke='none',sw=4,extra='')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" stroke-linejoin="round" stroke-linecap="round" '+extra+'/>'
const line=(x,y,X,Y,c=light,w=4,extra='')=>path('M'+x+' '+y+'L'+X+' '+Y,'none',c,w,extra)
const poly=(p,fill,stroke='none',sw=4)=>path('M'+p.map(t=>t.join(' ')).join('L')+'Z',fill,stroke,sw)
const text=(x,y,str,size=30,c=light,anchor='middle')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+size+'" font-weight="750" text-anchor="'+anchor+'">'+escape(str)+'</text>'
const label=(x,y,str,w=120,c=light,fill=ink,size=28)=>g(x,y,box(-w/2,-24,w,48,fill,13,c,2)+text(0,10,str,size,c))
const dash='stroke-dasharray="9 11"'
const polar=(x,y,a,r)=>[x+r*cos(a*PI/180),y-r*sin(a*PI/180)]
const arc=(x,y,r,a,b,c=gold,sw=6)=>path('M'+polar(x,y,a,r).join(' ')+'A'+r+' '+r+' 0 '+(abs(b-a)>180?1:0)+' '+(b<a?1:0)+' '+polar(x,y,b,r).join(' '),'none',c,sw)
const scale=(x,y,k,parts)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+parts+'</g>'
const signed=x=>x>0?'+'+x:String(x),fmt=x=>String(typeof x==='number'?+x.toFixed(2):x)
const stars=()=>seq(33,i=>dot((i*271+43)%716,10+(i*i*43)%214,1+i%3,'#ffffff69'))
function landscape(kind='hills'){
 let r=dot(587,85,54,'#fff6dd16')+dot(587,85,41,'#ffecb4')+stars()
 if(kind==='city')r+=seq(18,i=>{const h=42+(i*29)%93;return box(i*42-5,240-h,40,h,'#162c4f88',3)+seq(3,j=>box(i*42+6+12*j,248-h,5,7,'#ffd68791',1))})
 else r+=path('M0 255L0 156L87 114L150 151L252 67L352 164L426 116L524 188L626 111L720 167V260Z','#6683a1')+path('M0 207L99 158L179 212L356 123L551 220L720 141V298H0Z','#355a79')
 return r+path('M0 224Q128 204 296 228T720 227V432H0Z','#152942')+seq(6,i=>line(0,268+i*30,720,268+i*30,'#ffffff10',2))
}
const back=(i=0)=>'<defs><linearGradient id="horizon" x2="0" y2="1"><stop stop-color="var(--zenith)"/><stop offset="1" stop-color="var(--horizon)"/></linearGradient></defs>'+box(0,0,720,432,'url(#horizon)',0)
const stamp=s=>{
 const pass=s.end==='pass',fail=s.end==='fail'
 const colour=pass?mint:fail?rose:gold,span=s.pos.length
 const icon=pass?'M-13 0L-4 9L15 -10':fail?'M-10 -10L10 10M10 -10L-10 10':'M-8 -13L13 0L-8 13Z'
 const level=T.level(s)
 const fill=text(12,10,s.end?(pass?'通过':'未通过'):P.go,29,light)
 return g(360,384,'<g class="seal worldTool" data-ga-world-object data-deploy="true">'+box(-118,-27,236,54,fail?'#6d223d':pass?'#046a60':s.turn%2?'#334466':ink,25,colour,4)+g(-89,0,path(icon,'none',light,6))+fill+'</g>')
}
const medal=s=>!s.end?'':g(637,62,dot(0,0,40,ink,s.end==='pass'?mint:rose,6)+path(s.end==='pass'?'M-17 0L-5 12L20 -16':'M-13 -13L13 13M13 -13L-13 13','none',s.end==='pass'?mint:rose,9))
const deploy=parts=>'<g class="object worldTool field" data-ga-world-object data-deploy="true">'+parts+'</g>'
function illustrate(l,v,s,r){
 const chain=P.proof(l,v),miss=chain.length===3&&chain.at(-1)!==l.want
 const exhibit=(rule)=>{
  const shape={
   '对顶角':'M-30 -19L30 19M-30 19L30 -19',
   '邻补角':'M-31 16H31M0 16L-14 -19',
   '等边对等角':'M-24 21L0 -21L24 21Z',
   '内角和':'M-30 19L-10 -19L29 19Z',
   '垂线性质':'M-30 16H30M-18 16V-18M18 16V-18',
   '平行性质':'M-30 -12H30M-30 12H30M-17 22L17 -22',
   '正方形':'M-19 -19H19V19H-19Z',
   '矩形定义':'M-30 -17H30V17H-30Z',
   '矩形性质':'M-30 -17H30V17H-30ZM-20 -17V-7H-30',
   '平行四边形':'M-30 17L-16 -17H30L16 17Z'
  }[rule]
  return shape?path(shape,'none',ink,4):seq(rule==='整倍数'?4:2,i=>dot((i%2)*24-12,Math.floor(i/2)*23-11,8,ink))
 }
 const benchX=v.length===1?590:360
 const example=v[2],valid=P.counter(example),tone=!s.end?gold:valid?mint:rose
 const sample=typeof example==='number'?seq(example,i=>dot((i%4)*12-18,Math.floor(i/4)*12-12,5,tone)):
  example==='三角形'?path('M-24 16L0 -17L24 16Z','none',tone,4):
  box(example==='正方形'?-16:-24,-16,example==='正方形'?32:48,32,'none',1,tone,4)
 const counterCard=g(586,328,box(-80,-23,160,46,ink,8,tone,3)+g(-19,0,sample)+
  (s.end?path(valid?'M22 0L32 10L52 -11':'M25 -12L49 12M25 12L49 -12','none',tone,6):''))
 const closed=s.end==='fail'&&s.remaining===0
 const stamp=(j,x)=>{
  const [a,b]=P.laws[v[j]],ok=chain.length>j+1
  const offTarget=miss&&j===1,c=offTarget?gold:ok?mint:rose
  return obj(j,g(x,209,box(-130,-91,260,186,'#ffe6b5',14,s.end?c:ink,6)+text(0,-49,a,27,ink)+
   line(-90,-28,90,-28,'#c78754',3)+text(0,58,b,27,ink)+
   g(-81,0,exhibit(v[j]))+dot(0,-9,28,offTarget?'#90540c':ok?'#127867':'#a94a38',ink,4)+path(offTarget?'M0 -26V-6M0 3V7':ok?'M-13 -9L-3 0L13 -18':'M-12 -9H12','none',light,5)))
 }
 return seq(9,i=>box(42+i*78,42,43,292,'#ffffff1a',5))+
  path('M0 308H720V350H0Z','#b36946')+label(360,59,l.given+' → '+l.want,459,light,ink,26)+
 (v.length===1?stamp(0,290):stamp(0,197)+stamp(1,523)+path('M343 200H377L362 186M377 200L362 214','none',light,6))+
 (s.end?g(benchX,299,(s.end==='pass'?path('M-26 1V-48Q0 -87 26 -48V1','none',gold,12):path('M-27 1V-52Q-2 -90 24 -55','none',rose,12))+rotate(-17,0,0,box(-66,-27,132,54,ink,6,s.end==='pass'?mint:rose,4)+text(0,10,s.end==='pass'?'采纳':'驳回',27,s.end==='pass'?mint:rose))):
   deploy(g(benchX,314,box(-38,14,80,18,ink,7,gold,3)+rotate(28,0,0,box(-83,-10,93,18,'#b96e41',8,ink,4)+box(-19,-44,42,77,'#b96e41',10,ink,4)+seq(2,i=>box(-26,-39+i*54,56,14,gold,4,ink,3))))))+
 (closed?g(360,119,box(-102,-24,204,48,ink,8,rose,4)+seq(2,i=>g(i?76:-76,0,path('M-10 -10L10 10M-10 10L10 -10','none',rose,6)))+text(0,9,'休庭',26,light))+seq(2,i=>g(i?684:4,0,box(0,0,32,347,'#812b43',4)+line(15,0,15,344,'#bd5162',6)+box(0,327,32,18,gold,2))):'')+
 label(112,383,miss?'未达结论':'已接 '+(chain.length-1)+' 步',173,miss?gold:mint)+(v.length>2?obj(2,counterCard+label(603,382,'例 '+example,195,tone)):label(603,382,closed?'机会用尽':s.end?s.end==='pass'?'采纳':'驳回':'待裁决',160,s.end==='fail'?rose:light))
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
