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
 const [rabbits,chicks,cages]=P.load(l,v),move=s.end==='pass',stopped=s.end==='fail'
 const face=b=>(b?dot(0,-20,12,rose,ink)+dot(13,-18,9,rose,ink):box(-17,-41,11,32,light,6,ink)+box(6,-41,11,32,light,6,ink))+
   dot(0,0,22,b?gold:light,ink)+dot(-8,-4,3,ink)+dot(8,-4,3,ink)+poly([[-6,4],[6,4],[0,10]],b?'#f16436':rose)
 function truck(x,y,n,b){
  const count=n<=8?4:5,k=n<=8?.82:.57
  return g(x+(move?18:0),y,box(0,0,228,139,b?'#854953':'#146d77',20,ink,5)+path('M226 30H272L304 81V133H226Z',b?rose:mint,ink,5)+path('M239 42H265L285 76H239Z',ink)+dot(42,149,21,ink,light,6)+dot(256,149,21,ink,light,6)+
   (move?dot(295,107,11,gold)+line(-20,108,8,108,light,5)+line(-28,82,-6,82,light,5):'')+
   seq(n,j=>scale(7+(j%count+.5)*214/count,(count===4?45:31)+floor(j/count)*(count===4?56:38),k,face(b)))+
   label(143,-32,(b?'鸡 ':'兔 ')+n,147,b?gold:mint))
 }
 const marker=stopped?g(356,0,line(0,185,0,328,rose,10)+dot(0,170,27,rose,ink)+box(-17,166,34,9,light,3)):
  move?seq(5,i=>path('M'+(170+i*85)+' 310l18 11-18 11','none',mint,9)):
  deploy(g(337,92,line(0,0,0,200,ink,10)+line(0,0,0,200,light,4)+dot(0,-3,7,gold,ink)+
    path('M0 0Q20 -9 45 0T91 0L91 54Q72 62 45 54T0 54Z',gold,ink,4)+
    path('M22 26H66M50 11L66 26L50 41','none',ink,7)))
 const home=cages?obj(2,g(196,31,seq(cages,i=>box(17*i,0,14,33,ink,2,gold,3)+line(17*i,17,17*i+14,17,gold,3)))):''
 return landscape()+box(0,285,720,66,ink)+line(8,342,710,342,light,4,dash)+
  obj(0,truck(28,147,rabbits,false))+obj(v.length>1?1:0,truck(379,147,chicks,true))+
  label(cages?420:360,51,'需 '+l.feet+' 足',202)+home+marker+label(107,383,(rabbits+chicks)+' 头',140)+
  (cages&&!s.end?label(621,51,(4*rabbits+2*chicks)+' 足',157,gold):'')+
  (cages?obj(2,label(592,383,cages+' 笼',162,gold)):label(592,383,(4*rabbits+2*chicks)+' 足',162,gold))
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
