// Render only from rule state, including after restart, replay and hint requests.

// All three stamps are identical across rounds. Their preparation never reads
// the estimate, rules or verdict. The vector receipt remains the text source
// and fallback. Keep the chart out of these small composited layers.
const receiptStamps=new WeakMap()
function prepareStamps(layer){
 const stamps=new Map()
 for(const [caption,color] of [['松开送出','#ffd26b'],['调查送达','#7cf6d7'],['调查退回','#ff847c']]){
  const stamp=document.createElement('canvas')
  const scale=Math.max(2,Math.ceil(devicePixelRatio))
  stamp.width=288*scale
  stamp.height=72*scale
  stamp.className='receipt-stamp'
  stamp.setAttribute('aria-hidden','true')
  const ctx=stamp.getContext('2d')
  if(!ctx||!ctx.roundRect)return
  ctx.scale(scale,scale)
  ctx.beginPath()
  ctx.roundRect(23,6,242,60,16)
  ctx.fillStyle=color
  ctx.fill()
  ctx.strokeStyle=ctx.fillStyle='#10233e'
  ctx.lineWidth=3
  ctx.stroke()
  ctx.textAlign='center'
  ctx.font='750 27px "PingFang SC",system-ui,sans-serif'
  ctx.fillText(caption,144,46)
  stamps.set(caption,stamp)
 }
 layer.after(...stamps.values())
 receiptStamps.set(layer,stamps)
}
function showStamp(layer,caption){
 const stamps=receiptStamps.get(layer)
 if(!stamps)return
 const active=stamps.get(caption)
 if(active===stamps.active)return
 if(stamps.active)stamps.active.style.opacity='0'
 if(active)active.style.opacity='1'
 if(Boolean(active)!==Boolean(stamps.active)){
  layer.style.opacity=active?'0':'1'
  layer.firstElementChild.style.display=active?'none':''
 }
 stamps.active=active
}
function writeReceipt(layer,caption,color,preview=false){
 showStamp(layer,caption)
 const paper=layer.querySelector('rect'),label=layer.querySelector('text')
 const outcome=caption==='调查送达'||caption==='调查退回'
 const fill=preview?'#ffd26b':outcome?color:'#10233e'
 if(outcome)color='#10233e'
 if(paper.getAttribute('fill')!==fill)paper.setAttribute('fill',fill)
 if(paper.getAttribute('stroke')!==color)paper.setAttribute('stroke',color)
 if(label.getAttribute('fill')!==color)label.setAttribute('fill',color)
 if(label.textContent!==caption)label.textContent=caption
}
function fieldScene(s,flow,pressed,release){
 const svg=document.querySelector('#scene>svg .chart')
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
  const layer=svg.closest('#scene').querySelector('.slip')
  const markup=at(360,384,el('rect',{x:-121,y:-30,width:242,height:60,rx:16,fill:ink,stroke:tone,'stroke-width':3})+text(0,10,str,tone,27))
  if(!layer)overlay(markup)
  else if(!layer.firstElementChild){
   layer.innerHTML=markup
   prepareStamps(layer)
   if(s.end)writeReceipt(layer,str,tone)
  }
  else writeReceipt(layer,str,tone)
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
 // Keep the sample fixed. The flag and survey boat follow the estimate.
 if(live){
  const {n}=Expedition.view(l,v)
  const village=svg.querySelector('[data-tool="0"]')
  const ship=svg.querySelector('.field[data-deploy]')
  const rows=Math.ceil(n/10)
  village.insertAdjacentHTML('afterbegin',el('rect',{x:80,y:120,width:316,height:30*rows+12,rx:12,fill:ink,'fill-opacity':.28,stroke:paper,'stroke-width':3,'stroke-dasharray':'9 6'}))
  if(rows>2)village.setAttribute('transform','translate(0 17) scale(1 .84)')
  const next=l.dials[0][1][(s.pos[0]+1)%l.dials[0][1].length]
  if(rows===1){
   village.insertAdjacentHTML('beforeend',at(234,209,
    line('M-133 0H145',ink,38)+text(6,10,'点房屋 → '+next+'户',paper,31)))
  }
  const flagX=83+300*v[0]/l.N
  overlay(at(flagX,84,line('M0 14V-16',ink,6)+line('M0 -16h35l-10 9 10 9H0Z',ink,2,{fill:gold})))
  ship.insertAdjacentHTML('afterbegin',el('rect',{x:355,y:253,width:161,height:86,fill:'transparent'}))
 // The loaded boat itself is the keyboard, mouse and touch target.
 const fee='花 '+n+' 枚'
 svg.ownerSVGElement.setAttribute('role','group')
 ship.setAttribute('role','button')
 ship.setAttribute('tabindex','0')
 ship.setAttribute('aria-label','调查船，点船送出，提交调查，'+fee+(s.remaining>0?'，余 '+s.remaining+' 次':''))
 ship.setAttribute('aria-describedby','guide')
 ship.dataset.gaAction='go'
 const activate=()=>ship.dispatchEvent(new MouseEvent('click',{bubbles:true}))
 ship.addEventListener('keydown',event=>{
  if(!['Enter',' '].includes(event.key)||event.repeat)return
  event.preventDefault()
  activate()
 })
 // Keep normal keyboard, mouse and assistive clicks. For a single tap,
 // consume the compatibility click only when we own this touch sequence.
 // The fixed label mirrors the boat. Keep one accessible control and
 // one focus stop, with both the action and its cost in the boat's name.
 const sign=at(624,314,line('M-55 0H55',ink,48)+text(0,10,'点船送出',gold,30),
  {'data-ga-preview':'','data-ga-impact':'high'})
 const plate=el('rect',{x:544,y:286,width:160,height:120,rx:16,fill:ink,stroke:gold,'stroke-width':3})
 place(el('g',{'data-send-label':'','aria-hidden':'true'},plate+sign+
  at(624,371,text(0,10,fee,n>l.n?rose:paper,30))))
 const label=svg.querySelector('[data-send-label]')
 label.addEventListener('click',activate)
 for(const surface of [ship,label]){
 let finger=null
 surface.addEventListener('touchstart',event=>{
  finger=event.touches.length===1?event.touches[0].identifier:null
 },{passive:true})
 surface.addEventListener('touchcancel',()=>{finger=null},{passive:true})
 surface.addEventListener('touchend',event=>{
  const id=finger
  finger=null
  if(id===null||!event.cancelable)return
  const point=Array.from(event.changedTouches).find(t=>t.identifier===id)
  if(!point)return
  event.preventDefault()
  if(event.touches.length||!pressed()||
     !surface.contains(document.elementFromPoint(point.clientX,point.clientY))){
   release()
   return
  }
  activate()
 },{passive:false})
 }
  // Projected survey forms travel on the boat. Never alter the observed sample.
 const count=v[0],folders=Math.ceil(count/10)
 const boat=ship.querySelector('g')
 const cols=l.N<=200?4:6,w=114/cols,h=cols===4?25:14
 boat.querySelectorAll('rect').forEach(node=>node.remove())
 const cargo=Array.from({length:folders},(_,i)=>{
  const x=-61+(i%cols)*w,y=-13-Math.floor(i/cols)*h
  const width=Math.min(10,count-10*i)*(w-2)/10
  return at(x,y,line('M0 0v-'+(h-2)+'h'+width+'V0Z',ink,2,{fill:i%2?paper:mint})+
   line('M3 -'+(h-6)+'h'+Math.max(1,width-6),ink,2))
 }).join('')
 boat.insertAdjacentHTML('beforeend',cargo)
 const offset=24*count/l.N
 boat.setAttribute('transform','translate(437 '+(298+offset)+')')
 
 if(s.action!=='hint')clue.textContent+=' · 船载估计表，每包10户'+(count%10?'，半包5户':'')
 }
 const ratio=v[1]??100*v[0]/l.N
 const angle=ratio*Math.PI/50-Math.PI/2
 overlay(line('M554 183m'+(54*Math.cos(angle))+' '+(54*Math.sin(angle))+'l'+(36*Math.cos(angle))+' '+(36*Math.sin(angle)),paper,5))
 // Move the survey vessel between the smallest and largest estimate buoys.
 // Keep the observed houses fixed. The wake belongs to the vessel, not the sample.
  const choices=l.dials[0][1],lo=Math.min(...choices),hi=Math.max(...choices)
  const left=v.length>2?308:95,right=449
  const stops=choices.map(c=>dot(left+(right-left)*(c-lo)/(hi-lo),342,5,c===v[0]?gold:paper,ink,2)).join('')
  const mooring=el('g',{'pointer-events':'none','data-mooring':v[0]},
    line('M'+left+' 342H'+right,ink,4)+stops)
 if(s.end)overlay(mooring)
 if(live){
  const vessel=svg.querySelector('.field[data-deploy]')
  const deck=vessel.querySelector('g')
  const berth=left+(right-left)*(v[0]-lo)/(hi-lo)
  const depth=311+8*v[0]/l.N
  const hitBox=vessel.querySelector('rect')
  hitBox.setAttribute('x',berth-78)
  hitBox.setAttribute('y',depth-65)
  hitBox.setAttribute('height',102)
  deck.setAttribute('transform','translate('+berth+' '+depth+')')
  deck.setAttribute('data-survey-vessel','')
  deck.insertAdjacentHTML('beforeend',el('text',{x:0,y:14,fill:ink,
    'text-anchor':'middle','font-size':29,'font-weight':800,
    'data-ga-preview':'','data-ga-impact':'high'},'提交调查'))
  vessel.insertAdjacentHTML('beforebegin',mooring+el('g',{'pointer-events':'none'},
    line('M'+(berth-65)+' '+(depth+14)+'q-15 7 -30 0',mint,4)))
 }
 // A skiff marks the boundary of the highlighted fraction of the lagoon.
 if(v.length>1){
  const x=554+71*Math.cos(angle),y=183+71*Math.sin(angle)
  const skiff=at(x,y,line('M-20 -3H20L11 9H-10Z',ink,3,{fill:mint})+
   line('M-2 -4V-24L14 -10H-2Z',ink,3,{fill:rose}),{'data-skiff':''})
  overlay(skiff)
 }
 reading(s.end?(held?'调查送达':'调查退回'):'估计 '+v[0]+'/'+l.N+'户')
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
// A confirmed order gets a receipt immediately. Keep the clickable scene
// inert until the next paint has replaced it with the full result.
function acknowledgeDelivery(){
 // Both modes commit the receipt before rebuilding the chart. The
 // receipt is static. Reduced motion still disables the chart animations.
 const end=game.S.end
 const chart=$('scene').firstElementChild
 const slip=$('scene').querySelector('.slip')
 if(!end||!slip?.querySelector('text')||!chart)return false
 const ok=end==='pass'
 const hue=ok?'#7cf6d7':'#ff847c'
 const message=slip.querySelector('text')
 writeReceipt(slip,ok?'调查送达':'调查退回',hue)
 $('panel').inert=true
 const ship=chart.querySelector('[data-deploy]')
 if(ship){
  ship.removeAttribute('data-ga-action')
  ship.setAttribute('role','img')
  ship.setAttribute('aria-label',message.textContent)
  ship.setAttribute('aria-disabled','true')
  ship.setAttribute('tabindex','-1')
 }
 cancelAnimationFrame(frame)
 frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(draw)})
 return true
}
function draw(){
 if(pendingReceipt)release()
 cancelAnimationFrame(frame)
 $('panel').inert=false
 const s=game.S,live=api.status()==='playing',focusId=document.activeElement?.dataset?.gaAction||(document.activeElement?.hasAttribute('data-deploy')?'go':null)
 if(!live)flowTo('ended')
 else if(flow==='ended')flowTo('playing')
 if(s.drill){training(s,live);return}
 const l=T.level(s),v=T.selected(s),done=s.end==='pass'
 const first=s.i===0&&!s.action,acted=s.i===0&&s.action==='x'&&s.pos[0]===1
 $('title').textContent=api.status()==='won'?'六关全通！':l.title
 $('grade').textContent=(s.i+1)+' / 6'+(' · 估计 '+T.values(T.level(s),s.pos)[0]+' 户')
 $('steps').innerHTML=P.levels.map((_,i)=>'<i class="'+(i<s.i||done&&i===s.i?'past':i===s.i?'now':'')+'"></i>').join('')
 paintChart($('scene'),s,lastAction)
 stageAction(lastAction,s);lastAction=null
 $('clue').textContent=s.end?(done?'本关通过':live?(s.remaining>0?'余 '+s.remaining+' 次':'可重试'):'本轮结束'):acted?P.then:P.goal
 if(!s.end&&s.action&&s.action!=='hint'&&!acted)$('clue').textContent+=' · 核对后'+P.then
 let count=s.remaining>0?'余 '+s.remaining+' 次':'可重试'
 if(!s.end)$('panel').innerHTML='<div class="brief">'+esc(l.brief)+'</div><div class="dials">'+l.dials.map(([name,opts,unit],i)=>
  dialControl(l,v,s,i,first&&i===0)).join('')+'</div>'
 $('feedback').className=done?'good':s.end?'bad':''
 $('feedback').innerHTML='<span id="guide" data-ga-preview'+(s.end==='fail'?' data-ga-cause="fail"':acted?' data-ga-confirmed="x"':'')+'></span>'
 const info=s.action==='hint'?l.hint:first?P.open:acted?P.confirm:P.preview?.(l,v,s)||'再点切换 · '+count
 $('guide').textContent=s.end?s.msg:info.replace('点岛下方的户数按钮选估计值','点岛上房屋调估计户数').replace('，点下方数字直选','').replace('点下方数字选户数','点房屋调户数').replace('数字选户数','房屋调户数')
 $('actions').innerHTML=s.end?button(done?'next':'retry',done?(s.i===5?'再玩一轮':'下一关'):live?(s.i<2?'复位重试':'保留设置重试'):'从头再来','primary'):''
 if(s.end){
  $('actions').firstElementChild.dataset.gaUi=done&&s.i===5||!live?'restart':done?'next':'retry'
  $('panel').innerHTML=''
 }
 fieldScene(s,flow,()=>Boolean(pendingReceipt),release)
 if(focusId){
  const focus=document.querySelector('[data-ga-action="'+focusId+'"]:not(:disabled)')||document.querySelector('#panel button,#actions button')||$('reset')
  focus.focus({preventScroll:true})
 }
}
function start(){flowTo('playing');document.dispatchEvent(new Event('voyagestart'));draw()}
function reset(){release();api.reset(1);flowTo('ready');draw();$('start').focus()}
function pause(){if(flow==='playing'){release();flowTo('paused');$('rest').showModal()}}
function resume(){$('rest').close();flowTo('playing');$('pause').focus()}
// Highlight the transfer slip on press. Only a confirmed click changes the estimate.
const control='button[data-ga-action]:enabled,[data-tool],[data-deploy],[data-send-label]'
let pendingReceipt=null
function release(){
 if(pendingReceipt){
  const {slip,caption,color}=pendingReceipt
  if(slip.isConnected&&!game.S.end)writeReceipt(slip,caption,color)
  pendingReceipt=null
 }
 $('feedback').classList.remove('holding')
 clearTimeout(releaseTimer)
 if(held!=null)$('scene').classList.toggle('pressed',held)
 held=null
}
document.addEventListener('pointerdown',e=>{
 if(e.isPrimary===false||e.button!==0)return
 release()
 if(flow!=='playing'||!e.target.closest(control))return
 held=$('scene').classList.contains('pressed')
 const vessel=e.target.closest('[data-deploy][data-ga-action="go"],[data-send-label]')
 if(vessel&&!game.S.end){
  const slip=$('scene').querySelector('.slip'),label=slip.querySelector('text')
  pendingReceipt={slip,caption:label.textContent,color:label.getAttribute('fill')}
  writeReceipt(slip,'松开送出','#10233e',true)
  return
 }
 $('feedback').classList.add('holding')
 $('scene').classList.toggle('pressed',!held)
},{capture:true,passive:true})
window.addEventListener('pointerup',e=>{
 if(held==null||e.isPrimary===false)return
 if(!e.target.closest(control))release()
 else releaseTimer=setTimeout(release,250)
})
for(const ev of ['pointercancel','touchcancel','blur'])window.addEventListener(ev,release)
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-ga-action]'),o=e.target.closest('[data-tool],[data-deploy]')
 if(!b&&!o||b?.disabled||o&&(flow!=='playing'||game.S.end))return
 clearTimeout(releaseTimer)
 if(pendingReceipt){
  if(o?.dataset.deploy)pendingReceipt=null
  else release()
 }
 if(held==null&&!o?.dataset.deploy)$('scene').classList.toggle('pressed')
 $('feedback').classList.remove('holding')
 held=null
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
 if(id==='go' && acknowledgeDelivery())return
 const house=e.target.closest('[data-house]')?.dataset.house
 draw()
 if(house!==undefined){
  const ring=$('scene').querySelector('[data-house="'+house+'"] .tapRing')
  if(ring){
   clearTimeout(ring.fade)
   ring.setAttribute('visibility','visible')
   ring.fade=setTimeout(()=>ring.setAttribute('visibility','hidden'),650)
  }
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
