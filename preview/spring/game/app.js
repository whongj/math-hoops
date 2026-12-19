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
 const u=25,X=x=>216+u*x,Y=y=>222-u*y,pt=(x,y)=>[X(x),Y(y)]
 const [radius,x,y]=v,a=l.a,b=l.b,m=(a+b)/2
 const h=sqrt(max(0,r.reading))
 function house(n){return g(...pt(n,0),box(-14,-25,28,24,light,2,ink,2)+poly([[-19,-25],[0,-41],[19,-25]],rose,ink,3)+dot(0,0,7,gold,ink)+text(0,30,n,25))}
 const mid=r.reading>0?line(...pt(m,-4.4),...pt(m,8),mint,4,dash)+dot(...pt(m,h),8,mint,ink)+dot(...pt(m,-h),8,mint,ink):r.reading===0?dot(...pt(m,0),7,rose):''
 return stars()+seq(19,i=>line(X(i-4),24,X(i-4),348,'#ffffff24',2))+seq(14,i=>line(114,Y(i-5),610,Y(i-5),'#ffffff24',2))+
 line(X(0),12,X(0),346,sky,6)+line(86,Y(0),626,Y(0),sky,6)+
 (y?obj(2,line(...pt(0,0),...pt(x*8/max(x,y),y*8/max(x,y)),gold,5,dash)+
  arc(...pt(0,0),52,0,Math.atan2(y,x)*180/PI,gold,4)+arc(...pt(0,0),57,Math.atan2(y,x)*180/PI,90,mint,4)+
  line(...pt(0,y),...pt(x,y),light,2,dash)+line(...pt(x,y),...pt(x,0),light,2,dash)):'')+
 obj(0,dot(...pt(a,0),radius*u,'#76fab619',mint,4)+dot(...pt(b,0),radius*u,'#ffeb9624',gold,4))+
 house(a)+house(b)+mid+text(194,250,0,23)+
 (x?obj(1,g(...pt(x,y||2),dot(0,0,17,ink,light,5)+dot(0,0,9,sky))):'')+
 (s.end==='pass'?g(...pt(x||m,y||2),path('M0 0Q-8 -54 -43 -32M0 0Q7 -54 43 -32M0 -5V-52','none',sky,9)+dot(0,-63,7,mint)):
 s.end?g(...pt(x||m,y||2),path('M-14 -14L14 14M14 -14L-14 14','none',rose,8)):'')+
 obj(0,label(114,381,'半径 '+radius,154))+
 deploy(g(655,s.end==='pass'?257:215,box(-33,-78,66,83,slate,10,ink,4)+box(-45,-70,90,25,gold,6,ink,3)+
   poly([[-18,3],[18,3],[0,70]],light,ink,4)+seq(3,i=>line(-16+4*i,12+14*i,16-4*i,3+14*i,slate,6))))+
 (x?obj(y?2:1,label(604,381,'井 ('+[x,y||2]+')',182,mint)):label(604,381,'村距 '+(b-a),168))
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
