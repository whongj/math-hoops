(()=>{
const $=id=>document.getElementById(id),root=document.documentElement,P=Expedition,T=Trip
const game=GAKernel(GAME_RULES),api=game.api
let flow='ready',frame,lastAction=null,held,releaseTimer
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const icons={
 x:'M4 13A8 8 0 1 0 7 6L4 9M4 3V9H10',
 y:'M3 8H21L16 3M21 16H3L8 21',z:'M5 4L19 12L5 20ZM20 4V20',
 next:'M3 12H21L14 5M21 12L14 19',retry:'M5 8H1V3M2 8A10 10 0 1 1 3 18',
 go:'M3 13L9 19L21 5',A:'M3 20L12 4L21 20M7 14H17',B:'M6 4V20H13C21 20 21 12 13 12H6H13C20 12 20 4 13 4Z'}
function button(id,label,css='',prompt=false){
 const svg='<svg aria-hidden="true" viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2.6" fill="none" stroke-linejoin="round" stroke-linecap="round" d="'+icons[id]+'"/></svg>'
 return '<button class="'+css+'" data-ga-action="'+id+'" aria-label="'+esc(label)+'" aria-describedby="guide">'+svg+'<span data-ga-preview data-ga-impact="'+(id==='go'?'high':id==='next'?'medium':'low')+'"'+(prompt?' data-ga-prompt="x"':'')+'>'+esc(label)+'</span></button>'
}
function flowTo(value){
 flow=root.dataset.gaState=value
 $('welcome').hidden=value!=='ready';$('play').hidden=value==='ready'
 $('think').hidden=value!=='playing'||!!game.S.drill;$('history').hidden=value!=='ended';$('history').open=false
 $('pause').hidden=value!=='playing';$('reset').hidden=value!=='ended'
}
function training(s,live){
 $('scene').inert=false
 const q=GAME_RULES.env.observe(s)
 $('title').textContent='连题特训';$('grade').textContent='第 '+q.question+' / '+q.total+' 题';$('steps').innerHTML=''
 $('scene').textContent=q.prompt;$('clue').textContent='得分 '+q.score+' · 目标 '+q.target
 $('panel').textContent=q.feedback||'请按场景选择操作。'
 $('feedback').className='';$('feedback').innerHTML='<span id="guide">'+(live?'':q.score>=q.target?'挑战成功':'再试一次')+'</span>'
 $('actions').innerHTML=live?api.legalActions().filter(a=>!a.idle).map(a=>button(a.id,a.label,'primary')).join(''):''
}

function meter(s,l,v){
 const status=s.end==='pass'?'pass':s.end?'fail':'working'
 const value=s.end==='pass'?'裁切完成':s.end?s.remaining===0?'材料用尽':'重新裁切':l.g?'间距 '+Number((v[1]-v[0]).toFixed(3)):'边长 '+v[0]+'米'
 const symbol=status==='pass'?'M6 21L17 32L37 9':status==='fail'?'M8 8L34 34M34 8L8 34':'M7 30L17 10L26 30L36 10'
 const scene=$('scene')
 let gauge=scene.querySelector('.gauge')
 if(!gauge||gauge.level!==s.i){
  const bars=l.dials.map(([,opts],j)=>opts.map((_,i)=>'<rect x="'+(62+i*39)+'" y="'+(j?30:7)+'" width="31" height="'+(l.g?15:37)+'" rx="4"/>').join('')).join('')
  if(!gauge){
   gauge=document.createElement('div')
   scene.appendChild(gauge)
  }
  gauge.innerHTML='<svg viewBox="0 0 226 50" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="8"/>'+bars+'</svg><b></b>'
  gauge.level=s.i
  gauge.parts={symbol:gauge.querySelector('path'),caption:gauge.querySelector('b'),bars:gauge.querySelectorAll('rect')}
 }
 const parts=gauge.parts
 if(parts.status!==status){
  gauge.className='gauge '+status
  parts.symbol.setAttribute('d',symbol)
  parts.status=status
 }
 if(parts.value!==value){
  parts.caption.textContent=value
  parts.value=value
 }
 const settings=s.pos.join(',')
 if(parts.settings!==settings){
  let n=0
  l.dials.forEach(([,opts],j)=>opts.forEach((_,i)=>{
   parts.bars[n++].setAttribute('fill',i===s.pos[j]?'currentColor':'#59617d')
  }))
  parts.settings=settings
 }
}
function draw(){
 cancelAnimationFrame(frame)
 const s=game.S,live=api.status()==='playing',focusId=document.activeElement?.dataset?.gaAction
 if(!live)flowTo('ended')
 else if(flow==='ended')flowTo('playing')
 if(s.drill){training(s,live);return}
 const l=T.level(s),v=T.selected(s),done=s.end==='pass'
 const first=s.i===0&&!s.action,acted=s.i===0&&s.action==='x'&&s.pos[0]===1
 $('title').textContent=api.status()==='won'?'六关全通！':l.title
 $('grade').textContent=(s.i+1)+' / 6'+(s.turn?' · 操作 '+s.turn:'')
 $('steps').innerHTML=P.levels.map((_,i)=>'<i class="'+(i<s.i||done&&i===s.i?'past':i===s.i?'now':'')+'"></i>').join('')
 paintGarden($('scene'),s,lastAction)
 meter(s,l,v)
 $('scene').inert=flow==='ready'
 stageAction(lastAction,s);lastAction=null
 $('clue').textContent=s.end?(done?'本关通过':!live?'次数用尽，本轮结束':
  s.remaining<0?'前两关可无限重试，第三关起限次':
  '还可试 '+s.remaining+' 次，用尽则本轮结束'):acted?P.then:P.stageGoal(l,v,s)
 let count=s.remaining>0?'余 '+s.remaining+' 次':'可重试'
 $('panel').innerHTML='<div class="brief">'+esc(l.brief)+'</div><div class="readings">'+
  l.dials.map(([name,opts],i)=>name+' '+v[i]+' → '+opts[(s.pos[i]+1)%opts.length]+' 米').join(' · ')+'</div>'
 $('feedback').className=done?'good':s.end?'bad':''
 $('feedback').innerHTML='<span id="guide" data-ga-preview'+(s.end==='fail'?' data-ga-cause="fail"':acted?' data-ga-confirmed="x"':'')+'></span>'
 const info=s.action==='hint'?l.hint:first?P.open:acted?P.confirm:P.preview?.(l,v,s)||'再点切换 · '+count
 $('guide').textContent=s.end?s.msg:info
 $('actions').innerHTML=s.end?button(done?'next':'retry',done?(s.i===5?'再玩一轮':'下一关'):live?'重试本关':'从头再来','primary'):''
 if(s.end){
  $('actions').firstElementChild.dataset.gaUi=done&&s.i===5||!live?'restart':done?'next':'retry'
  $('panel').innerHTML=''
 }
 if(focusId){
  const focus=document.querySelector('[data-ga-action="'+focusId+'"]:not(:disabled)')||document.querySelector('#scene button,#panel button,#actions button')||$('reset')
  focus.focus({preventScroll:true})
 }
}
function start(){
 flowTo('playing');draw()
 document.querySelector('#scene button,#actions button')?.focus({preventScroll:true})
}
function reset(){api.reset(1);flowTo('ready');draw();$('start').focus()}
function pause(){if(flow==='playing'){flowTo('paused');$('rest').showModal()}}
function resume(){$('rest').close();flowTo('playing');window.resumeGarden();$('pause').focus()}
function release(){
 clearTimeout(releaseTimer)
 if(held){held.classList.remove('pressed');held=null}
}
document.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary||flow!=='playing'||!e.target.closest('button[data-ga-action]:enabled'))return
 release();held=document.querySelector('#scene .gauge')
 if(held)held.classList.add('pressed')
},{passive:true})
window.addEventListener('pointerup',()=>{if(held)releaseTimer=setTimeout(release,240)})
for(const ev of ['pointercancel','blur'])window.addEventListener(ev,release)
document.addEventListener('visibilitychange',release)
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-ga-action]')
 if(!b||b.disabled)return
 release()
 const id=b.dataset.gaAction
 if(flow==='ended'){api.reset(1);flowTo('playing')}
 else if(flow!=='playing'||!api.step(id))return
 // Only a successful kernel step may commit a cut. Give the instrument
 // its own paint before removing the saw and mounting the result scene.
 if(id==='go'&&!game.S.drill&&game.S.end){
  holdGarden()
  meter(game.S,T.level(game.S),T.selected(game.S))
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(draw)})
  return
 }
 draw()
 if(id==='wait'&&!game.S.end)$('guide').textContent=T.level(game.S).hint
})
$('manual').textContent=P.intro
$('book').onclick=()=>{
 const l=T.level(game.S)
 if(!game.S.drill)$('manual').innerHTML='<p>'+esc(P.intro)+'</p><p>点花圃换边长，点木桩移边界，点木料上的手锯裁切。'+esc(l.hint)+'</p>'+
  l.dials.map(([title,opts,unit])=>'<p>'+esc(title)+'　'+esc(opts.join(' / '))+esc(unit)+'</p>').join('')
 $('help').showModal()
}
$('start').onclick=start;$('reset').onclick=reset;$('pause').onclick=pause;$('resume').onclick=resume
$('rest').oncancel=e=>{e.preventDefault();resume()}
$('clear').onclick=()=>{$('rest').close();reset()}
$('train').onclick=()=>$('choose').showModal()
for(const b of document.querySelectorAll('[data-rank]'))b.onclick=()=>{$('choose').close();api.resetDrill(Date.now()>>>0,+b.dataset.rank);start()}
document.addEventListener('keydown',e=>{
 if(flow==='paused'&&e.key==='Tab'){e.preventDefault();(document.activeElement===$('resume')?$('clear'):$('resume')).focus();return}
 if($('help').open||$('choose').open||e.repeat)return
 if(e.key==='Escape'&&flow==='playing'){e.preventDefault();pause()}
 else if(e.key.toLowerCase()==='r'&&['paused','ended'].includes(flow)){e.preventDefault();$('rest').close();reset()}
 else if(flow==='ready'&&['Enter',' '].includes(e.key)&&e.target===document.body){e.preventDefault();start()}
})
game.on((event,a)=>{lastAction=event==='step'?a:null;cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)})
window.__GA__=api
api.reset(1);flowTo('ready');draw()
})()

window.__GA__.structureWitness=()=>({routes:[{seed:1,actions:["x","go","next","x","x","x","go","next","go","retry","go","retry","go","retry","go","retry","go"]}]})
