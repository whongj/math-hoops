window.View={
subject:'七年级　·　一元一次方程',
help:'<p>每只蓝盒重 x 克。天平两盘一样重，对应一个等式。让左盘只剩一只蓝盒，右盘只剩砝码，就能打开锁。</p><p>选择移走砝码、移走盒子或等分，调整数量，点执行。等分时只保留每盘的一份，不能拆开盒子或分出小数克。你也可以试试只动左盘。</p>',
draw(s,{button,stepper,svg}){
 const eq=(a,b)=>a?(a===1?'':a)+'x'+(b?' + '+b:''):String(b)
 const tilt=s.single&&s.history.at(-1)?.startsWith('左')?44:0,win=s.end==='pass'
 const pan=(x,y,a,b)=>{
 let w=(a+(b?1:0)),dx=Math.min(46,200/w)
 let pieces=Array.from({length:a},(_,i)=>{let off=(i-(w-1)/2)*dx;return `<g transform="translate(${off},-24)"><rect x="-19" y="-25" rx="6" width="38" height="46" fill="#4787ad" stroke="#9ff4f8" stroke-width="2"/><path d="M-19-15H19M-2-25V-15" stroke="#9ff4f8" stroke-width="4"/><text y="11" fill="white" font-size="26">x</text></g>`}).join('')
 if(b)pieces+=`<g transform="translate(${(w-1)*dx/2},-24)"><circle r="10" cy="-21" stroke="#ffd884" fill="none" stroke-width="6"/><path d="M-18 -16H18L26 20H-26Z" fill="#ffca63" stroke="#ffefb1" stroke-width="2"/><text y="11" fill="#583324" font-size="23">${b}</text></g>`
 return `<g transform="translate(${x},${y})"><path d="M-114 0L0 -148L114 0" stroke="#f0ad64" stroke-width="4" fill="none"/><path d="M-118 0Q-100 64 0 48Q100 64 118 0Z" fill="url(#metal)"/><path d="M-118 0H118" stroke="#fff3b6" stroke-width="8" stroke-linecap="round"/>${pieces}<text y="88" font-size="28" fill="#ffedbc">${eq(a,b)}</text></g>`
 }
 let scene=svg('等式天平。'+(tilt?'左盘较轻':'两盘平衡'),`<defs><radialGradient id="room"><stop stop-color="#774477"/><stop offset="1" stop-color="#352449"/></radialGradient><linearGradient id="metal" x2="0" y2="1"><stop stop-color="#fff1b4"/><stop offset=".48" stop-color="#e6a355"/><stop offset="1" stop-color="#a95040"/></linearGradient></defs>
 <rect width="720" height="432" fill="url(#room)"/><path d="M40 432V184Q40 18 210 18H510Q680 18 680 184V432" stroke="#a96b77" stroke-width="15" fill="none" opacity=".37"/><path d="M70 432V196Q70 50 216 50H504Q650 50 650 196V432" stroke="#ffbf7e" stroke-width="2" fill="none" opacity=".3"/>
 ${Array.from({length:30},(_,i)=>`<circle class="bob" cx="${i*131%710}" cy="${(i*57)%380}" r="${i%3+1}" fill="#ffda88" opacity=".55"/>`).join('')}
 <path d="M270 402H450L425 370H295Z M342 376L351 118H369L378 376Z" fill="url(#metal)"/>
 <g text-anchor="middle"><path d="M164 ${130-tilt}L556 ${130+tilt}" stroke="#ffcb7a" stroke-width="17" stroke-linecap="round"/><circle cx="360" cy="130" r="27" fill="#ffd572"/><circle cx="360" cy="130" r="15" fill="#af603c"/>
 ${pan(164,278-tilt,s.a,s.b)}${pan(556,278+tilt,s.c,s.d)}
 <g transform="translate(360 60)"><path d="M-14 0V-12a14 14 0 0 1 28 0v${win?-4:12}" fill="none" stroke="#ffe2a0" stroke-width="8" transform="translate(${win?-10:0},0)"/><rect x="-25" y="-4" width="50" height="38" rx="7" fill="${win?'#97f3cb':'#ffcd76'}"/><path d="M0 10V23" stroke="#623056" stroke-width="8" stroke-linecap="round"/></g>
 <text x="360" y="260" font-size="45" stroke="#352449" stroke-width="8" paint-order="stroke" fill="#fff1b7">${tilt?'≠':'='}</text></g>`)
 let unit=s.mode==='weight'?'克':s.mode==='box'?'盒':'份',label=s.mode==='divide'?'等分成 ':'移走 '
 const sel=(id,n,yes)=>button(id,n,yes?'sel':'')
 const panel=`<div class="row"><small>天平读数 · 克</small><span class="tag">剩 ${s.limit-s.used} 步</span></div><div class="formula">${eq(s.a,s.b)} ${tilt?'≠':'='} ${eq(s.c,s.d)}</div><div class="controls">${sel('weight','减砝码',s.mode==='weight')+sel('box','减盒子',s.mode==='box')+sel('divide','等分',s.mode==='divide')}</div>${stepper(s.n+' '+unit,'数量')}<div class="controls">${sel('both','两盘同时',!s.single)+sel('left','只动左盘',s.single)}</div><small>${s.history.join(' → ')||'每只蓝盒重 x 克，金色数字为克数。'}</small>`
 return {scene,panel,tip:s.tip,clue:'<b>开锁目标</b>　左盘只留一只蓝盒，右盘只留砝码。',actions:button('apply',(s.single?'左盘':'两盘')+label+s.n+' '+unit,'primary')}
}}
