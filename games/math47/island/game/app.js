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
const back=()=>box(0,0,720,432,'#1b2c65',0)+
 path('M0 100Q125 10 272 74T526 63Q619 31 720 74V432H0Z','#205280')+
 path('M0 169Q79 111 207 137T526 162Q646 132 720 165V432H0Z','#276b90')+
 path('M0 235Q92 189 221 246T537 236Q633 206 720 223V432H0Z','#298395')+
 path('M0 281Q82 254 153 294T442 309Q597 255 720 291V432H0Z','#2c9a9d')+
 path('M0 356Q93 302 245 362T562 357Q636 332 720 371V432H0Z','#34b5ac')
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
// Household numbers in the first quarter belong to the pier. Show the actual
// sampled IDs in four census districts, with visited homes marked on the map.
function surveyMap(l,v,homes,end,reuse){
 const per=l.N/4
 const districts=Array.from({length:4},()=>[])
 for(const id of homes)districts[Math.floor((id-1)/per)].push(id)
 const coast=path('M16 334Q23 294 65 294L124 280Q165 274 190 297Q225 300 222 338Q216 373 155 365L91 373Q5 382 16 334Z','#327c67',light,4)
 const quay=box(6,329,60,12,gold,3,ink,3)+seq(4,i=>line(11+i*14,325,11+i*14,345,ink,3))
 const pins=reuse?'':districts.map((ids,i)=>{
  // Use a regular tally within each district so one visit never hides another.
  const cols=i===0?5:6
  const x=[40,86,132,177][i]
  return ids.map((id,j)=>g(x+7*(j%cols),304+7*floor(j/cols),
   dot(0,0,3.3,i===0?gold:light,ink,1),'data-visit="'+id+'" data-district="'+i+'"')).join('')
 }).join('')
 const route=path(v[2]==='码头'?'M9 359Q28 386 61 354':'M9 359Q116 399 222 345', 'none',sky,4)
 return obj(2,coast+quay+route+'<g class="visits">'+pins+'</g>'+text(137,358,v[2]+'抽样',30,light)+text(116,412,end?'访谈 '+homes.length+' 户':'点图换抽样',30,gold))
}
function illustrate(l,v,s,r,cache){
 const {k,n,homes,hits}=P.view(l,v),rate=v[1]??100*v[0]/l.N
 const sample=JSON.stringify([s.i,l.N,n,homes,hits,v.length>2])
 const reuse=cache&&cache.sample===sample
 if(cache)cache.sample=sample
 const houses=reuse?'':seq(n,i=>{
  const on=hits.includes(homes[i])
  return g(106+i%10*29,143+floor(i/10)*30,box(-10,0,20,16,on?gold:light,2,ink,2)+poly([[-14,0],[0,-12],[14,0]],on?rose:sky,ink,2)+box(-3,6,6,10,ink,1)+dot(0,2,18,'none',light,4).replace('<circle','<circle class="tapRing" visibility="hidden" pointer-events="none"'),'data-house="'+i+'"')
 })
 // Keep the observed households fixed; only the estimate changes.
 const estimate=box(87,97,300,20,ink,6)+box(87,97,300*v[0]/l.N,20,mint,6)+seq(9,j=>line(117+30*j,98,117+30*j,116,ink,2))+
  g(87+300*v[0]/l.N,107,poly([[-12,-12],[12,-12],[0,15]],gold,ink,3))
 const water=seq(10,j=>path('M0 '+(43+32*j)+'q30 13 60 0'+seq(11,()=>'t60 0'),'none','#fff9cb2d',3))
 const pie=g(554,183,dot(0,0,90,ink,light,3)+path('M0 0V-86A86 86 0 '+(rate>50?'1':'0')+' 1 '+polar(0,0,90-3.6*rate,86).join(' ')+'Z',gold)+dot(0,0,52,ink)+text(0,10,rate.toFixed(rate%1?1:0)+'%',29,gold))
 return water+path('M53 201Q34 104 122 94T282 83Q362 61 405 142C445 254 372 274 238 277S65 262 53 201Z','#47a586','#ffe1a9',11)+
 obj(0,'<g class="homes">'+houses+'</g>'+estimate+label(241,53,'样本养鱼 '+k+' / '+n+' 户',302,gold,ink,25))+
 obj(v.length>1?1:0,pie)+(!s.end||v.length>2?'':s.end?label(240,313,'估计 '+v[0]+' 户',222):obj(0,label(205,313,'估计 '+v[0]+' 户',210,mint)))+
 (v.length>2?surveyMap(l,v,homes,s.end,reuse):label(107,382,'全岛抽样',182,mint))+
 (s.end?g(556,309,s.end==='pass'?poly([[-70,-13],[70,-13],[44,19],[-38,19]],mint,ink)+line(0,-12,0,-36,light,5)+poly([[0,-35],[36,-18],[0,-18]],light):
  s.remaining===0?dot(0,0,37,ink,rose,6)+line(-24,-24,24,24,rose,8):path('M-68 -8L-38 8L-10 -8L25 8L60 -8','none',rose,11)):
  deploy(g(437,309,poly([[-79,-13],[79,-13],[64,24],[-64,24]],gold,ink)+
    box(-42,-43,62,32,light,4,ink,4)+box(-33,-35,40,18,slate,3)+line(10,-43,10,-81,ink,6)+poly([[10,-81],[54,-66],[10,-51]],rose,ink,3))))+
 (s.end?label(604,382,'花 '+n+' 枚',172,n>l.n?rose:light):'')
}

window.paintChart=(scene,s,a)=>{
 const l=T.level(s),v=T.selected(s)
 if(!scene.querySelector('.slip')){
  scene.innerHTML='<svg viewBox="0 0 720 432" role="img">'+back()+
   '<g class="chart"></g></svg><div class="navigator" aria-hidden="true">'+
   '<svg viewBox="0 0 146 128"></svg></div>'+
   '<svg class="slip" aria-hidden="true" viewBox="216 348 288 72"></svg>'
 }
 const world=scene.firstElementChild
 world.setAttribute('aria-label',l.title+'。'+l.brief+'。'+v.join('、'))
 const old=world.querySelector('.chart')
 const chart=old.cloneNode(false)
 const previous=world.sample
 chart.innerHTML=illustrate(l,v,s,T.calculation(s),world)
 if(previous===world.sample){
  for(const selector of ['.homes','.visits']){
   const slot=chart.querySelector(selector)
   if(slot)slot.replaceWith(old.querySelector(selector))
  }
 }
 old.replaceWith(chart)
 scene.querySelector('.navigator svg').innerHTML=courtGuide(s,a)
}
window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
