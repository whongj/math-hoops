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
 const {m,b}=P.lineParams(l,v),at=(x,y)=>[353+x*34,185-34*y]
 function track(a,c,col){
  const p=max(-5.9,min((-4-c)/a,(4.7-c)/a)),q=min(5.9,max((-4-c)/a,(4.7-c)/a))
  return line(...at(p,a*p+c),...at(q,a*q+c),ink,15)+line(...at(p,a*p+c),...at(q,a*q+c),col,10)+line(...at(p,a*p+c),...at(q,a*q+c),ink,3,dash)
 }
 const tx=v[2],station=l.stops.at(-1),closed=s.end==='fail'&&s.remaining===0
 const u=s.end==='pass'?station[0]:[-4,-3,-2,-1,0,1,2,3,4].filter(t=>m*t+b>=-3&&m*t+b<=3).sort((p,q)=>{
  const clearance=t=>min(...l.stops.map(([a,c])=>Math.hypot(a-t,c-m*t-b)))
  return clearance(q)-clearance(p)
 })[0]
 return stars()+box(117,9,466,339,ink,16)+
 seq(13,i=>line(...at(i-6,-4.5),...at(i-6,5),i===6?light:'#ffffff39',2))+
 seq(10,i=>line(...at(-6,i-4),...at(6,i-4),i===4?light:'#ffffff39',2))+
 text(...at(6.39,-.2),'x',23)+
 (l.other?track(...l.other,sky):'')+obj(0,track(m,b,gold))+
 l.stops.map(([a,c])=>dot(...at(a,c),15,mint,ink,5)+dot(...at(a,c),6,ink)).join('')+
 obj(v.length>1?1:0,g(...at(u,m*u+b),rotate(-Math.atan(m)*180/PI,0,0,box(-28,-26,56,29,rose,9,ink)+box(-19,-21,29,10,light,2)+dot(-14,4,6,ink,light)+dot(14,4,6,ink,light))))+
 (l.other?obj(2,line(...at(tx,5),...at(tx,-4),rose,4,dash)+dot(...at(tx,l.other[0]*tx+l.other[1]),16,'none',rose,6)):'')+
 (s.end==='fail'?l.stops.map(([a,c])=>m*a+b===c?'':g(...at(a,c),dot(0,0,19,ink,rose,4)+path('M-9 -9L9 9M-9 9L9 -9','none',rose,5))).join(''):'')+
 g(381,25,dot(0,0,15,ink)+text(0,6,'y',23))+
 deploy(g(651,200,line(0,-37,0,111,light,11)+box(-32,-78,64,130,ink,25,light,4)+
  dot(0,-45,20,s.end==='fail'?rose:slate)+dot(0,14,20,s.end==='pass'?mint:s.end?slate:gold)))+
 (closed?g(650,244,rotate(-30,0,0,box(-59,-12,118,24,rose,5,ink,3)+seq(4,i=>line(-46+26*i,-9,-35+26*i,9,light,8)))):'')+
 obj(0,label(110,382,P.formula(m,b),195,gold))+(l.other?obj(2,label(602,382,'换乘 '+tx,164,mint)):label(602,382,'站 '+l.stops.length,164,mint))
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
