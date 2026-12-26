// Render only from rule state, including after restart, replay and hint requests.
function fieldScene(s,flow){
 const svg=document.querySelector('#scene>svg')
 if(!svg||s.drill)return
 const held=s.end==='pass',failed=s.end==='fail',live=flow==='playing'&&!s.end
 const ink='#10233e',gold='#ffd26b',mint='#7cf6d7',rose='#ff847c',paper='#fff7dc'
 const tone=held?mint:failed?rose:gold
 const el=(tag,attrs,content='')=>'<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'>'+content+'</'+tag+'>'
 const at=(x,y,parts,attrs={})=>el('g',{transform:'translate('+x+' '+y+')',...attrs},parts)
 const line=(d,color,width=6,attrs={})=>el('path',{d,stroke:color,'stroke-width':width,fill:'none','stroke-linecap':'round','stroke-linejoin':'round',...attrs})
 const dot=(x,y,r,fill,stroke=ink,width=4)=>el('circle',{cx:x,cy:y,r,fill,stroke,'stroke-width':width})
 const text=(x,y,str,color=paper,size=29)=>el('text',{x,y,fill:color,'text-anchor':'middle','font-size':size,'font-weight':750},String(str).replaceAll('&','&amp;').replaceAll('<','&lt;'))
 const mark=(x,y,ok)=>at(x,y,dot(0,0,27,ink,ok?mint:rose)+line(ok?'M-13 0L-4 9L14 -10':'M-10 -10L10 10M-10 10L10 -10',ok?mint:rose,7))
 const trail=(d,c)=>line(d,c,5,{'stroke-dasharray':'12 10',class:'trail'})
 const touch=(key,parts)=>el('g',live?{'data-touch':key,'data-ga-world-object':''}:{},parts)
 const bind=(node,key)=>{
  if(node&&live){node.setAttribute('data-touch',key);node.setAttribute('data-ga-world-object','')}
 }
 const overlay=parts=>svg.insertAdjacentHTML('beforeend',el('g',{'pointer-events':'none'},parts))
 const place=parts=>svg.insertAdjacentHTML('beforeend',parts)
 const burst=(x,y,r,col)=>at(x,y,Array.from({length:10},(_,i)=>line('M0 -'+r+'v-14',col,6,{transform:'rotate('+i*36+')'})).join(''))
 const clue=document.getElementById('clue')
 function guide(msg){
  if(!live||s.action==='hint')return
  // The first lesson already has a tailored goal, confirmation and next cue.
  if(s.i===0&&window.Expedition)return
  clue.textContent=msg+(s.remaining>0?' · 余 '+s.remaining+' 次':'')
 }
 function reading(str){
  overlay(at(360,384,el('rect',{x:-121,y:-30,width:242,height:60,rx:16,fill:ink,stroke:tone,'stroke-width':3})+text(0,10,str,tone,27)))
 }
 if(live)svg.addEventListener('click',event=>{
  const object=event.target.closest('[data-touch]')
  if(!object)return
  event.stopPropagation()
  const key=object.dataset.touch
  const button=document.querySelector('button[data-ga-action="'+key+'"]:enabled')
  if(button)button.click()
 })
  const level=Play.levels[s.i],key=level.key
 const deck=svg.querySelector('[data-span]')
 const scale=Math.min(370/Math.max(level.a,key==='a'?s.n:0),151/Math.max(level.b,key==='b'?s.n:0))
 if(!s.end){
  // Launch the test truck from the west bank. Keep the final blueprints unscaled.
  place(touch('build',at(70,269,line('M-50 -10V-58H13L47 -29V-10Z',ink,6,{fill:gold})+
   line('M5 -50H13L34 -30H5Z',ink,3,{fill:mint})+dot(-28,0,13,ink,paper)+dot(29,0,13,ink,paper)+
   text(-14,-21,'试',ink,25))))
  if(s.i===5){
   place(Play.kits.map((kit,i)=>touch('kit'+i,at(125+i*235,393,
    line('M-91 13L0 -40L91 13Z',s.n===kit[2]?gold:paper,7,{fill:ink})+
    text(0,5,'ABC'[i]+' '+kit[2],s.n===kit[2]?gold:paper,25)))).join(''))
   guide('选一副三角桥架，再点黄车试通行')
  }else{
   bind(deck,'plus')
   const label={a:'跨度',b:'高差',c:'桥长'}[key]
   place(at(246,388,line('M-119 0H119',ink,58)+text(0,10,label+' '+s.n+' 米',gold)))
   // Drag a physical winch along the measuring cable. Each step still uses the
   // original slider and legal +/- actions, including the 1 and 30 metre stops.
   const winch=at(128+292*(s.n-1)/29,106,dot(0,0,23,ink,gold)+dot(0,0,9,gold)+line('M-16 0H16M0 -16V16',paper,4),{'data-winch':'','data-ga-world-object':''})
   place(trail('M128 106H420',ink)+winch)
   const handle=svg.querySelector('[data-winch]')
   handle.style.cssText='touch-action:none;cursor:grab'
   handle.onpointerdown=event=>{
    if(!event.isPrimary||event.button!==0||!live)return
    const inverse=svg.getScreenCTM().inverse(),start=s.n
    const x=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(inverse).x
    const origin=x(event)
    // The SVG is replaced after each input, so retain capture on its parent.
    const parent=svg.parentElement
    parent.setPointerCapture(event.pointerId)
    const move=e=>{
     if(e.pointerId!==event.pointerId||!parent.hasPointerCapture(e.pointerId))return
     const input=document.getElementById('cut')
     if(!input||input.disabled)return
     input.value=String(start+Math.round((x(e)-origin)*29/292))
     input.dispatchEvent(new Event('input',{bubbles:true}))
    }
    const finish=e=>{
     if(e.pointerId!==event.pointerId)return
     parent.removeEventListener('pointermove',move)
     parent.removeEventListener('lostpointercapture',finish)
    }
    parent.addEventListener('pointermove',move)
    parent.addEventListener('lostpointercapture',finish)
   }
   guide(!s.i&&s.n===3?'点桥面延长，或拖金轮调桥长':
    !s.i&&s.n===4?'比较两岸距离，再调桥长，点黄车试通行':'拖金轮调'+label+'，点黄车试通行')
  }
 }else{
  const target=[140+level.a*scale,283-level.b*scale]
  const end=key==='c'?[140+level.a*scale*s.n/level.c,283-level.b*scale*s.n/level.c]:[key==='a'?140+s.n*scale:target[0],key==='b'?283-s.n*scale:target[1]]
  overlay(held?burst(...target,30,mint)+mark(622,63,true):
   trail('M'+target+'L'+end,rose)+dot(...target,20,'none',rose,6)+mark(622,63,false))
 }

 if(s.end){
  svg.querySelectorAll('[data-tool],[data-deploy],[data-deck]').forEach(n=>n.style.pointerEvents='none')
  svg.lastElementChild?.classList.add('reveal')
 }
}

