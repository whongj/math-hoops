// Read the actual draft aloud via the existing live region. The student
// decides whether the quantities, price or fit are right on submission.
function draftSummary(s,slug){
 if(slug==='run'){
  if(s.editing!==null)return '甲乙'[s.editing]+'店报价 · '+Lesson.yuan(s.cents)
  const l=Lesson.order(s)
  const count=l.teams[0][0]+s.a+' '+l.teams[1][0]+s.b
  if(s.store!==null)return count+' · 选了'+'甲乙'[s.store]+'店'
  return count+' · '+(!s.turn?'先加3人':!s.b||!s.a?'再填另一队':'整单选一家')
 }
 const name=s.carrier===null?'未选容器':'甲乙'[s.carrier]+(s.i?'架':'箱')
 if(s.carrier===null&&!s.n)return '先加一盒'
 const via=s.rotated?'横放':'直放'
 return name+(s.carrier===null?'':via)+' · 拟装'+s.loaded+'/'+s.n+(s.front?' · 已追加':'')
}

(()=>{
const $=id=>document.getElementById(id), root=document.documentElement, R=Lesson,V=View
const game=GAKernel(GAME_RULES),api=game.api,slug=document.body.className
let lastAction;let flow='ready',frame,drag=false
const first=R.first
const marks={minus:'M4 12H20',plus:'M4 12H20M12 4V20',next:'M4 12H20L13 5M20 12L13 19',retry:'M5 8H1V3M2 8A10 10 0 1 1 3 18',weight:'M4 20H20L17 9H7ZM12 9a3 3 0 1 0-.1 0',box:'M4 5H20V20H4ZM4 11H20M12 5V20',divide:'M3 12H21M11 5H13V6H11ZM11 18H13V19H11Z',left:'M3 12H21M3 12L9 6M3 12L9 18',both:'M2 12H22M2 12L7 7M2 12L7 17M22 12L17 7M22 12L17 17',build:'M2 7V20M22 7V20M2 15H22M2 9Q12 18 22 9',A:'M3 20L12 4L21 20M7 14H17',B:'M6 4V20H13C21 20 21 12 13 12H6H13C20 12 20 4 13 4Z',sample:'M5 8H1V3M2 8A10 10 0 1 1 3 18M9 12H15'}
function button(id,title,css='',aria=title){
 const impact=['apply','go','build'].includes(id)?'high':id==='next'?'medium':'low'
 const mark='<svg aria-hidden="true" viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2.5" fill="none" stroke-linejoin="round" stroke-linecap="round" d="'+(marks[id]||'M3 13L9 19L21 5')+'"/></svg>'
 return '<button class="'+css+'" data-ga-action="'+id+'" aria-label="'+aria+'" aria-describedby="guide">'+mark+'<span data-ga-preview data-ga-impact="'+impact+'">'+title+'</span></button>'
}
function setFlow(value){
 flow=root.dataset.gaState=value
 $('welcome').hidden=value!=='ready';$('play').hidden=value==='ready'
 $('think').hidden=value!=='playing'||!!game.S.drill; $('history').hidden=value!=='ended';$('history').open=false; $('pause').hidden=value!=='playing';$('reset').hidden=value!=='ended'
}
Object.assign(marks,{one:marks.plus,oneB:marks.plus,addB:marks.plus,lessB:marks.minus,quoteA:marks.A,quoteB:marks.B,pickA:marks.A,pickB:marks.B,caseA:marks.A,caseB:marks.B,front:marks.box,unload:marks.minus,lessY:marks.minus,lessB:marks.minus,addY:marks.plus,more:marks.plus,less:marks.minus,raise:marks.plus,cut:marks.minus,x:marks.next,y:marks.left,z:'M12 21V3M4 11L12 3L20 11',put:marks.box,remove:marks.retry,pack:marks.box,fix:marks.both,guess:marks.sample,why1:marks.A,why2:marks.B,undo:marks.retry,rotate:marks.sample,place:marks.box})
const names={orchard:'丰收果园',warehouse:'积木仓库',pigment:'神奇调色师',market:'超市经营家'}
let hints=0,slot,epoch=0,conflict=false,locked=false,undo=[],message='',revision=0
function openSlot(){
 const s=game.S
 epoch++;conflict=false;locked=false;hints=0;undo=[];message='';revision=0
 const current=epoch
 $('storage').textContent=''
 slot=Profile.open(slug,R.challenge?'AB'[s.i]:String(s.i+1))
 slot.then(v=>{if(epoch===current&&!game.S.end)$('storage').textContent=(v.message==='未选编号，仅练习，本次不会进入档案。'?'未选编号 · 仅练习':v.message)||v.user+' · '+(v.count?'已尝试 '+v.count+' 次':'首次尝试')})
}
function seal(s){
 const icon=s.end==='fail'?'M-16 -16L16 16M16 -16L-16 16':s.end?'M-20 0L-5 14L22 -14':marks[s.action]||'M12 3V14M12 20V21'
 return group(360,384,'<g class="seal">'+rect(-126,-33,252,66,s.end==='pass'?'#156843':s.end?'#8d3527':s.turn?'#104761':'#142a35',31)+
 '<path d="'+icon+'" transform="'+(s.end?'translate(-79 0)':'translate(-94 -15) scale(1.25)')+'" stroke="#fffde6" fill="none" stroke-width="4" stroke-linecap="round"/>'+
 label(26,11,s.end?(s.end==='pass'?'达成':'再试试'):R.badge?.(s)||s.n+' 篮',30)+'</g>')
}
function draw(){
 cancelAnimationFrame(frame)
 const s=game.S,live=api.status()==='playing',focused=document.activeElement?.dataset?.gaAction
 if(!live)setFlow('ended')
 else if(flow==='ended')setFlow('playing')
 if(s.drill){
  const q=GAME_RULES.env.observe(s)
  $('title').textContent='连题特训';$('grade').textContent='第 '+q.question+' / '+q.total+' 题';$('steps').innerHTML=''
  $('scene').textContent=q.prompt;$('clue').textContent='得分 '+q.score+'  ·  目标 '+q.target
  $('panel').textContent=q.feedback||'独立判断，选择一个答案。'
  $('feedback').textContent=live?'':q.score>=q.target?'挑战成功':'再试一次'
  $('actions').innerHTML=live?api.legalActions().map(a=>button(a.id,a.label,'primary')).join(''):''
  return
 }
 const done=s.end==='pass',ready=flow==='ready',l=R.levels[s.i],allowed=api.legalActions().map(a=>a.id)
 const btn=(id,css='',text=R.labels[id])=>button(id,text,css)
 const v=View.draw(s,btn,propsFor(allowed))
 if(R.challenge&&!s.end){
  v.guide=draftSummary(s,slug)
 }
 $('title').textContent=api.status()==='won'?(R.challenge?'任务完成！':'六关全通！'):l.title
 $('grade').textContent=R.challenge?'情境 '+'AB'[s.i]:(s.i+1)+' / '+R.levels.length
 $('steps').innerHTML=R.levels.map((_,i)=>'<i class="'+(!R.challenge&&i<s.i||done&&i===s.i?'past':i===s.i?'now':'')+'"></i>').join('')
 const things=s.end||ready?'':v.props
 $('scene').innerHTML=viewBox(v.scene+seal(s)+courtGuide(s,lastAction)+(s.end?delivery(s,slug):''))+(things||'')
 window.stageAction(lastAction,s);lastAction=null
 $('clue').innerHTML=v.clue
 if(View.syncPanel)View.syncPanel(s,v.panel)
 else $('panel').innerHTML=s.end?'':v.panel
 $('panel').querySelectorAll('button[data-ga-action]').forEach(b=>b.disabled=!allowed.includes(b.dataset.gaAction))
 $('think').hidden=ready||!!s.end
 $('think').textContent=R.challenge?(undo.length?'撤回':'操作'):'提示'
 const fb=$('feedback'),opened=s.action===first||s.turn===1&&s.msg
 fb.className=done?'good':s.end?'bad':''
 fb.innerHTML='<span id="guide" data-ga-preview'+(s.end==='fail'?' data-ga-cause="fail"':opened?' data-ga-confirmed="'+first+'"':'')+'></span>'
 $('guide').textContent=message||(R.challenge&&!s.end?v.guide:s.msg)||v.guide||''
 if(!ready&&!s.end&&!R.challenge&&s.remaining>0)$('grade').textContent+=' · 余'+s.remaining+'次'
 if(!s.end)$('actions').replaceChildren()
 else{
  $('actions').innerHTML=button(done?'next':'retry',done?(live?'下一关':'再玩一轮'):'重试本关','primary')
  $('actions').firstElementChild.dataset.gaUi=done&&!live?'restart':done?'next':'retry'
  if(R.challenge){
   const rows=s.result.parts.map(t=>'<div><b>'+(t.ok===null?'待核':t.ok?'通过':'调整')+' · '+t.label+'</b> '+t.text+'</div>').join('')
   fb.insertAdjacentHTML('beforeend','<section class="verdict">'+rows+'</section>')
   for(const k of s.result.recommend)$('actions').innerHTML+='<a href="'+Profile.link(k)+'">练习 · '+names[k]+'</a>'
   $('actions').innerHTML+='<a href="?scene='+'BA'[s.i]+'">换情境</a>'
  }
 }
 const target=document.querySelector('[data-ga-action="'+first+'"]')
 if(R.challenge&&s.turn===1&&!s.end)$('clue').insertAdjacentHTML('beforeend',slug==='run'?' 再填另一队。':' 选容器。')
 if(!s.turn&&target)target.querySelector('span').dataset.gaPrompt=first
 if(focused&&!ready)(document.querySelector('[data-ga-action="'+focused+'"]:not(:disabled)')||document.querySelector('#actions button,#scene button,#panel button:enabled')||$('reset')).focus({preventScroll:true})
}
function refresh(){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}
function start(){
 // The first physical action precedes the start screen in document order.
 // Hand keyboard focus into the play space when the start screen disappears.
 setFlow('playing');openSlot();draw()
 const firstMove=document.querySelector('#scene button[data-ga-action="'+first+'"]')||
  document.querySelector('#scene button,#panel button:enabled,#actions button')
 firstMove?.focus({preventScroll:true})
}
function reset(i=R.challenge?game.S.i:0){api.reset(1);if(i)api.restore({...game.S,...startLesson(i)});setFlow('ready');openSlot();draw();$('start').focus()}
function pause(){if(flow==='playing'){setFlow('paused');$('rest').showModal()}}
function resume(){$('rest').close();setFlow('playing');$('pause').focus()}
// Keep input acknowledgement visible between a quick touch and the next
// paint. A cancelled gesture only clears the press and never submits.
let held,releaseTimer
function release(){
 clearTimeout(releaseTimer)
 if(held){held.removeAttribute('style');held=null}
}
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('button[data-ga-action]:enabled')||flow!=='playing'||!e.isPrimary)return
 release();held=document.querySelector('#scene .seal rect')
 if(held)held.style.fill='#087562'
})
window.addEventListener('pointerup',()=>{
 if(held)releaseTimer=setTimeout(release,240)
})
for(const ev of ['pointercancel','blur'])window.addEventListener(ev,release)
async function activate(id){
 const s=game.S
 if(locked||!['playing','ended'].includes(flow))return
 if(flow==='ended'){
  const i=id==='retry'||R.challenge?s.i:0
  reset(i);start();return
 }
 const lastHelp=message.startsWith('可直接填')
 message=''
 if(s.drill){api.step(id);draw();return}
 if(id==='wait'){
  if(R.challenge){if(undo.length){api.restore(undo.pop());revision++}else message=lastHelp?'点玩法查看说明。修改后可撤回。':'可直接填数字。改后点这里撤回。'}
  else{hints=Math.min(3,hints+1);message='线索 '+hints+' / 3　'+R.hints(s)[hints-1]; const n=hints;slot.then(v=>Profile.hint(v,n))}
  draw();return
 }
 if(id==='go'){
  if(!api.legalActions().some(a=>a.id===id))return
  const result=R.judge(s),before=epoch
  locked=true
  try{
   const stored=await Profile.save(await slot,{...result,help:hints,revision})
   if(epoch!==before)return
   $('storage').textContent=stored.message
   if(stored.conflict){conflict=true;message='请回中心核对记录，再重新开始。';draw();return}
  }finally{if(before===epoch)locked=false}
 }
 if(conflict)return
 if(R.challenge&&id!=='go')undo.push(api.snapshot())
 if(api.step(id)){revision++;if(id==='retry'||id==='next')openSlot()}
 draw()
}
// Keep the current field while editing. A user can temporarily lose focus
// during a view change without choosing another control. Preserve the caret
// in that case, but end editing on every deliberate transfer of focus.
let current=null,edit=null,replaceNext=false
function finishField(){
 const field=current
 current=null;edit=null;replaceNext=false
 if(field?.isConnected&&field.getAttribute('aria-invalid')==='true')draw()
}
document.addEventListener('pointerdown',event=>{
 if(current&&event.target!==current)finishField()
})
document.addEventListener('focusin',event=>{
 if(current&&event.target!==current)finishField()
 if(event.target.matches('input[data-step]')){
  current=event.target
  replaceNext=true
  current.select()
 }
})
document.addEventListener('focusout',event=>{
 if(current===event.target&&event.relatedTarget)finishField()
})
// A fresh tap on these short fields replaces the old number. Pressing an
// arrow or deleting characters with the keyboard still edits in place.
document.addEventListener('click',event=>{
 if(event.target===current){replaceNext=true;current.select()}
})
// Some browsers finish a click inside a selection by collapsing the range
// after the click handler. Apply the replacement at the actual edit, too.
document.addEventListener('beforeinput',event=>{
 if(event.target!==current||event.isComposing)return
 if(replaceNext&&event.inputType.startsWith('insert'))current.select()
 replaceNext=false
})
document.addEventListener('keydown',event=>{
 if(!current||!current.isConnected||event.isComposing||flow!=='playing'||locked)return
 if(['Enter','Escape','Tab'].includes(event.key)){
  const field=current
  finishField()
  if(event.key==='Enter'){event.preventDefault();field.blur()}
  return
 }
 if(['ArrowLeft','ArrowRight','Home','End','Delete','Backspace'].includes(event.key))replaceNext=false
 if(event.target!==document.body||event.ctrlKey||event.metaKey||event.altKey||event.defaultPrevented)return
 if(!/^[0-9.]$|^(Backspace|Delete|ArrowLeft|ArrowRight|Home|End)$/.test(event.key))return
 if(!current.checkVisibility({visibilityProperty:true}))return
 const start=current.selectionStart,end=current.selectionEnd,replace=replaceNext
 current.focus({preventScroll:true})
 replaceNext=replace
 current.setSelectionRange(start,end)
})

