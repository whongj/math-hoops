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
function illustrate(l,v,s,r){
 const [t,d,k,loop]=P.pipe(l,v,T.config,s.i)
 const temp=r.reading,warm=temp>0,fluid=warm?rose:sky
 const y=203-105*temp/(abs(temp)+8),lit=s.end==='pass'
 const tube=(x,y,w,h,c)=>g(x,y,box(0,0,w,h,ink,18)+box(6,6,w-12,h-12,c,14)+box(12,11,w-24,4,'#ffffff80',2))
 const sum=t+(d>=0?' + ':' − ')+abs(d),factor=k<0?'('+k+')':k
 const eq=(loop?'('+sum+')':sum)+' × '+factor
 const mist=s.end==='fail'?(temp>l.goal?seq(3,i=>path('M'+(517+38*i)+' 95q18 -15 0 -31t0 -31','none',rose,8)):seq(4,i=>g(504+i*41,94,seq(3,k=>rotate(60*k,0,0,line(-19,0,19,0,sky,5)))))):''
 const pipe='M489 259H451V320H145V262'
 const back=path(pipe,'none',ink,29)+path(pipe,'none',gold,17)+
  seq(4,i=>path('M'+(401-i*65)+' 314l-9 6 9 6','none',ink,4))+
  path('M139 300L145 290L151 300','none',ink,4)
 return stars()+seq(8,i=>line(i*100,290,i*120-80,450,'#ffffff24',2))+
 box(0,303,720,132,'#0e1e39ae',0)+
 path('M82 210H233V162H451V222H571','none',ink,44)+path('M82 210H233V162H451V222H571','none',fluid,25)+
 (loop?obj(v.length-1,back):'')+
 label(335,56,eq,365)+
 obj(0,g(147,199,box(-59,-75,118,154,ink,26,gold,4)+box(-51,-64,102,132,'#304664',21)+box(-47,54-14*abs(d),94,10+14*abs(d),d<0?'#1d99c9':'#cb5838',15)+
 text(0,24,signed(d),36)+text(0,-28,'注入',25)+seq(4,i=>dot(-36+21*i,49-i%2*9,5,light))))+
 obj(l.k?v.length-1:1,g(345,166,seq(5,i=>tube(i*24-62,-48,29,101,gold))+label(0,3,'× '+k,110)))+
 (l.dials.at(-1)[0]==='管线'?obj(v.length-1,label(344,270,loop?'回流':'旁路',154,mint)):'')+
 box(489,94,167,224,ink,36,lit?mint:light,5)+box(499,y,147,308-y,fluid,26)+
 label(572,182,temp+'℃',136)+
 seq(5,i=>dot(521+24*i,277-i%2*14,5,lit?mint:light))+
 tube(484,307,181,32,lit?mint:s.end?rose:gold)+mist+label(109,382,'原温 '+t,161)+label(599,382,'目标 '+l.goal,170)
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