(()=>{
const $=id=>document.getElementById(id), root=document.documentElement, R=Play,V=View
const game=GAKernel(GAME_RULES),api=game.api,slug=document.body.className
let lastAction;let flow='ready',frame,drag=false
const first=slug==='chance'?'sample':'plus'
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
 const bar=slug==='chance'?Math.max(1,s.pick&&s.i>1?R.count(R.levels[s.i][s.pick],R.levels[s.i].event).total:10):slug==='balance'?12:30
 return '<g transform="translate('+x+' 384)"><g class="seal"><rect x="-112" y="-26" rx="25" width="224" height="52" fill="#11162e" stroke="'+(s.end==='fail'?'#ff936f':'#fff0b8')+'" stroke-width="3"/><path transform="translate(-88 0) '+(s.end?'scale(.76)':'translate(-12 -12)')+'" d="'+badge+'" stroke="#fff" fill="none" stroke-width="4" stroke-linecap="round"/><rect x="-59" y="-9" rx="8" width="150" height="18" fill="#515779"/><rect x="-59" y="-9" rx="8" width="'+(s.end?150:Math.round(amount*150/bar))+'" height="18" fill="'+(s.end==='fail'?'#fc8768':s.end?'#8bfadd':'#ffcc78')+'"/></g></g>'
}
function outcome(s){
 if(slug==='bridge'&&s.end==='fail')return '<g transform="translate(75 255)"><path d="M-28 25L-18-17H18L28 25" fill="#462d32"/><rect x="-59" y="-28" rx="7" width="118" height="34" fill="#fb664c" stroke="#491f35" stroke-width="5"/><path d="M-46 2l16-26M-14 2L2-24M18 2L34-24" stroke="#fff4c2" stroke-width="13"/></g>'
 if(slug!=='chance')return ''
 const tray=['A','B'].map((key,i)=>s.n?'<g transform="translate('+(i?531:189)+' 282)">'+s['last'+key].split(' ').map((ball,j)=>'<g transform="translate('+(j?21:-21)+' 0)"><circle r="18" fill="'+(ball==='★'?'#ffcb53':'#78baff')+'" stroke="#172343" stroke-width="3"/><path fill="#263056" d="'+(ball==='★'?'M0-13L3-4H13L5 2L8 12L0 6L-8 12L-5 2L-13-4H-3Z':'M-6 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0')+'"/></g>').join('')+'</g>':'').join('')
 if(!s.end)return tray
 const prize=s.end==='pass'?'<path fill="#ffd554" d="M-43-39H43V-4Q39 24 7 27V42H33V53H-33V42H-7V27Q-39 24-43-4Z"/><path d="M-42-27H-59Q-56 7-36 7M42-27H59Q56 7 36 7" stroke="#ffda76" stroke-width="8" fill="none"/>':'<path d="M-48-25L-24-49H24L48-25V25L24 49H-24L-48 25Z" fill="#fa725e"/><path d="M-29 0H29" stroke="#fff" stroke-width="15"/>'
 return tray+'<g transform="translate('+(s.pick==='A'?189:531)+' 181)"><circle r="72" fill="#18183b" stroke="#fff" stroke-width="4"/>'+prize+'</g>'
}
function paint(s,v){
 $('scene').innerHTML=v.scene.replace('</svg>',outcome(s)+courtGuide(s,lastAction)+'</svg>')
 window.stageAction(lastAction,s);lastAction=null
}
function draw(){
 cancelAnimationFrame(frame)
 const s=game.S,live=api.status()==='playing',id=document.activeElement?.dataset?.gaAction
 if(!live)setFlow('ended')
 else if(flow==='ended')setFlow('playing')
 if(s.drill){
  const q=GAME_RULES.env.observe(s)
  $('title').textContent='连题特训';$('grade').textContent='第 '+q.question+' / '+q.total+' 题';$('steps').innerHTML=''
  $('scene').textContent=q.prompt;$('clue').textContent='得分 '+q.score+'  ·  目标 '+q.target
  $('panel').textContent=q.feedback||'独立判断，选择一个答案。'
  $('feedback').textContent=live?'':q.score>=q.target?'挑战成功':'再试一次'
  $('actions').innerHTML=live?api.legalActions().filter(a=>!a.idle).map(a=>button(a.id,a.label,'primary')).join(''):''
  return
 }
 const done=s.end==='pass',v=V.draw(s,{button,stepper,svg})
 $('title').textContent=api.status()==='won'?'六关全通！':R.levels[s.i].title
 $('grade').textContent=(flow==='ready'?V.subject+'　':'')+(s.i+1)+' / 6'+(s.turn?' · 调节步数 '+s.turn:'')
 $('steps').innerHTML=R.levels.map((_,i)=>'<i class="'+(i<s.i||done&&i===s.i?'past':i===s.i?'now':'')+'"></i>').join('')
 paint(s,v)
 $('clue').innerHTML=flow==='ready'?v.clue:({balance:'左盘留一盒',bridge:s.i===5?'验直角':'接通两岸',chance:s.i>1?'选机，填有利数':'选高概率'})[slug]
 if(s.end)$('clue').textContent=done?'本关通过':live?'再试一次':'本轮结束'
 $('panel').innerHTML=v.panel.replace('每只蓝盒重 x 克，金色数字为克数。','').replace('天平读数 · 克','克').replace('有利结果数 / 全部有序结果','有利 / 总数').replace('每轮抽两球 · 获奖条件','抽两球').replace('工程图 · 单位米','米').replace('选一套三边能组成直角三角形的桥架','选直角桥架')
 const allowed=api.legalActions().map(a=>a.id)
 $('panel').querySelectorAll('button,input').forEach(b=>b.disabled=!!s.end||(b.tagName==='BUTTON'&&!allowed.includes(b.dataset.gaAction)))
 const fb=$('feedback')
 fb.className=done?'good':s.end?'bad':''
 $('think').textContent='提示';const n=s.n,initial=!s.i&&!s.end&&!s.used
 let message=s.msg||''
 if(initial&&slug==='bridge')message=n===3?'加 1 延长桥面':'桥长已调到 '+n+' 米'
 if(initial&&slug==='balance'&&s.mode==='weight')message=n===1?'点加 1，先把砝码调到 3 克。':'已选 '+n+' 克'
 if(initial&&slug==='chance'&&!s.pick)message=!n?'先试抽 10 轮':'已试抽 '+n+' 轮'
 const opened=initial&&(first==='sample'?n>0:n!==(slug==='balance'?1:3))
 if(opened)$('clue').innerHTML={bridge:'比较平方和',balance:'两盘减同量',chance:'比较星球占比'}[slug]
 fb.innerHTML='<span id="guide" data-ga-preview'+(s.end==='fail'?' data-ga-cause="fail"':opened?' data-ga-confirmed="'+first+'"':'')+'></span>'
 $('guide').textContent=message
 if(!s.end)$('clue').innerHTML+=' <b>'+(s.remaining<0?'不限次':'还可试 '+s.remaining+' 次')+'</b>'
 if(!s.end&&slug==='balance'){
  const state={weight:s.mode==='weight',box:s.mode==='box',divide:s.mode==='divide',both:!s.single,left:s.single}
  for(const [id,active] of Object.entries(state))document.querySelector('[data-ga-action="'+id+'"]').setAttribute('aria-pressed',String(active))
 }
 $('actions').innerHTML=s.end?button(done?'next':'retry',done?(s.i===5?'再玩一轮':'下一关'):'重试本关','primary'):v.actions
 if(s.end)$('actions').firstElementChild.dataset.gaUi=done&&s.i===5?'restart':done?'next':'retry'
 const target=document.querySelector('[data-ga-action="'+first+'"]')
 if(initial&&!opened&&target)target.querySelector('span').dataset.gaPrompt=first
 fieldScene(s,flow)
 if(id){
  const focus=document.querySelector('[data-ga-action="'+id+'"]:not(:disabled)')||document.querySelector('#actions button:not(:disabled),#panel button:not(:disabled)')||$('reset')
  focus.focus({preventScroll:true})
 }
}
function refresh(){if(!drag){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}}
function start(){setFlow('playing');draw()}
function reset(){api.reset(1);setFlow('ready');draw();$('start').focus()}
function pause(){if(flow==='playing'){setFlow('paused');$('rest').showModal()}}
function resume(){$('rest').close();setFlow('playing');$('pause').focus()}
document.addEventListener('input',e=>{
 if(e.target.id!=='cut'||flow!=='playing'||game.S.end)return
 const n=Number(e.target.value)
 drag=true
 try{for(let j=0;j<30&&n!==game.S.n;j++)api.step(n>game.S.n?'plus':'minus')}finally{drag=false}
 cancelAnimationFrame(frame)
 paint(game.S,V.draw(game.S,{button,stepper,svg}))
 fieldScene(game.S,flow)
 document.querySelector('.qty').textContent=game.S.n+' 米'
 $('grade').textContent=(game.S.i+1)+' / 6 · 调节步数 '+game.S.turn
 $('guide').textContent='已调到 '+game.S.n+' 米。'
 $('panel').querySelectorAll('button').forEach(b=>b.disabled=!api.legalActions().some(a=>a.id===b.dataset.gaAction))
})
document.addEventListener('change',e=>{if(e.target.id==='cut'){draw();$('cut')?.focus({preventScroll:true})}})
// Show what is being pressed before release. Cancelled touches never commit an action.
let held,releaseTimer
function release(){clearTimeout(releaseTimer);if(held){held.removeAttribute('style');held=null}}
document.addEventListener('pointerdown',e=>{
 const btn=e.target.closest('button[data-ga-action]:enabled')
 if(!btn||flow!=='playing'||!e.isPrimary)return
 release()
 held=document.querySelector('#scene .seal rect')
 if(held){held.style.fill='#0d8063';held.style.stroke='#bcfff0'}
})
window.addEventListener('pointerup',()=>{if(held)releaseTimer=setTimeout(release,240)})
for(const ev of ['pointercancel','blur'])window.addEventListener(ev,release)
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-ga-action]')
 if(!b||b.disabled)return
 release()
 const id=b.dataset.gaAction
 if(flow==='ended'){
  const i=id==='retry'?game.S.i:0
  api.reset(1);if(i)api.restore({...game.S,...R.init(i)})
  setFlow('playing')
 }else if(flow==='playing')api.step(id)
 else return
 draw()
 if(id==='wait'){$('think').textContent='提示';$('guide').textContent=game.S.msg||V.draw(game.S,{button,stepper,svg}).tip}
})
document.getElementById('scene').addEventListener('click',e=>{
 const tool=e.target.closest('[data-deck]')
 if(tool&&flow==='playing'&&!game.S.end)document.querySelector('button[data-ga-action="'+tool.dataset.deck+'"]:enabled')?.click()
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
game.on((event,a)=>{lastAction=event==='step'?a:null;refresh()})
window.__GA__=api
api.reset(1);setFlow('ready');draw()
})()

window.__GA__.structureWitness=()=>({routes:[{seed:1,actions:["plus", "plus", "build", "next", "build", "retry", "build", "retry", "build"]}]})
