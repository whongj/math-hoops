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
 const {path:course,hit}=P.route(l,v)
 const at=([x,y])=>[360+x*39,181-y*38]
 const route=course.map(at),port=at(l.goal),collision=hit>0
 const ship=route[collision?hit-1:route.length-1],impact=collision?route[hit]:ship
 const moored=s.end==='pass'?g(...port,line(28,27,28,-32,mint,6)+poly([[28,-35],[54,-20],[28,-9]],mint,ink,3)+path('M-34 0A34 34 0 0 0 24 25','none',gold,6)):
  s.end?g(...impact,seq(6,i=>line(...polar(0,0,i*60,27),...polar(0,0,i*60,40),rose,7))):''
 const reef=(x,y)=>g(x,y,poly([[-18,10],[-2,-19],[19,10]],rose,ink,3)+text(0,7,'!',23,ink))
 const heading=v[2]==='先横'?(v[0]>0?0:180):(v[1]>0?-90:90)
 const wheel=v[2]?obj(2,g(69,202,
  seq(8,j=>line(...polar(0,0,45*j,32),...polar(0,0,45*j,47),gold,8))+
  dot(0,0,34,ink,gold,6)+dot(0,0,27,slate,light,2)+
  rotate(heading,0,0,poly([[-17,-7],[1,-7],[1,-15],[21,0],[1,15],[1,7],[-17,7]],gold)))):''
 const leg=i=>{
  const p=route[i],q=route[i+1],vertical=p[0]===q[0]
  const courseLine=line(...p,...q,collision&&i>=hit-1?rose:mint,7,collision&&i>=hit?dash:'')
  const mid=[(p[0]+q[0])/2,(p[1]+q[1])/2]
  return obj(vertical?1:0,line(...p,...q,'transparent',36)+courseLine+
   (!s.end&&i===0?dot(...mid,9,ink,mint,4):''))
 }
 return stars()+seq(9,i=>line(120,29+38*i,600,29+38*i,i===4?light:'#ffffff3b',i===4?3:2))+
 seq(13,i=>line(126+39*i,28,126+39*i,333,i===6?light:'#ffffff3b',i===6?3:2))+
 text(622,189,'东',26)+text(384,36,'北',26)+
 g(...port,dot(0,0,24,ink,gold,6)+dot(0,0,12,gold))+dot(...route[0],11,light,ink)+
 seq(route.length-1,leg)+wheel+
 (s.end==='pass'?poly([[659,220],[port[0],port[1]-28],[port[0],port[1]+28]],'#fff7a363'):'')+
 moored+l.rocks.map(p=>reef(...at(p))).join('')+
 deploy(g(659,278,
  (!s.end&&s.action?dot(0,-54,50,'#ffda5226',gold,4):'')+
  poly([[-21,-36],[-35,46],[35,46],[21,-36]],light,ink,4)+path('M-23 -12H23L28 11H-28Z',rose)+
  box(-13,18,26,28,ink,4)+box(-25,-73,50,39,s.end==='fail'?rose:gold,5,ink,4)+
  poly([[-37,-76],[0,-104],[37,-76]],rose,ink,4)+line(-34,-33,34,-33,ink,6)+(!s.end&&s.action?label(-8,28,'点灯',103,gold):'')))+
 obj(0,g(...ship,dot(0,0,32,'transparent')+poly([[-22,6],[22,6],[13,19],[-12,19]],mint,ink)+poly([[0,4],[0,-25],[17,1]],light,ink,3)+line(-1,5,-1,-24,ink,3)))+
 (route.every(([x,y])=>Math.hypot(x-381,y-163)>37)?text(381,171,'0',23):'')+
 obj(v.length>1?1:0,label(104,382,'('+course.at(-1)+')',176))+
 (v[2]?obj(2,label(608,382,v[2],151,gold)):label(608,382,'先横',151,gold))
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
