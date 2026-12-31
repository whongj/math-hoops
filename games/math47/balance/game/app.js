window.View={
subject:'七年级　·　一元一次方程',
help:'<p>用加减按钮调数量。后两关也能点加减之间的数字直接选数量。首关可无限重试。每只蓝盒重 x 克。天平两盘一样重，对应一个等式。让左盘只剩一只蓝盒，右盘只剩砝码，就能打开锁。</p><p>每片砝码重 1 克。点砝码选减重，点蓝盒选减盒。切换操作保留当前数量，请核对单位。珊瑚色标记待移走的砝码。点锁旁的加减轮调数量，看清预览后点金锁执行。键盘可聚焦金锁后按回车。等分时只保留每盘的一份，不能拆开盒子或分出小数克。你也可以试试仅左盘。</p>',
draw(s,{button,stepper,svg}){
 const eq=(a,b)=>a?(a===1?'':a)+'x'+(b?' + '+b:''):String(b)
 const indivisible=[s.a,s.b,...(s.single?[]:[s.c,s.d])].some(v=>v%s.n)
 const available=s.mode==='divide'?s.n>1&&!indivisible:s.mode==='weight'?s.b>=s.n&&(s.single||s.d>=s.n):s.a>=s.n&&(s.single||s.c>=s.n)
 const tilt=s.single&&s.history.at(-1)?.startsWith('左')?44:0,win=s.end==='pass'
 const pan=(x,y,a,b)=>{
 let w=(a+(b?1:0)),dx=Math.min(46,200/w),bars=Math.ceil(b/5),gap=Math.min(31,(226-a*dx)/Math.max(1,bars)),leftEdge=-(a*dx+bars*gap)/2
 let pieces=Array.from({length:a},(_,i)=>{let off=leftEdge+(i+.5)*dx;return `<g data-brass="box" data-ga-world-object style="cursor:pointer" transform="translate(${off},-24)"><rect data-brass="box" data-ga-world-object style="cursor:pointer" x="-19" y="-25" rx="6" width="38" height="46" fill="#4787ad" stroke="#9ff4f8" stroke-width="2"/><path d="M-19-15H19M-2-25V-15" stroke="#9ff4f8" stroke-width="4"/><text y="11" fill="white" font-size="26">x</text></g>`}).join('')
 // Draw the brass load as one plate for each gram. Stacks of five are
 // separated so the two sides can be read even without the equation.
 if(b){
  const columns=bars,spacing=gap
  const left=leftEdge+a*dx+gap/2
  const plates=Array.from({length:b},(_,j)=>{
   const col=Math.floor(j/5),level=j%5,removed=s.mode==='weight'&&!s.end&&(!s.single||x<360)&&j>=b-s.n
   const edge=removed?'#fff6ba':'#ffebbb',fill=removed?'#ff9071':'#ffcb61'
   return `<rect x="${left+spacing*col-spacing*.48}" y="${-17-level*14}" width="${spacing*.96}" height="13" rx="4" fill="${fill}" stroke="#6c3b2e" stroke-width="2"/><path d="M${left+spacing*col-spacing*.31} ${-14-level*14}h${spacing*.62}" stroke="${edge}" stroke-width="2"/>`
  }).join('')
  const centre=left+(columns-1)*spacing/2
  pieces+=`<g data-brass="weight" data-ga-world-object style="cursor:pointer">${plates}<rect x="${centre-22}" y="${-35-14*Math.min(5,b)}" width="44" height="30" rx="10" fill="#4d2d35" stroke="#ffdf92" stroke-width="2"/><text x="${centre}" y="${-11-14*Math.min(5,b)}" fill="#ffe490" font-size="24">${b}</text></g>`
 }

 return `<g transform="translate(${x},${y})"><path d="M-114 0L0 -148L114 0" stroke="#f0ad64" stroke-width="4" fill="none"/><path d="M-118 0Q-100 64 0 48Q100 64 118 0Z" fill="url(#metal)"/><path d="M-118 0H118" stroke="#fff3b6" stroke-width="8" stroke-linecap="round"/>${pieces}<text y="88" font-size="28" fill="#ffedbc">${eq(a,b)}</text></g>`
 }
 let scene=svg('等式天平。'+(tilt?'左盘较轻':'两盘平衡'),`<defs><linearGradient id="metal" x2="0" y2="1"><stop stop-color="#fff1b4"/><stop offset=".48" stop-color="#e6a355"/><stop offset="1" stop-color="#a95040"/></linearGradient></defs>
 <rect width="720" height="432" fill="#352449"/>
 <path d="M40 432V184Q40 18 210 18H510Q680 18 680 184V432" fill="#472951"/>
 <path d="M70 432V196Q70 50 216 50H504Q650 50 650 196V432" fill="#59335f"/>
 <circle cx="360" cy="221" r="150" fill="#673969"/><path d="M40 432V184Q40 18 210 18H510Q680 18 680 184V432" stroke="#a96b77" stroke-width="15" fill="none" opacity=".37"/><path d="M70 432V196Q70 50 216 50H504Q650 50 650 196V432" stroke="#ffbf7e" stroke-width="2" fill="none" opacity=".3"/>
 <path d="M270 402H450L425 370H295Z M342 376L351 118H369L378 376Z" fill="url(#metal)"/>
 <g text-anchor="middle"><path d="M164 ${130-tilt}L556 ${130+tilt}" stroke="#ffcb7a" stroke-width="17" stroke-linecap="round"/><circle cx="360" cy="130" r="27" fill="#ffd572"/><circle cx="360" cy="130" r="15" fill="#af603c"/>
 <g id="leftLoad"><!--leftLoad-->${pan(164,278-tilt,s.a,s.b)}<!--end--></g><g id="rightLoad"><!--rightLoad-->${pan(556,278+tilt,s.c,s.d)}<!--end--></g>
 <g id="tools"><!--tools-->${s.end?'':['minus','plus'].map((id,j)=>{
  const enabled=j?s.n<12:s.n>1
  return `<g transform="translate(${j?536:184} 60)" ${enabled?'data-brass="'+id+'" data-ga-world-object style="cursor:pointer"':'opacity=".45"'}>
   <circle r="41" fill="#3c2444" stroke="url(#metal)" stroke-width="5"/>
   <circle r="32" fill="#502d55" stroke="#b98276" stroke-width="2"/>
   <path d="M-15 0H15 ${j?'M0 -15V15':''}" fill="none" stroke="#ffdc89" stroke-linecap="round" stroke-width="8"/>
  </g>`
 }).join('')}
 ${!s.end&&available?'<g fill="#ffe7a0" pointer-events="none"><circle cx="360" cy="60" r="52" fill="none" stroke="#ffcf6b" stroke-width="5"/><path d="M286 47L302 60L286 73ZM434 47L418 60L434 73Z"/></g>':''}
${s.end?`<g> <g transform="translate(360 60)"><path d="M-14 0V-12a14 14 0 0 1 28 0v${win?-4:12}" fill="none" stroke="#ffe2a0" stroke-width="8" transform="translate(${win?-10:0},0)"/><rect x="-25" y="-4" width="50" height="38" rx="7" fill="${win?'#97f3cb':'#ffcd76'}"/><path d="M0 10V23" stroke="#623056" stroke-width="8" stroke-linecap="round"/></g>
 ${s.end==='fail'&&s.remaining===0?`<g transform="translate(360 60)">
  <rect x="-146" y="-25" width="292" height="50" rx="9" fill="#bc3843" stroke="#281a34" stroke-width="6"/>
  <path d="M-130 18l23-36M-91 18l23-36M-52 18l23-36M29 18l23-36M68 18l23-36M107 18l23-36" stroke="#ffe2a2" stroke-width="14"/>
  <circle r="43" fill="#41182c" stroke="#ff9275" stroke-width="6"/><path d="M-23 0H23" stroke="white" stroke-width="13"/>
 </g>`:''}
 ${win?'<g class="key" transform="translate(434 51) rotate(24)" fill="none" stroke-linecap="round"><circle r="17" stroke="#ffd26a" stroke-width="10"/><path d="M17 0H74M56 0V16M71 0V11" stroke="#ffd26a" stroke-width="10"/><path d="M20 -3H72M-12 -7Q-8 -15 1 -14" stroke="#fff5bf" stroke-width="3"/></g>':''}
 </g>

`:''}
 <!--end--></g><text x="360" y="260" font-size="45" stroke="#352449" stroke-width="8" paint-order="stroke" fill="#fff1b7">${tilt?'≠':'='}</text></g>`)
 let unit=s.mode==='weight'?'克':s.mode==='box'?'盒':'份',label=s.mode==='divide'?'等分 ':'减 '
 const sel=(id,n,yes)=>button(id,n,yes?'sel':'')
 const formula=`${eq(s.a,s.b)} ${tilt?'≠':'='} ${eq(s.c,s.d)}`
 const panel=`<div class="row"><small>天平读数 · 克</small><span class="tag">剩 ${s.limit-s.used} 步</span></div><div class="formula">${formula}</div><div class="controls">${sel('weight','减重',s.mode==='weight')+sel('box','减盒',s.mode==='box')+sel('divide','等分',s.mode==='divide')}</div>${stepper(s.n+' '+unit,'数量')}<div class="controls">${sel('both','两盘',!s.single)+sel('left','仅左盘',s.single)}</div><small>${s.history.join(' → ')||'每只蓝盒重 x 克，金色数字为克数。'}</small>`
 const applyTitle=(s.mode==='divide'?(s.n===1?'至少两份 · ':indivisible?'分不尽 · ':''):(s.mode==='box'?s.a<s.n||!s.single&&s.c<s.n:s.b<s.n||!s.single&&s.d<s.n)?'不足 · ':'')+(s.single?'左盘':'两盘')+label+s.n+' '+unit
 return {scene,panel,formula,indivisible,tip:s.tip,clue:'保持平衡，左盘只留一个蓝盒',applyTitle,
  lock:`<button type="button" class="worldLock" data-ga-action="apply" data-ga-world-object data-brass="apply" aria-describedby="guide"><svg viewBox="308 8 104 104" aria-hidden="true"><g class="lockCue" aria-hidden="true"><circle cx="360" cy="60" r="48" fill="#7d3530" stroke="#fff5c6" stroke-width="8"/></g><g transform="translate(360 60)"><path d="M-14 0V-12a14 14 0 0 1 28 0v12" fill="none" stroke="#ffe2a0" stroke-width="8" transform="translate(0,0)"/><rect x="-25" y="-4" width="50" height="38" rx="7" fill="#ffcd76"/><path d="M0 10V23" stroke="#623056" stroke-width="8" stroke-linecap="round"/></g><g class="lockCue" aria-hidden="true" transform="translate(373 68) rotate(-24)"><path d="M0 25V0Q6 -8 12 0V14Q18 8 23 15Q29 10 34 18Q41 15 44 23V39L36 55H8L-11 33Q-15 23 -6 24L0 30Z" fill="#fff7e5" stroke="#371d46" stroke-width="4" stroke-linejoin="round"/></g></svg><span data-ga-preview data-ga-impact="high"></span></button>`}
}}
