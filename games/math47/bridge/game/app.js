window.View={
subject:'八年级　·　勾股定理',
help:'<p>两岸的水平跨度 a、竖直高差 b 和斜桥 c 组成直角三角形，满足 a² + b² = c²。所有长度单位为米。</p><p>前几关调整桥梁，之后改变支点位置。通过加减按钮测量，也可以拖动滑杆。橙色标记为试装的终点。最后一关要用三边的平方关系反向确认直角。</p>',
draw(s,{button,stepper,svg}){
 const l=Play.levels[s.i],{a,b,c,key}=l,val=s.n,win=s.end==='pass',x=140,y=283
 const scale=Math.min(370/Math.max(a,key==="a"?val:0),151/Math.max(b,key==="b"?val:0))
 const blind=s.i>=3&&!s.end
 let dx=blind?390:a*scale,dy=blind?160:b*scale
 const ratio=key==='c'?val/c:1
 const tx=x+dx,ty=y-dy,ex=x+dx*ratio,ey=y-dy*ratio
 const px=!blind&&key==='a'?x+val*scale:tx,py=!blind&&key==='b'?y-val*scale:ty
 const letter={a:'水平跨度',b:'垂直高差',c:'斜桥长度'}[key]
 const run=Math.hypot(ex-x,ey-y),angle=-Math.atan2(dy,dx)*180/Math.PI
 const label=(xx,yy,t,hl)=>`<g transform="translate(${xx},${yy})"><rect x="-61" y="-23" width="122" height="40" rx="12" fill="${hl?'#ffe38f':'#0b3846'}"/><text y="6" font-size="24" fill="${hl?'#17353d':'white'}" text-anchor="middle">${t}</text></g>`
 const mountain=(i,col,points)=>`<path transform="translate(0,${i})" fill="${col}" d="M0 235${points}V430H0Z"/>`
 const bridge=`<g data-span transform="translate(${x},${y}) rotate(${angle})"><path d="M0 0H${run}v20H0Z" fill="#994f34"/><path d="M0 0H${run}" stroke="#ffca69" stroke-width="11"/>
 ${Array.from({length:Math.ceil(run/35)},(_,i)=>`<path d="M${i*35} -3v21" stroke="#5b3835" stroke-width="3"/>`).join('')}
 ${win?'<g transform="scale('+run/395+' 1)"><g class="drive" transform="translate(53 -5)"><path d="M-47 -10V-43H-8L7 -26V-10Z" fill="#ef6539"/><rect x="-38" y="-38" width="21" height="13" rx="2" fill="#fff2bf"/><circle cx="-33" cy="-9" r="8" fill="#152535"/><circle cx="-4" cy="-9" r="8" fill="#152535"/></g></g>':''}</g>`
 const show=k=>k+' '+(key===k&&blind?'?':key===k?val:l[k])+' m'
 const scene=svg('峡谷两岸试装。'+letter+val+'米',`<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#69c6c7"/><stop offset=".55" stop-color="#fff0b9"/><stop offset="1" stop-color="#ed9660"/></linearGradient><linearGradient id="sea" x2="0" y2="1"><stop stop-color="#57c2b7"/><stop offset="1" stop-color="#155674"/></linearGradient></defs>
 <rect width="720" height="432" fill="url(#sky)"/><circle cx="131" cy="104" r="65" fill="#ffe3a6" opacity=".5"/><circle cx="131" cy="104" r="44" fill="#fff4bb"/>
 <g class="bob" stroke="#35646e" stroke-width="4" fill="none"><path d="M258 68q10 -4 19 6q8 -12 19 -10M296 92q7 -4 14 4q8 -9 15 -9M225 105q7 -4 14 4q8 -9 15 -9"/></g>
 ${mountain(0,'#8caea0','L95 139L199 209L349 93L465 207L649 58L720 113')}${mountain(36,'#497e79','L128 165L249 219L406 133L540 217L720 116')}${mountain(66,'#225866','L166 160L318 252L529 169L720 228')}
 <rect y="332" width="720" height="100" fill="url(#sea)"/>${Array.from({length:25},(_,i)=>`<path class="wave" d="M${(i*89)%709} ${335+(i*23)%95}h${12+i*2}" stroke="#fff4c5" stroke-width="3" opacity=".48"/>`).join('')}
 <path fill="#143c49" d="M0 283H140L131 333L85 361L61 432H0ZM${px} ${py}H740V450H${px+89}L${px+36} 351Z"/>
 <path d="M0 283H140M${px} ${py}H740" stroke="#b8e373" stroke-width="12"/>
 <path d="M140 283H${px}V${py}" fill="none" stroke="#eff9dc" stroke-dasharray="9 6" stroke-width="4"/>
 ${blind?'<path d="M140 283L530 123" stroke="#ffedbf" stroke-width="6" stroke-dasharray="9 11"/><rect x="208" y="28" width="304" height="46" rx="16" fill="#0e424c"/><text x="360" y="59" font-size="23" text-anchor="middle" fill="#fff9c6">测量图 · 不按比例绘制</text>':`<path d="M${px-19} 283v-19h19" fill="none" stroke="white" stroke-width="3"/>${bridge}<circle cx="${px}" cy="${py}" r="14" stroke="#fff8c2" stroke-width="5" fill="#204d5a"/><circle cx="${ex}" cy="${ey}" r="8" fill="${win?'#64ffb5':'#ff6938'}" stroke="white" stroke-width="3"/>`}
 ${!blind&&key==='c'&&(ey<24||ex>696)?label(601,55,'超出图幅',true):''}
 <g data-deck-tools style="cursor:pointer" transform="translate(471 360)">
 ${!s.end&&s.i!==5?['minus','plus'].map((id,i)=>'<g data-deck="'+id+'" transform="translate('+(i*94)+' 0)"><rect width="84" height="68" rx="20" fill="#102b3c" stroke="#fff0b8" stroke-width="4"/><path d="M22 34H62'+(i?'M42 14V54':'')+'" stroke="#fff0b8" stroke-width="7" stroke-linecap="round"/></g>').join(''):''}</g>
 ${label((x+Math.min(px,645))/2,317,show('a'),key==='a')}${label(Math.min(651,px+61),Math.max(37,Math.min(260,(y+py)/2)),show('b'),key==='b')}${label((x+tx)/2-36,(y+ty)/2-46,show('c'),key==='c')}`)
 const expr=k=>key===k?'?':l[k]
 const equation=expr('a')+'² + '+expr('b')+'² = '+expr('c')+'²'
 const panel=s.i===5?'<small>选一套三边能组成直角三角形的桥架</small>'+Play.kits.map((m,i)=>'<div class="controls">'+button('kit'+i,'桥架 '+('ABC'[i])+'　'+m.join(' · ')+' 米',val===m[2]?'sel':'')+'</div>').join(''):`<div class="row"><small>工程图 · 单位米</small><span class="tag">${blind?'先计算':'试装'}</span></div><div class="formula">${equation}</div><small>${letter}</small>${stepper(val+' 米',letter)}<input id="cut" aria-label="${letter}" type="range" min="1" max="30" value="${val}" style="width:100%;height:44px;accent-color:var(--a);margin:0"><div class="row"><small>1 m</small><small>30 m</small></div>`
 const hint=['先算 4² + 3²，再找哪个数的平方等于它。','斜桥最长。长度平方等于两条直角边平方之和。','别把两条边直接相加，先分别求平方。','已知斜边和跨度，用平方差求高差。','桥长固定。移动东岸，让支点接上桥头。','已知两边 24 和 7。选择第三边，让两条已知边垂直。'][s.i]
 return {scene,panel,clue:'<b>通车条件</b>　'+(s.i===5?'比较三边平方，检验桥架能否形成直角。':blind?'算出'+letter+'，提交后再看桥头是否接合。':'调节'+letter+'，让橙色桥头与对岸支点重合。'),tip:hint,actions:button('build',s.i===5?'验收直角 →':'铺桥通车 →','primary')}
}}
