(()=>{
'use strict'
const $=id=>document.getElementById(id),{arc,levels,exam,snap,assess,round,version}=Hoops
const view=makeView(document.querySelector('canvas')),fast=new URLSearchParams(location.search).get('fast')==='1'
const game=GAKernel(GAME_RULES),api=game.api,root=document.documentElement
let dirty=false,liveClick=false,observing=false
const flow=state=>root.dataset.gaState=state
const paths={
 'h-plus':'M3 12H21 M14 5L21 12L14 19','h-minus':'M21 12H3 M10 5L3 12L10 19',
 'k-plus':'M12 21V3 M5 10L12 3L19 10','k-minus':'M12 3V21 M5 14L12 21L19 14',
 'a-plus':'M2 17Q12 1 22 17','a-minus':'M6 20Q12 -12 18 20',
 'reset-aim':'M4 10A8 8 0 1 1 5 18 M4 3V10H11',wait:'M2 12Q12 -3 22 12Q12 27 2 12 M10 12A2 2 0 1 0 14 12A2 2 0 1 0 10 12',
 shoot:'M3 17Q11 -6 21 12 M15 13L21 12L21 6 M14 18H22',
 continue:'M4 12H17 M12 6L18 12L12 18 M22 5V19'
}
function icon(id){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[id]+'"/></svg>'}
$('wait').innerHTML=icon('wait')+'观察'
$('reset').innerHTML=icon('reset-aim')+'<span data-ga-preview data-ga-impact="medium">还原</span>'
let s,record=null,busy=false,frame=0,drag=false,muted=true,audio,err='',lastRaw=null
const storageKey='sg-hoops-1.1:',key=id=>storageKey+id,now=()=>new Date().toISOString()
const court=()=>s.measuring?exam[s.i]:s.i?levels[s.i]:{...levels[0],d:api.structureParameters().K1.distance}
const base=(i=0,seed=1,measuring=false)=>{const c=(measuring?exam:levels)[i];return {i,seed,measuring,h:c.h,k:c.k,tries:0,done:[],lastAction:null,result:null,status:'playing'}}
const setAim=(h,k)=>{observing=false;Object.assign(s,snap(h,k),{lastAction:'aim'})}
const val=id=>id==='a'?arc(s.h,s.k).a:s[id]
function playTone(hit){
 if(muted||!audio)return
 try{for(const [i,hz] of (hit?[440,659,880]:[155,103]).entries()){
 const a=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+i*.085
 a.frequency.value=hz;v.gain.setValueAtTime(.055,t);v.gain.exponentialRampToValueAtTime(.001,t+.18);a.connect(v).connect(audio.destination);a.start(t);a.stop(t+.2)
 }}catch{}
}
function stop(){cancelAnimationFrame(frame);busy=false}
let pressed=false
function draw(){if(!s.drill)view.draw(court(),s.h,s.k,s.result,s.result?1:0,!!s.result,pressed,!s.measuring)}
// The player sets up on touch. Only a completed click changes the aim or releases the ball.
document.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch'||!e.isPrimary||busy||s.result||s.drill||!e.target.closest('button[data-ga-action]:enabled'))return
 pressed=true;draw()
})
function releasePress(){if(pressed){pressed=false;if(!busy)draw()}}
window.addEventListener('pointercancel',releasePress)
window.addEventListener('blur',releasePress)
window.addEventListener('pointerup',()=>{if(pressed)requestAnimationFrame(releasePress)})
document.addEventListener('click',()=>{pressed=false},true)
function animate(){
 stop();busy=true;const t=performance.now(),c=court()
 const duration=fast||matchMedia('(prefers-reduced-motion: reduce)').matches?0:1050
 $('splash').textContent='';$('tip').textContent='投篮中…';$('shoot').disabled=true;tick(t)
 function tick(time){
  const f=duration&&!reduced.matches?Math.max(0,Math.min(1,(time-t)/duration)):1
  view.draw(c,s.h,s.k,s.result,f,false)
  if(f<1)frame=requestAnimationFrame(tick)
  else{busy=false;playTone(s.result.hit);render()}
 }
}
function show(html){
 $('modal').querySelector('article').innerHTML=html
 if(!$('modal').open)$('modal').showModal()
}
$('help').onclick=()=>show('<h2>把球送入篮筐</h2><p>每格 1 米。x 是水平距离，y 是球心高度。球总从 (0, 2) 出发。闯关时点篮球或投篮按钮出手。出手次数每关重计，命中后进入下一关。测量只用投篮按钮。</p><ol><li>前两关拖动绿色顶点。第 3 关起，调节 h、k 或开口，系统联动其余参数，保持固定出手点。</li><li>顶点式 y = a(x − h)² + k。h 是最高点的横坐标，k 是最高高度，a = (2 − k) / h²。|a| 越大，开口越窄。</li><li>经过 x = 2 时严格高于防守、低于上沿。下降时在筐中心左右 0.22 米内穿过 3 米高度，擦边不计。这里把球看作一个点。</li><li>第 6 关有三次机会，先计算再投。五局测量另计，每局四球，不提示答案。方向键微调，空格投篮。</li></ol>')
$('sound').onclick=()=>{if(!audio&&window.AudioContext)audio=new AudioContext();audio?.resume();muted=!muted;$('sound').textContent=muted?'音效关':'音效开';$('sound').setAttribute('aria-pressed',!muted)}
levels.forEach((c,i)=>{
 let b=document.createElement('button');b.innerHTML='0'+(i+1)+'<span>'+['首投','防守','弧顶','远投','窗口','决胜'][i]+'</span>';b.setAttribute('aria-label',c.name)
 b.onclick=()=>{$('select').close();if(!busy&&!s.measuring&&i!==s.i)select(i)};$('levels').append(b)
})
function select(i){
 const done=s.done
 api.reset(s.seed)
 Object.assign(game.S,{...base(i,s.seed),done})
 s=game.S;render()
}
const defs=[['h','左右',1.5,5,.1],['k','高度',2.5,5,.025],['a','开口',-1.34,-.02,.005]]
const names={h:['左移','右移'],k:['降低','升高'],a:['收窄','放宽']}
function arrow(id,i){
 const action=id+(i?'-plus':'-minus')
 const shortcut={h:['ArrowLeft','ArrowRight'],k:['ArrowDown','ArrowUp'],a:['[',']']}[id][i]
 return '<button aria-label="'+names[id][i]+'" aria-keyshortcuts="'+shortcut+'" data-ga-action="'+action+'">'+icon(action)+'<span data-ga-preview data-ga-impact="low">'+names[id][i]+'</span></button>'
}
for(const [id,title,min,max,step] of defs){
 const wrap=document.createElement('div');wrap.id='wrap'+id
 wrap.innerHTML='<label for="'+id+'">'+title+'<output id="o'+id+'"></output></label><div class="row">'+arrow(id,0)+'<input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'">'+arrow(id,1)+'</div>'
 $('knobs').append(wrap)
 $(id).oninput=e=>{if(busy||s.result)return;adjust(id,Number(e.target.value));render()}
}
function adjust(id,v){if(id==='a')setAim(s.h,2-v*s.h*s.h);else setAim(id==='h'?v:s.h,id==='k'?v:s.k)}
function activeA(){return court().i>=2}
function describe(){
 const r=s.result,c=court()
 if(!r){
  if(observing)return '观察网格，每格 1 米。'
  if(s.lastAction==='reset-aim')return '已还原起始弧线。'
  if(!s.i&&!s.measuring){
   if(!s.lastAction)return '二次函数投篮，右移顶点让球下降入筐。'
   if(s.lastAction==='h-plus')return '顶点已右移。继续右移对准篮筐。'
   return '拖动顶点，对准后投篮。'
  }
  return s.measuring?c.tip:[null,"抬高弧线，越过防守。","调整开口，越过防守。","加大投篮距离。","从两条警戒线之间穿过。","先算再投，无预瞄。"][s.i]
 }
 let why={'偏短':'下降太早，尝试把顶点向右移动。','偏远':'下降太晚，尝试把顶点向左移动。','被挡':'球不够高，试着抬高顶点。','高度不足':'最高点必须高于 3 米。','碰到上沿':'弧线太高，试着降低最高点。','命中':'下降时穿过篮筐！'}[r.reason]
 if(s.status==='won')why='六关全中！你已完成训练。'
 else if(s.status==='lost')why='出手次数已用完，重新挑战本关。'
 const cross=r.x===null?'无下降交点':'下降交点 x≈'+round(r.x)
 return '<b>'+r.reason+'</b>　'+why+'<span>预测 y(2)≈'+round(r.at2)+' · '+cross+'</span>'
}
function label(){
 if(!s.result)return '投篮'
 if(s.measuring)return (record.shots.length%4?'下一球 →':record.shots.length===20?'查看五局记录':'本局完成 · 继续')
 if(s.status==='won')return '再玩一轮'
 if(s.i===5&&s.result.hit)return '补齐前面关卡'
 if(s.status==='lost')return '重赛本关'
 return s.result.hit?'下一关 →':'调整再投'
}
function render(){
 if(s.drill){drawDrill();return}
 const c=court(),r=s.result,meas=s.measuring,a=val('a')
 const ended=s.status!=='playing'
 if(!['ready','paused'].includes(root.dataset.gaState))flow(ended?'ended':'playing')
 $('restart').hidden=$('history').hidden= !ended
 $('pause').hidden=ended
 if(ended)$('shoot').dataset.gaUi='restart'
 else delete $('shoot').dataset.gaUi
 ;[...$('levels').children].forEach((b,i)=>{b.className=!meas&&s.i===i?'active':s.done.includes(i)?'done':'';b.disabled=meas;b.setAttribute('aria-current',b.className==='active'?'step':'false')})
 $('stage').textContent=meas?'测量':(s.i+1)+'/6'
 $('name').textContent=c.name
 $('exam').textContent=meas?'退出测量':'五局测量'
 $('drills').hidden=meas
 $('counter').textContent=meas?'第 '+(Math.floor(Math.max(0,record.shots.length-(r?1:0))/4)+1)+' / 5 局':!s.i?'不限球':'剩 '+(8-s.i-s.tries)+' 球'
 const meter=$('counter')
 for(const prop of ['gaMeter','gaMin','gaMax','gaThreshold','gaFail','gaLevel'])delete meter.dataset[prop]
 if(s.i&&!meas){
  const max=8-s.i,last=s.tries===max-1
  Object.assign(meter.dataset,{gaMeter:'tries',gaMin:0,gaMax:max,gaThreshold:max,gaFail:'above',gaLevel:last?'danger':'ok'})
  meter.innerHTML='<span data-ga-meter-label>出手次数</span> '+s.tries+'/'+max+(last?'<span data-ga-warning> 末球</span>':'')
 }
 if(s.status==='lost')$('tip').dataset.gaCause=s.result.reason
 else delete $('tip').dataset.gaCause
 $('splash').textContent=r?r.reason:'';$('splash').className=r&&!r.hit?'miss':''
 $('tip').innerHTML=describe()
 if(s.lastAction||observing)$('tip').setAttribute('data-ga-feedback','')
 const first=!s.lastAction&&!meas&&!s.i&&!observing
 const firstButton=document.querySelector('[data-ga-action="h-plus"]')
 firstButton.toggleAttribute('data-first',first)
 if(first)firstButton.firstElementChild.dataset.gaFirstCue='h-plus'
 else delete firstButton.firstElementChild.dataset.gaFirstCue
 delete $('tip').dataset.gaPrompt
 if(first)firstButton.dataset.gaPrompt='h-plus'
 else delete firstButton.dataset.gaPrompt
 if(!first&&!r)$('shoot').dataset.gaPrompt='shoot'
 else delete $('shoot').dataset.gaPrompt
 if(s.lastAction)$('tip').dataset.gaConfirmed=s.lastAction
 else delete $('tip').dataset.gaConfirmed
 $('formula').textContent='y '+(round(a,4)===a?'=':'≈')+' '+round(a,4)+'(x − '+s.h+')² + '+s.k
 $('condition').textContent='篮距 '+c.d+' m'+(c.min?' · x=2 时 '+(c.max?c.min+'<y<'+c.max:'y>'+c.min):'')
 for(const [id] of defs){
  const elem=$(id),v=val(id);$('wrap'+id).hidden=id==='a'&&!activeA()
  if(id==='a'){elem.min=-3/s.h**2;elem.max=-.5/s.h**2;elem.step=.025/s.h**2}
  elem.value=v;$('o'+id).textContent=id+' '+round(v,4)
  $('wrap'+id).querySelectorAll('input,button').forEach(el=>el.disabled=!!r)
 }
 $('reset').hidden=!!r;$('wait').hidden=ended||meas
 const action=r?'continue':'shoot'
 const delta=r?(r.hit?-s.tries:0):1
 const preview=!ended&&!meas&&s.i&&delta?'<span data-ga-delta="tries" data-ga-value="'+delta+'">出手'+(delta>0?'+':'')+delta+'</span>':''
 $('shoot').innerHTML=icon(action)+'<span data-ga-preview data-ga-impact="'+(r?'low':'high')+'">'+label()+preview+'</span>';$('shoot').disabled=false
 if(!ended)$('shoot').dataset.gaAction=action
 else delete $('shoot').dataset.gaAction
 $('replay').hidden=!r
 $('storage').textContent=err||(record?'测量 '+record.id+(record.interruptions.length?' · 中断后继续':'')+' · 已记录 '+record.shots.length+' / 20 球':'')
 $('save').hidden=!record;draw()
}
function store(r){
 const raw=JSON.stringify(r)
 if(localStorage.getItem(key(r.id))!==lastRaw)throw Error('此编号已在其他页面变更，请重新载入。')
 localStorage.setItem(key(r.id),raw);lastRaw=raw;record=r
}
function append(result){
 try{
 const n=record.shots.length
 if(n>=20||n%4!==s.i)throw Error('测量进度不符，请重新载入。')
 const shot={run:1+Math.floor(n/4),court:s.i,h:s.h,k:s.k,at:now(),reason:result.reason}
 store({...record,shots:[...record.shots,shot]});return true
 }catch(e){err='记录失败，未提交。'+e.message;render();return false}
}
function act(action,live=false){
 if(busy&&live)return
 if(!live)stop()
 const c=court(),id=typeof action==='string'?action:action.id
 if(!s.measuring){
  if(s.status==='won'){api.reset(s.seed);render();return}
  if(s.status==='lost'){select(s.i);return}
  liveClick=live
  try{api.step(id)}finally{liveClick=false}
  return
 }
 if(id==='continue'&&s.result){
  if(record.shots.length===20){summary();return}
  s=Object.assign(game.S,base(record.shots.length%4,1,true))
 }else if(s.result)return
 else if(id==='reset-aim')setAim(c.h,c.k)
 else if(id==='shoot'){
  const r=assess(c,s.h,s.k)
  if(s.measuring&&!append(r))return
  s.result=r;s.tries++
  if(live){animate();return}
 }else{
  const axis=id[0],dir=id.slice(2)
  if(!['a','h','k'].includes(axis))return
  const delta=axis==='a'?.025/s.h**2:axis==='h'?.1:.025
  adjust(axis,val(axis)+(dir==='plus'?delta:-delta))
 }
 render()
}
$('knobs').addEventListener('click',e=>{const button=e.target.closest('button[data-ga-action]');if(button&&!button.disabled)act(button.dataset.gaAction,true)})
$('wait').onclick=()=>act('wait',true)
$('reset').onclick=()=>act('reset-aim',true)
$('shoot').onclick=()=>{act(s.result?'continue':'shoot',true)}
$('replay').onclick=()=>{if(!busy&&s.result)animate()}
const canvas=document.querySelector('canvas')
function aim(e){if(!drag||busy||s.result||s.drill||root.dataset.gaState!=="playing"||court().i>=(s.measuring?2:5))return;setAim(...view.point(e));render()}
// A tap on the ball and the panel button use the same shot. Dragging the
// vertex or changing one's mind before release must never spend an attempt.
let pendingShot=null
function cancelAim(){
 drag=false
 if(pendingShot){pendingShot=null;releasePress()}
}
function canShoot(){
 return root.dataset.gaState==='playing'&&!s.measuring&&!s.drill&&!busy&&!s.result&&!document.querySelector('dialog[open]')
}
canvas.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 cancelAim()
 canvas.setPointerCapture(e.pointerId)
 if(canShoot()&&view.onBall(e)){
  pendingShot={id:e.pointerId,x:e.clientX,y:e.clientY}
  pressed=true;draw()
 }else{drag=true;aim(e)}
}
const moved=e=>Math.hypot(e.clientX-pendingShot.x,e.clientY-pendingShot.y)>10
canvas.onpointermove=e=>{
 if(!e.isPrimary)return
 if(pendingShot&&moved(e))cancelAim()
 else if(!pendingShot)aim(e)
}
canvas.onpointerup=e=>{
 if(!e.isPrimary)return
 const shoot=pendingShot&&pendingShot.id===e.pointerId&&!moved(e)&&canShoot()&&view.onBall(e)
 cancelAim()
 if(shoot)act('shoot',true)
}
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.isPrimary)cancelAim()}
window.addEventListener('blur',cancelAim)

