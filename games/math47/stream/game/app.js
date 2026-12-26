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
 const mix=P.mixing(l,v[0]),N=l.tubes.length
 const wrongGear=s.end==='fail'&&!mix.blocked&&v[1]&&v[1]!==mix.n
 const closed=s.end==='fail'&&s.remaining===0
 const basin=box(479,97,168,232,ink,17,light,4)
 const h=mix.blocked?0:min(208,102*mix.m/mix.n)
 const branches=l.tubes.map(([a,d],j)=>{
  const y=118+j*80,z=mix.ds[j],colour=z>0?[mint,sky,gold][j]:rose
  const formula=d===null?'2':d?'(x'+signed(d)+')':'x'
  return line(135,y,450,y,ink,36)+line(145,y,450,y,colour,z>0?min(25,10*a/z+5):4)+
   label(135,y,a+'/'+formula,192,light,ink,25)+
   obj(0,g(277,y,dot(0,0,29,ink,colour,5)+rotate(27*v[0],0,0,path('M-20 0H20M0 -20V20','none',colour,5))))+
   label(379,y,z<=0?'锁止':a+'/'+z,98,colour)
 }).join('')
 return stars()+line(450,118,450,118+(N-1)*80,ink,38)+line(450,118,450,118+(N-1)*80,sky,10)+
 line(450,187,547,187,ink,39)+line(450,187,547,187,mix.blocked?rose:sky,10)+branches+basin+
 box(490,316-h,146,h,s.end==='pass'?mint:s.end?rose:sky,8)+line(477,316-102*l.want[0]/l.want[1],652,316-102*l.want[0]/l.want[1],gold,6,dash)+
 (!mix.blocked&&mix.m>2*mix.n?path('M485 117Q454 118 459 164M643 118Q684 116 673 174','none',rose,9):'')+
 (s.end==='pass'?seq(6,j=>dot(506+23*j,285-(j%3)*21,6,light)):s.end?path('M537 168L591 222M537 222L591 168','none',ink,17)+path('M537 168L591 222M537 222L591 168','none',rose,9):'')+
 (v[1]?obj(1,g(400,47,scale(0,0,.86,dot(0,0,36,ink,wrongGear?rose:gold,6)+seq(v[1],j=>rotate(360*j/v[1],0,0,box(-3,-43,6,11,wrongGear?rose:gold,1)))+dot(0,0,10,slate,light,3)+(wrongGear?path('M-16 -16L16 16M-16 16L16 -16','none',rose,7):'')))):'')+
 (closed?g(550,87,box(-56,-16,112,32,rose,5,ink,4)+seq(4,i=>line(-47+25*i,11,-31+25*i,-11,light,7))):'')+
 obj(0,label(v[1]?251:357,47,'阀位 '+v[0],152,gold))+
 deploy(g(550,90,box(-36,-17,72,24,slate,6,ink,4)+rotate(closed?0:s.end==='pass'?52:-52,0,0,
  line(0,0,0,-56,gold,15)+dot(0,-56,21,rose,ink,4))+dot(0,0,12,gold,ink,4)))+
 (v[1]?obj(1,label(111,382,v[1]+' 齿',159,wrongGear?rose:light)):label(105,382,'支路 '+N,154))+
 (v[2]?obj(2,label(604,382,v[2]+' 孔',163)):label(604,382,'目标线',152,gold))
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
