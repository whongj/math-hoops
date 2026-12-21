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
 const [c,t,e]=v,{a,b}=l,m=P.model(a,b,c)
 const scaleX=min(390/max(c,a,b),193/max(m.y,1)),L=360-c*scaleX/2,R=720-L,D=309
 const x=L+m.x*scaleX,y=D-m.y*scaleX
 const leg=(x,y,X,Y,col)=>line(x,y,X,Y,ink,24)+line(x,y,X,Y,col,15)+dot(x,y,12,gold,ink)
 const edge=(at,X,Y,k)=>leg(at,D,X,Y,gold)+dot(X,Y,10,ink,gold)+label((at+X)/2+(at<360?-50:50),(Y+D)/2-19,k+'米',84)
 const start=Math.atan2(y-D,L-x)*180/PI
 const rejected=s.end==='fail'&&m.closes&&t
 const wrongTop=rejected&&(t+l.base[0]+l.base[1]!==180||abs(a*a+b*b-2*a*b*cos(t*PI/180)-c*c)>.001)
 const tint=wrongTop?rose:mint
 const hinge=t?obj(1,(m.closes?arc(x,y,46,start,start+t,tint,7)+line(x,y,...polar(x,y,start+t,93),tint,3,dash):'')+label(331,46,'顶角 '+t+'°',182,tint)):''
 const mismatch=rejected?g(x,y,dot(0,0,19,ink,rose,5)+path('M-8 -8L8 8M-8 8L8 -8','none',rose,5))+label(152,133,wrongTop?'顶角不合':'外角不合',164,rose):''
 const outer=e&&m.closes?obj(2,line(x,y,...polar(x,y,start+180,88),light,3,dash)+arc(x,y,36,start+180-e,start+180,rose,6)):''
 // At either equality all three joints are collinear. Offset the length tags, not the joints.
 const flat=c===a+b||c===abs(a-b)
 const origin=360-(min(0,m.x)+max(c,m.x))*scaleX/2
 const joint=origin+m.x*scaleX
 const straight=leg(origin,D,joint,D,gold)+leg(origin+c*scaleX,D,joint,D,gold)+
  dot(joint,D,16,ink,gold,5)+label((origin+joint)/2,D-99,a+'米',90)+
  label((origin+c*scaleX+joint)/2,D-48,b+'米',90)+label(360,123,'三点共线，不能支撑',284,rose)
 const marks=flat?straight:m.closes?edge(L,x,y,a)+edge(R,x,y,b):edge(L,L+a*scaleX*.71,D-a*scaleX*.704,a)+edge(R,R-b*scaleX*.71,D-b*scaleX*.704,b)
 return landscape()+path('M0 282H135L226 431H0ZM720 282H585L494 431H720Z','#244b52')+
 marks+hinge+outer+
 (s.end==='fail'&&s.remaining===0?g(640,197,
   box(-46,-63,12,152,light,3,ink)+box(34,-63,12,152,light,3,ink)+
   box(-60,-48,120,77,rose,7,ink,5)+path('M-25 -34L25 16M25 -34L-25 16','none',ink,12)+
   box(-59,43,118,27,gold,3,ink)+seq(4,i=>line(-52+i*29,66,-38+i*29,47,ink,7))):
 deploy(g(639,s.end?180:117,line(0,-180,0,-24,ink,8)+box(-60,-66,120,70,gold,9,ink,4)+(s.end?'':text(0,-22,'落钩',29,ink))+
   path('M0 0V16Q40 30 13 55Q-16 70 -27 36','none',ink,17)+
   path('M0 0V16Q40 30 13 55Q-16 70 -27 36','none',light,9))))+
 (s.end==='pass'?g(x,y,dot(0,0,20,ink,mint,6)+dot(0,0,9,gold)+line(0,16,0,65,light,3)+box(-20,58,40,33,mint,3,ink)):
 rejected?mismatch:s.end&&!flat?g(360,208,seq(2,j=>rotate(j*180,0,0,path('M-11 0H-53L-38 -14M-53 0L-38 14','none',rose,9)))):'')+obj(0,flat?line(origin,D,origin+c*scaleX,D,rose,7)+dot(origin,D,10,rose,ink)+dot(origin+c*scaleX,D,10,rose,ink)+label(360,313,c+' 米',129):leg(L,D,R,D,m.closes?mint:rose)+dot(R,D,12,gold,ink)+label(360,307,c+' 米',129))+
 (e?obj(2,label(598,382,'外 '+e+'°',155,gold)):label(597,382,'右 '+b+' 米',148))+
 label(115,382,'左 '+a+' 米',156)
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
