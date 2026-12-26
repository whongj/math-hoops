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
  const l=Trip.level(s),v=Trip.selected(s)
 // A sampled village stays put. The flags track the projection, not the sample.
 const tip=87+300*v[0]/l.N
 overlay(line('M'+tip+' 96v-26',paper,4)+line('M'+tip+' 71h20l-9 8h-11',gold,5))
 const ratio=v[1]??100*v[0]/l.N
 const angle=ratio*Math.PI/50-Math.PI/2
 overlay(line('M554 183m'+(54*Math.cos(angle))+' '+(54*Math.sin(angle))+'l'+(36*Math.cos(angle))+' '+(36*Math.sin(angle)),paper,5))
 reading(s.end?(held?'调查送达':'调查退回'):'全岛 '+l.N+' 户')
 guide('点房屋调户数'+(v.length>1?'，点扇区调占比':'')+(v.length>2?'，左下换样本':'')+'，点船送出')
 if(s.end){
  const boat=at(425,313,line('M-46 -8H45L27 16H-28Z',ink,4,{fill:held?mint:rose})+
   line('M0 -10V-55L35 -24H0',paper,4,{fill:gold}))
  overlay(boat+trail('M466 319Q494 331 521 321',tone)+mark(637,55,held))
  if(held)overlay(burst(552,306,36,mint))
  else overlay(line('M510 287l88 42M510 329l88-42',rose,8))
 }

 if(s.end){
  svg.querySelectorAll('[data-tool],[data-deploy],[data-deck]').forEach(n=>n.style.pointerEvents='none')
  svg.lastElementChild?.classList.add('reveal')
 }
}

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
 $('guide').textContent=s.end?s.msg:info.replace('点岛下方的户数按钮选估计值','点岛上房屋调估计户数').replace('，点下方数字直选','').replace('点下方数字选户数','点房屋调户数').replace('数字选户数','房屋调户数')
 $('actions').innerHTML=s.end?button(done?'next':'retry',done?(s.i===5?'再玩一轮':'下一关'):live?(s.i<2?'复位重试':'保留设置重试'):'从头再来','primary'):button('go',P.go+(s.remaining>0?' · '+count:''),'secondary')
 if(s.end){
  $('actions').firstElementChild.dataset.gaUi=done&&s.i===5||!live?'restart':done?'next':'retry'
  $('panel').innerHTML=''
 }
 fieldScene(s,flow)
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
 release();held=document.querySelector('#scene .field')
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
