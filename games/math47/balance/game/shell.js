(()=>{
const $=id=>document.getElementById(id), root=document.documentElement, R=Play,V=View
const game=GAKernel(GAME_RULES),api=game.api,slug=document.body.className
let lastAction;let flow='ready',frame,drag=false
const first=slug==='chance'?'sample':'plus'
const quantity=s=>s.n+' '+(s.mode==='weight'?'克':s.mode==='box'?'盒':'份')
const marks={minus:'M4 12H20',plus:'M4 12H20M12 4V20',next:'M4 12H20L13 5M20 12L13 19',retry:'M5 8H1V3M2 8A10 10 0 1 1 3 18',weight:'M4 20H20L17 9H7ZM12 9a3 3 0 1 0-.1 0',box:'M4 5H20V20H4ZM4 11H20M12 5V20',divide:'M3 12H21M11 5H13V6H11ZM11 18H13V19H11Z',left:'M3 12H21M3 12L9 6M3 12L9 18',both:'M2 12H22M2 12L7 7M2 12L7 17M22 12L17 7M22 12L17 17',build:'M2 7V20M22 7V20M2 15H22M2 9Q12 18 22 9',A:'M3 20L12 4L21 20M7 14H17',B:'M6 4V20H13C21 20 21 12 13 12H6H13C20 12 20 4 13 4Z',sample:'M5 8H1V3M2 8A10 10 0 1 1 3 18M9 12H15'}
function button(id,title,css='',aria=title){
 const impact=['apply','go','build'].includes(id)?'high':id==='next'?'medium':'low'
 const mark='<svg aria-hidden="true" viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2.5" fill="none" stroke-linejoin="round" stroke-linecap="round" d="'+(marks[id]||'M3 13L9 19L21 5')+'"/></svg>'
 return '<button class="'+css+'" data-ga-action="'+id+'" aria-label="'+aria+'" aria-describedby="guide">'+mark+'<span data-ga-preview data-ga-impact="'+impact+'">'+title+'</span></button>'
}
const stepper=(value,name='数值')=>'<div class="stepper">'+button('minus','减 1','','减少'+name)+'<div class="qty">'+value+'</div>'+button('plus','加 1','','增加'+name)+'</div>'
const svg=(name,content)=>'<svg viewBox="0 0 720 432" role="img" aria-label="'+name+'" xmlns="http://www.w3.org/2000/svg">'+content+'</svg>'
function setFlow(value){
 flow=root.dataset.gaState=value
 $('welcome').hidden=value!=='ready';$('play').hidden=value==='ready'
 $('think').hidden=value!=='playing'||!!game.S.drill; $('history').hidden=value!=='ended';$('history').open=false; $('pause').hidden=value!=='playing';$('reset').hidden=value!=='ended'
}
function motion(s){
 const x=slug==='balance'?360:slug==='chance'?(s.pick==='A'?188:s.pick==='B'?530:360):360
 const badge=s.end==='pass'?'M-17 0L-5 12L19 -15':s.end?'M-12 -12L12 12M12 -12L-12 12':(s.single?marks.left:marks[s.mode])||marks[slug==='bridge'?'build':'sample']
 
 const amount=slug==='chance'?(s.pick&&s.i>1?s.value:s.n/10):s.n
 const unit=s.mode==='weight'?'克':s.mode==='box'?'盒':'份'
 const caption=s.end?(s.end==='pass'?'通过':'再试'):'已选 '+amount+unit
 return '<g transform="translate('+x+' 384)"><g class="seal"><rect x="-112" y="-26" rx="25" width="224" height="52" fill="#11162e" stroke="'+(s.end==='fail'?'#ff936f':'#fff0b8')+'" stroke-width="3"/><path transform="translate(-88 0) '+(s.end?'scale(.76)':'translate(-12 -12)')+'" d="'+badge+'" stroke="#fff" fill="none" stroke-width="4" stroke-linecap="round"/><text x="14" y="11" font-size="29" font-weight="700" text-anchor="middle" fill="'+(s.end==='fail'?'#fc8768':s.end?'#8bfadd':'#ffcc78')+'">'+caption+'</text></g></g>'
}
function outcome(s){
 if(slug==='bridge'&&s.end==='fail')return '<g transform="translate(75 255)"><path d="M-28 25L-18-17H18L28 25" fill="#462d32"/><rect x="-59" y="-28" rx="7" width="118" height="34" fill="#fb664c" stroke="#491f35" stroke-width="5"/><path d="M-46 2l16-26M-14 2L2-24M18 2L34-24" stroke="#fff4c2" stroke-width="13"/></g>'
 if(slug!=='chance')return ''
 const tray=['A','B'].map((key,i)=>s.n?'<g transform="translate('+(i?531:189)+' 282)">'+s['last'+key].split(' ').map((ball,j)=>'<g transform="translate('+(j?21:-21)+' 0)"><circle r="18" fill="'+(ball==='★'?'#ffcb53':'#78baff')+'" stroke="#172343" stroke-width="3"/><path fill="#263056" d="'+(ball==='★'?'M0-13L3-4H13L5 2L8 12L0 6L-8 12L-5 2L-13-4H-3Z':'M-6 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0')+'"/></g>').join('')+'</g>':'').join('')
 if(!s.end)return tray
 const prize=s.end==='pass'?'<path fill="#ffd554" d="M-43-39H43V-4Q39 24 7 27V42H33V53H-33V42H-7V27Q-39 24-43-4Z"/><path d="M-42-27H-59Q-56 7-36 7M42-27H59Q56 7 36 7" stroke="#ffda76" stroke-width="8" fill="none"/>':'<path d="M-48-25L-24-49H24L48-25V25L24 49H-24L-48 25Z" fill="#fa725e"/><path d="M-29 0H29" stroke="#fff" stroke-width="15"/>'
 return tray+'<g transform="translate('+(s.pick==='A'?189:531)+' 181)"><circle r="72" fill="#18183b" stroke="#fff" stroke-width="4"/>'+prize+'</g>'
}
// Keep the two lightweight overlays alive through adjustments, retries
// and level changes. Only the balance drawing needs a new scene tree.
const particles=`<svg id="sparks" aria-hidden="true" viewBox="0 0 720 432">`+
 `${Array.from({length:30},(_,i)=>`<circle class="bob" cx="${i*131%710}" cy="${(i*57)%380}" r="${i%3+1}" fill="#ffda88" opacity=".55"/>`).join('')}`+'</svg>'
function updateReading(s){
 const layer=$('scene').querySelector('.readout')
 const markup=motion(s)
 if(layer&&layer.lastReading!==markup){
  layer.innerHTML=markup
  layer.lastReading=markup
 }
}
function paint(s,v){
 const scene=$('scene')
 const balance=v.scene.replace('</svg>',outcome(s)+courtGuide(s,lastAction)+'</svg>')
 if(!scene.querySelector('.readout')){
  scene.innerHTML=balance+particles+'<svg aria-hidden="true" class="readout" viewBox="0 0 720 432"></svg>'
 }else scene.firstElementChild.outerHTML=balance
 updateReading(s)
 window.stageAction(lastAction,s);lastAction=null
}
function drillResult({score,total,target}){
 const won=score>=target,ink=won?'#98f3ca':'#ff9786'
 const slots=Array.from({length:total},(_,i)=>{
  const x=360+(i-(total-1)/2)*66
  return '<g transform="translate('+x+' 278)"><circle r="23" fill="'+(i<score?'#ffd674':'#30223e')+'" stroke="#ffd674" stroke-width="3"/>'+
   (i<score?'<path d="M-11 0L-3 8L12-9" fill="none" stroke="#372640" stroke-width="6"/>':'')+'</g>'
 }).join('')
 return svg(won?'金锁打开，挑战成功':'金锁仍关闭，未达目标',`<rect width="720" height="340" rx="24" fill="#352449"/>
 <circle cx="360" cy="143" r="108" fill="#502d55" stroke="${ink}" stroke-width="5"/>
 <path d="M320 126V88a40 40 0 0 1 80 0v${won?-10:38}" transform="translate(${won?-28:0},0)" fill="none" stroke="#ffe0a1" stroke-width="18" stroke-linecap="round"/>
 <rect x="290" y="119" width="140" height="98" rx="18" fill="${ink}"/>
 <path d="${won?'M325 165l24 23 44-48':'M335 143l50 50m0-50-50 50'}" fill="none" stroke="#30223e" stroke-width="14" stroke-linecap="round"/>
 ${slots}<path d="M${360+(target-1-(total-1)/2)*66} 304l-12 17h24Z" fill="#fff1b7"/>`)
}
let redrawTimer
function draw(){
 clearTimeout(redrawTimer);redrawTimer=null
 cancelAnimationFrame(frame)
 const s=game.S,live=api.status()==='playing',id=document.activeElement?.dataset?.gaAction
 if(!live)setFlow('ended')
 else if(flow==='ended')setFlow('playing')
 if(s.drill){
  const q=GAME_RULES.env.observe(s)
  $('feedback').className=''
  $('title').textContent='连题特训';$('grade').textContent='第 '+q.question+' / '+q.total+' 题';$('steps').innerHTML=''
  if(live)$('scene').textContent=q.prompt
  else $('scene').innerHTML=drillResult(q)
  window.stageAction(null,s)
  $('clue').textContent='得分 '+q.score+'  ·  目标 '+q.target
  $('panel').textContent=q.feedback?'第 '+(live?q.question-1:q.question)+' 题反馈 · '+q.feedback:'独立判断，选择一个答案。'
  $('feedback').textContent=live?'':q.score>=q.target?'挑战成功':'再试一次'
  $('actions').innerHTML=live?api.legalActions().filter(a=>!a.idle).map(a=>button(a.id,a.label,'primary')).join(''):''
  return
 }
 const done=s.end==='pass',v=V.draw(s,{button,stepper,svg})
 $('title').textContent=api.status()==='won'?'六关全通！':R.levels[s.i].title
 $('grade').textContent=(flow==='ready'?V.subject+'　':'')+(s.i+1)+' / 6'+(s.turn?' · 第 '+s.turn+'步':'')
 $('steps').innerHTML=R.levels.map((_,i)=>'<i class="'+(i<s.i||done&&i===s.i?'past':i===s.i?'now':'')+'"></i>').join('')
 paint(s,v)
 $('clue').innerHTML=flow==='ready'?v.clue:({balance:!s.i&&!s.used?'保持平衡，左盘只留一个蓝盒':'平衡，左留一盒',bridge:s.i===5?'验直角':'接通两岸',chance:s.i>1?'选机，填有利数':'选高概率'})[slug]
 if(s.end)$('clue').textContent=done?'本关通过':live?'再试一次':'本轮结束'
 $('panel').innerHTML=s.end?'':v.panel.replace('每只蓝盒重 x 克，金色数字为克数。','').replace('天平读数 · 克','克').replace('有利结果数 / 全部有序结果','有利 / 总数').replace('每轮抽两球 · 获奖条件','抽两球').replace('工程图 · 单位米','米').replace('选一套三边能组成直角三角形的桥架','选直角桥架')
 const allowed=api.legalActions().map(a=>a.id)
 $('panel').querySelectorAll('button,input').forEach(b=>b.disabled=!!s.end||(b.tagName==='BUTTON'&&!allowed.includes(b.dataset.gaAction)))
 const fb=$('feedback')
 fb.className=done?'good':s.end?'bad':''
 $('think').textContent='提示';const n=s.n,initial=!s.i&&!s.end&&!s.used
 let message=s.msg||''
 if(initial&&slug==='bridge')message=n===3?'加 1 延长桥面':'桥长已调到 '+n+' 米'
 if(initial&&slug==='balance'&&s.mode==='weight')message=n===2?'点锁右边的＋':n===3?'点金锁，两盘各减 3 克。':'已选 '+n+' 克，目标 3 克。'
 if(initial&&slug==='chance'&&!s.pick)message=!n?'先试抽 10 轮':'已试抽 '+n+' 轮'
 const opened=initial&&(first==='sample'?n>0:n!==(slug==='balance'?2:3))
 if(opened)$('clue').innerHTML={bridge:'比较平方和',balance:s.mode==='weight'&&n===3?(s.turn===1?'已选砝码从 2 克增至 3 克':'已选砝码 3 克'):'保持平衡，左盘只留一个蓝盒',chance:'比较星球占比'}[slug]
 fb.innerHTML='<span id="guide" data-ga-preview'+(s.end==='fail'?' data-ga-cause="fail"':opened?' data-ga-confirmed="'+first+'"':'')+'></span>'
 if(!s.end&&s.mode==='divide'&&!s.msg){
  if(s.n===1)message='点＋选份数'
  else if(v.indivisible)message='分不尽，调份数'
 }
 if(!s.end&&s.mode==='weight'&&s.single)message='仅左盘？点锁试试'
 if(!s.end&&!message)message=s.mode==='divide'?(s.single?'左盘保留一份。':'点金锁，各留一份。'):s.mode==='box'?(s.single?'只减左盒。':'各减 '+s.n+' 盒。'):'调量后点金锁'
 if(!s.end&&!s.msg&&s.mode!=='divide'){
  const [left,right,unit]=s.mode==='box'?[s.a,s.c,'盒']:[s.b,s.d,'克']
  if(left<n||(!s.single&&right<n))message=(left<n?'左盘':'右盘')+'不足 '+n+' '+unit+'，请调整。'
 }
 $('guide').textContent=message
 if(!done)$('clue').innerHTML+=' <b>'+(s.remaining<0?'不限次':s.remaining?'余 '+s.remaining+' 次':'机会用尽')+'</b>'
 if(!s.end&&slug==='balance'){
  const state={weight:s.mode==='weight',box:s.mode==='box',divide:s.mode==='divide',both:!s.single,left:s.single}
  for(const [id,active] of Object.entries(state))document.querySelector('[data-ga-action="'+id+'"]').setAttribute('aria-pressed',String(active))
 }
 $('actions').innerHTML=s.end?button(done?'next':'retry',done?(s.i===5?'再玩一轮':'下一关'):s.remaining===0?'重新挑战本关':s.remaining<0?'继续练习':'重试本关','primary'):v.actions
 if(!s.end&&!allowed.includes('apply'))$('actions').firstElementChild.disabled=true
 if(s.end)$('actions').firstElementChild.dataset.gaUi=done&&s.i===5?'restart':done?'next':'retry'
 const target=document.querySelector('[data-ga-action="'+first+'"]')
 if(initial&&!opened&&target)target.querySelector('span').dataset.gaPrompt=first
 if(id){
  const focus=document.querySelector('[data-ga-action="'+id+'"]:not(:disabled)')||document.querySelector('#actions button:not(:disabled),#panel button:not(:disabled)')||$('reset')
  focus.focus({preventScroll:true})
 }
}
function refresh(){if(!drag){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}}
function start(){setFlow('playing');draw()}
function reset(){cancelPress();indicate(false);api.reset(1);setFlow('ready');draw();$('start').focus()}
function pause(){if(redrawTimer)draw();if(flow==='playing'){setFlow('paused');$('rest').showModal()}}
function resume(){$('rest').close();setFlow('playing');$('pause').focus()}
document.addEventListener('input',e=>{
 if(e.target.id!=='cut'||flow!=='playing'||game.S.end)return
 const n=Number(e.target.value)
 drag=true
 try{for(let j=0;j<30&&n!==game.S.n;j++)api.step(n>game.S.n?'plus':'minus')}finally{drag=false}
 cancelAnimationFrame(frame)
 paint(game.S,V.draw(game.S,{button,stepper,svg}))
 document.querySelector('.qty').textContent=game.S.n+' 米'
 $('grade').textContent=(game.S.i+1)+' / 6 · 第 '+game.S.turn
 $('guide').textContent='已调到 '+game.S.n+' 米。'
 $('panel').querySelectorAll('button').forEach(b=>b.disabled=!api.legalActions().some(a=>a.id===b.dataset.gaAction))
})
document.addEventListener('change',e=>{if(e.target.id==='cut'){draw();$('cut')?.focus({preventScroll:true})}})
// Show what is being pressed before release. Cancelled touches never commit an action.
let pending=null,pressTimer
function indicate(value){
 $('scene').classList.toggle('pressed',value)
}
function cancelPress(){
 clearTimeout(pressTimer)
 if(pending!==null)indicate(pending)
 pending=null
}
document.addEventListener('pointerdown',e=>{
 cancelPress()
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 if(flow!=='playing'||!e.isPrimary||e.button!==0)return
 if(!e.target.closest('button[data-ga-action]:enabled,[data-brass]'))return
 pending=$('scene').classList.contains('pressed')
 indicate(!pending)
},{capture:true,passive:true})
for(const ev of ['pointercancel','blur'])window.addEventListener(ev,cancelPress)
// Touch browsers can dispatch click in a later task. Keep the preview
// stable until activation or release outside the original control.
window.addEventListener('pointerup',e=>{
 if(pending===null||!e.isPrimary)return
 if(!e.target.closest('button[data-ga-action]:enabled,[data-brass]'))cancelPress()
 else pressTimer=setTimeout(cancelPress,250)
})
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-ga-action]')
 if(!b||b.disabled)return
 if(pending===null)indicate(!$('scene').classList.contains('pressed'))
 pending=null
 const id=b.dataset.gaAction
 if(flow==='ended'){
  const i=id==='retry'?game.S.i:0
  api.reset(1);if(i)api.restore({...game.S,...R.init(i)})
  setFlow('playing');draw()
 }else if(flow==='playing')api.step(id)
 else return
 if(id==='wait'){$('think').textContent='提示';$('guide').textContent=game.S.msg||V.draw(game.S,{button,stepper,svg}).tip}
})
$('scene').addEventListener('click',e=>{
 const mode=e.target.closest('[data-brass]')?.dataset.brass
 if(!mode||flow!=='playing'||game.S.end)return
 document.querySelector('button[data-ga-action="'+mode+'"]:enabled')?.click()
 if((mode==='weight'||mode==='box')&&!$('guide').textContent.includes('不足'))$('guide').textContent=(mode==='weight'?'已选砝码':'已选蓝盒')+'，调量点锁。'
})
$('manual').innerHTML=V.help
$('book').onclick=()=>{
 if(!game.S.drill)$('manual').innerHTML=V.help+'<p>'+V.draw(game.S,{button,stepper,svg}).tip+'</p>'
 $('help').showModal()
}
$('start').onclick=start;$('reset').onclick=reset;$('pause').onclick=pause;$('resume').onclick=resume
$('rest').oncancel=e=>{e.preventDefault();resume()}
$('clear').onclick=()=>{$('rest').close();reset()}
$('train').onclick=()=>$('choose').showModal()
for(const b of document.querySelectorAll('[data-rank]'))b.onclick=()=>{$('choose').close();api.resetDrill(Date.now()>>>0,+b.dataset.rank);start()}
document.addEventListener('keydown',e=>{
 if(flow==='paused'&&e.key==='Tab'){
  e.preventDefault()
  ;(document.activeElement===$('resume')?$('clear'):$('resume')).focus()
  return
 }
 if($('help').open||$('choose').open||e.repeat)return
 if(e.key==='Escape'&&flow==='playing'){e.preventDefault();pause()}
 else if(e.key.toLowerCase()==='r'&&['paused','ended'].includes(flow)){e.preventDefault();$('rest').close();reset()}
 else if(flow==='ready'&&['Enter',' '].includes(e.key)&&e.target===document.body){e.preventDefault();start()}
})
game.on((event,a)=>{
 lastAction=event==='step'?a:null
 // The rules commit synchronously. Give the reading a short head start
 // before rebuilding the SVG, without delaying reduced-motion updates.
 if(lastAction&&!drag&&!game.S.drill&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&$('scene').querySelector('.seal')){
  cancelAnimationFrame(frame)
  clearTimeout(redrawTimer)
  updateReading(game.S)
  const qty=$('panel').querySelector('.qty')
  if(qty&&qty.textContent!==quantity(game.S))qty.textContent=quantity(game.S)
  // Announce the result with the reading, even before the new scene arrives.
  const guide=$('guide')
  if(guide){
   if(game.S.end==='fail')guide.dataset.gaCause='fail'
   else delete guide.dataset.gaCause
   if(game.S.msg)guide.textContent=game.S.msg
  }
  redrawTimer=setTimeout(draw,48)
 }
 else if(lastAction&&!drag)draw()
 else refresh()
})
window.__GA__=api
api.reset(1);setFlow('ready');draw()
})()

window.__GA__.structureWitness=()=>({routes:[{seed:1,actions:["plus", "apply", "next", "plus", "apply", "retry", "plus", "apply", "retry", "plus", "apply"]}]})
