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
 const {u,v:side,k,a,b,c,d}=P.layout(l,v),w=a*5+b,h=c*5+d
 const goal=l.want[0]*25+l.want[1]*5+l.want[2],scale=min(235/max(w,goal/(k*h)),412/(h*k))
 const low=358-h*k*scale/2,top=323-w*scale
 const laid=s.end==='pass',failed=s.end==='fail'
 const tiles=seq(k,z=>obj(z&&v.length>2?2:0,g(low+h*z*scale,top,
  box(0,0,h*scale,w*scale,'transparent',0)+seq(w,j=>seq(h,t=>{
   const gap=laid?0:scale*.09
   const fill=laid?((j+t)%2?[gold,mint,sky][z]:'#2b6679'):failed?'#834455':'#35536a'
   return box(t*scale+gap,scale*j+gap,scale-2*gap,scale-2*gap,fill,min(3,scale*.1),laid?ink:failed?rose:sky,1)
  }))+box(0,0,h*scale,w*scale,'none',0,laid?mint:failed?rose:light,3))))
 const closed=failed&&s.remaining===0
 const barricade=closed?g(357,248,
  box(-133,-16,16,85,slate,3,ink,3)+box(117,-16,16,85,slate,3,ink,3)+
  box(-150,-20,300,40,gold,4,ink,4)+seq(7,i=>poly([[-144+i*42,16],[-124+i*42,-16],[-104+i*42,-16],[-124+i*42,16]],ink,ink))):''
 const crack=failed?path('M'+low+' '+top+seq(6,i=>'L'+(low+h*k*scale*(i+1)/6)+' '+(top+w*scale*(i+1-(i%2?0:.8))/6)),'none',rose,5):''
 return stars()+seq(11,i=>line(0,60+i*25,720,60+i*25,'#ffffff12',1))+
 box(low,323-goal*scale/(k*h),h*k*scale,goal*scale/(k*h),'#f3d89d3a',0,rose,5)+tiles+crack+
 '<g pointer-events="none">'+line(low-10,323-goal*scale/(k*h),low+h*k*scale+10,323-goal*scale/(k*h),s.end==='pass'?mint:rose,5,dash)+'</g>'+
 (s.end?g(356,174,box(-58,-25,116,50,ink,12,s.end==='pass'?mint:rose,4)+text(0,10,laid?'铺满':closed?'停工':'返工',28)):'')+barricade+
 obj(0,label(77,201,u,126,mint))+obj(v.length>1?1:0,label(361,46,side,164,gold))+
 deploy(g(635,s.end?239:185,rotate(s.end?-18:28,0,0,
  poly([[-41,-49],[0,36],[41,-49]],light,ink,4)+line(0,-25,0,-70,slate,13)+box(-14,-101,28,55,gold,8,ink,4))))+
 obj(v.length>2?2:0,label(104,382,k+' 条',152))+label(604,382,w*h*k+' / '+goal,198)
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
