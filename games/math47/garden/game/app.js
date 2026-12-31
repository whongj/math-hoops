// Illustration primitives for a 720 x 432 live instrument. No raster assets.
(()=>{
const P=Expedition,T=Trip
const {abs,min,max,sin,cos,PI,round,floor,ceil,sqrt}=Math
const ink='#162542',light='#fff4d6',gold='#ffd06d',mint='#77efd7',rose='#ff8277',sky='#8accff',slate='#324867'
const escape=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const g=(x,y,parts,extra='')=>'<g transform="translate('+x+' '+y+')" '+extra+'>'+parts+'</g>'
const rotate=(a,x,y,parts)=>'<g transform="rotate('+a+' '+x+' '+y+')">'+parts+'</g>'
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
const saw=()=>
 g(619,54,box(-77,17,152,27,'#e7ad62',4,ink,4)+
 line(-45,21,-45,42,ink,3,dash)+line(36,21,36,42,ink,3,dash)+
 rotate(-13,0,0,path('M-76 -8L26 -27V9L-76 9Z',light,ink,4)+
 seq(10,i=>poly([[-76+10*i,9],[-71+10*i,17],[-66+10*i,9]],light,ink,2))+
 path('M22 -31H62L75 4L59 24L19 5Z',gold,ink,5)+
 path('M37 -17H52L60 3L56 8L36 -1Z',ink)))
const stock=s=>{
 if(s.end!=='fail')return ''
 const closed=s.remaining===0
 const shelf=s.remaining<0?'':g(121,288,
   box(-88,-117,176,131,slate,10,ink,5)+
   seq(5,i=>g(0,-12-21*i,i<s.remaining?
     box(-77,-10,154,20,gold,4,ink,3)+line(-39,0,34,0,'#bd7439',3)+
     dot(-64,0,4,ink)+dot(64,0,4,ink):
     box(-77,-7,154,14,ink,4),i<s.remaining?'class="spare-rail"':''))+
   box(-99,0,198,18,'#af734a',4,ink,5))
 const sign=g(598,229,dot(0,0,76,ink,closed?rose:mint,6)+
   (closed?
     path('M-61 -15H-10L-21 1L-8 19H-61Z M61 -15H22L9 1L21 19H61Z',gold,ink,3)+
     path('M-8 -45L4 -31M20 -45L14 -32M-1 33L-9 47M13 33L21 47','none',rose,7):
     box(-37,-9,74,18,gold,4)+dot(-27,0,3,ink)+dot(27,0,3,ink)+
     path('M-47 -19A51 51 0 1 1 -43 28M-50 -49L-47 -19L-18 -26','none',mint,12)))
 const gate=closed?g(360,237,
   seq(2,i=>box(i?66:-86,-53,20,113,'#916146',3,ink,5))+
   box(-112,-26,224,52,light,3,ink,5)+
   seq(6,i=>g(-108+34*i,0,path('M0 23L19 -23H35L16 23Z','#cc3844')))+
   path('M-25 -17V-43A25 25 0 0 1 25 -43V-17','none',ink,19)+
   path('M-25 -17V-43A25 25 0 0 1 25 -43V-17','none',light,9)+
   box(-42,-25,84,69,'#b42a39',10,ink,6)+
   path('M-17 -8L17 26M17 -8L-17 26','none',light,11)):''
 return g(0,0,shelf+sign+gate,'data-stock="'+(closed?'empty':'retry')+'"')
}
const medal=s=>!s.end?'':g(637,62,dot(0,0,40,ink,s.end==='pass'?mint:rose,6)+path(s.end==='pass'?'M-17 0L-5 12L20 -16':'M-13 -13L13 13M13 -13L-13 13','none',s.end==='pass'?mint:rose,9))
function illustrate(l,v,s,r,tools){
 // The physical artwork itself lives inside each native control. Coordinates
 // are shared with the plot, so moving the boundary moves its hit area too.
 const put=(id,x,y,w,h,art,caption,description,part)=>{
  if(s.end)return art
  const prompt=id==='x'&&!s.i&&!s.action
  const style='left:'+x/7.2+'%;top:'+y/4.32+'%;width:'+w/7.2+'%;height:'+h/4.32+'%'
  tools.push('<button type="button" class="material" data-ga-world-object data-ga-action="'+id+
   '"'+(prompt?' data-ga-prompt="x"':'')+' style="'+style+'" aria-label="'+escape(description)+'"><svg aria-hidden="true" viewBox="'+
   [x,y,w,h].join(' ')+'">'+art+'</svg><span data-ga-preview data-ga-impact="'+(id==='go'?'high':'low')+'"'+
   ' class="'+part+'">'+escape(caption)+'</span></button>')
  return ''
 }
 const measure=(j,x,y,w,h,art,caption)=>{
  const [name,opts]=l.dials[j],next=opts[(s.pos[j]+1)%opts.length]
  return put(T.ids[j],x,y,w,h,art,caption,name+' '+v[j]+' 米，下次 '+next+' 米',l.g?'stake':'bed')
 }
 const cut=(x,y)=>put('go',x-91,y-56,182,112,g(x-619,y-54,saw()),'裁切材料','用锯子裁切材料','blade')

 const [a,b]=v,placed=s.end==='pass',spoil=s.end==='fail'
 const flower=(x,y,c)=>g(x,y,seq(5,j=>dot(...polar(0,0,72*j,7),5,c))+dot(0,0,5,rose))
 if(l.g){
  const ticks=l.dials.flatMap(d=>d[1]),left=min(...ticks)-l.g/2,right=max(...ticks)+l.g/2
  const p=l.n**(1/l.d)
  const precise=x=>String(+(x**l.d).toFixed(5))
  const pow=l.d===2?'²':'³',root=(l.d===2?'√':'∛')+l.n
  const card=(i,x,n,c)=>g(x,380,
   box(-109,-41,218,82,ink,12,c,3)+text(0,-10,n+pow,28,c)+text(0,29,'='+precise(n),28,light))
  const powers=()=>card(0,119,a,gold)+card(1,601,b,sky)
  if(s.end){
   const cutWidth=b<=a?0:min(403,192*(b-a)/l.g)
   // The wood is actually cut from the selected interval. A bad cut shows
   // which side missed the planting bed, or the unused overhang.
   const shifted=b<=p?-108:a>=p?108:0,centre=360+shifted
   const rail=(x,y,W)=>g(x,y,box(-W/2,-10,W,20,'#c69055',4,ink,3)+
     seq(2,j=>dot((j-.5)*max(0,W-19),0,3,ink)))
   const title=placed?a+' < '+root+' < '+b:b<=a?'上界须在右侧':!r.ok&&abs(b-a-l.g)>1e-7?'间距 '+fmt(b-a)+' 米':a>=p?root+' < '+a:root+' > '+b
   const crop=placed?seq(4,j=>seq(4,k=>g(289+47*j,141+46*k,
      path('M0 6Q23 -7 19 5Q14 17 0 6Q-18 -1 -19 9Q-12 19 0 6','#21915e',ink,2)+flower(0,-4,[light,gold][(j+k)%2])))):
    seq(4,j=>seq(4,k=>dot(289+47*j,141+46*k,6,'#463138')))+
    g(360,226,path('M0 0Q-12 -25 -30 -16','none',mint,5)+flower(-32,-13,light))
   return label(360,49,title,354,placed?mint:rose,ink,26)+
    (l.d===3?poly([[258,311],[462,311],[490,285],[490,123],[462,101],[462,284]],'#22645a',ink):'')+
    box(264,115,192,192,placed?'#256655':'#754742',6,light,3)+crop+
    rail(360,314,211)+rotate(90,256,211,rail(256,211,207))+rotate(90,464,211,rail(464,211,207))+
    (placed?rail(360,106,216):cutWidth?rotate(shifted?13:-9,centre,112,rail(centre,112,cutWidth)):seq(2,j=>rotate(j?18:-18,360,105,rail(310+100*j,106,81))))+
    (spoil?line(263,105,457,105,rose,6,dash):'')+powers()
  }
  // Stakes stay on opposite sides of the beam even if the interval reverses.
  const pos=n=>148+304*(n-left)/(right-left)
  const lo=pos(a),hi=pos(b)
  const post=(x,j)=>{
   const y=j?274:118,c=j?sky:gold,sign=j?-1:1
   const timber=g(x,y,box(-18,-42,36,86,'#c28b51',4,ink,5)+
    path('M-18 '+(-40*sign)+'l18 '+(-14*sign)+' 18 '+(14*sign)+'Z',gold,ink,3)+
    box(-56,-45,112,90,c,9,ink,5)+
    path('M-32 48H32M-20 39L-32 48L-20 56M20 39L32 48L20 56','none',ink,5))
   return measure(j,x-60,y-59,120,118,timber,l.dials[j][0]+'\n'+v[j])
  }
  const focus=pos(p)
  return label(360,32,'用两端夹住 '+root,325)+
   seq(9,i=>g(92+i*67,221,box(-18,-44,36,88,'#91633f',4,ink,4)+line(-5,-36,-5,30,'#c59769',4)))+
   box(45,178,630,46,'#c18b57',7,ink,5)+
   box(min(lo,hi),180,abs(hi-lo),42,lo<hi?gold:rose,2)+
   seq(round((right-left)/l.g),j=>{const x=pos(left+(j+.5)*l.g);return line(x,181,x,196,ink,4)})+
   line(lo,141,lo,220,gold,9)+line(hi,186,hi,256,sky,9)+
   line(focus,164,focus,237,mint,5)+dot(focus,202,16,ink)+flower(focus,202,mint)+
   post(lo,0)+post(hi,1)+cut(621,182)+powers()
 }
 const cells=abs(a),goal=round(l.n**(1/l.d)),unit=min(220/goal,246/cells)
 const size=cells*unit,target=goal*unit,x=362-max(target,size)/2,y=207-max(target,size)/2
 const dx=size*.29,dy=size*.17
 const box3=l.d===3?poly([[x,y],[x+dx,y-dy],[x+size+dx,y-dy],[x+size,y]],'#adeba7',ink)+poly([[x+size,y],[x+size+dx,y-dy],[x+size+dx,y+size-dy],[x+size,y+size]],'#3c8a6b',ink):''
 return box(x,y,target,target,'#573b4c',4,gold)+box3+
 measure(0,x-4,y-4,max(target,size)+8,max(target,size)+8,box(x,y,size,size,a<0?'#884155':'#377961',6,ink)+seq(cells,j=>seq(cells,k=>{
  const w=size/cells
  const outside=a<0||j>=goal||k>=goal
  return box(x+w*j+2,y+w*k+2,w-4,w-4,outside?'#c38e7b':'#8bd683',5)+scale(x+w*(j+.5),y+w*(k+.5),min(w/36,1.2),a<0?path('M-9 0H9','none',ink,6):flower(0,0,placed?gold:light))
 }))+box(x,y,target,target,'none',4,ink,8)+box(x,y,target,target,'none',4,gold,4),'↻ 换边长')+
 (s.end?'':box(559,70,127,111,'#704334',7,ink,4)+
   seq(3,j=>box(566+40*j,75,29,96,'#a76b42',5,ink,3))+cut(619,63))+
 label(133,193,(l.d===2?'面积 ':'体积 ')+fmt(a**l.d),206)+
 (s.end?label(597,248,'边 '+a,164,a<0?rose:mint):'')+
 label(599,382,'目标 '+l.n,155,gold)+(s.end?label(112,382,l.d===2?'方形':'立方体',139):'')
}

const gardenSky=back()+landscape()
window.paintGarden=(scene,s,a)=>{
 const l=T.level(s),v=T.selected(s),tools=[]
 let world=scene.querySelector('.gardenSky')
 if(!world){
  scene.innerHTML='<svg class="gardenSky" viewBox="0 0 720 432" role="img">'+gardenSky+
   '<g class="planting"></g></svg><svg class="gardenGuide" aria-hidden="true" viewBox="0 0 146 128"></svg>'+
   '<div class="gardenTools"></div>'
  world=scene.firstElementChild
 }
 const stockText=s.end!=='fail'?'':s.remaining===0?'。木料耗尽，花园封闭，本轮结束':
  s.remaining<0?'。可再次尝试':'。还剩'+s.remaining+'块木料，可重新裁切'
 world.setAttribute('aria-label',l.title+'。'+l.brief+'。'+v.join('、')+stockText)
 world.querySelector('.planting').innerHTML=illustrate(l,v,s,T.calculation(s),tools)+stock(s)+medal(s)
 scene.querySelector('.gardenGuide').innerHTML=courtGuide(s,a)
 scene.querySelector('.gardenTools').innerHTML=tools.join('')
}
})()
