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
 const data=P.table(l),pos=v[0],X=t=>218+(t-5)*36
 return stars()+box(100,11,529,339,ink,20)+seq(11,i=>line(X(5+i),28,X(5+i),330,'#ffffff24',2))+
 data.map(({q1,q3,values},i)=>{
  const key='甲乙丙'[i],tone=key===pos?gold:sky
  return obj(0,g(0,76+100*i,
  box(115,-41,493,96,key===pos?(s.end==='pass'?'#18715e':s.end?'#7f3343':'#ffe0a313'):'#00000003',14)+dot(155,0,29,ink,tone,5)+text(155,9,key,25,tone)+
  line(X(values[0]),0,X(values[7]),0,tone,6)+
  [values[0],values[7]].map(n=>line(X(n),-15,X(n),15,tone,4)).join('')+
  box(X(q1),-15,X(q3)-X(q1),30,slate,3,tone,4)+line(X(10),-16,X(10),16,mint,6)+
  seq(values.length,j=>text(230+48*j,47,values[j],23,light)))).replace('data-tool','data-choice="'+key+'" data-tool')
 }).join('')+
 (s.end==='pass'&&s.i===5?g(56,226,
   path('M-30 -40H-48Q-48 -4 -19 0M30 -40H48Q48 -4 19 0','none',gold,7)+
   path('M-32 -52H32Q30 0 0 9Q-30 0 -32 -52Z',gold,ink,4)+
   line(0,6,0,32,gold,10)+box(-31,29,62,15,gold,4,ink,3)+
   poly([[0,-43],[5,-31],[18,-31],[8,-23],[12,-10],[0,-18],[-12,-10],[-8,-23],[-18,-31],[-5,-31]],ink)+
   seq(6,i=>dot(-40+i*16,64,5,mint))):'')+
 (s.end==='pass'?g(550,39,line(-25,-30,-25,45,light,5)+seq(12,i=>box(-24+i%4*12,-30+Math.floor(i/4)*12,12,12,(i+Math.floor(i/4))%2?light:ink,0))):'')+
 deploy(g(659,s.end==='fail'?267:96+91*'甲乙丙'.indexOf(pos),rotate(s.end==='fail'?-22:12,0,0,box(-22,-60,44,120,gold,19,ink,5)+
   box(-21,-25,42,64,rose,7,ink,2)+seq(3,i=>line(-14,-13+i*17,14,-10+i*17,light,5)))))+
 (s.end==='fail'&&s.remaining===0?g(659,267,dot(0,0,45,'#142137cc',rose,7)+line(-31,-31,31,31,rose,9)):'')+
 obj(v.length>1?1:0,label(111,382,(v.length>1?'填'+l.dials[1][0]+' '+v[1]:'均值 10'),190,gold))+
 obj(v.length>2?2:0,label(607,382,v.length>2?'填方差 '+v[2]:pos+' 队',192,mint))
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
