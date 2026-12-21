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
 const {rows,index,weight,marks}=P.play(l,v)
 const final=s.end==='pass'&&s.i===5,closed=s.end==='fail'&&s.remaining===0
 const edit=v.length>1&&(!l.ratio||v.length>2)
 const playing=s.end==='pass'
 const leader=max(...marks)
 // All three tracks use the same denominator. Keep the exact totals visible.
 const divisor=l.stat.includes('平均')?weight+4:1
 const trackX=160+202*index
 const spotlight=poly([[535,66],[trackX+86,94],[trackX-86,94]],'#ffdc7280')+
  g(trackX,81,dot(0,0,25,ink,gold,3)+dot(0,0,16,slate,light,2)+dot(0,0,7,gold))
 const notes=rows[index].map((a,k)=>g(281+39*k,401-5*a,
  '<g class="beat" style="animation-delay:'+k*120+'ms">'+dot(0,0,8,playing?gold:mint,ink,2)+line(7,0,7,-19,light,3)+'</g>')).join('')
 const score=(i,draw)=>obj(0,draw).replace('data-tool','data-choice="'+'甲乙丙'[i]+'" data-tool')
 return stars()+seq(8,i=>line(0,126+i*25,720,126+i*25,'#ffffff20',2))+
  seq(3,j=>{
   const x=68+j*202,hot=index===j
   const panel=box(0,0,184,244,hot&&s.end==='pass'?'#185553':ink,22,hot?gold:slate,hot?6:3)+text(92,40,'甲乙丙'[j]+' 曲',28,hot?gold:light)+
    (hot?dot(147,30,11,s.end==='fail'?rose:mint):'')
   if(s.end){
    const total=Math.round(marks[j]*divisor),top=marks[j]===leader
    const gap=Math.round((leader-marks[j])*divisor)
    const exact=n=>divisor===1?String(n):n+'/'+divisor
    const colour=top?gold:hot?mint:sky
    const height=10*marks[j]
    // Rank is ordinal, separate from the common zero-based score scale. Ties share a medal.
    const rank=1+marks.filter(m=>m>marks[j]).length
    const medal=g(32,28,poly([[-13,-23],[13,-23],[5,0],[-5,0]],rose)+dot(0,0,18,[gold,light,'#d99362'][rank-1],ink,2)+text(0,8,rank,23,ink))
    return g(x,86,panel+medal+box(18,157-height,148,height,colour,6)+
     seq(5,k=>g(34+k*29,157-height,'<g class="beat" style="animation-delay:'+k*120+'ms">'+dot(0,0,7,ink,light,2)+line(6,0,6,-13,light,3)+'</g>'))+
     line(10,158,174,158,light,2)+text(92,190,exact(total),28,light)+text(92,225,top?'最高':'差 '+exact(gap),23,colour))
   }
   return g(x,86,score(j,panel+line(10,189,174,189,light,2)+rows[j].map((a,k)=>{
    const bar=g(25+33*k,189,box(-12,-13*a,24,13*a,!k&&weight>1?gold:hot?mint:sky,4)+text(0,35,a,24))
    const note=hot&&a>0?g(25+33*k,189-13*a,'<g class="beat" style="animation-delay:'+k*120+'ms">'+dot(0,0,7,ink,light,2)+line(6,0,6,-14,light,3)+'</g>'):''
    return !j&&!k&&edit?obj(v.length-1,bar+note):bar+note
   }).join('')+(hot||s.end?line(10,189-13*marks[j],174,189-13*marks[j],ink,7)+line(10,189-13*marks[j],174,189-13*marks[j],gold,3,dash):'')))
  })+(s.end?'':'<g pointer-events="none">'+spotlight+'</g>')+label(360,41,l.stat,211,gold)+
  deploy(g(538,41,box(-45,-35,94,70,ink,17,slate,3)+poly([[-33,-12],[-17,-12],[5,-33],[5,33],[-17,12],[-33,12]],gold,ink,4)+
    seq(s.end==='pass'?3:2,j=>arc(6,0,14+11*j,-51,51,s.end==='fail'?rose:light,5))))+
  (closed||final?'':scale(136,44,.76,g(-359,-366,seq(5,j=>line(259,349+j*11,459,349+j*11,slate,2))+notes)))+
  (playing?'<style>@media(prefers-reduced-motion:no-preference){.beat{animation:playNote .52s ease-out 2}@keyframes playNote{50%{transform:translateY(-15px)}}}</style>':'')+
  (closed?g(538,41,dot(0,0,37,'none',rose,7)+line(-27,-27,27,27,rose,8))+seq(2,j=>g(28+664*j,0,box(-25,0,50,342,'#872342',6,ink,3)+line(0,0,0,340,rose,5))):'')+
  (final?g(146,42,poly([[-43,-30],[43,-30],[22,10],[6,14],[6,25],[29,25],[29,33],[-29,33],[-29,25],[-6,25],[-6,14],[-22,10]],gold,ink,4)+dot(0,-10,10,ink)): '')+
  (l.ratio?obj(1,label(107,382,'首票 ×'+weight,176)):label(107,382,'五票等权',176))+
  obj(0,label(608,382,v[0]+' 曲',151,mint))
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
