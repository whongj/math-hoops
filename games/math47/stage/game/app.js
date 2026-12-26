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
 const [n,a,b]=v,focus=l.u?224:360
 const points=Array.from({length:n},(_,j)=>polar(focus,189,90+j*360/n,130))
 const turn=l.angle||(!l.u&&a)||360/n
 const mismatch=Math.abs(n*turn-360)>1e-6
 // Keep equal edge lengths and mark the repeated part in red.
 const trace=seq(n,j=>{
  const extra=j*turn>=360,colour=(j+1)*turn>360?rose:gold
  const start=polar(focus,189,90+j*turn,130),end=polar(focus,189,90+(j+1)*turn,130)
  const edge=line(...start,...end,colour,8)+dot(...start,8,mint,ink)
  // Translate the repeated lap as a unit to preserve its lengths and angles.
  return extra?line(...start,start[0]-22,start[1]-18,light,2,dash)+g(-22,-18,edge+dot(...end,7,rose,ink)):edge
 })
 const beams=seq(5,j=>poly([[163+j*100,0],[74+j*100,321],[248+j*100,321]],j%2?'#fff8b51a':'#a0eef922'))
 const right=l.u?g(530,188,poly([polar(0,0,35,l.u*17),polar(0,0,148,l.w*17),polar(0,0,215,a*17),polar(0,0,328,b*17)],'#f8ac7b33',light,3)+
 obj(1,line(...polar(0,0,35,l.u*17),...polar(0,0,215,a*17),gold,9)+label(0,-131,'甲 '+l.u+' | '+a,176,gold))+
 obj(2,line(...polar(0,0,148,l.w*17),...polar(0,0,328,b*17),mint,9)+label(0,131,'乙 '+l.w+' | '+b,176,mint))+dot(0,0,13,ink,light,4)):''
 const closed=s.end==='fail'&&s.remaining===0
 const curtain=seq(2,i=>g(i?646:0,0,box(0,0,74,340,'#812340',6,ink,4)+seq(3,j=>line(13+j*23,0,13+j*23,334,rose,4))))
 return stars()+(closed?'':beams)+g(0,closed?22:s.end==='fail'?10:0,obj(0,(mismatch?dot(focus,189,130,ink,slate,2)+trace:poly(points,s.end==='pass'?'#22655e':s.end?'#813648':ink,gold,8)+points.map(p=>dot(...p,s.end==='pass'?15:9,s.end==='pass'?light:mint,ink)).join('')+
  seq(n,j=>line(focus,189,...points[j],'#ffffff55',3)))+label(focus,189,n+' 边',132,gold)))+
 deploy(g(54,s.end==='pass'?254:closed?65:s.end==='fail'?114:173,line(0,-260,0,52,light,7)+
  box(-15,-45,30,90,gold,15,ink,5)+seq(3,i=>line(-11,-17+i*17,11,-12+i*17,ink,5))+
  poly([[-19,49],[19,49],[31,87],[0,72],[-30,87]],rose,ink,3)))+
 right+(closed?curtain:'')+label(113,382,'内 '+(n-2)*180+'°',192)+
 (l.u?label(604,382,'支架',157,mint):obj(a?1:0,label(607,382,'外 '+round(turn*n)+'°',179,mint)))
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
