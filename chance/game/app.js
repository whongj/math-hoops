window.View={
subject:'九年级　·　概率与统计',
help:'<p>两台扭蛋机都连抽两球。金色带星，蓝色带圆点。每个实体球等可能被抽中。放回表示抽完第一球先放回再抽第二球，不放回则少一球。</p><p>“试抽”同时模拟两台机器，计数会累计到 100 轮。每一轮结束都放回全部球。试抽频率可能偏离真实概率，路线按理论概率比较。</p><p>从第 3 关起，选机器后还要数出满足条件的有序结果数。例如 2 金 1 蓝放回抽两次，先金后蓝有 2×1 种，先蓝后金有 1×2 种，共 4 种不同色结果，总共 3×3 种。分母已固定，请勿约分。</p>',
draw(s,{button,stepper,svg}){
 const l=Play.levels[s.i],event=Play.names[l.event],chips=['#ffcb53','#78baff']
 const machine=(x,k,col)=>{
 const [r,b,rep]=l[k],n=r+b,selected=s.pick===k
 const balls=Array.from({length:n},(_,j)=>{
 const row=j<3?Math.min(n,3):n-3,xx=(j%3-(row-1)/2)*66,yy=j<3?0:-64,kind=j<r?0:1
 return `<g transform="translate(${xx},${yy})"><circle cy="5" r="30" fill="#161342" opacity=".5"/><circle r="30" fill="${chips[kind]}" stroke="#fff" stroke-opacity=".55" stroke-width="2"/><ellipse cx="-10" cy="-14" rx="10" ry="6" fill="#fff9"/><text y="11" font-size="30" fill="${kind?'#164488':'#8f471a'}">${kind?'●':'★'}</text></g>`
 }).join('')
 return `<g transform="translate(${x},213)" text-anchor="middle"><ellipse cy="182" rx="152" ry="18" fill="#120e32" opacity=".5"/>
 <rect x="-141" y="-160" width="282" height="330" rx="57" fill="${col}" stroke="${selected?'#fcffb7':'#fff3'}" stroke-width="${selected?9:3}"/><rect x="-126" y="-96" rx="47" width="252" height="181" fill="#22214e" stroke="#ffffff50" stroke-width="6"/>
 <rect x="-119" y="-88" rx="44" width="238" height="150" fill="#575988"/><path d="M-105 -46Q-102 -73 -74 -74" fill="none" stroke="#fff8" stroke-width="9" stroke-linecap="round"/>
 <g transform="translate(0,24)"><g class="${s.n?'wobble':'bob'}">${balls}</g></g>
 <text y="-117" font-size="27" fill="#1a1b41">${k}　${rep?'放回':'不放回'}</text>
 <rect x="-122" y="89" width="244" height="60" rx="20" fill="#1c204d"/><text y="128" font-size="25" fill="white">${r} 星　${b} 蓝</text>
 <circle r="16" cy="-158" fill="#fff5b3"/><circle r="10" cy="-158" fill="white"/></g>`
 }
 const scene=svg('A、B 两台彩球机',`<defs><linearGradient id="park" x2="0" y2="1"><stop stop-color="#332961"/><stop offset="1" stop-color="#885889"/></linearGradient></defs><rect width="720" height="432" fill="url(#park)"/>
 <path d="M0 54Q180 145 360 26Q540 145 720 54" stroke="#161a3f" stroke-width="6" fill="none"/>
 ${Array.from({length:20},(_,i)=>`<circle cx="${i*38}" cy="${54+Math.sin(i/19*Math.PI*2)**2*36-Math.sin(i/19*Math.PI)**18*26}" r="7" fill="${i%2?'#ffda84':'#9bffe4'}"/>`).join('')}
 <path d="M0 330H720V440H0Z" fill="#413a75"/>${Array.from({length:12},(_,i)=>`<path d="M${i*65} 330l${(i-5)*18} 116" stroke="#af90cf" stroke-width="3" opacity=".36"/>`).join('')}
 ${machine(189,'A','#ff997d')}${machine(531,'B','#86e1d2')}
 <g transform="translate(360 240)"><circle r="34" fill="#151739" stroke="#fff" stroke-width="3"/><text y="8" font-size="24" fill="#fff" text-anchor="middle">VS</text></g>`)
 const counts=k=>Play.count(l[k],l.event),show=k=>s.n?s[k]+'/'+s.n+' '+s['last'+k]:'未试抽'
 const results=['A','B'].map(k=>`<div style="flex:1;padding:6px 9px;border-radius:10px;background:#0002"><b>${k}　${s.n?Math.round(100*s[k]/s.n)+'%':'—'}</b><br><small>${show(k)}</small></div>`).join('')
 const selector=['A','B'].map(k=>button(k,'选 '+k,s.pick===k?'sel':'')).join('')
 const panel=`<small>每轮抽两球 · 获奖条件</small><div class="formula">${event}</div><div class="row">${results}</div><div class="controls">${button('sample',s.n===100?'试抽已满 100 轮':'两台各试抽 10 轮')}</div><div class="controls">${selector}</div>`+(s.i>1&&s.pick?`<small>${s.pick} 机 · 有利结果数 / 全部有序结果</small>`+stepper(s.value+' / '+counts(s.pick).total,'有利结果数'):'')
 const tip=['放回后星球比例不变，连续两次抽星的概率等于这个比例的平方。','抽走一颗星球后，星球和总球数都少一颗。','算上先星后蓝、先蓝后星两种顺序。注意放回规则！','同色包含两颗星，也包含两颗蓝球。','可从所有结果中减去两次全蓝的结果。','用有序结果数计算概率，试抽领先并不保证赢。'][s.i]
 return {scene,panel,tip,clue:'<b>赢得星章</b>　选择理论获奖概率更大的机器。'+(s.i>1?'按实体球区分，填入有利结果数，不约分。':'')+(s.n?' 下方显示试抽频率、获奖轮数与最近两球。':''),actions:s.pick?button('go','锁定 '+s.pick+' 机 →','primary'):''}
}}
