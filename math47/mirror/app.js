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
 const [h,u=l.x,b]=v,O=180,X=a=>360+a*61,Y=y=>O+24*(l.axis-y)
 const k=l.apex?l.apex:86
 function tower(x,y,angle,flip){
  const half=39*Math.tan(angle*PI/360)
  return g(x,y,'<g transform="scale(1 '+(flip?-1:1)+')">'+
   box(-half*.79,39,half*1.58,28,flip?'#5e9cbe':light,2,ink,3)+
   seq(3,i=>box((i-1)*half*.52-3,42,6,22,gold,1))+
   poly([[0,0],[half,39],[-half,39]],flip?'#58cfc4':'#d05653',ink,4)+
   path('M'+(-half-8)+' 35q9 12 '+(half+8)+' 4q'+half+' 7 '+(half+8)+' -4','none',gold,5)+
   dot(0,0,9,gold,ink,3)+'</g>')
 }
 const a=X(l.x),d=X(u),y=Y(l.y),z=Y(h)
 return stars()+dot(590,82,36,'#fff1bf')+path('M0 159L128 76L180 119L266 56L438 170L601 95L720 141V214H0Z','#24425d')+
 box(0,O,720,250,'#11405b',0)+seq(17,i=>line(21+i*159%674,199+8*i,80+i*159%674,199+8*i,'#ffffff49',3))+
 line(0,O,720,O,mint,5)+line(a,y,a,329,light,3,dash)+line(a,y,d,z,gold,4,dash)+
 tower(a,y,k,false)+obj(0,g(d,z,box(-52,-63,104,77,'#51cfd015',5)+
  seq(2,j=>path('M-50 '+(-19-j*29)+'q10 -5 20 0t20 0t20 0t20 0t20 0','none',s.end==='fail'?rose:'#94daee',3)))+tower(d,z,b?180-2*b:k,true))+
 (s.end?g(a,O,path('M0 -23H23V0','none',s.end==='pass'?mint:rose,5)+
  line(0,0,d-a,z-O,s.end==='pass'?mint:rose,4,dash)):'')+
 label(91,181,'水位 '+l.axis,133,mint)+
 (s.end==='pass'?g(625,251,rotate(8,0,0,box(-60,-62,120,134,light,4,ink,3)+box(-52,-54,104,108,'#11405b',2)+line(-52,0,52,0,mint,3)+g(0,0,'<g transform="scale(.32)">'+tower(0,-98,k,false)+tower(0,98,k,true)+'</g>'))):
  s.end==='fail'?seq(3,i=>g(d,z+i*8,path('M-54 0Q-27 -9 0 0T54 0','none',rose,4)))+g(643,144,dot(0,0,44,ink,rose,6)+line(-30,30,30,-30,rose,8)):
 deploy(g(643,144,box(-25,-43,46,23,ink,7)+box(-51,-30,102,70,gold,12,ink,4)+
  dot(0,4,27,ink,light,5)+dot(0,4,14,s.end==='pass'?mint:sky)+dot(-5,-1,5,light)+dot(34,-15,6,ink))))+
 obj(v.length>1?1:0,label(106,382,'('+[u,h]+')',180))+(b?obj(2,label(595,382,'底角 '+b+'°',181)):label(604,382,'轴对称',171,gold))
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