document.onkeydown=e=>{
 const state=root.dataset.gaState
 if(state==='ready'){
  if(e.code==='Space'||e.key==='Enter'){e.preventDefault();if(!e.repeat)$('start').click()}
  return
 }
 if(state==='paused'||state==='ended'){
  if(e.key.toLowerCase()==='r'&&!s.measuring&&!$('drill').open){e.preventDefault();restart()}
  if(state==='paused'&&e.key==='Escape'){e.preventDefault();resume()}
  return
 }
 if(document.querySelector('dialog[open]')||busy)return
 if(e.key==='Escape'){e.preventDefault();$('pause').click();return}
 if(e.target.matches('input,a'))return
 const id={ArrowUp:'k-plus',ArrowDown:'k-minus',ArrowLeft:'h-minus',ArrowRight:'h-plus','[':'a-minus',']':'a-plus'}[e.key]
 if(e.code==='Space'&&!e.target.matches('button')){e.preventDefault();if(!e.repeat)$('shoot').click()}
 else if(id){e.preventDefault();act(id,true)}
}
function summary(){
 const scores=Array.from({length:5},(_,i)=>record.shots.slice(i*4,i*4+4).filter(a=>a.reason==='命中').length)
 show('<h2>五局已完成</h2><p>每局命中（共 4 球）</p><p>'+scores.join('　 /　 ')+'</p><p>现在请独立完成观察者提供的新题。记录保存在本浏览器，导出后交给观察者。</p><button id="exportNow">导出记录</button>')
 $('exportNow').onclick=download
}
function download(){
 const url=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}))
 const a=document.createElement('a');a.href=url;a.download='hoops-'+record.id+'-'+record.shots.length+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
