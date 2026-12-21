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
 const [choice,cross,rate]=v,A=[l.A[0],rate||l.A[1]],B=l.B
 const X=x=>155+28*x,Y=y=>315-y*5.8
 const fee=P.expense
 const diff=fee(l.A,l.x)-fee(B,l.x)
 const rightPlan=choice===(diff===0?'同价':diff>0?'乙':'甲')
 const planFill=!s.end?'#235363':rightPlan?'#135d48':'#77384d'
 const wrongCross=s.end&&cross&&fee(l.A,cross)!==fee(B,cross)
 const tariff=(c,id,tone,j)=>{
  const thick=choice===id||choice==='同价'?10:5
  const plot=line(X(0),Y(fee(c,0)),X(10),Y(fee(c,10)),tone,thick)+dot(X(l.x),Y(fee(c,l.x)),11,tone,ink)
  const row=label(582,176+(id==='甲'?0:62),id+'   '+fee(id==='甲'?l.A:B,0)+'    '+fee(id==='甲'?l.A:B,4),210,tone,thick===10?planFill:ink)
  const target=draw=>obj(0,draw).replace('data-tool','data-choice="'+id+'" data-tool')
  return (j===2?obj(2,plot):target(plot))+target(row)
 }
 return stars()+box(110,26,350,310,ink,16)+
 seq(6,i=>line(X(2*i),31,X(2*i),315,'#ffffff40',2)+text(X(2*i),339,2*i,21))+
 seq(5,i=>line(X(0),Y(10*i),X(10),Y(10*i),'#ffffff37',2)+(i?text(131,Y(10*i)+7,i*10,22):''))+
 line(X(l.x),34,X(l.x),318,light,3,dash)+
 (cross?obj(1,line(X(cross),32,X(cross),315,rose,5,dash)+label(580,302,'交点 '+cross,157,s.end&&!wrongCross?mint:rose,wrongCross?'#77384d':ink)):'')+
 text(582,132,'元　0吨　4吨',24)+tariff(A,'甲',gold,rate?2:0)+tariff(B,'乙',mint,0)+
 (cross&&!s.end?l.dials[1][1].map(t=>obj(1,g(X(t),Y(fee(B,t)),dot(0,0,25,'transparent')+dot(0,0,12,'none',t===cross?rose:light,4))).replace('data-tool','data-choice="'+t+'" data-tool')).join(''):'')+
 deploy(g(543,35,box(-53,-6,99,24,light,7,ink,3)+box(25,-5,25,34,light,5,ink,3)+
  box(-27,-24,20,30,light,4,ink,3)+box(-52,-30,67,15,gold,6,ink,3)+
  (s.end==='pass'?path('M37 30Q24 45 38 45Q50 45 37 30',sky):'')))+
 (s.end==='fail'&&s.remaining===0?g(543,48,dot(0,0,43,'#162542cc',rose,6)+line(-31,-31,31,31,rose,8)):'')+
 obj(0,label(109,381,'同价',167,choice==='同价'?gold:light,choice==='同价'?planFill:ink)).replace('data-tool','data-choice="同价" data-tool')+
 (choice==='同价'?g(443,236,line(-12,-6,12,-6,light,5)+line(-12,6,12,6,light,5)):'')+
 label(610,381,l.x+' 吨',155)
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
