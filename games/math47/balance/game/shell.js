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
// Keep the two lightweight overlays alive through adjustments, retries
// and level changes. Only the balance drawing needs a new scene tree.
const particles=`<svg id="sparks" aria-hidden="true" viewBox="0 0 720 432">`+
 `${Array.from({length:30},(_,i)=>`<circle class="bob" cx="${i*131%710}" cy="${(i*57)%380}" r="${i%3+1}" fill="#ffda88" opacity=".55"/>`).join('')}`+'</svg>'
function setText(node,value){
 if(node.textContent!==value)node.textContent=value
}
function updateReading(s){
 const layer=$('scene').querySelector('.readout')
 if(!layer)return
 const badge=s.end==='pass'?'M-17 0L-5 12L19 -15':s.end?'M-12 -12L12 12M12 -12L-12 12':(s.single?marks.left:marks[s.mode])||marks[slug==='bridge'?'build':'sample']
 
 if(layer.caption&&layer.badge===badge&&layer.verdict===s.end&&
    layer.amount===s.n&&layer.mode===s.mode)return
 layer.badge=badge
 layer.amount=s.n
 layer.mode=s.mode
 const caption=s.end?(s.end==='pass'?'通过':'再试'):'已选 '+s.n+(s.mode==='weight'?'克':s.mode==='box'?'盒':'份')
 if(!layer.caption){
  const x=360
  layer.innerHTML='<svg class="lockDisplay" x="240" y="352" width="240" height="64" viewBox="240 352 240 64"><g transform="translate('+x+' 384)"><g class="seal"><rect x="-112" y="-26" rx="25" width="224" height="52" fill="#11162e" stroke="'+(s.end==='fail'?'#ff936f':'#fff0b8')+'" stroke-width="3"/><path transform="translate(-88 0) '+(s.end?'scale(.76)':'translate(-12 -12)')+'" d="'+badge+'" stroke="#fff" fill="none" stroke-width="4" stroke-linecap="round"/><text x="14" y="11" font-size="29" font-weight="700" text-anchor="middle" fill="'+(s.end==='fail'?'#fc8768':s.end?'#8bfadd':'#ffcc78')+'">'+caption+'</text></g></g></svg>'
  layer.caption=layer.querySelector('text')
  layer.icon=layer.querySelector('path')
  layer.plate=layer.querySelector('rect')
 }else{
  setText(layer.caption,caption)
  if(layer.icon.getAttribute('d')!==badge)layer.icon.setAttribute('d',badge)
  if(layer.verdict!==s.end){
   layer.icon.setAttribute('transform','translate(-88 0) '+(s.end?'scale(.76)':'translate(-12 -12)'))
   layer.plate.setAttribute('stroke',s.end==='fail'?'#ff936f':'#fff0b8')
   layer.caption.setAttribute('fill',s.end==='fail'?'#fc8768':s.end?'#8bfadd':'#ffcc78')
  }
 }
 layer.verdict=s.end
}
// An adjustment changes the highlighted tail of a stack, not the load.
// Recreate the pan only on a real load or tilt change.
function updatePan(node,s,left){
 const boxes=left?s.a:s.c,grams=left?s.b:s.d
 if(node.boxes!==boxes||node.grams!==grams)return false
 const count=s.mode==='weight'&&!s.end&&(!s.single||left)?Math.min(grams,s.n):0
 if(node.highlight!==count){
  const plates=node.querySelector('[data-brass="weight"]')?.children
  for(let i=Math.min(count,node.highlight);i<Math.max(count,node.highlight);i++){
   const j=(grams-i-1)*2
   plates[j].setAttribute('fill',i<count?'#ff9071':'#ffcb61')
   plates[j+1].setAttribute('stroke',i<count?'#fff6ba':'#ffebbb')
  }
  node.highlight=count
 }
 return true
}
function paint(s,v){
 const scene=$('scene')
 const tilt=s.single&&s.history.at(-1)?.startsWith('左')?44:0
 const initial=!scene.querySelector('.readout')
 const rebuilt=initial||scene.lastTilt!==tilt
 if(initial){
  scene.innerHTML=v.scene+particles+'<svg aria-hidden="true" class="readout" viewBox="0 0 720 432"></svg>'+
   '<div class="robotPane"><div class="guideTile" aria-hidden="true"><svg viewBox="0 0 146 128"><g id="helper"></g></svg></div></div>'
 }else if(rebuilt)scene.firstElementChild.outerHTML=v.scene
 for(const id of ['leftLoad','rightLoad','tools']){
  const node=$(id),left=id==='leftLoad'
  if(id!=='tools'&&updatePan(node,s,left))continue
  const token='<!--'+id+'-->'
  const start=v.scene.indexOf(token)+token.length
  const part=v.scene.slice(start,v.scene.indexOf('<!--end-->',start))
  if(!rebuilt&&node.previousPart!==part)node.innerHTML=part
  if(id==='tools')node.previousPart=part
  else{
   node.grams=left?s.b:s.d
   node.boxes=left?s.a:s.c
   node.highlight=s.mode==='weight'&&!s.end&&(!s.single||left)?Math.min(node.grams,s.n):0
  }
 }
 const helper=$('helper'),guide=courtGuide(s,lastAction)
 if(helper.previousPart!==guide){
  helper.innerHTML=guide
  helper.previousPart=guide
 }
 scene.lastTilt=tilt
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
let redrawTimer,storedLock
const parked=document.createDocumentFragment()
function setQuantity(qty,s){
 setText(qty,quantity(s))
 if(qty.tagName==='BUTTON'){
  qty.setAttribute('aria-label','选择数量，当前 '+quantity(s))
  qty.disabled=!!s.end||flow!=='playing'
 }
}
function showPanel(panel,s,v){
 // Move the controls off the page at settlement. Reuse the same buttons and
 // icons when opening the next puzzle, even if the selected unit changes.
 if(s.end){
  if(panel.querySelector('.qty'))parked.replaceChildren(...panel.childNodes)
  return
 }
 if(!panel.querySelector('.qty')){
  if(parked.firstChild)panel.replaceChildren(parked)
  else panel.innerHTML=v.panel.replace('天平读数 · 克','克')
 }
 setText(panel.querySelector('.formula'),v.formula)
 setText(panel.querySelector('.tag'),'剩 '+(s.limit-s.used)+' 步')
 setText(panel.lastElementChild,s.history.join(' → '))
 let qty=panel.querySelector('.qty')
 const direct=s.i>=4
 if(direct!==(qty.tagName==='BUTTON')){
  const node=document.createElement(direct?'button':'div')
  node.className='qty'
  if(direct){
   node.type='button'
   node.setAttribute('aria-haspopup','dialog')
   node.setAttribute('aria-controls','amountDialog')
  }
  qty.replaceWith(node)
  qty=node
 }
 setQuantity(qty,s)
}
function draw(){
 if(amount.open)amount.close()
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
 setText($('title'),api.status()==='won'?'六关全通！':R.levels[s.i].title)
 const step=s.turn?' · 第 '+s.turn+'步':''
 setText($('grade'),(flow==='ready'?V.subject+'　':'')+(s.i+1)+' / 6'+step)
 const progress=s.i+':'+done
 if(!$('steps').firstChild||$('steps').progress!==progress){
  $('steps').progress=progress
  $('steps').innerHTML=R.levels.map((_,i)=>'<i class="'+(i<s.i||done&&i===s.i?'past':i===s.i?'now':'')+'"></i>').join('')
 }
 paint(s,v)
 $('scene').classList.toggle('showLock',!s.i&&!s.used&&!s.end&&s.mode==='weight'&&!s.single&&s.n===3)
 let clue=flow==='ready'?v.clue:({balance:!s.i&&!s.used?'平衡，左留一蓝盒':'平衡，左留一盒',bridge:s.i===5?'验直角':'接通两岸',chance:s.i>1?'选机，填有利数':'选高概率'})[slug]
 if(s.end)clue=done?'本关通过':live?'再试一次':'本轮结束'
 const panel=$('panel')
 showPanel(panel,s,v)
 const allowed=api.legalActions().map(a=>a.id)
 panel.querySelectorAll('button[data-ga-action]').forEach(b=>{
  const disabled=!allowed.includes(b.dataset.gaAction)
  if(b.disabled!==disabled)b.disabled=disabled
 })
 const fb=$('feedback')
 const tone=done?'good':s.end?'bad':''
 if(fb.className!==tone)fb.className=tone
 setText($('think'),'提示');const n=s.n,initial=!s.i&&!s.end&&!s.used
 let message=s.msg||''
 if(initial&&slug==='bridge')message=n===3?'加 1 延长桥面':'桥长已调到 '+n+' 米'
 if(initial&&slug==='balance'&&s.mode==='weight')message=n===2?'点锁右边的＋':n===3?'点金锁，两盘各减 3 克。':'已选 '+n+' 克，目标 3 克。'
 if(initial&&slug==='chance'&&!s.pick)message=!n?'先试抽 10 轮':'已试抽 '+n+' 轮'
 const opened=initial&&(first==='sample'?n>0:n!==(slug==='balance'?2:3))
 if(opened)clue={bridge:'比较平方和',balance:s.mode==='weight'&&n===3?(s.turn===1?'已选砝码从 2 克增至 3 克':'已选砝码 3 克'):'平衡，左留一蓝盒',chance:'比较星球占比'}[slug]
 let guide=$('guide')
 if(!guide){
  fb.innerHTML='<span id="guide" data-ga-preview></span>'
  guide=$('guide')
 }
 if(s.end==='fail'){
  if(guide.dataset.gaCause!=='fail')guide.dataset.gaCause='fail'
 }else delete guide.dataset.gaCause
 if(opened&&s.end!=='fail')guide.dataset.gaConfirmed=first
 else delete guide.dataset.gaConfirmed
 if(!s.end&&s.mode==='divide'&&!s.msg){
  if(s.n===1)message='点＋选份数'
  else if(v.indivisible)message='分不尽，调份数'
 }
 if(!s.end&&s.mode==='weight'&&s.single)message='仅左盘？点锁试试'
 if(!s.end&&!message)message=s.mode==='divide'?(s.single?'左盘保留一份。':'点金锁，各留一份。'):s.mode==='box'?(s.single?'只减左盒。':'各减 '+s.n+' 盒。'):'点金锁'
 if(!s.end&&!s.msg&&s.mode!=='divide'){
  const [left,right,unit]=s.mode==='box'?[s.a,s.c,'盒']:[s.b,s.d,'克']
  if(left<n||(!s.single&&right<n))message=(left<n?'左盘':'右盘')+'不足 '+n+' '+unit+'，请调整。'
 }
 setText(guide,message)
 if(!done)clue+=' <b>'+(s.remaining<0?'不限次':s.remaining?'余 '+s.remaining+' 次':'机会用尽')+'</b>'
 // Keep the instruction in place when only the selected amount changes.
 const targetClue=$('clue')
 if(targetClue.innerHTML!==clue)targetClue.innerHTML=clue
 if(!s.end&&slug==='balance'){
  const state={weight:s.mode==='weight',box:s.mode==='box',divide:s.mode==='divide',both:!s.single,left:s.single}
  for(const [id,active] of Object.entries(state)){
   const b=panel.querySelector('[data-ga-action="'+id+'"]')
   if(b.getAttribute('aria-pressed')!==String(active)){
    b.setAttribute('aria-pressed',String(active))
    b.classList.toggle('sel',active)
   }
  }
 }
 const pane=$('scene').querySelector('.robotPane')
 let lock=pane.querySelector('.worldLock')
 if(s.end){
  if(lock){
   storedLock=lock
   lock.remove()
  }
  $('actions').innerHTML=button(done?'next':'retry',done?(s.i===5?'再玩一轮':'下一关'):s.remaining===0?'重新挑战本关':s.remaining<0?'继续练习':'重试本关','primary')
 }else{
  if(!lock){
   if(storedLock){
    pane.append(storedLock)
    storedLock=null
   }else pane.insertAdjacentHTML('beforeend',v.lock)
   lock=pane.querySelector('.worldLock')
   $('actions').replaceChildren()
   lock.querySelector('span').id='lockPreview'
  }
  setText(lock.querySelector('span'),v.applyTitle)
  if(lock.getAttribute('aria-label')!==v.applyTitle)lock.setAttribute('aria-label',v.applyTitle)
  const disabled=flow==='ready'||!allowed.includes('apply')
  if(lock.disabled!==disabled)lock.disabled=disabled
 }
 if(s.end)$('actions').firstElementChild.dataset.gaUi=done&&s.i===5?'restart':done?'next':'retry'
 const target=document.querySelector('[data-ga-action="'+first+'"]')
 if(target){
  const prompt=target.querySelector('span')
  if(initial&&!opened)prompt.dataset.gaPrompt=first
  else delete prompt.dataset.gaPrompt
 }
 if(id&&document.activeElement?.dataset?.gaAction!==id){
  const focus=document.querySelector('[data-ga-action="'+id+'"]:not(:disabled)')||document.querySelector('#actions button:not(:disabled),#panel button:not(:disabled)')||$('reset')
  focus.focus({preventScroll:true})
 }
}
function refresh(){if(!drag){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}}
function start(){setFlow('playing');draw()}
function reset(){cancelPress();indicate(false);api.reset(1);setFlow('ready');draw();$('start').focus()}
function pause(){if(redrawTimer)draw();if(flow==='playing'){setFlow('paused');$('rest').showModal()}}
function resume(){$('rest').close();setFlow('playing');$('pause').focus()}
const amount=document.createElement('dialog')
amount.id='amountDialog'
amount.setAttribute('aria-labelledby','amountTitle')
amount.innerHTML='<h2 id="amountTitle"></h2><div class="choices">'+
 Array.from({length:12},(_,i)=>'<button type="button" value="'+(i+1)+'">'+(i+1)+'</button>').join('')+
 '</div><button type="button" id="cancelAmount">取消</button>'
document.body.append(amount)
$('panel').addEventListener('click',e=>{
 const picker=e.target.closest('button.qty:enabled')
 if(!picker||flow!=='playing'||game.S.end||game.S.drill)return
 if(redrawTimer)draw()
 const s=game.S
 if(!picker.isConnected||s.i<4)return
 $('amountTitle').textContent='选择'+({weight:'克数',box:'盒数',divide:'份数'})[s.mode]
 const choices=amount.querySelectorAll('.choices button')
 for(const b of choices)b.setAttribute('aria-pressed',String(+b.value===s.n))
 amount.showModal()
 choices[s.n-1].focus()
})
amount.addEventListener('click',e=>{
 if(!amount.open)return
 const b=e.target.closest('button')
 if(!b)return
 amount.close()
 const s=game.S
 if(!b.value||flow!=='playing'||s.end||s.drill||s.i<4)return
 const n=Number(b.value)
 if(!Number.isInteger(n)||n<1||n>12||n===s.n)return
 const id=n>s.n?'plus':'minus',count=Math.abs(n-s.n)
 drag=true
 try{
  for(let i=0;i<count;i++)if(!api.step(id))break
 }finally{drag=false;draw()}
})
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
 if(e.target.closest('.worldLock'))return // native activation bubbles to document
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
 if(amount.open||$('help').open||$('choose').open||e.repeat)return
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
  if(qty&&!game.S.end)setQuantity(qty,game.S)
  // Announce the result with the reading, even before the new scene arrives.
  const guide=$('guide')
  if(guide){
   if(game.S.end==='fail')guide.dataset.gaCause='fail'
   else delete guide.dataset.gaCause
   if(game.S.msg)setText(guide,game.S.msg)
  }
  // Leave the scale and its controls intact until the updated reading
  // has had a paint opportunity. Coalesce rapid key repeats into one redraw.
  redrawTimer=setTimeout(draw,48)
  if(game.S.end){
   frame=requestAnimationFrame(()=>{
    frame=requestAnimationFrame(()=>{
     if(redrawTimer)draw()
    })
   })
  }
 }
 else if(lastAction&&!drag)draw()
 else refresh()
})
window.__GA__=api
api.reset(1);setFlow('ready');draw()
})()

window.__GA__.structureWitness=()=>({routes:[{seed:1,actions:["plus", "apply", "next", "plus", "apply", "retry", "plus", "apply", "retry", "plus", "apply"]}]})