$('save').onclick=download
$('menu').onclick=()=>{if(!busy)$('select').showModal()}
$('exam').onclick=()=>{
 $('select').close()
 if(busy)return
 if(s.measuring){s.measuring=false;record=null;lastRaw=null;err='';api.reset(1);render();return}
 
 show('<h2>五局测量</h2><p>每局 4 球，共 20 球。每球只能提交一次。请在同一设备、同一普通浏览器完成。退出或刷新后，用原编号继续。记录仅保留在本机，请及时导出。</p><p>由观察者发放不含身份信息的编号。请勿填写姓名、电话或学校。</p><label>匿名编号（4–12 位字母或数字）<input id="pid" maxlength="12" autocomplete="off"></label><p id="error" class="warn"></p><button id="begin">开始或继续</button>')
 $('pid').value=''
 $('begin').onclick=()=>{
  try{
   const id=$('pid').value.trim().toUpperCase()
   if(!/^[A-Z0-9]{4,12}$/.test(id))throw Error('请核对编号格式。')
   const raw=localStorage.getItem(key(id)),r=raw?JSON.parse(raw):{id,version,started:now(),shots:[],interruptions:[]}
   if(r.version!==version||r.id!==id||!Array.isArray(r.shots)||r.shots.length>20)throw Error('版本或存档不一致，请保留记录并联系观察者。')
   if(raw&&r.shots.length<20)r.interruptions.push({at:now(),after:r.shots.length})
   lastRaw=raw;store(r);err=''
   $('modal').close()
   if(r.shots.length===20){s=Object.assign(game.S,base(3,1,true));s.result=assess(exam[3],r.shots[19].h,r.shots[19].k);setAim(r.shots[19].h,r.shots[19].k);render();summary();return}
   s=Object.assign(game.S,base(r.shots.length%4,1,true));render()
  }catch(e){$('error').textContent=e.message+' 无法记录时请先自由练习。'}
 }
}
window.addEventListener('resize',()=>{view.fit();if(!busy)draw()})
function resume(){$('modal').close();flow('playing');draw()}
function restart(){
 $('modal').close();flow('ready');api.reset(s.seed);render()
 $('opening').showModal();$('start').focus()
}
$('restart').onclick=restart
$('opening').oncancel=e=>e.preventDefault()
$('start').onclick=()=>{$('opening').close();flow('playing');render();document.querySelector('[data-ga-action="h-plus"]').focus({preventScroll:true})}
$('pause').onclick=()=>{
 if(busy||s.status!=='playing')return
 flow('paused')
 show('<h2>暂停</h2><p>保留本轮参数和球数。</p><button data-ga-ui="resume" id="resume">继续投篮</button>'+(s.measuring?'':'<button data-ga-ui="reset" id="resetRun">重开训练</button>'))
 $('resume').onclick=resume
 if($('resetRun'))$('resetRun').onclick=restart
 $('resume').focus()
}
$('modal').onclose=()=>{if($('modal').open)return;if(root.dataset.gaState==='paused')resume();$('modal').querySelector('article').replaceChildren()}
$('drills').onclick=()=>{
 $('select').close()
 show('<h2>连题特训</h2><p>根据题目选择更合适的轨迹。</p><div id="choose"></div>')
 for(const [i,label] of ['基础','进阶','挑战'].entries()){
  const b=document.createElement('button');b.textContent=label
  b.onclick=()=>{$('modal').close();api.resetDrill(1+Math.floor(Math.random()*99999),i+1)}
  $('choose').append(b)
 }
}
function drawDrill(){
 const c=GAME_RULES.env.observe(s),dialog=$('drill'),area=dialog.querySelector('article')
 area.replaceChildren()
 const line=text=>{const p=document.createElement('p');p.textContent=text;area.append(p)}
 line('连题特训 · '+c.question+'/'+c.total+' · 得分 '+c.score+' · 目标 '+c.target)
 if(c.feedback)line('第 '+(api.status()==='playing'?c.question-1:c.question)+' 题反馈 · '+c.feedback)
 if(api.status()==='playing'){
  line(c.prompt)
  for(const a of api.legalActions()){
   const b=document.createElement('button')
   b.textContent=a.label;b.dataset.gaAction=a.id;b.onclick=()=>api.step(a.id);area.append(b)
  }
 }else line(api.status()==='won'?'达到目标！':'未达目标，可重新挑战。')
 if(!dialog.open)dialog.showModal()
}
$('leave').onclick=()=>$('drill').close()
$('drill').onclose=()=>api.reset(1)
$('modal').addEventListener('keydown',e=>{
 if(e.key!=='Tab')return
 const items=[...$('modal').querySelectorAll('button,input')],from=items.indexOf(document.activeElement)
 e.preventDefault();items[(from+(e.shiftKey?-1:1)+items.length)%items.length].focus()
})
game.on((event,a)=>{
 stop();s=game.S;observing=event==='step'&&a.id==='wait'
 if(event==='step'){
  if(root.dataset.gaState==='ready'){$('opening').close();flow('playing')}
  view.react(a.id,s.result)
  if(liveClick&&!s.drill){
   const feedback=$('tip')
   feedback.classList.toggle('responding')
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    feedback.animate([{transform:'translateX(3px)'},{transform:'none'}],{duration:180})
   if(a.id==='shoot')animate()
   else render()
   return
  }
 }else if(event==='reset')view.reset()
 if(!dirty){dirty=true;requestAnimationFrame(()=>{dirty=false;if(!busy)render()})}
})
api.reset(Number(new URLSearchParams(location.search).get('seed'))||1)
view.fit();render()
$('opening').showModal()
// Construct a replayable training route from the public court geometry.
// This uses a separate kernel and never moves the player's aim or exam data.
api.structureWitness=()=>{
 const seed=1,run=GAKernel(GAME_RULES).api,actions=[]
 run.reset(seed)
 function go(id,n=1){
  for(let i=0;i<n;i++){
   if(!run.step(id))throw Error('无法演示 '+id)
   actions.push(id)
  }
 }
 for(let index=0;index<levels.length;index++){
  const c=levels[index]
  let best=Infinity,dx=0,dy=0
  for(let i=15;i<=50;i++)for(let j=121;j<=200;j++){
   const a=i-Math.round(c.h*10),b=j-Math.round(c.k*40)
   const d=Math.abs(a)+Math.abs(b)
   if(d>=best||!assess(c,i/10,j/40).hit)continue
   dx=a;dy=b;best=d
  }
  go(dx>0?'h-plus':'h-minus',Math.abs(dx))
  go(dy>0?'k-plus':'k-minus',Math.abs(dy))
  go('shoot')
  if(index+1<levels.length)go('continue')
 }
 if(run.status()!=='won')throw Error('演示未完成')
 return {version:1,routes:[{seed,actions}]}
}
// The 20-shot classroom record has its own append-only input path.
// Never let a training replay change the current shot or enter that mode.
for(const method of ['step','reset','resetDrill','restore','setStructureParameter','legalActions','actionTags','progress']){
 const call=api[method]
 if(typeof call!=='function')continue
 api[method]=(...args)=>{
  if(method==='restore'&&args[0]?.measuring)return false
  if(!game.S.measuring)return call.apply(api,args)
  if(method==='progress')return record.shots.length/20
  return method==='legalActions'||method==='actionTags'?[]:false
 }
}
window.__GA__=api
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
reduced.addEventListener('change',()=>{if(reduced.matches){stop();document.getAnimations().forEach(a=>a.cancel());render();draw()}})
{
 let last=0
 function idle(t){const tick=Math.floor(t/32);if(!reduced.matches&&!busy&&!s.drill&&['playing','ended'].includes(root.dataset.gaState)&&tick!==last){last=tick;draw()}requestAnimationFrame(idle)}
 requestAnimationFrame(idle)
}
})()
