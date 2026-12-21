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
 const X=i=>157+i*80,Y=h=>289-43*h
 const w=l.water,first=v[0],last=v[1]??first
 const graph=w.map((d,i)=>[X(i),Y(d)])
 const boatX=s.end==='pass'?last:first
 const marker=(i,c)=>box(X(i)-22,45,44,251,'transparent',0)+line(X(i),45,X(i),296,c,4,dash)
 return stars()+box(121,21,532,322,ink,18)+
 seq(6,i=>line(X(0),Y(i),X(5),Y(i),'#ffffff52',2)+text(132,Y(i)+7,i,23))+
 seq(6,i=>line(X(i),Y(0),X(i),Y(5),'#ffffff29',2)+text(X(i),325,i,24))+
 text(623,329,'时',25)+text(132,47,'米',24)+
 poly([[X(0),Y(0)],...graph,[X(5),Y(0)]],'#3aaddd5a')+
 line(X(0),Y(l.lo),X(5),Y(l.lo),rose,4,dash)+line(X(0),Y(l.hi),X(5),Y(l.hi),rose,4,dash)+
 seq(5,j=>line(...graph[j],...graph[j+1],j>=first&&j<last?gold:mint,8))+
 graph.map(p=>dot(...p,7,light,ink)).join('')+
 obj(0,marker(first,gold))+
 (v[1]!==undefined?obj(1,marker(last,light)+dot(X(last),Y(w[last]),19,'transparent',light,4)):'')+
 (s.i>=1&&!s.end?graph.map(([x,y],i)=>i!==first&&l.dials[0][1].includes(i)?obj(0,dot(x,y,23,'transparent')+dot(x,y,12,'none',gold,4)).replace('data-tool','data-choice="'+i+'" data-tool'):'').join(''):'')+
 obj(0,g(X(boatX),Y(w[boatX]??0)-12,poly([[-24,-5],[25,-5],[14,8],[-13,8]],s.end==='fail'?rose:s.end?mint:gold,ink)+poly([[0,-7],[0,-39],[21,-7]],light,ink)))+
 (s.end?g(X(boatX),Y(w[boatX]??0),seq(3,j=>path('M-26 '+(8+8*j)+'q13 6 26 0t26 0','none',s.end==='pass'?mint:rose,4))):'')+
 deploy(g(641,s.end==='pass'?134:205,dot(0,-51,15,ink,gold,8)+line(0,-32,0,48,gold,10)+line(-27,-20,27,-20,gold,10)+
  path('M-45 12Q-30 49 0 51Q30 49 45 12M-45 12L-46 35M-45 12L-25 20M45 12L46 35M45 12L25 20','none',gold,10)))+
 label(104,382,'出发 '+(w[first]??'无')+' 米',180,gold)+(v[2]?obj(2,label(606,382,v[2],154)):label(606,382,'0–5 时',152))
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
