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
 const crate=(x,y,c,t)=>g(x,y,box(-32,-29,64,58,c,5,ink,4)+path('M-23 -21L23 21M-23 21L23 -21','none','#17284544',6)+box(-17,-20,34,40,light,3)+text(0,10,t,27,ink))
 const shipped=s.end==='pass',back=s.end==='fail'
 const step=(shipped?458:back?424:556)/v.length
 function stack(i){
  const n=abs(v[i]),cols=max(1,min(n,n<=3?3:4)),rows=ceil(n/cols)||1
  if(!n)return g(0,221,box(-64,-36,128,72,'#263f5d',9,gold,3)+text(0,9,'空货位',26,gold))
  const zoom=min(.89,(step*.8)/(cols*69),95/(rows*64))
  return seq(n,j=>scale((j%cols-(cols-1)/2)*69*zoom,220+(floor(j/cols)-(rows-1)/2)*64*zoom,zoom,crate(0,0,v[i]<0?rose:[gold,mint,sky][i],['x','y','1'][i])))
 }
 const wheels=[157,433,607].map(x=>dot(x,310,33,ink,light,4)+dot(x,310,14,slate,sky,3)).join('')
 const rig=box(67,121,470,180,'#3c8c81',12,ink,6)+
  path('M536 160H602L662 222V301H536Z',mint,ink,6)+path('M557 178H595L635 222H557Z','#325879')+
  box(645,253,21,18,gold,5)+wheels+seq(3,i=>line(15+i%2*14,164+i*45,52,164+i*45,light,6))
 const dock=box(57,120,472,206,'#442743',8,rose,5)+
  seq(3,i=>path('M'+(575+i*47)+' 187l-24 26 24 26','none',rose,10))+label(607,285,'退回',125,rose)
 const note='<g class="worldTool" data-ga-world-object data-deploy="true">'+label(344,56,l.brief,min(450,l.brief.length*21+60),light,ink,27)+'</g>'
 return landscape('city')+box(0,102,720,13,ink,0)+note+
  (shipped?rig:(back?dock:'')+box(10,327,700,26,back?rose:ink)+seq(19,i=>dot(27+i*37,340,9,slate,sky,2)))+
  seq(v.length,i=>obj(i,g((shipped?73:82)+step*(i+.5),0,
    (shipped||back?'':line(0,112,0,150,gold,5)+box(-50,139,100,15,slate))+
    box(-step*.44,shipped?136:163,step*.88,shipped?139:153,'#172843cc',14,light,2)+
    g(0,shipped?-25:0,stack(i))+
    label(0,shipped?258:291,String(v[i]).replace('-','−')+['x','y',''][i],min(124,step*.91),v[i]<0?rose:light,ink,24))))+
  label(110,383,shipped?'已装车':back?s.remaining===0?'已退单':'待重拣':'净货',149)+label(591,383,P.expr(v),225,gold,ink,25)
}

window.showScene=(s,a)=>{
 const l=T.level(s),v=T.selected(s)
 const parts=back()+illustrate(l,v,s,T.calculation(s))+stamp(s)+medal(s)+courtGuide(s,a)
 return '<svg viewBox="0 0 720 432" role="img" aria-label="'+escape(l.title+'。'+l.brief+'。'+v.join('、'))+'" xmlns="http://www.w3.org/2000/svg">'+parts+'</svg>'
}
})()
