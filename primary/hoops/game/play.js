(()=>{
'use strict'
const $=id=>document.getElementById(id),{arc,levels,exam,snap,assess,round,version}=Hoops
const view=makeView(document.querySelector('canvas')),fast=new URLSearchParams(location.search).get('fast')==='1'
let inCall=false,dirty=false
function apiCall(fn){inCall=true;try{return fn()}finally{inCall=false}}
let s,record=null,busy=false,frame=0,drag=false,muted=true,audio,err='',lastRaw=null
const storageKey='sg-hoops-1.1:',key=id=>storageKey+id,now=()=>new Date().toISOString()
const court=()=>s.measuring?exam[s.i]:levels[s.i]
const base=(i=0,seed=1,measuring=false)=>{const c=(measuring?exam:levels)[i];return {i,seed,measuring,h:c.h,k:c.k,tries:0,done:[],result:null,status:'playing'}}
const setAim=(h,k)=>Object.assign(s,snap(h,k),{lastAction:'aim'})
const val=id=>id==='a'?arc(s.h,s.k).a:s[id]
function playTone(hit){
 if(muted||!audio)return
 try{for(const [i,hz] of (hit?[440,659,880]:[155,103]).entries()){
 const a=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+i*.085
 a.frequency.value=hz;v.gain.setValueAtTime(.055,t);v.gain.exponentialRampToValueAtTime(.001,t+.18);a.connect(v).connect(audio.destination);a.start(t);a.stop(t+.2)
 }}catch{}
}
function stop(){cancelAnimationFrame(frame);busy=false}
function draw(){view.draw(court(),s.h,s.k,s.result,s.result?1:0,!!s.result)}
function animate(){
 stop();busy=true;const t=performance.now(),c=court()
 const duration=fast||matchMedia('(prefers-reduced-motion: reduce)').matches?0:1050
 $('splash').textContent='';$('tip').textContent='投篮中…'
 function tick(time){
  const f=duration?Math.max(0,Math.min(1,(time-t)/duration)):1
  view.draw(c,s.h,s.k,s.result,f,false)
  if(f<1)frame=requestAnimationFrame(tick)
  else{busy=false;playTone(s.result.hit);render()}
 }
 frame=requestAnimationFrame(tick)
}
function show(html){
 $('modal').querySelector('article').innerHTML=html
 if(!$('modal').open)$('modal').showModal()
}
$('help').onclick=()=>show('<h2>把球送入篮筐</h2><p>每格 1 米。x 是水平距离，y 是球心高度。球总从 (0, 2) 出发。</p><ol><li>前两关拖动绿色顶点。第 3 关起，调节 h、k 或开口，系统联动其余参数，保持固定出手点。</li><li>顶点式 y = a(x − h)² + k。h 是最高点的横坐标，k 是最高高度，a = (2 − k) / h²。|a| 越大，开口越窄。</li><li>经过 x = 2 时严格高于防守、低于上沿。下降时在筐中心左右 0.22 米内穿过 3 米高度，擦边不计。这里把球看作一个点。</li><li>第 6 关有三次机会，先计算再投。五局测量另计，每局四球，不提示答案。方向键微调，空格投篮。</li></ol>')
$('sound').onclick=()=>{if(!audio&&window.AudioContext)audio=new AudioContext();audio?.resume();muted=!muted;$('sound').textContent=muted?'音效关':'音效开';$('sound').setAttribute('aria-pressed',!muted)}
levels.forEach((c,i)=>{
 let b=document.createElement('button');b.innerHTML='0'+(i+1)+'<span>　'+['首投','防守','弧顶','远投','窗口','决胜'][i]+'</span>';b.setAttribute('aria-label',c.name)
 b.onclick=()=>{if(!busy&&!s.measuring&&i!==s.i)select(i)};$('levels').append(b)
})
function select(i){stop();s={...base(i,s.seed),done:s.done};render()}
const defs=[['h','顶点横坐标',1.5,5,.1],['k','最高点',2.5,5,.025],['a','开口系数',-1.34,-.02,.005]]
for(const [id,title,min,max,step] of defs){
 const wrap=document.createElement('div');wrap.id='wrap'+id
 wrap.innerHTML='<label for="'+id+'">'+title+'<output id="o'+id+'"></output></label><div class="row"><button aria-label="减小'+title+'" data-ga-action="'+id+'-minus">−</button><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'"><button aria-label="增大'+title+'" data-ga-action="'+id+'-plus">+</button></div>'
 $('knobs').append(wrap)
 $(id).oninput=e=>{if(busy||s.result)return;adjust(id,Number(e.target.value));render()}
}
function adjust(id,v){if(id==='a')setAim(s.h,2-v*s.h*s.h);else setAim(id==='h'?v:s.h,id==='k'?v:s.k)}
function activeA(){return court().i>=2}
function describe(){
 const r=s.result,c=court()
 if(!r)return (s.lastAction==='reset-aim'?'已还原起始弧线。':s.lastAction==='h-plus'?'顶点已右移。':'')+c.tip
 let why={'偏短':'下降太早，尝试把顶点向右移动。','偏远':'下降太晚，尝试把顶点向左移动。','被挡':'球不够高，试着抬高顶点。','高度不足':'最高点必须高于 3 米。','碰到上沿':'弧线太高，试着降低最高点。','命中':'下降时穿过篮筐！'}[r.reason]
 if(s.status==='won')why='六关全中！你已完成训练。'
 else if(s.status==='lost')why='机会用完，重新挑战本关。'
 const cross=r.x===null?'无下降交点':'下降到 3 m 时 x ≈ '+round(r.x)+' m'
 return '<b>'+r.reason+'</b>　'+why+'<br><span>距起点 2 m 时高约 '+round(r.at2)+' m　·　'+cross+'（未受阻预测）</span>'
}
function label(){
 if(!s.result)return '投 篮　↗'
 if(s.measuring)return (record.shots.length%4?'下一球 →':record.shots.length===20?'查看五局记录':'本局完成 · 继续')
 if(s.status==='won')return '再玩一轮'
 if(s.i===5&&s.result.hit)return '补齐前面关卡'
 if(s.status==='lost')return '重赛本关'
 return s.result.hit?'下一关 →':'调整再投'
}
function render(){
 if(inCall){
  if(!dirty){dirty=true;requestAnimationFrame(()=>{dirty=false;if(!busy)render()})}
  return
 }
 const c=court(),r=s.result,meas=s.measuring,a=val('a')
 if(s.status==='won')$('shoot').dataset.gaUi='restart'
 else if(s.status==='lost')$('shoot').dataset.gaUi='retry'
 else delete $('shoot').dataset.gaUi
 ;[...$('levels').children].forEach((b,i)=>{b.className=!meas&&s.i===i?'active':s.done.includes(i)?'done':'';b.disabled=meas;b.setAttribute('aria-current',b.className==='active'?'step':'false')})
 $('stage').textContent=meas?'正式测量':s.i<2?'01 / 感受弧线':s.i<5?'02 / 调整参数':'03 / 计算预判'
 $('name').textContent=c.name
 $('exam').textContent=meas?'退出测量':'五局测量';$('exam').className=meas?'active':''
 $('counter').textContent=meas?'第 '+(Math.floor(Math.max(0,record.shots.length-(r?1:0))/4)+1)+' / 5 局':s.i===5?'本轮剩余 '+(3-s.tries)+' 球':'已过 '+s.done.length+' / 6'
 $('badge').textContent='出手 2 m　·　篮筐高 3 m'
 $('splash').textContent=r?r.reason:'';$('splash').className=r&&!r.hit?'miss':''
 $('tip').innerHTML=describe()
 $('tip').dataset.gaPrompt=r?'continue':s.lastAction?'shoot':'h-plus'
 if(s.lastAction)$('tip').dataset.gaConfirmed=s.lastAction
 else delete $('tip').dataset.gaConfirmed
 $('formula').innerHTML='y '+(round(a,4)===a?'=':'≈')+' '+round(a,4)+'(x − '+s.h+')² + '+s.k+'<small>顶点 ('+s.h+', '+s.k+')　·　a = (2 − k) / h²</small>'
 $('condition').textContent='篮距 '+c.d+' m　'+(c.min?'x = 2 处：'+(c.max?c.min+' < y < '+c.max:'y > '+c.min):'无防守 · 下降入筐')
 for(const [id] of defs){
  const elem=$(id),v=val(id);$('wrap'+id).hidden=id==='a'&&!activeA()
  if(id==='a'){elem.min=-3/s.h**2;elem.max=-.5/s.h**2;elem.step=.025/s.h**2}
  elem.value=v;$('o'+id).textContent=id+' '+round(v,4)
  $('wrap'+id).querySelectorAll('input,button').forEach(el=>el.disabled=!!r)
 }
 $('reset').disabled=!!r;$('shoot').textContent=label();$('shoot').dataset.gaAction=r?'continue':'shoot'
 $('replay').hidden=!r;$('foot').textContent=meas?'每题仅投一次，提交后自动记录':s.i===5?'隐藏预瞄 · 用函数预测球的位置':'触屏或鼠标调节　/　空格键投篮'
 $('storage').textContent=err||(record?'测量 '+record.id+(record.interruptions.length?' · 中断后继续':'')+' · 已记录 '+record.shots.length+' / 20 球':'自由练习不计入正式测量')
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
  if(s.status==='won')s=base(0,s.seed)
  else if(s.status==='lost'){select(s.i);return}
  else{
   if(!GAME_RULES.actions(s).some(a=>a.id===id))return
   GAME_RULES.apply(s,{id})
   if(live&&id==='shoot'){animate();return}
  }
  render();return
 }
 if(id==='continue'&&s.result){
  if(record.shots.length===20){summary();return}
  s=base(record.shots.length%4,1,true)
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
$('knobs').addEventListener('click',e=>{if(e.target.dataset.gaAction)act(e.target.dataset.gaAction,true)})
$('reset').onclick=()=>act('reset-aim',true)
$('shoot').onclick=()=>{act(s.result?'continue':'shoot',true)}
$('replay').onclick=()=>{if(!busy&&s.result)animate()}
const canvas=document.querySelector('canvas')
function aim(e){if(!drag||busy||s.result||court().i>=2)return;setAim(...view.point(e));render()}
canvas.onpointerdown=e=>{if(!e.isPrimary)return;drag=true;canvas.setPointerCapture(e.pointerId);aim(e)}
canvas.onpointermove=aim;canvas.onpointerup=canvas.onpointercancel=()=>drag=false
document.onkeydown=e=>{
 if($('modal').open||busy||e.target.matches('input,button,a'))return
 const id={ArrowUp:'k-plus',ArrowDown:'k-minus',ArrowLeft:'h-minus',ArrowRight:'h-plus'}[e.key]
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)$('shoot').click()}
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
$('exam').onclick=()=>{
 if(busy)return
 if(s.measuring){record=null;lastRaw=null;err='';s=base();render();return}
 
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
   if(r.shots.length===20){s=base(3,1,true);s.result=assess(exam[3],r.shots[19].h,r.shots[19].k);setAim(r.shots[19].h,r.shots[19].k);render();summary();return}
   s=base(r.shots.length%4,1,true);render()
  }catch(e){$('error').textContent=e.message+' 无法记录时请先自由练习。'}
 }
}
window.addEventListener('resize',()=>{view.fit();if(!busy)draw()})
$('pause').onclick=()=>{
 if(busy)return
 show('<h2>暂停</h2><p>当前投篮保持不变。可继续练习，或从首关重新开始。</p><button data-ga-ui="resume" id="resume">继续投篮</button>'+(s.measuring?'':'<button data-ga-ui="reset" id="restart">重开训练</button>'))
 $('resume').onclick=()=>$('modal').close()
 if($('restart'))$('restart').onclick=()=>{$('modal').close();s=base(0,s.seed);render()}
 $('resume').focus()
}
$('modal').addEventListener('keydown',e=>{
 if(e.key!=='Tab')return
 const items=[...$('modal').querySelectorAll('button,input')],from=items.indexOf(document.activeElement)
 e.preventDefault();items[(from+(e.shiftKey?-1:1)+items.length)%items.length].focus()
})
s=base(0,Number(new URLSearchParams(location.search).get('seed'))||1)
view.fit();render()
const copy=o=>JSON.parse(JSON.stringify(o))
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 let last=0
 function idle(t){if(!busy&&!s.result&&t-last>60){last=t;draw()}requestAnimationFrame(idle)}
 requestAnimationFrame(idle)
}
window.__GA__={
 version:1,reset(seed){apiCall(()=>{stop();s=base(0,seed);render()})},state:()=>({...copy(s),court:copy(court())}),snapshot:()=>({...s,done:s.done.slice()}),
 restore(o){apiCall(()=>{stop();s={...o,done:o.done.slice()};render()})},status:()=>s.status,phase:()=>'stage-'+(s.i+1),
 progress:()=>s.measuring?record.shots.length/20:GAME_RULES.progress(s),
 step(a){if(!s.measuring&&s.status==='playing')apiCall(()=>act(a))},
 legalActions(){return s.measuring?[]:GAME_RULES.actions(s)},
 actionTags(a){return (a.id||a)==='shoot'?[assess(court(),s.h,s.k).hit?'K1:follow':'K1:violate']:[]}
}
})()
