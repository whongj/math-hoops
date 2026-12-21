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
 const {out,back,invalid}=P.sail(l,v[0])
 function boat(x,y,dir,hue){
  return obj(0,g(x,y,'<g transform="scale('+dir+' 1)">'+poly([[-51,-17],[53,-17],[30,10],[-28,10]],hue,ink,4)+box(-34,-45,60,25,light,5,ink,3)+box(-18,-65,12,20,rose,1,ink)+seq(3,i=>dot(-22+18*i,-32,6,sky,ink,2))+'</g>'))
 }
 const lane=(y,d,t,dir,j)=>{
  const allotted=l.d&&l.u?(dir>0?v[1]:l.T-v[1]):l.T
  const blocked=dir<0&&invalid,rate=blocked?0:min(1,allotted/t)
  const early=!blocked&&!l.conflict&&allotted>t+1e-8
  const docked=s.end==='pass'&&!l.conflict
  const travel=docked?410:318*rate
  const x=dir>0?135+travel:545-travel
  return line(81,y,635,y,sky,6,dash)+deploy(g(dir>0?604:48,y-44,box(0,0,67,88,'#8e634f',8,gold,5)+
   seq(4,j=>line(8,13+20*j,58,13+20*j,'#dba86f',5))))+
   (s.end&&(!l.conflict&&s.end==='pass')?g(dir>0?627:79,y-12,line(0,-51,0,0,light,7)+poly([[0,-51],[33,-37],[0,-24]],mint,ink,2)):s.end?line(dir>0?594:122,y-44,dir>0?594:122,y+16,rose,8):'')+
   (early?g(x-82*dir,y-29,dot(0,0,23,ink,gold,4)+path('M0 -15V0L11 6','none',light,4)): '')+
   (docked?line(x-44*dir,y-2,x-111*dir,y+6,light,5)+line(x-50*dir,y-9,x-92*dir,y-15,sky,4):'')+
   boat(x,y,dir,blocked||s.end==='fail'?rose:s.end==='pass'?mint:gold)+
   obj(j,label(361,y+32,(dir>0?'顺 ':'逆 ')+(blocked?'无法航行':fmt(t)+' 时'+(early?'·早到':'')),215,light))
 }
 return landscape()+box(0,70,720,276,'#216880',0)+seq(11,i=>path('M0 '+(84+i*24)+'q30 13 60 0'+seq(11,()=>'t60 0'),'none','#fffbec31',3))+
 (l.d?lane(146,l.d,out,1,v.length>1?1:0):'')+(l.u?lane(274,l.u,back,-1,0):'')+
 (l.conflict?obj(1,label(360,131,'判别 '+v[1],214,s.end==='pass'?mint:gold)):'')+
 label(351,47,'水速 → '+l.flow,188,sky)+obj(0,label(115,382,'v = '+v[0],170))+
 (v[2]?obj(2,label(604,382,v[2],179)):label(604,382,'限时 '+l.T,168))
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
