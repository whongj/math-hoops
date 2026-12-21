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
 const [speed,time,all]=v,X=z=>124+z*5,Y=h=>258-27*h
 const at=vel=>[X(vel),Y(l.d/vel)]
 const first=Math.ceil(l.d/8),visual=Array.from({length:101-first},(_,j)=>at(first+j))
 const delivered=s.end==='pass'
 const x=delivered?552:s.end?363:145+325*min((l.h-l.load)/r.reading,1)
 const gate=delivered?box(616,273,85,68,mint,6,ink)+path('M610 274L659 251L707 274Z',gold,ink,4)+box(633,302,47,39,ink,3)+box(594,313,29,28,gold,3,ink)+path('M643 285l10 9 19 -17','none',ink,5):s.end?box(488,270,12,72,light,2,ink)+box(601,270,12,72,light,2,ink)+box(471,277,159,34,rose,4,ink)+seq(5,i=>line(479+i*30,306,497+i*30,282,light,8)):''
 const truck=g(x,329,box(-83,-54,91,47,s.end==='pass'?mint:s.end?rose:gold,5,ink)+path('M11 -44H39L56 -18V-7H11Z',mint,ink,3)+dot(-60,-5,13,ink,light)+dot(31,-5,13,ink,light))
 return stars()+box(92,17,572,245,ink,16)+seq(9,j=>line(X(0),Y(j),X(100),Y(j),'#ffffff30',2))+
 box(124,Y(l.h-l.load),X(l.cap)-124,(l.h-l.load)*27,'#76ecd939',0)+
 line(X(l.cap),37,X(l.cap),258,rose,4,dash)+
 seq(4,i=>text(204+i*100,242,16+20*i,18,'#c5d7df'))+seq(4,i=>text(104,Y(2+2*i)+6,2+2*i,19))+
 text(578,246,'车速',23)+text(165,55,'时长',23)+
 obj(0,path('M'+visual.map(p=>p.join(' ')).join('L'),'none',sky,6)+dot(...at(speed),13,gold,ink))+
 (time?obj(1,line(X(0),Y(time),X(100),Y(time),gold,4,dash)+label(X(speed)<375?501:235,Y(time),'行车 '+time+' 时',162)):'')+
 line(0,343,720,343,light,6,dash)+obj(0,truck)+
 (s.end?gate:deploy(g(656,302,line(0,-76,0,37,ink,10)+line(0,-76,0,37,light,5)+
   box(-51,-72,102,91,gold,9,ink,4)+path('M-29 -49H26M9 -65L26 -49L9 -33','none',ink,7)+text(0,7,'派车',26,ink))))+
 obj(0,label(112,381,'车速 '+speed,167))+obj(all?2:0,label(602,381,all?'总 '+all+' 时':fmt(r.reading)+' 时',193))
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
