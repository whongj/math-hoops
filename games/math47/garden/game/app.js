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
 const [a,b]=v,placed=s.end==='pass',spoil=s.end==='fail'
 const flower=(x,y,c)=>g(x,y,seq(5,j=>dot(...polar(0,0,72*j,7),5,c))+dot(0,0,5,rose))
 if(l.g){
  const ticks=l.dials.flatMap(d=>d[1]),left=min(...ticks)-l.g/2,right=max(...ticks)+l.g/2
  const proj=x=>78+564*(x-left)/(right-left)
  const A=proj(a),B=proj(b),p=l.n**(1/l.d),col=placed?mint:spoil?rose:gold
  const precise=x=>String(+(x**l.d).toFixed(5))
  const pow=l.d===2?'²':'³',root=(l.d===2?'√':'∛')+l.n
  const powers=()=>obj(0,label(119,383,a+pow+'='+precise(a),219,gold,ink,22))+
   obj(1,label(601,383,b+pow+'='+precise(b),219,sky,ink,22))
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
   return landscape()+label(360,49,title,354,placed?mint:rose,ink,26)+
    (l.d===3?poly([[258,311],[462,311],[490,285],[490,123],[462,101],[462,284]],'#22645a',ink):'')+
    box(264,115,192,192,placed?'#256655':'#754742',6,light,3)+crop+
    rail(360,314,211)+rotate(90,256,211,rail(256,211,207))+rotate(90,464,211,rail(464,211,207))+
    (placed?rail(360,106,216):cutWidth?rotate(shifted?13:-9,centre,112,rail(centre,112,cutWidth)):seq(2,j=>rotate(j?18:-18,360,105,rail(310+100*j,106,81))))+
    (spoil?line(263,105,457,105,rose,6,dash):'')+powers()
  }
  // Keep each end on its own side of the ruler, even when the handles cross.
  const pin=(x,n,side,index)=>obj(index,g(x,199,
    line(0,0,0,49*side,index?sky:gold,6)+dot(0,0,11,index?sky:gold,ink)+
    label(0,61*side,n,112,index?sky:gold)))
  return landscape()+box(36,112,648,192,'#102439e5',17,slate)+
   label(365,54,'用两端夹住 '+root,325)+
   line(63,199,658,199,light,4)+path('M642 189L659 199L642 209','none',light,4)+
   seq(round((right-left)/l.g),j=>{const x=proj(left+(j+.5)*l.g);return line(x,185,x,213,light,3)})+
   line(A,199,B,199,!spoil&&a<b?col:rose,14)+
   line(proj(p),170,proj(p),227,mint,4)+flower(proj(p),169,mint)+
   pin(A,a,-1,0)+pin(B,b,1,1)+
   '<g class="worldTool" data-ga-world-object data-deploy="true">'+
   box(215,296,290,51,'#bc8a4f',8,ink,4)+line(231,302,231,340,ink,2,dash)+
   line(488,302,488,340,ink,2,dash)+text(360,331,'裁切木板',28,ink)+'</g>'+powers()
 }
 const cells=abs(a),goal=round(l.n**(1/l.d)),unit=min(220/goal,246/cells)
 const size=cells*unit,target=goal*unit,x=362-max(target,size)/2,y=207-max(target,size)/2
 const dx=size*.29,dy=size*.17
 const box3=l.d===3?poly([[x,y],[x+dx,y-dy],[x+size+dx,y-dy],[x+size,y]],'#adeba7',ink)+poly([[x+size,y],[x+size+dx,y-dy],[x+size+dx,y+size-dy],[x+size,y+size]],'#3c8a6b',ink):''
 return landscape()+box(x,y,target,target,'#573b4c',4,gold)+box3+
 obj(0,box(x,y,size,size,a<0?'#884155':'#377961',6,ink)+seq(cells,j=>seq(cells,k=>{
  const w=size/cells
  const outside=a<0||j>=goal||k>=goal
  return box(x+w*j+2,y+w*k+2,w-4,w-4,outside?'#c38e7b':'#8bd683',5)+scale(x+w*(j+.5),y+w*(k+.5),min(w/36,1.2),a<0?path('M-9 0H9','none',ink,6):flower(0,0,placed?gold:light))
 }))+box(x,y,target,target,'none',4,ink,8)+box(x,y,target,target,'none',4,gold,4))+
 label(133,193,(l.d===2?'面积 ':'体积 ')+fmt(a**l.d),206)+
 obj(0,label(597,248,'边 '+a,164,a<0?rose:mint))+
 label(579,382,'目标 '+l.n,155,gold)+label(112,382,l.d===2?'方形':'立方体',139)
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
