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
 const p=r.reading,m=l.m||v[1],normal=m>=1&&m<10
 // Keep an underpowered beam clear of the outer ring even one step below
 // the threshold. A sufficient beam reaches the receiver, an overload exits it.
 const weak=p<l.lo-1e-7,strong=p>l.hi+1e-7
 const end=weak?250+190*sqrt(max(0,p/l.lo)):strong?703:577
 const power=String(v[0]).split('').map(c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('')
 const hue=!normal?gold:r.ok?mint:p>l.hi?rose:sky
 const dish=g(131,227,box(-34,49,68,21,ink,4)+poly([[-7,-3],[-29,61],[29,61],[8,-4]],'#678daf',ink)+
  rotate(-29,0,0,path('M-46 -38Q-42 37 46 38Q-5 42 -37 8Z','#e1f3ff',ink)+line(-23,13,26,-30,light,6)+dot(26,-30,12,gold,ink)))
 const pulse=s.end==='pass'?seq(3,i=>dot(0,0,86+i*13,'none',mint,3)):s.end==='fail'?path('M-57 88H45L82 52','none',rose,9,dash):''
 const target='<g class="worldTool" data-ga-world-object data-deploy="true">'+g(577,171,pulse+dot(0,0,74,hue+'28')+dot(0,0,56,'#eb8659',light,3)+
  path('M-52 -4Q-8 -38 44 -28L52 4Q19 -5 -44 27Z','#ffbd75')+rotate(-18,0,0,path('M-60 -18C-186 20 163 34 60 -18','none','#fff2c3',12)))+'</g>'
 return stars()+seq(4,i=>arc(339,554,240+i*74,21,147,'#ffffff20',2))+
  path('M0 285Q93 230 320 313T720 287V432H0Z','#14243f')+
  line(150,192,576,172,sky,2,dash)+line(150,192,end,192-(end-150)*.047,hue,7)+
  seq(5,i=>arc(148+i*(end-176)/5,192-i*(end-176)*.0094,23+i*5,-31,36,hue,5))+
  target+obj(0,dish+label(131,308,'指数 '+v[0],152,sky))+
  obj(v.length>1?1:0,label(329,58,m+' × 10'+power+(l.shift===-2?' ÷ 100':l.shift===1?' × 10':''),l.shift?344:260,normal?light:gold,ink,27)+
   (!normal?label(329,119,'首数须小于 10',238,gold,ink,25):l.shift?label(329,119,l.shift>0?'中继放大 10 倍':'衰减至 1%',234,sky,ink,24):''))+
  (!s.end&&s.remaining>0?label(582,54,'余 '+s.remaining+' 次',129,s.remaining===1?rose:light,ink,25):'')+
  label(453,304,'接收 '+fmt(p)+(weak?' · 偏弱':strong?' · 过强':''),342,hue,ink,26)+label(105,385,'下限 '+l.lo,180)+label(608,385,'上限 '+l.hi,185)
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
