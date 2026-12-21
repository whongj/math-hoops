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
 const n=v.length,w=410/n
 const group=P.counts(l)
 const rows=Math.ceil(l.times.length/8),cap=l.cap
 const unit=min(19,160/max(...l.dials.map(d=>max(...d[1])*cap),...group,8))
 const person=(x,y,c)=>g(x,y,dot(0,-6,5,c,ink,2)+box(-6,0,12,10,c,3,ink,2))
 const closed=s.end==='fail'&&s.remaining===0
 const title=box(122,16,471,rows*35+18,ink,14)+seq(rows,j=>text(355,49+j*35,l.times.slice(j*8,(j+1)*8).join('   '),26))
 const bars=group.map((k,j)=>{
  const x=112+w*j,h=k*unit,b=cap*v[j]*unit,wide=w-3
  return obj(j,box(x,276-h,wide,h,s.end&&k>v[j]*cap?rose:'#39b3bb',0,light,2)+seq(v[j],i=>{
    const span=(w-10)/v[j],used=i*cap<k
    return g(x+6+i*span,286,box(0,0,span-5,32,ink,3,gold,3)+line(4,26,span-9,used&&!closed?5:26,used&&!closed?mint:rose,5))
   })+
   (s.end==='pass'?'':seq(k,i=>person(x+(i+.5)*wide/k,263-floor(i/5)*22,i<v[j]*cap?light:rose)))+
   line(x,276-b,x+w-4,276-b,gold,6,dash)+text(x+w/2,345,'['+j*l.width+','+(j+1)*l.width+')',24,light))
 }).join('')
 return stars()+title+seq(floor(160/unit)+1,j=>line(92,276-j*unit,552,276-j*unit,'#ffffff44',1)+(j%2?'':text(68,284-j*unit,j,21)))+bars+
 deploy(g(614,s.end==='pass'?145:212,box(-49,-78,99,170,s.end==='pass'?mint:rose,28,ink)+box(-38,-50,77,81,ink,14)+(s.end==='pass'?seq(l.times.length,i=>person(-25+i%4*17,-39+floor(i/4)*19,mint)):closed?path('M-25 -36L25 17M-25 17L25 -36','none',rose,9):'')+line(-23,55,20,55,gold,9)+dot(-24,65,6,light)+dot(24,65,6,light)))+
 (s.end==='pass'?seq(3,j=>path('M579 '+(254+j*18)+'l35 -12 35 12','none',mint,7)):s.end?line(552,317,674,317,rose,12):'')+
 label(107,382,'到站/分',175)+label(606,382,'容量',175,gold)
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
