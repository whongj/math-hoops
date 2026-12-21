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
 const elev=l.zenith?90-l.deg:l.deg
 const {kind:expected,delta:measured}=P.measure(l,l.deg)
 const dist=l.slope?l.len*cos(elev*PI/180):l.len
 const u=min(399/dist,242/(l.base+max(v[0]-l.base,measured))),x=175,y=323-l.base*u
 const X=x+dist*u,Y=323-v[0]*u,H=y-measured*u
 const kind=v.length>1?1:0,pass=s.end==='pass',closed=s.end==='fail'&&s.remaining===0
 // Compare the chosen ratio with the two physical segments in the measurement.
 const mismatch=s.end==='fail'&&v[1]&&v[1]!==expected
 const edges={竖:[X,y,X,H],平:[x,y,X,y],斜:[x,y,X,H]}
 const opposite=l.zenith?'平':'竖',adjacent=l.zenith?'竖':'平'
 const selected={正弦:[opposite,'斜'],余弦:[adjacent,'斜'],正切:[opposite,adjacent]}[v[1]]
 const wanted=['竖',l.slope?'斜':'平']
 const comparison=mismatch?Object.keys(edges).map(key=>{
  const [a,b,c,d]=edges[key],wrong=!wanted.includes(key)
  return line(a,b,c,d,wrong?rose:mint,7,wrong?dash:undefined)+
   (wrong?g((a+c)/2,(b+d)/2,dot(0,0,17,ink)+path('M-9 -9L9 9M-9 9L9 -9','none',rose,5)):!selected.includes(key)?dot((a+c)/2,(b+d)/2,10,mint,ink,3):'')
 }).join(''):''
 return landscape()+path('M238 332L'+X+' '+Y+'L710 332Z','#4a6771',ink)+
 line(x,y,X,y,sky,4,dash)+line(X,H,X,y,light,5,dash)+
 (l.zenith?line(x,y,x,37,gold,4,dash):'')+
 obj(kind,arc(x,y,70,l.zenith?elev:0,l.zenith?90:elev,gold,6)+line(x,y,X,H,gold,6)+
 g(x,y,rotate(-elev,0,0,box(-31,-11,82,22,light,6,ink)+box(32,-18,18,36,mint,4,ink)))+
 label(139,146,l.deg+'°',116,gold))+
 comparison+obj(0,box(X-21,Y-56,78,75,'#ffffff03',0)+dot(X,Y,15,s.end==='pass'?mint:rose,light,4)+line(X,Y,X,Y-47,ink,5)+(closed?path('M'+X+' '+(Y-23)+'l15 36-15 6Z',rose,ink,3):path('M'+X+' '+(Y-47)+'l47 11-47 11Z',pass?mint:rose,ink,3)))+
 (pass?seq(8,i=>g(X,Y,rotate(45*i,0,0,line(20,0,s.i===5?43:30,0,gold,5)))):s.end?g(80,248,line(-26,-26,26,26,rose,8)+line(-26,26,26,-26,rose,8)):'')+
 dot(X,H,11,ink,gold,5)+label(386,44,(l.slope?'斜距 ':'水平 ')+l.len+(mismatch?' · '+v[1]:''),mismatch?302:207,mismatch?rose:mint)+
 deploy(g(80,248,s.end==='fail'?dot(0,0,43,'none',rose,5):dot(0,0,43,ink,light,5)+rotate(s.end==='pass'?0:26,0,0,
   dot(0,0,30,slate,mint,2)+line(-51,0,51,0,light,4)+line(0,-51,0,51,light,4)+dot(0,0,10,gold,ink,3))))+
 obj(0,label(113,381,'峰高 '+v[0],190))+obj(v.length>2?2:0,label(608,381,v.length>2?'差 '+v[2]:'基准 0',164))
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
