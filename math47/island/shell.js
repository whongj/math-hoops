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
 const q=GAME_RULES.env.observe(s)
 $('title').textContent='连题特训';$('grade').textContent='第 '+q.question+' / '+q.total+' 题';$('steps').innerHTML=''
 $('scene').textContent=q.prompt;$('clue').textContent='得分 '+q.score+' · 目标 '+q.target
 $('panel').textContent=q.feedback?'第 '+(live?q.question-1:q.question)+' 题反馈 · '+q.feedback:'请按场景选择操作。'
 $('feedback').className='';$('feedback').innerHTML='<span id="guide">'+(live?'':q.score>=q.target?'挑战成功':'再试一次')+'</span>'
 $('actions').innerHTML=live?api.legalActions().filter(a=>!a.idle).map(a=>button(a.id,a.label,'primary')).join(''):''
}
// Visible destination of each tap. A fixed-height reading keeps the next
// button in place when negative values, degrees or multiple units cycle.
function dialControl(l,v,s,i,focused){
 const [name,opts,unit]=l.dials[i]
 const now=name+' '+v[i]+unit
 const next=opts[(s.pos[i]+1)%opts.length]+unit
 const hint='下次 '+next
 const html=button(T.ids[i],now,'dial',focused)
 return html.replace('aria-label="'+esc(now)+'"','aria-label="'+esc(now+'，'+hint)+'"')
   .replace('</span>','<small class="upcoming">'+esc(hint)+'</small></span>')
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
 $('grade').textContent=(s.i+1)+' / 6'+(' · 估计 '+T.values(T.level(s),s.pos)[0]+' 户')
 $('steps').innerHTML=P.levels.map((_,i)=>'<i class="'+(i<s.i||done&&i===s.i?'past':i===s.i?'now':'')+'"></i>').join('')
 $('scene').innerHTML=showScene(s,lastAction)
 stageAction(lastAction,s);lastAction=null
 $('clue').textContent=s.end?(done?'本关通过':live?(s.remaining>0?'余 '+s.remaining+' 次':'可重试'):'本轮结束'):acted?P.then:P.goal
 if(!s.end&&s.action&&s.action!=='hint'&&!acted)$('clue').textContent+=' · 核对后'+P.then
 let count=s.remaining>0?'余 '+s.remaining+' 次':'可重试'
 $('panel').innerHTML='<div class="brief">'+esc(l.brief)+'</div><div class="dials">'+l.dials.map(([name,opts,unit],i)=>
  dialControl(l,v,s,i,first&&i===0)).join('')+'</div>'
 $('feedback').className=done?'good':s.end?'bad':''
 $('feedback').innerHTML='<span id="guide" data-ga-preview'+(s.end==='fail'?' data-ga-cause="fail"':acted?' data-ga-confirmed="x"':'')+'></span>'
 const info=s.action==='hint'?l.hint:first?P.open:acted?P.confirm:P.preview?.(l,v,s)||'再点切换 · '+count
 $('guide').textContent=s.end?s.msg:info
 $('actions').innerHTML=s.end?button(done?'next':'retry',done?(s.i===5?'再玩一轮':'下一关'):live?(s.i<2?'复位重试':'保留设置重试'):'从头再来','primary'):button('go',P.go+(s.remaining>0?' · '+count:''),'secondary')
 if(s.end){
  $('actions').firstElementChild.dataset.gaUi=done&&s.i===5||!live?'restart':done?'next':'retry'
  $('panel').innerHTML=''
 }
 if(focusId){
  const focus=document.querySelector('[data-ga-action="'+focusId+'"]:not(:disabled)')||document.querySelector('#panel button,#actions button')||$('reset')
  focus.focus({preventScroll:true})
 }
}
function start(){flowTo('playing');draw()}
function reset(){api.reset(1);flowTo('ready');draw();$('start').focus()}
function pause(){if(flow==='playing'){flowTo('paused');$('rest').showModal()}}
function resume(){$('rest').close();flowTo('playing');$('pause').focus()}
function release(){
 clearTimeout(releaseTimer);$('scene').classList.remove('pressed')
 if(held){held.removeAttribute('style');held=null}
}
function acknowledge(e){
 if(!e.target.closest('button[data-ga-action]:enabled,[data-tool],[data-deploy]')||flow!=='playing'||e.isPrimary===false||e.touches?.length>1)return
 release();held=document.querySelector('#scene .seal rect')
 if(held)$('scene').classList.add('pressed')
}
document.addEventListener('pointerdown',acknowledge,true)
$('scene').addEventListener('touchstart',acknowledge,{capture:true,passive:true})
window.addEventListener('touchcancel',release)
window.addEventListener('pointerup',()=>{if(held)releaseTimer=setTimeout(release,240)})
for(const ev of ['pointercancel','blur'])window.addEventListener(ev,release)
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-ga-action]'),o=e.target.closest('[data-tool],[data-deploy]')
 if(!b&&!o||b?.disabled||o&&(flow!=='playing'||game.S.end))return
 release()
 const id=b?b.dataset.gaAction:o.dataset.deploy?'go':T.ids[+o.dataset.tool]
 if(o?.dataset.choice&&(id==='x'||id==='y')){
   const dialIndex=id==='x'?0:1
   const opts=T.level(game.S).dials[dialIndex][1]
   const target=opts.findIndex(value=>String(value)===o.dataset.choice)
   if(target<0)return
   const ticks=(target-game.S.pos[dialIndex]+opts.length)%opts.length
   for(let j=0;j<ticks;j++)if(!api.step(id))return
  }else if(flow==='ended'){api.reset(1);flowTo('playing')}
 else if(flow!=='playing'||!api.step(id))return
 const house=e.target.closest('[data-house]')?.dataset.house
 draw()
 if(house!==undefined){
  const ring=$('scene').querySelector('[data-house="'+house+'"] .tapRing')
  if(ring){ring.setAttribute('visibility','visible');setTimeout(()=>ring.remove(),650)}
 }
 if(id==='wait'&&!game.S.end)$('guide').textContent=T.level(game.S).hint
})
$('manual').textContent=P.intro
$('book').onclick=()=>{
 const l=T.level(game.S)
 if(!game.S.drill)$('manual').innerHTML='<p>'+esc(P.intro)+'</p><p>点按切换，可循环选择。'+esc(l.hint)+'</p>'+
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

window.__GA__.structureWitness=()=>({routes:[{seed:1,actions:["x","go","next","x","x","go","next","go","retry","go","retry","go","retry","go","retry","go"]}]})
