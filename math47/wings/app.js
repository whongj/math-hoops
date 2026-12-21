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
 const seen=[...l.known,...v],C=[[315,99],[98,212],[254,269]]
 const names=['边AB','边BC','边CA','角A','角B','角C']
 const item=(i,parts)=>v.includes(names[i])?obj(v.indexOf(names[i]),parts):parts
 function wing(right){
  const broken=right&&s.end==='fail',fixed=s.end==='pass'
  // On the first jig AB and BC are rigid; only the hinge at B can swing.
  const loose=right&&!s.end&&s.i===0&&!seen.includes('角B')
  const pts=C.map(([x,y],i)=>{
   if(loose&&i===2){
    const angle=Math.atan2(y-212,x-98)-.49
    return [622-Math.hypot(156,57)*cos(angle),212+Math.hypot(156,57)*sin(angle)]
   }
   return [right?720-x+(broken?38:0):x,y+(broken?38:0)]
  })
  const probe=names.indexOf(v[0]),j=probe%3,p=pts[j],q=pts[(j+1)%3]
  const target=probe<3?[(p[0]+q[0])/2,(p[1]+q[1])/2]:p
  const gauge=!s.end?g(0,0,line(right?389:331,176,...target,gold,5,dash),'pointer-events="none"')+obj(0,dot(...target,31,'#ffda5233',gold,5)):''
  const color=i=>l.known.includes(names[i])?mint:seen.includes(names[i])?gold:'#a0c1e1'
  return poly(pts,right?(s.end==='pass'?'#207973':s.end?'#813f50':'#17283c66'):'#29648d',ink,12)+
   seq(3,j=>item(j,line(...pts[j],...pts[(j+1)%3],color(j),seen.includes(names[j])?14:9,right&&!fixed&&!seen.includes(names[j])?dash:'')))+
   (fixed?line(...pts[1],right?386:334,176,mint,9)+dot(right?386:334,176,10,gold,ink):'')+gauge+
   seq(3,j=>item(j+3,g(...pts[j],dot(0,0,22,ink,color(j+3),5)+text(0,9,'ABC'[j],25,color(j+3)))))
 }
 return stars()+seq(12,j=>line(12+62*j,0,12+62*j,340,'#ffffff15',2))+wing(false)+wing(true)+
 deploy(g(360,181,path('M0 -117Q32 -78 21 33L60 108L0 93L-60 108L-21 33Q-31 -78 0 -117Z',light,ink,6)+box(-14,-68,28,54,ink,14)+path('M0 35V97','none',rose,9)))+
 label(360,40,(s.end?'本次费用 ':'预计费用 ')+P.cost(l,v)+' / '+l.cap,270,r.reading<0?rose:gold)+
 obj(0,label(116,382,'主 '+v[0],170,gold))+(v.length>1?obj(1,label(604,382,'副 '+v[1],170,mint)):label(604,382,'机翼',145,mint))+(v.length===3?obj(2,label(359,309,'探 '+v[2],158,sky,ink,24)):'')
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
