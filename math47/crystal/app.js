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
 const names=l.bases.map(x=>x===1?'整数':'√'+x)
 const target=l.ore.reduce((a,[b,d])=>a+b*sqrt(d),0),w=542/max(target,v.reduce((a,b,j)=>a+b*sqrt(l.bases[j]),0))
 const jewel=(c,x,y)=>g(x,y,poly([[0,-31],[17,-8],[10,20],[0,29],[-17,10],[-17,-12]],c,ink,3)+poly([[0,-31],[7,3],[0,29],[-7,-8]],light+'8f')+path('M-15 -11L7 3L16 -8','none',light,2))
 const hues=[mint,sky,gold]
 const fused=s.end==='pass',spent=s.end==='fail'&&s.remaining===0
 const contents=j=>{
  if(spent)return seq(6,i=>g(-65+i*25,14-i%2*13,rotate(37*i,0,0,poly([[-9,7],[0,-10],[9,6]],hues[j],ink,2))))+path('M-75 -39L75 30M75 -39L-75 30','none',rose,8)
  if(fused&&v[j])return scale(0,-8,1.15,jewel(hues[j],0,0))+seq(6,i=>g(0,-8,rotate(60*i,0,0,line(43,0,56,0,gold,4))))
  return seq(v[j],i=>scale(-62+i%5*31,-25+floor(i/5)*min(37,70/ceil(v[j]/5)),min(.65,1.23/ceil(v[j]/5)),jewel(hues[j],0,0)))
 }
 let x=83
 return stars()+label(350,50,P.expr(l.ore),464,light,ink,26)+
 (!s.end?deploy(g(645,58,dot(0,0,43,ink,gold,4)+scale(0,0,1.23,jewel(rose,0,0)))):'')+
 seq(v.length,j=>obj(j,g(360+(j-(v.length-1)/2)*201,167,box(-91,-50,182,123,ink,26,hues[j],3)+
   contents(j)+
   text(0,61,names[j]+' × '+v[j],26,hues[j]))))+
 box(78,272,556,48,ink,14,s.end?s.end==='pass'?mint:rose:ink,5)+seq(v.length,j=>{
  const a=x,k=v[j]*sqrt(l.bases[j])*w;x+=k
  return obj(j,box(a,279,k,34,hues[j],2,ink,2))
 })+line(83+w*target,255,83+w*target,344,rose,7)+
 (fused&&s.i===5?g(645,58,poly([[-44,-23],[-20,-5],[0,-36],[20,-5],[44,-23],[34,22],[-34,22]],gold,ink,4)+scale(0,0,.5,jewel(rose,0,0))):'')+
 (s.end==='pass'?seq(4,j=>g(69+j*190,259,rotate(45,0,0,box(-8,-8,16,16,light,1)))):'')+
 label(106,382,'原矿线',160,rose)+label(604,382,P.expr(P.match(l,v)),211,mint,ink,24)
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
