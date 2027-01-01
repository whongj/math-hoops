;(()=>{
 'use strict'
 const $=id=>document.getElementById(id)
 const rules=window.GAME_RULES
 const kernel=window.sorterKernel(), api=kernel.api
 const root=document.documentElement
 const params=new URLSearchParams(location.search)
 const difficulty=params.get('difficulty')
 if(/^[012]$/.test(difficulty)){
  const full=params.get('practice')==='full'
  const rank=['初级','中级','高级'][difficulty]
  const name=rank+(full?'整批分拣':'分步训练')
  const seed=(Number(params.get('seed'))>>>0)||100000
  const next=seed>=100000&&seed<100255?seed+1:100000
  $('practice-bar').hidden=false
  $('new-set').href='?'+(full?'practice=full&':'')+'difficulty='+difficulty+'&seed='+next
  $('modes').querySelector('nav:'+(full?'last':'first')+'-of-type a:nth-child('+(Number(difficulty)+1)+')').setAttribute('aria-current','page')
  $('welcome').textContent=name
  document.querySelector('h1 small').textContent=name
  if(!full){
   const topic=['奇偶','奇偶、质合','奇偶、质合、能否被 2、3、5 整除'][difficulty]
   $('how').textContent='依次判断'+topic+'。点筐作答，答对自动到下一问，答错留在原题。累计三错退件。'
   $('intro').textContent=$('how').textContent
  }
  const note=document.createElement('p')
  note.textContent='练习不计入学习档案。'
  $('intro').append(note)
 }
 for(const button of document.querySelectorAll('.pick-mode'))button.onclick=()=>$('modes').showModal()
 $('modes-close').onclick=()=>$('modes').close()
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const colors=['#f5a758','#61cec2','#b0c9f9','#8fdbaa','#f2bcbe','#ffcd66','#ffcd66','#ffcd66']
 const range=(n,paint)=>Array.from({length:n},(_,i)=>paint(i)).join('')
 const paths={
  pause:'M5 3H10V21H5ZM14 3H19V21H14Z',
  start:'M5 3L21 12L5 21Z',
  reset:'M2 3V12H11L7 8A6 6 0 1 1 6 14H2A10 10 0 1 0 5 5Z',
  wait:'M4 2H20V6L14 12L20 18V22H4V18L10 12L4 6ZM8 5L12 9L16 5Z',
  hint:'M7 15C-1 -2 25 -2 17 15L15 17H9ZM9 19H15V22H9Z',
  next:'M2 9H12V3L23 12L12 21V15H2Z'
 }
 function icon(key){
  return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[key]+'" fill="currentColor"/></svg>'
 }
 for(const b of document.querySelectorAll('[data-ga-ui]')){
  const key=b.dataset.gaUi
  b.insertAdjacentHTML('afterbegin',icon(key==='resume'?'start':key))
 }
 // Leave the full desk bitmap untouched while two narrow conveyor
 // surfaces carry the airmail chevrons in opposite directions.
 const canvas=$('depot'),ctx=canvas.getContext('2d')
 const bands=['#ce4436','#258e9b'].map((colour,i)=>{
  const strip=document.createElement('canvas')
  strip.style.cssText='position:absolute;left:0;width:100%;height:10px;'+(i?'bottom':'top')+':0'
  return {strip,brush:strip.getContext('2d',{alpha:false}),colour,stock:document.createElement('canvas')}
 })
 $('belts').replaceChildren(...bands.map(b=>b.strip))
 let belt=0
 function alignBelts(){
  // A fresh batch enters at the seam. Never inherit a partial turn from
  // the opening screen, a restored session or a previous delivery.
  clearTimeout(beltClock)
  belt=0
  paintBands()
 }
 // Cut the tape once at the actual display density. Advancing a belt
 // only copies its visible portion; the desk and the other tape stay intact.
 function reel({strip,colour,stock},width,d){
  strip.width=width;strip.height=Math.ceil(10*d)
  stock.width=width+Math.ceil(36*d)
  stock.height=strip.height
  const ink=stock.getContext('2d',{alpha:false})
  ink.setTransform(d,0,0,stock.height/10,0,0)
  ink.fillStyle='#fff2c2';ink.fillRect(0,0,stock.width/d,10)
  ink.fillStyle=colour
  ink.beginPath()
  for(let x=-36;x<stock.width/d+12;x+=36){
   ink.moveTo(x+4,0);ink.lineTo(x+23,0)
   ink.lineTo(x+15,10);ink.lineTo(x-4,10)
   ink.closePath()
  }
  ink.fill()
 }
 function paintBands(){
  for(const [i,{stock,brush}] of bands.entries()){
   const offset=i?belt:(36-belt)%36
   brush.drawImage(stock,-Math.round(offset*devicePixelRatio),0)
  }
 }
 function depot(){
  const width=canvas.clientWidth,height=canvas.clientHeight,d=devicePixelRatio
  const w=Math.round(width*d),h=Math.round(height*d)
  if(canvas.width===w&&canvas.height===h&&bands[0].strip.width===w)return
  for(const band of bands)reel(band,w,d)
  paintBands()
  canvas.width=w;canvas.height=h
  ctx.setTransform(d,0,0,d,0,0)
  const lamp=ctx.createRadialGradient(width*.23,height*.45,0,width*.23,height*.45,width*.9)
  lamp.addColorStop(0,'#206b69');lamp.addColorStop(.58,'#124b56');lamp.addColorStop(1,'#0a3140')
  ctx.fillStyle=lamp;ctx.fillRect(0,0,width,height)
  for(let x=0;x<width;x+=64){
   ctx.fillStyle='#112f4933';ctx.fillRect(x,0,3,height)
   ctx.fillStyle='#fff2c211';ctx.fillRect(x+3,0,2,height)
  }
  ctx.strokeStyle='#a2ffe020';ctx.lineWidth=2;ctx.setLineDash([8,8])
  ctx.beginPath();ctx.ellipse(width*.28,height*.54,width*.36,height*.38,-.22,0,2*Math.PI);ctx.stroke()
  ctx.setLineDash([])
  for(const x of [4,width-5]){
   ctx.fillStyle='#6c492d';ctx.fillRect(x-4,0,9,height)
   ctx.fillStyle='#ffcf61';ctx.fillRect(x-1,0,2,height)
   for(let y=24;y<height;y+=73){
    ctx.beginPath();ctx.arc(x,y,3,0,2*Math.PI);ctx.fill()
   }
  }
 }
 new ResizeObserver(depot).observe(canvas.parentElement)
 depot()
 // The flight and the stamp have different durations. A settled seal is
 // not re-painted while the courier finishes the delivery.
 let clock,beltClock,elapsed=0,sign=1,tilt=0,stampX=230,stampY=70,style='idle'
 let closingScene=false
 // Keep the same courier in both pictures. The flight SVG references
 // this drawing, so the face on the outbound and returning bird matches.
 // Keep the perch still and move three independent sheets instead of
 // rerasterizing the whole illustration on each hop. The original #bird
 // remains the in-flow sizing reference, with the actual courier inside.
 const bird=$('bird')
 const fraction=(n,size)=>(100*n/size)+'%'
 function sheet(art){
  const svg=document.createElementNS(bird.namespaceURI,'svg')
  svg.setAttribute('viewBox','0 0 340 142')
  svg.setAttribute('aria-hidden','true')
  svg.style.cssText='position:absolute;top:0;left:0;width:100%;height:auto;overflow:visible;pointer-events:none'
  svg.append(art)
  return svg
 }
 function layer(svg,x,y){
  svg.style.willChange='transform'
  svg.style.transformOrigin=fraction(x,340)+' '+fraction(y,142)
  return (dx,dy,rotation)=>{
   svg.style.transform='translate('+fraction(dx,340)+','+fraction(dy,142)+') rotate('+rotation+'deg)'
  }
 }
 const perch=sheet(bird.firstElementChild)
 const envelopeLayer=sheet($('mail'))
 const sealLayer=sheet($('stamp'))
 // Anchor the stamp to its landing point on a delivered letter.
 sealLayer.firstElementChild.setAttribute('transform','translate(232 73)')
 bird.before(perch)
 bird.after(envelopeLayer,sealLayer)
 const hopBird=layer(bird,68,78)
 const liftMail=layer(envelopeLayer,232,70)
 const pressSeal=layer(sealLayer,232,73)
 const courier=$('courier')
 const eyes=courier.querySelector('path[stroke-width="8"]')
 const gaze={
  idle:'M62 59v3M89 57v3',work:'M65 60v3M92 58v3',
  react:'M59 55v4M86 53v4',celebrate:'M56 61q5 -9 11 0M84 59q5 -9 11 0',
  fail:'M57 55l9 6M94 53l-9 6'
 }
 let reaction={state:'idle',revision:0,action:null}
 function look(move,mode){
  const state=mode==='sent'?'celebrate':mode==='returned'?'fail':
   !move?'idle':move.startsWith('bin')?'work':'react'
  if(state!==reaction.state){
   eyes.setAttribute('d',gaze[state])
   eyes.setAttribute('stroke-width',state==='celebrate'||state==='fail'?'5':'8')
  }
  reaction={state,revision:reaction.revision+Number(Boolean(move)),action:move}
 }
 window.__GA_LIFE__=()=>{
  const bird=courier.getBoundingClientRect()
  if(!bird.width||!bird.height)return {actors:[]}
  const world=canvas.parentElement.getBoundingClientRect()
  return {actors:[{id:'postbird',role:'npc',...reaction,
   x:bird.left+bird.width/2-world.left,y:bird.top-world.top,height:bird.height}]}
 }
 function pose(t){
  const pulse=t===1?0:Math.sin(t*Math.PI)
  const hop=sign*pulse
  hopBird(0,-8*pulse,8*hop)
  liftMail((style==='sent'?14:-4)*pulse,-10*hop,tilt+3*hop)
  // Move the stamp toward the middle of the envelope as it rises. Keep
  // the die at a fixed scale so its edges stay sharp after repeated hits.
  pressSeal((stampX-232)*(1-.18*pulse),stampY-73-28*pulse,0)
 }
 function stopped(){
  return reduce.matches||document.hidden||root.dataset.gaState==='paused'
 }
 function roll(){
  if(stopped())return
  belt=(belt+3)%36
  paintBands()
  beltClock=setTimeout(roll,100)
 }
 function tick(){
  if(stopped())return
  elapsed+=32
  if(transfer){
   const {node,dx,dy}=transfer
   const f=Math.min(1,elapsed/420)
   node.style.transform='translate('+dx*f+'px,'+(dy*f-42*Math.sin(Math.PI*f))+'px) rotate('+(-14*f)+'deg)'
   if(f===1){node.remove();transfer=null}
  }
  if(closingScene)flight(Math.min(1,elapsed/980))
  else pose(Math.min(1,elapsed/600))
  if(elapsed<(closingScene?980:600))clock=setTimeout(tick,32)
 }
 function motion(){
  clearTimeout(clock)
  clearTimeout(beltClock)
  if(reduce.matches){
   if(belt)alignBelts()
   // Freeze the visible seal in place. Finish transporting the letters,
   // without resuming a previous gesture when motion is enabled again.
   if(transfer){transfer.node.remove();transfer=null}
   if(closingScene&&elapsed<980)flight(1)
   elapsed=1000
  }
  if(stopped())return
  beltClock=setTimeout(roll,100)
  if(elapsed<(closingScene?980:600))clock=setTimeout(tick,32)
 }
 reduce.addEventListener('change',motion)
 document.addEventListener('visibilitychange',motion)
 const yes='<path d="M-15 0L-5 11L15 -12" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
 const no='<path d="M-12 -12L12 12M-12 12L12 -12" stroke="#fff" stroke-width="8" stroke-linecap="round"/>'
 // Each address has its own stationery and insignia, visible on the desk,
 // on the sorting slips in the baskets, and on the mail at the counter.
 const inks=['#ad3e4c','#186c58','#3852a2','#773e88']
 const symbols=[
  'M0 13C-25 -4 -9 -20 0 -8C9 -20 25 -4 0 13',
  'M-12 11Q-14 -11 13 -13Q16 15 -12 11M-10 10L7 -6',
  'M0 -15L5 -5L15 -4L8 4L10 14L0 9L-10 14L-8 4L-15 -4L-5 -5Z',
  'M5 -14A15 15 0 1 0 14 7Q-4 9 5 -14'
 ]
 function address(i,x,y,size){
  return '<g transform="translate('+x+' '+y+') scale('+size+')"><circle r="18" fill="'+inks[i]+'" stroke="#fff2c2" stroke-width="2"/><path d="'+symbols[i]+'" fill="#fff2c2" stroke="'+inks[i]+'" stroke-width="1.5"/></g>'
 }
 // Use the rules' tally on placed stamps only. These marks are a view
 // of the current state, never an extra attempt or a grading action.
 function marked(state){
  const review=state.tags.map((row,k)=>state.drill?[]:row.filter(j=>
   rules.tally({cards:[state.cards[k]],tags:[[j]]}).review>0))
  return {...state,review}
 }
 const bang='<path d="M0 -10V2M0 11V12" stroke="white" stroke-width="6" stroke-linecap="round"/>'
 function caution(x,y,size){
  return '<g class="caution" transform="translate('+x+' '+y+') scale('+size+')"><path d="M0 -26L24 18H-24Z" fill="#a21727" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>'+bang+'</g>'
 }
 function sortingSlip(i,x,y,size,warning=false){
  return '<g transform="translate('+x+' '+y+') scale('+size+')"><rect x="-23" y="-15" width="46" height="31" rx="3" fill="#fff2c2" stroke="'+inks[i]+'" stroke-width="3"/><path d="M-21 -13L0 4L21 -13" fill="none" stroke="'+inks[i]+'" stroke-width="2"/>'+address(i,0,1,.68)+(warning?caution(15,-5,.44):'')+'</g>'
 }
 let transfer=null
 function moveSlip(s,id){
  if(reduce.matches||s.drill||!id||!/^(bin|card)/.test(id)){
   if(transfer){transfer.node.remove();transfer=null}
   return
  }
  const bin=id.startsWith('bin')
  let from=pieces.get('card'+s.k).picture, to=bin?pieces.get(id).picture:$('mail')
  if(bin&&!s.tags[s.k].includes(+id.slice(3)))[from,to]=[to,from]
  const a=from.getBoundingClientRect(), b=to.getBoundingClientRect()
  const node=transfer?.node||document.createElement('div')
  node.id='flying-slip'
  node.style.transform='none'
  node.setAttribute('aria-hidden','true')
  node.innerHTML='<svg viewBox="-26 -18 52 36">'+sortingSlip(s.k,0,0,1,bin?s.review[s.k].includes(+id.slice(3)):s.review[s.k].length)+'</svg>'
  node.style.left=a.x+a.width/2+'px';node.style.top=a.y+a.height/2+'px'
  if(!node.isConnected)document.body.append(node)
  transfer={node,dx:b.x+b.width/2-a.x-a.width/2,dy:b.y+b.height/2-a.y-a.height/2}
 }
 const mailbox='<path d="M34 43H54V104H34Z" fill="#754238"/><path d="M4 68V23Q4 2 25 2H69Q88 2 88 23V68Z" fill="#ce4436" stroke="#572f29" stroke-width="4"/><path d="M15 27H76" stroke="#112f49" stroke-width="13" stroke-linecap="round"/><path d="M20 50H69" stroke="#ffc752" stroke-width="6"/>'
 function delivery(s,closing){
  $('route').toggleAttribute('hidden',!closing)
  if(!closing)return
  const sent=s.passed
  $('route').setAttribute('aria-label',sent?'信鸽飞到小屋，信件送入邮筒':'信件被拦退回分拣筐，信鸽带信返航')
  $('destination').innerHTML='<g transform="translate(376 102)">'+mailbox+'</g>'+
   (sent?'<path d="M465 140V69H510V94H465" stroke="#174653" stroke-width="6" fill="#ffba34"/><g transform="translate(501 78)"><circle r="28" fill="#11645f" stroke="#fff" stroke-width="5"/>'+yes+'</g>':
    '<path d="M375 98L463 172M463 98L375 172" stroke="#fff2c2" stroke-width="26"/><path d="M375 98L463 172M463 98L375 172" stroke="#b32e32" stroke-width="14"/><path d="M29 162H201L183 217H43Z" fill="#d77f47" stroke="#59322a" stroke-width="5"/><path d="M35 169H198" stroke="#5e342d" stroke-width="12"/><path d="M29 125Q35 90 76 90H154M56 102L24 126L13 89" fill="none" stroke="#b32e32" stroke-width="10"/>')
  $('cargo').innerHTML=range(s.cards.length,i=>'<g transform="translate('+i*6+' '+(-i*7)+')"><use href="#parcel"/>'+address(i,40,27,.8)+'</g>')
 }
 function flight(t){
  const sent=style==='sent'
  const f=1-(1-t)**2,arc=Math.sin(f*Math.PI)
  const x=sent?12+231*f:393-172*f
  $('flight').setAttribute('transform','translate('+x+' '+(sent?11-22*arc:30-39*arc)+') scale('+(sent ? .86 : -.86)+' .86)')
  $('wing').setAttribute('transform','rotate('+(Math.sin(6*Math.PI*t)*32)+' 60 88)')
  const px=sent?80+309*f:383-310*f
  const py=sent?119-34*arc:114+27*f-31*arc
  $('cargo').setAttribute('transform','translate('+px+' '+py+') rotate('+(sent?-9:12)+' 36 22) scale(.72)')
 }
 // Reuse untouched SVG subtrees (especially on rapid stamp changes).
 const cached=new Map()
 function paint(id,html){
  if(cached.get(id)===html)return
  $(id).innerHTML=html
  cached.set(id,html)
 }
 function letter(s,move,lost){
  const tags=s.tags[s.k]
  const review=s.review[s.k]
  const check=move==='submit'&&s.previewed
  const bad=lost||(move==='submit'&&!s.passed&&!check)
  closingScene=s.passed||api.status()!=='playing'
  const returned=closingScene&&!s.passed
  style=s.passed?'sent':bad?'returned':'open'
  look(move,style)
  sign=bad?-1:1;tilt=bad?-6:s.passed?5:0
  // Alternating stamp corners show repeated operations on the same envelope.
  stampX=style==='open'?(s.turn%2?296:166):232
  stampY=style==='open'?60:73
  const seal=s.passed?yes:bad?no:check?'<circle cx="-4" cy="-4" r="9" stroke="white" stroke-width="4" fill="none"/><path d="M3 3L13 13" stroke="white" stroke-width="6"/>':review.length?bang:move==='hint'?'<path d="M-8 -4Q-9 -15 0 -15Q18 -13 3 1L2 6M2 12V15" stroke="#fff" stroke-width="5" fill="none"/>':
   move==='wait'?'<path d="'+paths.wait+'" transform="translate(-12 -12)" fill="#fff"/>':
   move==='reset'?'<path d="M-12 -12V1H0L-5 -4A8 8 0 1 1 -7 4H-13A14 14 0 1 0 -9 -8Z" fill="#fff"/>':
   !s.drill&&move?.startsWith('card')?'<path d="M-13 -9H13V9H-13ZM-13 -9L0 1L13 -9" fill="none" stroke="white" stroke-width="3"/>':
   !s.drill&&move?.startsWith('bin')&&!tags.includes(+move.slice(3))?'<path stroke="#fff" stroke-width="6" d="M-12 0H12"/>':yes
  paint('wax',address(s.k,231,59,1.36)+range(8,i=>review.includes(i)?caution(161+i*20,98,.4):'<circle cx="'+(161+i*20)+'" cy="98" r="7" fill="'+(tags.includes(i)?colors[i]:'#fff2c2')+'" stroke-width="2"/>'+
   (tags.includes(i)?'<path d="M'+(157+i*20)+' 98l3 3 5 -6" fill="none"/>':'')))
  // A returned batch carries a torn red band, distinct from a correctable
  // submission. The stamp stays still while the courier is in flight.
  const band=returned?'<path d="M144 41L158 50L144 64L159 76L144 92L321 107L306 92L321 79L306 65L321 51Z" fill="#ad2337" stroke="#fff2c2" stroke-width="4"/>':''
  paint('stamp',move||s.passed||lost||review.length?
   (band?'<g transform="translate(-232 -73)">'+band+'</g>':'')+
   '<circle r="'+(style==='open'?21:34)+'" fill="'+(bad||review.length?'#ac3033':s.passed?'#117052':'#284575')+'" stroke="#ffde84" stroke-width="5"/>'+seal:'')
  paint('lives',range(3,i=>'<svg aria-hidden="true" viewBox="0 0 30 26"><path fill="'+(i<3-s.errors?'#ff8167':'#112f49')+'" stroke="#fff2c2" stroke-width="2" d="M15 24L4 14C-3 3 9 -4 15 6C21 -4 33 3 26 14Z"/></svg>'))
  elapsed=move&&!reduce.matches?0:1000
  pose(closingScene||elapsed?1:0)
  motion()
 }
 // Pressing the mail slot engages the clamp on the letter. Cancelling
 // releases it without changing the measured tally or using an attempt.
 const press=document.createElementNS('http://www.w3.org/2000/svg','svg')
 press.id='mail-clamp'
 press.setAttribute('viewBox','0 0 340 142')
 press.setAttribute('aria-hidden','true')
 press.innerHTML='<rect x="141" y="21" width="184" height="104" rx="10" fill="#ffde8444" stroke="#ffde84" stroke-width="7"/>'+
  '<g transform="translate(232 73)" stroke="#112f49" stroke-width="6" stroke-linejoin="round">'+
  '<circle r="36" fill="#ffdf83"/><circle cx="-4" cy="-4" r="14" fill="#b9e1ec"/><path d="M7 7L21 21" stroke-linecap="round"/></g>'
 $('clerk').append(press)
 let touch=null,revision=0
 function clearPost(){
  touch=null
  press.style.opacity='0'
 }
 function bindPost(key){
  key.addEventListener('pointerdown',e=>{
   if(e.button===0&&e.isPrimary&&root.dataset.gaState==='playing')press.style.opacity='1'
  },{passive:true})
  // Use the real release event. Do not follow a trusted single tap with a
  // second compatibility click. Keep ordinary click for keyboard and mouse.
  key.addEventListener('touchstart',e=>{
   touch=e.touches.length===1?{id:e.touches[0].identifier,revision}:null
  },{passive:true})
  key.addEventListener('touchcancel',clearPost,{passive:true})
  key.addEventListener('touchend',e=>{
   const start=touch
   clearPost()
   if(!start||!e.cancelable)return
   const end=Array.from(e.changedTouches).find(t=>t.identifier===start.id)
   if(!end)return
   e.preventDefault()
   if(e.touches.length||start.revision!==revision||key.disabled||
      root.dataset.gaState!=='playing'||document.querySelector('dialog[open]'))return
   if(key.contains(document.elementFromPoint(end.clientX,end.clientY)))archive.move('submit',e)
  },{passive:false})
 }
 window.addEventListener('pointerup',()=>{press.style.opacity='0'},{passive:true})
 for(const event of ['pointercancel','blur'])window.addEventListener(event,clearPost)
 const pieces=new Map()
 // A transparent native button lies over each painted object so keyboard,
 // touch and pointer users all operate the very same piece of mail.
 function place(where,id,art,title,label,legal,pressed){
  let piece=pieces.get(id)
  if(!piece){
   const slot=document.createElement('div')
   slot.className='piece'
   if(where!=='tools')slot.dataset.gaWorldObject=id
   slot.innerHTML='<svg aria-hidden="true" viewBox="0 0 144 88" preserveAspectRatio="none"></svg><button type="button"></button>'
   $(where).append(slot)
   const [picture,key]=slot.children
   key.onclick=event=>archive.move(id,event)
   if(id==='submit')bindPost(key)
   piece={slot,picture,key};pieces.set(id,piece)
  }
  const {slot,picture,key}=piece
  if(slot.hidden)slot.hidden=false
  if(piece.art!==art){
   // Switching letters changes the active outline and the highlighted
   // bins. Keep one previous drawing per slot for a return to that letter.
   const previous={art:piece.art,nodes:[...picture.childNodes]}
   if(piece.previous?.art===art)picture.replaceChildren(...piece.previous.nodes)
   else picture.innerHTML=art
   piece.previous=previous
   piece.art=art
  }
  if(piece.label!==label){key.innerHTML=label;piece.label=label}
  if(piece.title!==title){key.setAttribute('aria-label',title);piece.title=title}
  if(key.disabled===legal)key.disabled=!legal
  if(legal&&key.dataset.gaAction!==id)key.dataset.gaAction=id
  if(!legal&&key.dataset.gaAction)delete key.dataset.gaAction
  if(pressed!==undefined&&piece.pressed!==pressed){
   key.setAttribute('aria-pressed',String(pressed))
   piece.pressed=pressed
  }
 }
 function preview(text,impact='medium'){
  return '<span data-ga-preview data-ga-impact="'+impact+'">'+text+'</span>'
 }
 function envelope(s,i){
  const current=i===s.k&&!s.passed
  const paper=current?'#ffcf61':'#ffe3b5'
  return '<rect x="3" y="23" width="138" height="63" rx="8" fill="#673727"/>'+
   (current?'<path d="M3 28L40 3H104L141 28" fill="#ffdf85" stroke="#673727" stroke-width="3"/><rect x="14" y="8" width="116" height="53" fill="#fff2c2" stroke="'+inks[i]+'" stroke-width="3"/>':'')+
   '<path d="M3 22H141V81H3Z" fill="'+paper+'" stroke="'+inks[i]+'" stroke-width="4"/>'+
   '<path d="'+(current?'M4 24L72 59L140 24V21H4Z':'M4 24L72 56L140 24Z')+'" fill="#fff2c2" stroke="#ac7642" stroke-width="2"/>'+
   '<path d="M5 25H139" stroke="'+inks[i]+'" stroke-width="5" stroke-dasharray="10 8"/>'+
   address(i,23,44,.94)+(s.review[i].length?caution(118,14,.74):'')+
   range(8,j=>s.review[i].includes(j)?caution(16+j*16,70,.35):'<circle cx="'+(16+j*16)+'" cy="70" r="6" fill="'+(s.tags[i].includes(j)?inks[i]:'#fff2c2')+'" stroke="#784227" stroke-width="1.8"/>')
 }
 // The mail inside a basket belongs to the whole batch. Switching the
 // active envelope only changes the painted front and its selection badge.
 function drawer(i,state){
  const count=[3,4,2,4,1,2,3,5][i]
  const mail=state?state.tags.flatMap((row,k)=>row.includes(i)?[k]:[]):[]
  const scale=mail.length>3 ? .68 : .84
  return '<path fill="#673727" d="M3 24H141L130 87H14Z"/>'+
   '<path d="M3 22L20 10H124L141 22V46H3Z" fill="#5b3426" stroke="'+colors[i]+'" stroke-width="3"/>'+
   '<path fill="#112f49" d="M7 23H137V43H7Z"/>'+
   (mail.length?mail.map((k,j)=>sortingSlip(k,72+40*scale*(j-(mail.length-1)/2),18,scale,state.review[k].includes(i))).join(''):
    range(count,j=>'<circle cx="'+(72+15*(j-(count-1)/2))+'" cy="22" r="5" fill="'+colors[i]+'"/>'))+
   '<path class="basket-front" d="M4 30H140L130 81H14Z" fill="'+colors[i]+'" stroke="#112f49" stroke-width="3"/>'+
   '<path d="M7 35H137M16 75H128" stroke="#a05732" stroke-width="4"/>'+
   '<g class="basket-check" transform="translate(127 29) scale(.57)"><circle r="23" fill="#106245" stroke="#fff" stroke-width="4"/>'+yes+'</g>'+
   '<g class="basket-review">'+caution(124,25,.8)+'</g>'
 }
 function postOffice(s){
  const art='<path d="M22 86V20Q22 7 37 7H109Q122 7 122 20V86Z" stroke="#672c29" stroke-width="4" fill="#d84734"/>'+
   '<path d="M17 84H128M22 26H121" stroke="#8e3026" stroke-width="8"/>'+
   '<path d="M39 25H106" stroke="#112f49" stroke-width="12" stroke-linecap="round"/>'+
   s.cards.map((_,i)=>sortingSlip(i,72+(i-(s.cards.length-1)/2)*19,15,.53,s.review[i].length)).join('')+
   '<path d="M120 48V9H143V24H120" fill="#ffcf61" stroke="#542a32" stroke-width="3"/>'+
   '<path d="M2 44H12V37L27 52L12 67V60H2Z" fill="#ffcf61" stroke="#572f29" stroke-width="2"/>'
  const check=rules.precheck(s)
  const title=check?'免费预检，不扣次数':'投入邮筒核对寄出，错一次加一个错误'
  const label=check?'预检<br><b data-ga-delta="errors" data-ga-value="0">错 +0</b>':
   '寄出<br><b data-ga-delta="errors" data-ga-value="0..1">错 +0～1</b>'
  place('post','submit',art,title,preview(label,check?'low':'high'),true)
 }
 function tool(id,title,label,iconId){
  const color=id==='next'?'#ffcf61':'#b7e3d6'
  const art='<rect x="1" y="8" width="142" height="79" rx="15" fill="#5b351f"/><rect x="1" y="1" width="142" height="77" rx="15" fill="'+color+'" stroke="#112f49" stroke-width="2"/><path d="M16 8H128" stroke="#fff2c2" stroke-width="5"/>'
  place('tools',id,art,title,icon(iconId||id)+preview(label,'low'),true)
 }
 function show(state){
  const changed=root.dataset.gaState!==state
  if(changed){
   clearPost()
   if(state==='playing'&&root.dataset.gaState==='ready')alignBelts()
   root.dataset.gaState=state
  }
  $('pause').hidden=state!=='playing'
  $('again').hidden=state!=='ended'
  for(const [name,visible] of [['opening',state==='ready'],['rest',state==='paused']]){
   const panel=$(name)
   if(!visible&&panel.open)panel.close()
   if(visible&&!panel.open)panel.showModal()
  }
  if(changed)motion()
 }
 function guide(s,id,ended){
  const n=s.cards[s.k]
  const tags=s.tags[s.k]
  const feedback=$('feedback'),cue=$('cue')
  if(s.remaining<0&&!ended&&!s.passed&&s.tags.some(row=>row.length)){
   const {valid,review}=rules.tally(s)
   paint('goal','<span>本批</span> 有效 '+valid+' · 待查 '+review)
  }else{
   paint('goal',ended?api.status()==='won'?'全部送达':'退件，请重试':s.passed?'这批已送达':n+'号 · 奇偶、质合、倍数')
  }
  if(id)feedback.dataset.gaConfirmed=id
  else delete feedback.dataset.gaConfirmed
  feedback.toggleAttribute('data-ga-cause',api.status()==='lost')
  const selected=s.review[s.k]
  const changed=id?.startsWith('bin')?Number(id.slice(3)):-1
  const wrong=selected.includes(changed)?changed:selected[0]
  let text=s.feedback
  if(id?.startsWith('bin')){
   const i=Number(id.slice(3))
   text=n+'号'+(tags.includes(i)?'已入':'已撤')+rules.bins[i]
  }else if(id?.startsWith('card'))text='当前'+n+'号'
  else if(id==='reset')text=rules.singleReset(s)?'已清空这封信':'已清空本关邮戳'
  else if(id==='next')text='新一批信到了'
  if(wrong!==undefined&&!s.feedback&&!ended){
   text=wrong===4?n+'误入非质非合筐':n+'不是'+rules.bins[wrong].replaceAll(' ','')
  }
  feedback.textContent=text||'每封信都要分筐'
  const prompt=(target,words)=>{
   cue.dataset.target=target
   cue.textContent=words
  }
  delete cue.dataset.target
  if(ended)cue.textContent=''
  else if(s.passed)prompt('next','取下一批信')
  else if(wrong!==undefined)prompt('bin'+wrong,'再点此筐撤回')
  else if(!tags.some(i=>i<2)){
   if(n===1)prompt('bin0','先选奇数')
   else cue.textContent='看末位'
  }else if(!tags.some(i=>i>=2&&i<5)){
   if(n===1)prompt('bin4','1 只有一个正因数')
   else cue.textContent='数一数正因数'
  }else{
   const flagged=s.review.findIndex(row=>row.length)
   const j=s.tags.findIndex(t=>!t.some(i=>i<2)||!t.some(i=>i>=2&&i<5))
   if(flagged>=0)prompt('card'+flagged,s.cards[flagged]+'号待查')
   else if(j>=0)prompt('card'+j,'选齐倍数再点'+s.cards[j]+'号')
   else prompt('submit','选齐倍数再寄')
  }
 }
 let previousErrors=0
 function drillChoices(view){
  $('bins').style.setProperty('--choices',view.buttons.length)
  for(const [id,label] of view.buttons){
   const division=id==='yes'||id==='no'
   const art=division
    ?drawer(id==='yes'?1:0)+'<g transform="translate(72 14) scale(.55)"><rect x="-29" y="-17" width="58" height="34" fill="#112f49"/>'+(id==='yes'?yes:no)+'</g>'
    :drawer(Number(id.slice(3)))
   place('bins',id,art,label,preview(label),true)
   pieces.get(id).picture.classList.remove('selected','review')
  }
 }
 function draw(event,action){
  const s=marked(api.state()),ended=api.status()!=='playing'
  const id=event==='step'?action.id:null
  revision++
  if(event==='reset'||event==='restore'||id==='next'||id==='reset')alignBelts()
  // Read the two endpoints before updating the document, so a tap does
  // not force synchronous layout of the freshly stamped rack.
  moveSlip(s,id)
  const active=document.activeElement?.dataset.gaAction
  const closing=s.passed||ended
  const view=s.drill?rules.drillView(s):null
  const turn=view?view.question+' / '+view.total+' 题':s.remaining>=0?'余 '+s.remaining+' 步':'第 '+(s.level+1)+' / 3 关'
  paint('round',turn+'<br><span data-ga-meter="errors" data-ga-min="0" data-ga-max="3">错误 '+s.errors+' / 3</span>')
  $('feedback').classList.toggle('check-stamp',s.review[s.k].length>0&&!ended)
  $('rack').classList.toggle('closed',closing)
  $('rack').classList.toggle('drill',!!view)
  if(view){
   cached.delete('goal')
   $('goal').textContent=ended?s.passed?'全部送达':'退件，请重试':view.prompt
   $('feedback').textContent=view.detail
   $('cue').textContent=ended?'':view.aid
   delete $('cue').dataset.target
   if(id)$('feedback').dataset.gaConfirmed=id
   else delete $('feedback').dataset.gaConfirmed
   $('feedback').toggleAttribute('data-ga-cause',ended&&!s.passed)
  }else guide(s,id,ended)
  const mistake=view&&id&&s.errors>previousErrors
  letter(s,id,mistake||(ended&&!s.passed))
  delivery(s,closing)
  if(closing)flight(elapsed?1:0)
  previousErrors=s.errors
  s.cards.forEach((n,i)=>{
   place('letters','card'+i,envelope(s,i),n+' 号信'+(s.review[i].length?'，待查':'')+(i===s.k?'，当前信件':''),
    preview(n+'号'),!view&&!closing&&i!==s.k,i===s.k)
  })
  for(let i=s.cards.length;i<4;i++){
   const spare=pieces.get('card'+i)
   if(spare){spare.slot.hidden=true;delete spare.key.dataset.gaAction}
  }
  const legal=new Set(api.legalActions().map(a=>a.id))
  for(const {slot,key} of pieces.values()){
   if(slot.parentElement===$('bins')&&!legal.has(key.dataset.gaAction)){
    slot.hidden=true
    delete key.dataset.gaAction
   }
  }
  if(!view&&!closing)tool('hint','看提示','提示')
  if(legal.has('wait'))tool('wait','稍等','稍等')
  if(view&&!closing)drillChoices(view)
  if(!view&&!closing){
   rules.bins.forEach((name,i)=>{
    const on=s.tags[s.k].includes(i)
    const warning=on&&s.review[s.k].includes(i)
    place('bins','bin'+i,drawer(i,s),(warning?'待查，':'')+(on?'撤出':'放入')+name+'筐',
      preview(name.replaceAll(' ','')),true,on)
    const picture=pieces.get('bin'+i).picture
    picture.classList.toggle('selected',on&&!warning)
    picture.classList.toggle('review',warning)
   })
   if(rules.singleReset(s))tool('reset','只清空这封信','清本信')
   else tool('reset','重来本关',s.errors?'重来<br><b data-ga-delta="errors" data-ga-value="-'+s.errors+'">错-'+s.errors+'</b>':'重来')
   postOffice(s)
  }
  $('post').hidden=!legal.has('submit')
  $('tools').classList.toggle('four',legal.has('wait')&&legal.has('reset'))
  for(const key of ['hint','wait','reset','submit']){
   const tool=pieces.get(key)
   if(tool){
    tool.slot.hidden=!legal.has(key)
    if(tool.slot.hidden)delete tool.key.dataset.gaAction
   }
  }
  if(closing){
   for(let i=0;i<8;i++){
    const bin=pieces.get("bin"+i)
    if(bin)delete bin.key.dataset.gaAction
   }
   tool('next',ended?s.passed?'再玩一轮':'重试本关':'下一关',ended?s.passed?'再玩一轮':'重试本关':'下一关',ended?'reset':'next')
   const next=pieces.get('next').key
   if(ended){
    delete next.dataset.gaAction
    next.dataset.gaUi='restart'
    next.onclick=e=>archive.restart(e)
   }else{
    delete next.dataset.gaUi
    next.onclick=e=>archive.move('next',e)
   }
  }else if(pieces.has('next')){
   const next=pieces.get('next')
   next.slot.hidden=true
   delete next.key.dataset.gaAction
   delete next.key.dataset.gaUi
  }
  for(const [name,{key}] of pieces){
   if(name===$('cue').dataset.target && legal.has(name))key.dataset.gaPrompt=name
   else delete key.dataset.gaPrompt
  }
  if(ended)show('ended')
  else if(event==='step'||root.dataset.gaState==='ended')show('playing')
  if(id&&!$('opening').open){
   // A fresh start removes Reset, and the newly selected letter is
   // disabled. In both cases keep keyboard focus on a visible basket.
   const needsBasket=id==='next'||id==='reset'||(active&&!legal.has(active))
   const focus=closing?'next':view?view.buttons[0]?.[0]:needsBasket?'bin0':active
   if(focus&&focus!==document.activeElement?.dataset.gaAction)pieces.get(focus)?.key.focus({preventScroll:true})
  }
 }
 kernel.on(draw)
 const archive=window.sorterArchive(api)
 $('start').onclick=()=>{
  archive.begin()
  show('playing')
  $('bins').querySelector('[data-ga-action]')?.focus({preventScroll:true})
 }
 $('help-open').onclick=()=>$('help').showModal()
 $('help-close').onclick=()=>$('help').close()
 $('pause').onclick=()=>show('paused')
 $('resume').onclick=()=>{show('playing');$('pause').focus()}
 $('restart').onclick=$('again').onclick=e=>{archive.restart(e);show('ready')}
 $('opening').oncancel=$('rest').oncancel=e=>e.preventDefault()
 document.addEventListener('keydown',e=>{
  if($('help').open||$('modes').open||$('profiles').open||e.metaKey||e.ctrlKey||e.altKey||e.target.closest('input,textarea,select,[contenteditable]'))return
  const state=root.dataset.gaState
  if(e.key==='Tab'&&state==='paused'&&$('rest').open){
   // Both ends of the pause dialog wrap, including reverse tab navigation.
   const buttons=Array.from($('rest').querySelectorAll('button:enabled'))
   const i=buttons.indexOf(document.activeElement)
   buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus()
  }else if(e.key==='Escape'&&state==='playing')$('pause').click()
  else if(e.key==='Escape'&&state==='paused')$('resume').click()
  else if(e.key.toLowerCase()==='r'&&(state==='paused'||state==='ended'))$('restart').onclick(e)
  else return
  e.preventDefault()
  e.stopImmediatePropagation()
 },true)
 show('ready')
})()