// Live numeric drafts. Rebuild each edit from the field's original snapshot,
// so entering 1 then 12, pasting 12 and replacing 1 with 12 have the same
// effect. In particular, a temporary digit cannot discard packed boxes.
// Keep a single undo step and wait for an explicit order before saving.
View.syncPanel=(s,html)=>{
 if(!edit||s.end||!edit.field.isConnected){
  $('panel').innerHTML=s.end?'':html
  return
 }
 // Keep selection, native numeric keyboard and the tab order. The price
 // editor can switch its last key between entering zero and erasing.
 const key=$('panel').querySelector('[data-ga-action=zero],[data-ga-action=erase]')
 if(key){
  const id=s.cents===null?'zero':'erase'
  if(key.dataset.gaAction!==id)key.outerHTML=button(id,R.labels[id])
 }
}
document.addEventListener('input',event=>{
 const field=event.target
 if(!field.matches('input[data-step]')||flow!=='playing'||locked)return
 replaceNext=false
 if(!edit||edit.field!==field)edit={field,before:api.snapshot(),changed:false}
 const {before}=edit
 if(edit.changed){
  undo.pop();revision--
  api.restore(before);edit.changed=false
 }
 const steps=field.validity.badInput?null:View.input(before,field.dataset.step,field.value)
 const valid=steps&&steps.every(id=>api.step(id))
 if(!valid)api.restore(before)
 else if(steps.length){
  undo.push(before);revision++;edit.changed=true
 }
 message=valid?'':field.title
 field.setAttribute('aria-invalid',String(!valid))
 draw()
 if(!valid){
  View.invalid?.(game.S,field)
  $('scene').querySelector('[data-move=go]')?.remove()
  const save=$('panel').querySelector('[data-ga-action=save]')
  if(save)save.disabled=true
 }
})

document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-ga-action]')
 if(b&&!b.disabled)activate(b.dataset.gaAction)
})
$('manual').textContent=View.help
$('book').onclick=()=>$('help').showModal()
$('start').onclick=start;$('reset').onclick=()=>reset();$('pause').onclick=pause;$('resume').onclick=resume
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
game.on((event,a)=>{lastAction=event==='step'?a:null;refresh()})
window.__GA__=api
api.reset(1);setFlow('ready')
if(R.challenge){
 const i=Number(new URLSearchParams(location.search).get('scene')==='B')
 if(i)api.restore({...game.S,...startLesson(i)})
 $('train').insertAdjacentHTML('beforebegin','<a class="alternate" href="?scene='+'BA'[i]+'">'+R.levels[1-i].title+' ↗</a>')
}
openSlot();draw()
})()

window.__GA__.structureWitness=()=>({routes:[{seed:1,actions:["plus","plus","plus","plus","plus","plus","caseA","place","place","place","place","place","place","go"]}]})
