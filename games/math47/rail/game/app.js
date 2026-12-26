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
 const closed=s.end==='fail'&&s.remaining===0
 const deg=r.reading*(l.opp?-1:1)
 const u=320-70/Math.tan(l.a*PI/180),w=320+70/Math.tan(l.a*PI/180)
 function track(y,x,angle){
  return rotate(angle,x,y,box(-150,y-24,1030,48,'#183448',0)+seq(25,i=>box(i*42-145,y-28,14,56,'#c08d5b',2,ink,2))+line(-136,y-15,863,y-15,light,6)+line(-136,y+15,863,y+15,light,6))
 }
 const gage=v[1]?v[1]*140/l.g:140,a=v[2]??90
 const cross=polar(523,271,a,gage)
 const errorAt=deg!==0||!v[1]?[u,271]:cross
 const errorMark=s.end==='fail'?g(...errorAt,dot(0,0,17,rose,ink,3)+path('M-8 -8L8 8M8 -8L-8 8','none',ink,5)):''
 return stars()+seq(14,i=>line(0,40+i*23,720,40+i*23,'#ffffff15',1))+
 track(131,w,0)+obj(0,track(271,u,deg))+
 (!s.end?deploy(g(615,111,box(-37,-72,119,125,'#183448',15,gold,3)+text(-6,-37,'锁定',23,light)+dot(0,20,20,ink,light,7)+rotate(39,0,20,
   box(-10,-23,20,68,gold,8,ink,4)+path('M-23 -45L-9 -57V-33H9V-57L23 -45V-23L9 -10H-9L-23 -23Z',gold,ink,4)+dot(0,27,6,ink)))):'')+
 (s.end==='pass'?g(102,131,box(-50,-26,99,52,mint,8,ink,4)+box(-32,-17,57,34,slate,5)+dot(37,-12,5,light)+dot(37,12,5,light)):'')+
 '<g pointer-events="none">'+line(u-60/Math.tan(l.a*PI/180),331,w+73/Math.tan(l.a*PI/180),58,gold,6)+
 arc(w,131,50,l.opp||s.i===2?180:0,l.opp||s.i===2?180+l.a:l.a,gold,6)+arc(u,271,50,l.opp?l.a:-deg,l.opp?180-deg:l.a,mint,6)+
 label(w+(l.a<90?-96:96),48,l.a+'°',119)+'</g>'+obj(0,label(u-128,214,v[0]+'°',121,mint))+
 // A brace is mounted only after alignment. Until then it is laid
 // horizontally on the tool rack, away from the upper anchor.
 (v.length>1&&deg!==0?obj(1,
   box(494,177,216,112,ink,17,sky,3)+
   line(602-gage*.4,207,602+gage*.4,207,rose,11)+
   dot(602-gage*.4,207,10,slate,light)+dot(602+gage*.4,207,10,slate,light)+
   label(602,250,'待装 '+v[1]+' 米',190)):
  v.length>1?obj(1,
   line(523,271,...cross,rose,10)+dot(523,271,12,ink,light)+
   // The centre line remains visible on either side of the pin. The
   // shortest one-metre error is smaller than the width of a sleeper.
   dot(523,131,17,ink,gold,4)+line(488,131,558,131,gold,4)+
   line(523,118,523,144,gold,3)+dot(...cross,8,ink,light,3)+dot(...cross,3,light)+
   (a===45||a===60?label(646,254,v[1]+' 米',127):label(614,202,v[1]+' 米',127))): '')+
 errorMark+(closed?g(110,131,box(-62,-50,13,92,light,3,ink)+box(49,-50,13,92,light,3,ink)+box(-78,-33,156,61,rose,6,ink,5)+seq(5,i=>line(-69+i*29,18,-47+i*29,-24,light,11))):'')+
 label(109,382,closed?'封轨':s.end==='pass'?'就绪':s.end?'未锁定':'待检',136)+
 (v.length===3?obj(2,label(593,382,'杆角 '+v[2]+'°',185)):label(593,382,l.opp?'同旁':s.i===2?'内错':'同位',157))
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
