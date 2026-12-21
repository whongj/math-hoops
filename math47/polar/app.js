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
function illustrate(l,v,s,r){
 const stops=[l.start+l.drift]
 for(const step of v)stops.push(stops.at(-1)+step)
 const n=max(6,abs(l.goal)+1,abs(l.start)+1,...stops.map(n=>abs(n)+1))
 const X=t=>360+t*306/n,ok=s.end==='pass',fail=s.end==='fail'
 let at=stops[0],fuel=l.fuel
 for(const step of v){
  const travel=min(fuel,abs(step))
  at+=Math.sign(step)*travel
  fuel-=travel
 }
 const x=X(s.end?at:r.reading),goal=X(l.goal),used=v.reduce((a,b)=>a+abs(b),0)
 const sleigh=path('M-52 0H39Q64 0 64 -16','none',ink,10)+path('M-50 -1H39Q63 -1 63 -16','none',gold,5)+box(-36,-34,75,25,'#db5756',8,ink)+(s.end?'':box(-27,-60,40,38,gold,5,ink)+line(-7,-59,-7,-23,rose,7))+box(15,-48,17,28,mint,4,ink)+dot(28,-58,13,light,ink)+dot(32,-60,4,ink)
 const packageAt=(x,y,bad)=>g(x,y,rotate(bad?23:0,0,0,box(-22,-18,44,36,gold,5,ink)+line(0,-16,0,16,bad?rose:'#087862',8)))
 const delivered=ok?g(x-68,235,sleigh)+packageAt(x,224,false)+path('M'+(x+27)+' 206l8 8 17-20','none',ink,7):
  fail?g(x,218,rotate(12,0,0,sleigh))+packageAt(x,136,true)+g(x,248,poly([[-11,-10],[11,-10],[0,8]],rose,ink,3))+g(x,184,path('M-39 18L-57 -15M-34 7L-37 -20M-48 29L-76 16','none',rose,7)):''
 const legs=seq(v.length,j=>{
  const start=X(stops[j]),end=X(stops[j+1]),y=89+j*30,c=[mint,gold,light][j]
  const arrow=v[j]?g(end,y,rotate(v[j]>0?0:180,0,0,poly([[0,0],[-12,-10],[-12,10]],c,ink,2))):''
  return obj(j,line(start,y,end,y,ink,11)+line(start,y,end,y,c,6)+dot(start,y,6,c,ink,2)+arrow+
   line(end,y+6,end,247,ink,1,dash)+line(start,y,end,y,'transparent',30))
 })
 const summary='用油 '+v.map(x=>abs(x)).join('+')+'='+used
 return landscape()+path('M0 225L135 210L280 227L510 200L720 234V340H0Z','#d2f5ff')+
 path('M0 298Q227 337 430 301T720 305V340H0Z','#81c4df')+
 line(35,260,685,260,ink,5)+seq(2*n+1,i=>{let a=i-n;return line(X(a),250,X(a),272,ink,3)+(n<9||a%2===0?text(X(a),306,a,25,ink):'')})+

 dot(X(stops[0]),256,10,ink,light)+
 line(goal,11,goal,248,ink,6)+dot(goal,246,8,gold,ink,4)+legs+
 // The flag has a separate lane above every possible sled position and
 // route marker. Its pole stays on the destination coordinate throughout.
 '<g data-ga-world-object data-deploy="true" class="object worldTool">'+
 g(goal,8,'<g transform="scale('+(s.end?.72:1)+')">'+box(-4,-6,108,76,'transparent')+
    poly([[0,0],[101,0],[80,32],[101,64],[0,64]],ok?mint:rose,ink,5)+
    box(23,15,36,34,light,4,ink,3)+line(41,15,41,49,ink,4)+line(23,29,59,29,ink,4)+'</g>')+'</g>'+
 (s.end?delivered:obj(0,g(x,235,sleigh)))+
 label(226,40,(v.length>1?summary:(s.end?'已用油 ':'需用油 ')+used+' / '+l.fuel),230,used>l.fuel?rose:mint,ink,25)+
 g(60,383,seq(l.fuel,i=>box(17*i,-17,12,34,i<used?slate:gold,3)))+
 label(585,383,'落点 '+(s.end?at:r.reading),172,fail?rose:light)
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
