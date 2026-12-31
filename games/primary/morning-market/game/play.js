const marketCast=(()=>{
 const canvas=document.querySelector('#awning'),ctx=canvas.getContext('2d')
 const nav=document.querySelector('nav')
 const shortcut=document.createElement('button')
 shortcut.id='order-help'
 shortcut.setAttribute('aria-label','看提示')
 shortcut.dataset.gaAction='hint'
 shortcut.innerHTML='<svg width="26" height="28" viewBox="0 0 24 26" aria-hidden="true"><path fill="#ffd355" stroke="#143f3b" stroke-width="2" d="M8 18C8 14 3 14 3 9a9 9 0 0 1 18 0c0 5-5 5-5 9ZM8 21h8M10 24h4"/></svg>'
 shortcut.onclick=()=>document.getElementById('hint').click()
 shortcut.insertAdjacentHTML('beforeend','<span data-ga-preview data-ga-impact="low">看提示</span>')
 nav.after(shortcut)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let revision=0,action=null,state='idle',timer,phase=0,width,height,band,ratio
 function foliage(){
  ctx.fillStyle='#143f3b'
  ctx.fillRect(0,0,width,band)
  ctx.save()
  ctx.beginPath()
  ctx.rect(0,0,width,band)
  ctx.clip()
  for(let j=0;j<width+80;j+=68){
   const x=j+26+9*Math.sin(phase+j),y=band*.5+Math.sin(j)*band*.24
   ctx.save()
   ctx.translate(x,y)
   ctx.rotate(.45*Math.sin(phase+j))
   ctx.fillStyle='#286059'
   ctx.beginPath()
   ctx.ellipse(-10,-5,21,7,-.65,0,Math.PI*2)
   ctx.ellipse(11,1,18,7,.53,0,Math.PI*2)
   ctx.fill()
   ctx.beginPath()
   ctx.arc(4,10,8,0,Math.PI*2)
   ctx.fillStyle='#3a6860'
   ctx.fill()
   ctx.restore()
  }
  ctx.restore()
 }
 function sync(){
  clearInterval(timer)
  if(!canvas.isConnected||document.hidden||!document.body.classList.contains('stall'))return
  if(reduced.matches)phase=0
  foliage()
  if(reduced.matches||document.documentElement.dataset.gaState==='paused'||document.querySelector('dialog[open]'))return
  timer=setInterval(()=>{phase+=.26;foliage()},120)
 }
 function scenic(){
  const enabled=document.body.classList.contains('stall')
  canvas.hidden=!enabled
  if(!enabled){clearInterval(timer);return}
  width=innerWidth;height=innerHeight;ratio=devicePixelRatio
  band=Math.ceil(nav.getBoundingClientRect().height)
  canvas.width=Math.round(width*ratio)
  canvas.height=Math.round(height*ratio)
  ctx.scale(ratio,ratio)
  ctx.fillStyle='#fff4d5'
  ctx.fillRect(0,0,width,height)
  for(let row=band;row<height;row+=12){
   ctx.fillStyle='#f9eac9'
   ctx.fillRect(0,row,width,1)
   for(let x=row%27;x<width;x+=28){
    ctx.fillStyle='#f2dfb9'
    ctx.fillRect(x,row+5,9,1)
   }
  }
  sync()
 }
 new ResizeObserver(scenic).observe(nav)
 new MutationObserver(scenic).observe(document.body,{attributes:true,attributeFilter:['class']})
 new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-ga-state']})
 addEventListener('resize',scenic)
 document.addEventListener('visibilitychange',sync)
 reduced.addEventListener('change',sync)
 scenic()
 window.__GA_LIFE__=()=>{
  const world=document.getElementById('board'),buyer=world.querySelector('.buyer')
  if(!buyer)return {actors:[]}
  const b=buyer.getBoundingClientRect(),r=world.getBoundingClientRect()
  if(!b.width||!b.height)return {actors:[]}
  return {actors:[{id:'customer',role:'npc',revision,state,action,x:b.left+b.width/2-r.left,y:b.top-r.top,height:b.height}]}
 }
 return (s,move)=>{
  const buyer=document.querySelector('#board .buyer')
  if(buyer)buyer.setAttribute('data-ga-art-actor','')
  revision++
  action=move
  state=!move?'idle':s.returned?'fail':s.passed?'celebrate':'react'
 }
})()

// The customer's torso, both hands and the handoff label share the existing
// recipient action. Keep one keyboard stop and one trusted submission.
function dressBuyer(s){
  if(!s.locked||s.passed||s.returned)return
  const buyer=document.querySelector('#board aside .recipient')
  if(!buyer)return
  // The shopper's arms are fixed; the head can bob slightly above the apron.
  // Keep its bib behind the face and the hands in front of both sleeves.
  const bottom=s.sealed?275:220
  buyer.insertAdjacentHTML('afterbegin',
    '<rect x="380" y="70" width="237" height="'+(bottom-70)+'" fill="transparent" pointer-events="all"/>'+
    '<path d="M426 186Q443 151 476 150H533Q563 151 580 186L559 212H445Z" fill="#ea8031"/>')
  buyer.querySelector('.hands').insertAdjacentHTML('beforebegin',
    '<path d="M460 161L468 181H538L546 161L557 165L549 189L561 220H445L457 189L449 165Z" fill="#4c7baf" stroke="#183d55" stroke-width="4"/>'+
    '<path d="M479 193H527V206Q503 222 479 206Z" fill="#284e75" stroke="#b0d8e8" stroke-width="3"/>')
}

// The shopper puts the quoted whole yuan aside. The wallet follows only
// the player's quote, never the correct price or the later payment.
function reserveCash(amount){
  const span=45+Math.min(46,Math.round(50*Math.sqrt(amount/15)))
  const depth=amount?Math.min(68,24+amount*4):10
  const y=185+Math.round(depth*.58)
  const bills=[]
  for(let rest=amount;rest;){
    const value=rest>=10?10:rest>=5?5:1
    bills.push(value)
    rest-=value
  }
  const notes=bills.map((value,i)=>{
    const x=bills.length===1?0:(i/(bills.length-1)-.5)*(span*2-48)
    const ink=value===10?'#8bc5ff':value===5?'#f8b1f1':'#a8ed94'
    return '<g transform="translate('+x+' 0) rotate('+Math.round(x*.32)+')">'+
      '<rect x="-21" y="-48" width="42" height="62" rx="4" fill="'+ink+'" stroke="#183c36" stroke-width="4"/>'+
      '<circle cy="-26" r="14" fill="#fff6c4"/><text x="0" y="-18" font-size="22" fill="#193f32" text-anchor="middle">'+value+'</text></g>'
  }).join('')
  const arm=side=>'<g transform="scale('+side+' 1)"><path d="M39 176Q56 168 '+span+' '+y+'" fill="none" stroke="#ea8031" stroke-linecap="round" stroke-width="34"/></g>'
  const hand=side=>'<circle cx="'+side*span+'" cy="'+y+'" r="17" fill="#ffd49c" stroke="#713322" stroke-width="4"/>'
  return '<g class="reserve" transform="translate(504 0)" pointer-events="none" role="img" aria-label="顾客按估价备钱 '+amount+' 元，尚未付款">'+
    arm(-1)+arm(1)+'<g transform="translate(0 '+y+')">'+
    '<rect x="'+(-span)+'" y="-10" width="'+2*span+'" height="'+(depth+10)+'" rx="15" fill="#402a32" stroke="#f3c57b" stroke-width="5"/>'+
    notes+'<rect x="'+(-span)+'" width="'+2*span+'" height="'+depth+'" rx="10" fill="#00776d" stroke="#ffda8a" stroke-width="5"/>'+
    '<rect x="-15" y="-6" width="30" height="18" rx="5" fill="#ffc95e" stroke="#623721" stroke-width="3"/></g>'+
    hand(-1)+hand(1)+'</g>'
}

// Each neighbouring vendor holds an offer. The chosen vendor comes to the
// scale; the customer on the right receives the sealed purse in person.
function guideCorrection(id){
 const control=document.querySelector('#board [data-ga-action="'+id+'"]')
 if(!control)return
 control.classList.add('correction')
 control.focus({preventScroll:true})
 control.scrollIntoView({block:'nearest',inline:'nearest'})
}
function vendorScene(s,api,archive,active){
 if(s.passed||s.returned)return
 const board=document.getElementById('board')
 const scale=document.getElementById('art')
 const drawer=board.querySelector('aside > svg')
 const goal=document.getElementById('goal')
 const ink='#173f3d',cream='#fff4bd'
 const colours=['#ac4534','#375d9c','#417038','#753e76']
 const text=(x,y,value,fill=ink,size=30)=>'<text text-anchor="middle" x="'+x+'" y="'+y+'" fill="'+fill+'" font-size="'+size+'">'+value+'</text>'
 const vendor=(i)=>'<path d="M5 113Q6 58 60 60Q114 58 115 113Z" fill="'+colours[i]+'"/>'+
   '<circle cx="60" cy="43" r="36" fill="#ffcd97" stroke="#402218" stroke-width="6"/>'+
   '<path d="M20 34Q24 3 60 3T100 34Z" fill="'+colours[i]+'"/>'+
   '<path d="M16 32H104" stroke="'+cream+'" stroke-width="7" stroke-linecap="round"/>'+
   '<path d="M47 46v4m26-4v4M51 60q9 8 18 0" stroke="#402218" stroke-width="5" stroke-linecap="round" fill="none"/>'
 const shelf=scale.querySelector('.offers')
 if(!s.locked){
   if(!shelf)return
   goal.textContent=goal.textContent.replace('估到元','选摊主估价')
   scale.querySelector('.basket').setAttribute('transform','translate(98 260) scale(.33)')
   for(const [i,piece] of [...shelf.children].entries()){
     const [x,y]=[[23,199],[169,208],[315,199],[476,408]][i]
     piece.setAttribute('transform','translate('+x+' '+y+')')
     const preview=piece.querySelector('[data-ga-preview]')
     piece.innerHTML=vendor(i)+'<path fill="'+cream+'" d="M10 80H110L105 118H15Z"/>'+
       '<g fill="#ffcd97"><circle cx="11" cy="87" r="10"/><circle cx="109" cy="87" r="10"/></g>'
     preview.firstElementChild.remove()
     preview.lastElementChild.setAttribute('x',60)
     preview.lastElementChild.setAttribute('y',110)
     piece.append(preview)
     piece.dataset.gaWorldObject='vendor'
     piece.setAttribute('aria-label','请摊主'+piece.getAttribute('aria-label'))
   }
   return
 }
 const [,price,ticks]=s.spec
 const first=Math.max(1,Math.floor(price*(ticks-ticks%5)/1000),Math.floor((price*ticks+500)/1000)-3)
 const who=s.estimate-first
 if(shelf){
   goal.textContent=goal.textContent.replace('原积取到分','选袋付到分')
   scale.querySelector('.basket').setAttribute('transform','translate(20 112) scale(.7)')

   shelf.insertAdjacentHTML('beforeend','<g transform="translate(245 58)">'+vendor(who>=0&&who<=3?who:0)+
    text(60,110,s.estimate+'元',cream)+'</g>')
   for(const [i,piece] of [...shelf.querySelectorAll('[data-ga-action]')].entries()){
     const [x,y]=[[45,64],[414,70],[248,207],[466,211]][i]
     piece.setAttribute('transform','translate('+x+' '+y+')')
     const preview=piece.querySelector('[data-ga-preview]')
     piece.innerHTML='<rect width="126" height="116" fill="transparent"/><path fill="'+colours[i]+'" stroke="'+cream+'" stroke-width="4" d="M28 4Q63 18 98 4L85 31Q168 115 63 115Q-42 115 41 31Z"/>'+
       '<path d="M32 32H94" stroke="#ffcc66" stroke-width="10" stroke-linecap="round"/>'+
       '<path fill="'+cream+'" d="M2 59H124V99H2Z"/>'
     preview.firstElementChild.remove()
     preview.lastElementChild.setAttribute('y',90)
     piece.append(preview)
     piece.setAttribute('aria-label','选取'+piece.querySelector('text').textContent+'的钱袋')
   }
 }
 if(!s.sealed)return
 const customer=drawer.querySelector('.recipient')
 const purse=drawer.querySelector('[data-ga-action=submit]')
 const rejected=!!s.refusal
 const estimateError=s.refusal?.match(/估价偏[高低]/)?.[0]
 goal.textContent=goal.textContent.replace('原积取到分',estimateError?'收回后重估':rejected?'收回重配':'点顾客交付')
 for(const b of board.querySelectorAll('button[data-piece]:disabled'))b.hidden=true
 for(const item of drawer.querySelectorAll('.shop-art > :not([data-ga-action])'))item.remove()
 purse.removeAttribute('data-ga-action')
 purse.removeAttribute('tabindex')
 purse.removeAttribute('role')
 purse.removeAttribute('data-ga-world-object')
 purse.onclick=e=>archive.move(api,'clear',e)
 purse.onkeydown=null
 purse.querySelector('[data-ga-preview] text').textContent='收回 '+(s.paid/100).toFixed(2)
 customer.dataset.gaAction='submit'
 customer.onclick=e=>archive.move(api,'submit',e)
 customer.setAttribute('aria-label','交给顾客核对 '+s.paid+' 分')
 customer.insertAdjacentHTML('beforeend','<g data-ga-preview data-ga-impact="high">'+text(488,262,rejected?'再交':'交付',cream,38)+'</g>')
 const reason=estimateError?estimateError+'，收回后重估':'钱数不对，收回重配'
 drawer.insertAdjacentHTML('beforeend','<g pointer-events="none"><rect x="25" y="287" width="590" height="118" rx="25" fill="'+(rejected?'#822b1c':ink)+'"/>'+
   text(320,335,rejected?reason:'钱袋已封，请交给顾客',cream,36)+
   text(320,383,rejected?'原样再交扣1次 · 剩'+(3-s.rejections)+'次':'还可核对 '+(3-(s.rejections||0))+' 次','#ffffff',33)+'</g>')
 if(rejected){
   customer.setAttribute('aria-label','原样再交会扣一次，剩'+(3-s.rejections)+'次')
   if(active!=='hint')guideCorrection('clear')
 }else if(active!=='hint'){customer.focus({preventScroll:true});customer.scrollIntoView({block:'nearest',inline:'nearest'})}
}

// The empty tray can receive one of the stall's printed labels or be filled
// coin by coin. Once payment starts, the rigid scale is free to hold purses.
function offerShelf(s,api,archive,active){
  if(s.passed||s.returned)return
  const board=document.getElementById('board')
  const scale=document.getElementById('art')
  const goal=document.getElementById('goal')
  const offers=api.legalActions().filter(a=>/^(bid|pack)\d$/.test(a.id))
  const layer=document.createElementNS('http://www.w3.org/2000/svg','g')
  layer.classList.add('shop-art','offers')
  const payment=s.locked
  const old=board.querySelector('[data-ga-action=left]')
  if(!payment&&s.weight!==s.spec[2]){
    if(board.querySelector('[data-ga-action=lock]')){
      // Inactive counters cannot change a quote during weighing.
      const drawer=board.querySelector('aside svg .shop-art')
      for(const el of drawer.querySelectorAll(':scope > g:not([data-ga-action])'))el.remove()
      drawer.insertAdjacentHTML('beforeend','<text x="320" y="352" fill="#fff5ce" text-anchor="middle" font-size="36">称准后打开估价台</text>')
    }
    return
  }
  if(payment)goal.textContent+=' · 原积取到分'
  if(!offers.length)return
  if(payment){
    layer.setAttribute('aria-label','选择钱袋')
  }else{
    // Nest the weighed basket below the labels. Keep each visible fruit
    // and the entire basket draggable/clickable, clear of the return crate.
    scale.querySelector('.basket').setAttribute('transform','translate(110 232) scale(.4)')
    old.setAttribute('transform','translate(420 -198)')
  }
  scale.append(layer)
  for(const [i,{id,label}] of offers.entries()){
    const n=Number(label.split(' ')[1])
    const x=payment?39+i*145:27+i*110
    const y=payment?63:201
    const width=payment?126:92
    const cx=width/2
    const caption=payment?'交付':'挂牌'
    const unit=payment?'分':'元'
    const piece=document.createElementNS(layer.namespaceURI,'g')
    piece.setAttribute('transform','translate('+x+' '+y+')')
    piece.setAttribute('role','button')
    piece.setAttribute('tabindex','0')
    piece.setAttribute('aria-label',payment?'交付 '+n+' 分，请顾客核对':'挂上 '+n+' 元估价牌')
    piece.dataset.gaAction=id
    piece.dataset.object=payment?'purse':'quote'
    piece.dataset.gaWorldObject=payment?'sealed-purse':'printed-tag'
    const fill=payment?'#fff1cc':'#ffda79'
    const art=payment?
      '<path d="M9 15Q20 0 63 8Q106 0 117 15L109 49H17Z" fill="#b3472c"/><path d="M5 49Q63 26 121 49" stroke="#823e20" fill="none" stroke-width="5"/>':
      '<circle cx="10" cy="12" r="5" fill="#7d4221"/>'
    piece.innerHTML='<rect width="'+width+'" height="'+(payment?108:96)+'" rx="14" fill="'+fill+'"/>'+art+
      '<g data-ga-preview data-ga-impact="high" text-anchor="middle">'+
      '<text x="'+cx+'" y="35" fill="'+(payment?'white':'#403127')+'">'+caption+'</text>'+
      '<text x="'+cx+'" y="80" fill="#133d38" textLength="'+(payment?112:76)+'" lengthAdjust="spacingAndGlyphs" data-ga-delta="'+(payment?'paid':'estimate')+'" data-ga-value="'+n+'">'+n+unit+'</text></g>'
    piece.onclick=e=>archive.move(api,id,e)
    piece.onkeydown=e=>{
      if(e.key==='Enter'||e.key===' '){
        e.preventDefault()
        if(!e.repeat)piece.onclick(e)
      }
    }
    layer.append(piece)
  }
  if(/^bid\d$/.test(active)||active==='clear'){
    // Returning coins happens on the lower counter. Move the viewport as
    // well as focus to the newly available purses on a tall touch screen.
    const first=layer.querySelector('[data-ga-action]')
    first.focus({preventScroll:true})
    first.scrollIntoView({block:'nearest',inline:'nearest'})
  }
}

// Painted wooden backs make the full basket, fruit stand and hanging
// price tag usable, including the spaces between the individual pieces.
function countertop(s,action){
  respondAtStall(s,action,document.getElementById("board"))
  const board=document.getElementById('board')
  const stand=(action,x,y,width,height,fill)=>{
    const piece=board.querySelector('.shop-art g[data-ga-action="'+action+'"]')
    if(piece)piece.insertAdjacentHTML('afterbegin',
      '<rect class="stand" x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" rx="18" fill="'+fill+'" stroke="#61371e" stroke-width="4"/>')
  }
  if(!s.locked&&!s.passed&&!s.returned){
    stand('left',50,416,160,94,'#a86534')
    const single=board.querySelector('#art .shop-art g[data-ga-action="right"]')
    if(single){
      single.insertAdjacentHTML('afterbegin','<rect x="240" y="394" width="160" height="121" fill="transparent"/>')
      const caption=single.querySelector('[data-ga-delta="weight"]')
      caption.setAttribute('fill','#fff4ce')
      caption.setAttribute('y','510')
    }
    stand('lock',135,50,370,200,'#743819')
  }else if(s.locked&&!s.passed&&!s.returned){
    stand('submit',42,35,231,206,'#773416')
  }
  const hint=document.getElementById('hint')
  if(!hint.hidden&&!hint.querySelector('.lamp')){
    hint.insertAdjacentHTML('afterbegin','<svg class="lamp" width="24" height="26" viewBox="0 0 24 26" aria-hidden="true"><path d="M8 18C8 14 3 14 3 9A9 8 0 0 1 21 9C21 14 16 14 16 18Z" fill="#ffd24b" stroke="#593410" stroke-width="2"/><path d="M8 21h8m-6 3h4" stroke="#593410" stroke-linecap="round" stroke-width="3"/></svg>')
  }
}

// A till stamp identifies the last action even if the player cannot read the
// caption. A second strike on the same operation punches the adjacent ticket.
let stopCounterMotion=()=>{}
function respondAtStall(s,action,board){
  stopCounterMotion()
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const customer=board.querySelector('.buyer')
  const face=customer?.querySelector('g')
  const scale=board.querySelector('#art')
  const added=['right','jump','up','more','big','yuan','jiao','fen'].includes(action)
  const removed=['left','down'].includes(action)
  const rewind=['reset','back','clear'].includes(action)
  const sale=action==='submit'&&s.passed
  const reject=(action==='submit'&&!sale)||(action==='lock'&&!s.locked)
  const stamp=reject?'M-8 -8L8 8M-8 8L8 -8':
    rewind?'M-11 0A11 11 0 1 1 -6 9M-12 -9V1H-3':
    added?'M-10 0H10M0 -10V10':removed?'M-10 0H10':
    action==='hint'?'M-7 -2A7 7 0 1 1 7 -2L4 4H-4ZM-3 9H3':
    action==='next'?'M-10 0H10M2 -8L10 0L2 8':
    action==='wait'?'M-8 -9H8L-8 9H8Z':'M-10 0L-3 8L11 -8'
  const fill=reject?'#993521':sale?'#00735f':'#153f42'
  if(action)scale.insertAdjacentHTML('beforeend','<g class="till-stamp" aria-hidden="true" pointer-events="none">'+
    '<circle r="20" fill="'+fill+'" stroke="#fff6d3" stroke-width="3"/>'+
    '<path d="'+stamp+'" stroke="#fff6d3" stroke-linecap="round" stroke-linejoin="round" stroke-width="4" fill="none"/></g>')
  const seal=scale.querySelector('.till-stamp')
  const needle=scale.querySelector('.pointer')
  if(needle)needle.toggleAttribute('data-weighing',!s.locked)
  if(seal)seal.style.setProperty('--stamp-home',(s.turn%2?543:462)+'px')
  // Advance the needle and both hand-off flights with the customer's
  // reaction. Switching tabs or pausing does not let a parcel fly ahead.
  const offset=needle?.weighOffset
  const tracks=[]
  for(const flight of document.querySelectorAll('[data-exchange-flight]')){
    tracks.push(flight.exchangeMotion)
  }
  if(needle)delete needle.weighOffset
  for(const track of tracks)track.pause()
  const dialog=document.querySelector('dialog')
  let elapsed=0,timer
  let previousShift
  const badge=s.locked&&seal
  const ends=tracks.map(t=>t.effect.getComputedTiming().endTime)
  function paint(){
    if(offset){
      const remaining=reduced.matches?0:Math.max(0,1-elapsed/200)
      if(remaining)needle.setAttribute('transform','translate('+(offset*remaining**2)+' 0)')
      else if(needle.hasAttribute('transform'))needle.removeAttribute('transform')
    }
    const phase=Math.min(1,elapsed/530)
    const response=reduced.matches?0:Math.sin(phase*Math.PI)*(1-phase)
    const breathe=reduced.matches||s.locked?0:Math.sin(elapsed*.0038)*5
    if(customer&&!s.passed&&!s.returned&&(!s.locked||elapsed<=560||reduced.matches)){
      const shift='0 '+(breathe+response*12)+'px'
      if(shift!==previousShift)customer.style.translate=previousShift=shift
    }
    if(face&&reject&&!s.returned&&(elapsed<=560||reduced.matches))face.style.translate=(Math.sin(phase*4*Math.PI)*response*20)+'px 0'
    if(seal&&(badge||elapsed<=560||reduced.matches)){
      const sway=badge&&!reduced.matches?Math.sin(elapsed*.0045)*11:0
      const mark='translate('+((s.turn%2?543:462)+sway)+' '+(24-response*21)+') rotate('+(sway-response*39)+')'
      if(seal.getAttribute('transform')!==mark)seal.setAttribute('transform',mark)
    }
    for(let i=0;i<tracks.length;i++){
      const track=tracks[i]
      if(track.playState==='idle'||track.playState==='finished')continue
      if(reduced.matches||elapsed>=ends[i])track.finish()
      else track.currentTime=elapsed
    }
  }
  // Use a fixed animation step so a given sequence of touches or a pause
  // resumes from the same position regardless of the display refresh rate.
  function sync(){
    clearInterval(timer)
    if(reduced.matches)elapsed=530
    paint()
    if(document.hidden||dialog?.open||reduced.matches)return
    const complete=()=>s.locked&&!badge&&elapsed>=550&&tracks.every(t=>t.playState==='finished'||t.playState==='idle')
    if(complete())return
    timer=setInterval(()=>{
      if(reduced.matches){sync();return}
      elapsed+=32
      paint()
      if(complete())clearInterval(timer)
    },32)
  }
  const observer=new MutationObserver(sync)
  if(dialog)observer.observe(dialog,{attributes:true,attributeFilter:['open']})
  reduced.addEventListener('change',sync)
  document.addEventListener('visibilitychange',sync)
  stopCounterMotion=()=>{
    clearInterval(timer)
    for(const track of tracks)track.cancel()
    observer.disconnect()
    reduced.removeEventListener('change',sync)
    document.removeEventListener('visibilitychange',sync)
  }
  sync()
}

// Set the finished scene before starting motion. The kernel still records the
// purchased weight; only the unloaded scale returns to zero.
function stackedCounter(){
  return matchMedia('(max-width:720px),(max-width:900px) and (orientation:portrait)').matches
}
function finishExchange(s,scale,till,customer,reduced){
  const sold=s.passed&&!s.returned
  const pan=scale.querySelector('.basket')
  const fruit=Array.from(pan.querySelectorAll('.portion'))
  const [veg]=s.spec
  const cash=(s.paid/100).toFixed(2)
  const title=sold?'成交 '+cash+' 元':'本单退回'
  const arm='<path d="M226 251Q169 275 152 324M414 251Q471 275 488 324" fill="none" stroke="#ed8938" stroke-width="49" stroke-linecap="round"/>'
  const palm='<g fill="#ffd49c" stroke="#75391b" stroke-width="4"><ellipse cx="151" cy="313" rx="34" ry="27"/><ellipse cx="489" cy="313" rx="34" ry="27"/></g>'
  const open='<g class="open-palms" fill="#ffd49c" stroke="#75391b" stroke-width="4">'+
    '<path id="empty-hand" d="M179 316Q187 281 175 276Q165 273 160 295L145 258Q137 247 130 257L134 275L122 262Q109 257 109 272L122 296L107 284Q93 282 98 298L124 335Q157 353 179 316Z"/>'+
    '<use href="#empty-hand" transform="translate(640 0) scale(-1 1)"/></g>'
  till.innerHTML='<rect x="12" y="14" width="616" height="534" rx="44" fill="'+(sold?'#076258':'#853523')+'"/>'+
    '<text x="320" y="72" fill="white" font-size="42">'+title+'</text>'+
    '<path d="M27 370H613V533H27Z" fill="#9e562c"/>'+
    '<g class="collector"><g transform="translate(29 -27) scale(.91)">'+customer+'</g>'+arm+
    (sold?'<g class="carried-goods"><path d="M166 334Q188 215 320 215Q452 215 474 334" stroke="#ffdc8a" stroke-width="11" fill="none"/>'+
      '<path d="M150 312H490L455 387H185Z" fill="#d49349" stroke="#613616" stroke-width="6"/>'+
      '<g class="load"></g><path d="M157 339H483L456 386H184Z" fill="#f2b954" stroke="#64341a" stroke-width="6"/>'+
      '<path d="M193 353H447M206 373H434" stroke="#ab5d28" stroke-width="8"/></g>'+palm:open)+'</g>'+
    '<rect x="62" y="401" width="516" height="98" rx="23" fill="#ffffeb"/>'
  const summary=sold?'顾客接过'+veg+'，钱袋已入柜，秤盘已清空。':'顾客空手退单，'+veg+'仍在秤盘上，未收款。'
  till.setAttribute('aria-label',title+'。'+summary)
  pan.setAttribute('role','img')
  pan.setAttribute('aria-label',sold?'空秤盘':veg+' '+s.weight/10+' 千克')
  if(!sold)return
  const load=till.querySelector('.load')
  // Transfer every portion, keeping the customer's face above the goods.
  fruit.forEach((portion,i)=>{
    const cols=Math.min(9,fruit.length)
    const x=320+(i%cols-(cols-1)/2)*32
    const y=324-Math.floor(i/cols)*23
    portion.setAttribute('transform','translate('+x+' '+y+') scale(.47)')
    load.append(portion)
  })
  const needle=scale.querySelector('.pointer')
  needle.setAttribute('transform','translate('+(-18*s.weight)+' 0)')
  scale.querySelector('.scale-reading text').textContent='0 千克'
  scale.insertAdjacentHTML('beforeend','<g class="cash-drawer">'+
    '<path d="M373 247H577L602 356H351Z" fill="#64351d" stroke="#f2c472" stroke-width="6"/>'+
    '<g class="received-pouch"><path d="M429 204Q474 229 524 204L512 240Q586 329 524 342H422Q362 318 435 240Z" fill="#c16029" stroke="#652f20" stroke-width="5"/>'+
    '<path d="M430 239Q473 250 516 239" stroke="#ffd76d" stroke-width="10" fill="none"/>'+
    '<rect x="400" y="263" width="149" height="54" rx="14" fill="#fff5d4"/>'+
    '<text x="475" y="302" font-size="33" fill="#123b33">'+cash+'</text></g>'+
    '<rect x="348" y="339" width="254" height="52" rx="11" fill="#ac5a2b" stroke="#673723" stroke-width="5"/>'+
    '<rect x="438" y="355" width="74" height="16" rx="8" fill="#ffe297"/></g>')
  if(reduced)return
  // Each station clips its SVG. Carry a non-interactive copy across the
  // gap, then reveal the object already placed at its final destination.
  const stacked=stackedCounter()
  const flights=[]
  function measure(node,source,delay){
    return {node,source,delay,target:node.getBoundingClientRect(),box:node.getBBox()}
  }
  function travel({node,source,delay,target,box}){
    if(!target.width||!box.width)return
    const flight=document.createElementNS(node.namespaceURI,'svg')
    const copy=node.cloneNode(true)
    for(const part of [copy,...copy.querySelectorAll('[class]')])part.removeAttribute('class')
    flight.append(copy)
    flight.setAttribute('aria-hidden','true')
    flight.setAttribute('viewBox',[box.x,box.y,box.width,box.height].join(' '))
    Object.assign(flight.style,{position:'fixed',pointerEvents:'none',zIndex:1001,
      left:target.left+'px',top:target.top+'px',width:target.width+'px',height:target.height+'px',
      overflow:'visible',textAnchor:'middle'})
    flight.dataset.exchangeFlight=''
    flights.push(flight)
    const x=source.x-target.left-target.width/2,y=source.y-target.top-target.height/2
    const frames=stacked&&node.classList.contains('carried-goods')?
      [{transform:'translate('+x+'px,'+y+'px) scale(.54)'},
       {offset:.46,transform:'translate('+x+'px,'+(y*.54)+'px) scale(.54)'}]:
      [{transform:'translate('+x+'px,'+y+'px) scale(.85)'}]
    frames.push({transform:'translate(0,0)'})
    const animation=flight.animate(frames,{duration:440,delay,fill:'backwards',easing:'ease-out'})
    flight.exchangeMotion=animation
    node.style.opacity='0'
    const preference=matchMedia('(prefers-reduced-motion: reduce)')
    const stop=()=>{
      animation.cancel()
      cleanup()
    }
    const cleanup=()=>{
      preference.removeEventListener('change',stop)
      node.style.opacity=''
      flight.remove()
    }
    preference.addEventListener('change',stop)
    animation.onfinish=animation.oncancel=cleanup
  }
  const goods=measure(till.querySelector('.carried-goods'),new DOMPoint(stacked?130:190,310).matrixTransform(scale.getScreenCTM()),0)
  const payment=measure(scale.querySelector('.received-pouch'),new DOMPoint(stacked?535:154,130).matrixTransform(till.getScreenCTM()),85)
  travel(goods)
  travel(payment)
  document.body.append(...flights)
}

// Keep the customer, shopping list and hand-off point in the same place as
// produce is weighed, the tag is priced and loose change enters the pouch.
function canopy(s,customer,active){
  if(s.passed||s.returned)return
  const board=document.getElementById('board')
  const scale=board.querySelector('#art'),till=board.querySelector('aside > svg')
  const item=id=>board.querySelector('.shop-art [data-ga-action="'+id+'"]')
  const place=(id,x,y)=>item(id)?.setAttribute('transform','translate('+x+' '+y+')')
  const add=(el,art)=>el.insertAdjacentHTML('beforeend',art)
  const text=(x,y,value,colour='#fff4ce',size=32)=>'<text x="'+x+'" y="'+y+'" fill="'+colour+'" font-size="'+size+'">'+value+'</text>'
  const [veg,price,target]=s.spec
  const pieces=till.querySelector('.shop-art')
  const recipient=scale.querySelector('.recipient')
  // A single wooden worktop. The bill belongs next to the weighed basket,
  // leaving the counter free for a handoff and change.
  till.innerHTML='<rect width="640" height="560" rx="30" fill="#5c301f"/>'+
    Array.from({length:7},(_,i)=>'<rect x="4" y="'+(i*80+2)+'" width="632" height="76" rx="10" fill="'+(i%2?'#ac6035':'#b96a37')+'"/>').join('')+
    '<path d="M9 199V29Q9 10 34 10H606Q631 10 631 29V199Z" fill="#15504b"/>'+
    '<path d="M24 424H616" stroke="#673420" stroke-width="10"/>'
  add(till,'<g class="shopping-list"><path d="M386 8H619V67H536L519 81 505 67H386Z" fill="#fff1bd"/>'+
    text(502,49,veg+' '+target/10+' 千克','#163d36',30)+'</g>')
  const portrait='<g transform="translate(339 -4) scale(.53)">'+customer+'</g>'+
    '<path d="M459 180Q438 185 425 163L401 176Q422 218 470 203M548 171Q567 187 581 158L603 172Q591 211 548 202" fill="#ea8031"/>'+
    '<g fill="#ffd49c" stroke="#713322" stroke-width="3"><circle cx="406" cy="165" r="18"/><circle cx="592" cy="162" r="18"/></g>'
  if(recipient){
    recipient.innerHTML='<g class="handoff">'+portrait+'</g>'
    recipient.querySelector('.buyer').removeAttribute('data-ga-world-object')
    recipient.dataset.gaWorldObject='customer'
    till.append(recipient)
    // This is the same focusable customer that receives a dragged pouch.
    if(active==='buyer')recipient.focus({preventScroll:true})
  }else if(!s.locked&&pieces?.querySelector('[data-ga-action=lock]')){
    add(till,'<g transform="translate(339 -4) scale(.53)">'+customer+'</g>'+reserveCash(s.estimate))
  }else add(till,portrait)
  if(pieces)till.append(pieces)
  if(!s.locked){
    // Returns sit beside the pan. Loose fruit hangs below it, while the
    // larger crate sits on the shelf under the weight reading.
    place('left',340,-198)
    place('jump',-164,5)
    place('right',-190,1)
    const single=item('right')
    if(single){
      single.querySelector(':scope > path')?.remove()
      single.insertAdjacentHTML('afterbegin','<ellipse cx="320" cy="467" rx="63" ry="11" fill="#103630" opacity=".65"/>')
    }
    if(item('lock')){
      // An unavailable return action has no coin to take back.
      if(!item('down'))pieces.querySelector(':scope > g[transform="translate(422 304)"]')?.remove()
      place('lock',-124,-37)
      const tray=item('lock')
      const lift=Math.min(s.estimate,12)*2
      const stack=Array.from(tray.querySelectorAll('.count-yuan,.count-ten'))
      add(tray,'<g class="weigh-coins" transform="translate(0 '+lift+')"><path d="M165 76H490L469 103H187Z" fill="#a45624" stroke="#482619" stroke-width="5"/></g>')
      const plate=tray.querySelector('.weigh-coins')
      stack.forEach((coin,i)=>{
        coin.setAttribute('transform','translate('+(213+i%9*28)+' '+(69-Math.floor(i/9)*25)+') scale(1.12)')
        plate.append(coin)
      })
      // Do not separate the price tag from its string.
      till.querySelector('.hang-direction')?.remove()
      const string=pieces.querySelector(':scope > path')
      if(string)string.setAttribute('d','M58 91Q105 9 51 4')
      place('more',-8,-5)
      place('up',3,-62)
      place('down',11,-7)
    }else{
      add(till,'<rect x="150" y="417" width="340" height="82" rx="20" fill="#ffebac"/>')
      add(till,text(183,89,'点果蔬或拖上秤')+text(183,146,'每份 0.1 千克')+
        '<path d="M77 243H560L580 362 539 386H92L58 362Z" fill="#fff1bd"/>'+
        text(320,332,'每千克 '+(price/100).toFixed(2)+' 元','#143f3b',42))
    }
  }else{
    for(const id of ['yuan','jiao','fen']){
      const coin=item(id)
      if(!coin)continue
      const glyph=coin.querySelector('[class^="count-"]')
      if(glyph)glyph.setAttribute('transform',glyph.getAttribute('transform').replace(' 316)',' 320)').replace(/scale\([^)]+\)/,'scale(.67)'))
      coin.querySelector('text').setAttribute('y',351)
      coin.querySelector('[data-ga-delta]').setAttribute('y',398)
    }
    place('big',-6,0)
    place('yuan',-3,-27)
    place('jiao',3,-74)
    place('fen',5,-4)
    const diff=s.paid-s.estimate*100
    const detail=diff===0?'与估价相同':(diff<0?'低于估价 ':'高于估价 ')+(Math.abs(diff)/100).toFixed(2)

    add(recipient,'<g class="hands" fill="#ffd49c" stroke="#733c22" stroke-width="4"><path d="M395 158Q367 176 397 202Q422 218 450 186L429 183Q415 194 415 170Z"/><path d="M602 158Q630 176 600 202Q575 218 547 186L568 183Q582 194 582 170Z"/></g>')
    add(till,'<path d="M300 114H387L363 94M387 114L363 134" fill="none" stroke="#ffdf83" stroke-width="9"/>')
    const span=Math.max(s.paid,s.estimate*100,100)
    const mark=103+420*s.estimate*100/span
    add(scale,'<path d="M103 418H523" stroke="#113e3d" stroke-width="13" stroke-linecap="round"/>'+
      '<path d="M103 418h'+420*s.paid/span+'" stroke="#9af2ce" stroke-width="13" stroke-linecap="round"/>'+
      '<path d="M'+mark+' 405v28" stroke="#ffdf83" stroke-width="8"/>'+text(316,515,detail,'#fff4d8',31))
  }
  if(active&&active!=='knob'&&active!=='buyer'){
    const next=item(active)||item('right')||item('yuan')||item('left')
    next?.focus({preventScroll:true})
    if(next?.matches(':focus-visible'))next.scrollIntoView({block:'nearest',inline:'nearest'})
  }
}

// game-api.md, Visible world and art stage. Mark the painted part itself.
// Never mark the HUD, transparent scale rails, hint/retry controls or drag ghosts.
function updateScale(s, previous, scale) {
  const x = 50 + 18*s.weight
  const mass = s.weight/10+' 千克'
  const handle = scale.querySelector('[data-scale]')
  // Another tap can interrupt an earlier stroke before it returns home.
  scale.querySelector('.pointer').removeAttribute('transform')
  handle.dataset.scale = x
  handle.setAttribute('aria-valuenow',s.weight)
  handle.setAttribute('aria-valuetext',mass)
  handle.querySelector('[data-act=left]').setAttribute('width',x-24)
  const right = handle.querySelector('[data-act=right]')
  right.setAttribute('x',x)
  right.setAttribute('width',616-x)
  const pointer = scale.querySelector('.pointer')
  pointer.querySelector('path')?.remove() // initial direction arrow
  pointer.querySelector('rect').setAttribute('x',x-17)
  pointer.querySelector('circle').setAttribute('cx',x)
  scale.querySelector('.scale-reading text').textContent = mass
  const portions = scale.querySelectorAll('.basket > .portion')
  for(let i=previous-1;i>=s.weight;i--)portions[i].remove()
  if(s.weight>previous){
    const last = portions[previous-1]
    const extra = document.createDocumentFragment()
    for(let i=previous;i<s.weight;i++){
      const portion = last.cloneNode(true)
      portion.setAttribute('transform','translate('+(65+i%6*49)+' '+(345-Math.floor(i/6)*30)+') scale(.52)')
      extra.append(portion)
    }
    last.after(extra)
  }
  scale.querySelector('.weigh-preview')?.remove()
  scale.querySelector('.till-stamp')?.remove()
  scale.querySelector('[data-ga-prompt]')?.removeAttribute('data-ga-prompt')
  scale.querySelector('.shop-art')?.remove()
}

function marketProps(s){
  if(s.passed||s.returned)return
  const board=document.getElementById('board')
  const [veg]=s.spec
  function describe(piece,id,label){
    if(!piece||!piece.onclick||!piece.onkeydown)return
    piece.dataset.gaWorldObject=id
    piece.setAttribute('aria-label',label)
  }
  const prop=(action,id,label)=>{
    const piece=board.querySelector('svg .shop-art > g[data-ga-action="'+action+'"]')
    describe(piece,id,label)
  }
  if(!s.locked){
    const weight='，秤上 '+s.weight/10+' 千克'
    const pan=board.querySelector('#art .basket')
    // Raised brass rim behind the produce, distinct from the adjacent readout.
    if(!pan?.querySelector('[data-rim]'))pan?.insertAdjacentHTML('afterbegin','<path data-rim="" d="M47 350L60 283Q183 241 326 283L340 350Z" fill="#955324" stroke="#edae55" stroke-width="6"/>')
    if(s.weight){
      describe(board.querySelector('#art .basket'),'produce-pan','从秤盘取回一份'+veg+weight)
      prop('left','return-crate','放回一份'+veg+weight)
    }
    if(s.weight<30)prop('right','loose-produce','取一份'+veg+'，加 0.1 千克'+weight)
    if(s.weight<=20)prop('jump','produce-crate','取一筐'+veg+'，加 1 千克'+weight)
    const price='，当前估价 '+s.estimate+' 元'
    if(s.estimate<=95)prop('more','five-counters','加五枚一元筹码'+price)
    if(s.estimate<100)prop('up','one-counter','加一枚一元筹码'+price)
    if(s.estimate)prop('down','returned-counter','取回一枚一元筹码'+price)
    prop('lock','price-tag','把估价牌挂到秤上'+price)
  }else{
    const paid='，钱袋中有 '+(s.paid/100).toFixed(2)+' 元'
    for(const [id,name,unit,value] of [['big','five-yuan-note','五元纸钞',500],['yuan','yuan-coin','一元硬币',100],['jiao','jiao-coin','一角硬币',10],['fen','fen-coin','一分硬币',1]]){
      if(s.paid+value<=10000)prop(id,name,'放入'+unit+paid)
    }
    // The receipt area also contains instructions. Only the illustrated customer
    // is a prop; activate the same enclosing keyboard target for the whole area.
    const area=board.querySelector('#art .recipient')
    const buyer=area?.querySelector('.buyer')
    if(buyer&&area.onclick){
      buyer.dataset.gaWorldObject='customer'
      area.setAttribute('aria-label','交给顾客核对'+paid)
    }
    const bag=board.querySelector('svg .shop-art > g[data-ga-action="submit"]')
    describe(bag,'money-pouch','将钱袋交给顾客核对，'+bag.getAttribute('aria-label'))
  }
}

// Serve loose produce or a full crate from the shelf. Return an individual
// portion by tapping the fruit on the pan; the rim and fruit both remove one.
function produceShelf(s,api,archive){
  if(s.passed||s.returned||s.locked)return
  const board=document.querySelector('#board')
  const item=id=>board.querySelector('[data-ga-action="'+id+'"]')
  const colour=['#ce3523','#f68b1c','#75a934'][s.level]
  const fruit=(x,y,r)=>'<g class="loose" transform="translate('+x+' '+y+') scale('+r/30+')">'+
    '<circle r="29" fill="'+colour+'" stroke="#672e1a" stroke-width="3"/>'+
    '<path d="M-17 -6Q-16 -15 -7 -17" fill="none" stroke="#ffe4b2" stroke-width="5" stroke-linecap="round"/>'+
    '<path d="M0 -26Q-4 -44 23 -39Q19 -25 0 -26" fill="#3c913d" stroke="#123c29" stroke-width="3"/></g>'
  for(const [id,x,count] of [['left',130,0],['right',320,1],['jump',510,10]]){
    const target=item(id)
    if(!target)continue
    const preview=target.querySelector('[data-ga-preview]')
    const tray='<path d="M'+(x-80)+' 446h160l-13 64h-134Z" fill="#e8b56b" stroke="#753b1b" stroke-width="5"/>'
    let art=tray
    if(!count)art+='<path d="M171 436Q145 408 99 441L107 416M99 441L130 445" fill="none" stroke="#fff2b5" stroke-width="10"/>'
    if(count===1)art+=fruit(x,430,36)
    if(count===10)for(let i=0;i<10;i++)art+=fruit(x-56+(i%5)*28,447-Math.floor(i/5)*25,14)
    target.replaceChildren(preview)
    target.insertAdjacentHTML('afterbegin',art)
    preview.querySelector('text').setAttribute('y',495)
    target.setAttribute('aria-label',count?'取'+count+'份果蔬上秤':'从秤盘取回一份')
  }
  const basket=board.querySelector('.basket')
  if(basket&&s.weight){
    basket.setAttribute('aria-label','从秤盘取回一份')
    basket.onclick=e=>archive.move(api,'left',e)
  }
  // Price the order by moving the loose coins, without a rectangular keycap.
  for(const [id,x,n] of [['more',127,5],['up',317,1],['down',507,1]]){
    const slip=item(id)
    if(!slip)continue
    const face=slip.querySelector('[data-ga-preview]')
    const coins=Array.from(slip.querySelectorAll('.count-yuan'))
    const art=slip.firstElementChild
    art.remove()
    slip.insertAdjacentHTML('afterbegin','<ellipse cx="'+x+'" cy="357" rx="82" ry="49" fill="#401e14"/>')
    coins.forEach((c,i)=>{
      const dx=n===1?0:(i%3-1)*43+(i>2?21:0)
      c.setAttribute('transform','translate('+(x+dx)+' '+(n===1?339:325+Math.floor(i/3)*34)+') scale('+(n===1?2.7:1.8)+')')
    })
    const label=face.querySelector('text')
    label.setAttribute('fill','#fff1b9')
    label.setAttribute('y',396)
  }
}

// Denominations share shapes and colours on the price slips and on the cash.
// Show the player's choices only. Ten loose yuan roll up into one blue bundle.
function decorateStall(s){
  if(s.passed||s.returned)return
  const item=id=>document.querySelector('#board [data-ga-action="'+id+'"]')
  const coin=(x,y,r,kind='yuan')=>{
    if(kind==='ten'){
      const beads=Array.from({length:10},(_,i)=>'<circle cx="'+(i%5*4-8)+'" cy="'+(i<5?-3:3)+'" r="1.8" fill="#ffcd34"/>').join('')
      return '<g class="count-ten" transform="translate('+x+' '+y+') scale('+r/12+')"><rect x="-11" y="-8" width="22" height="16" rx="3" fill="#18466d"/>'+beads+'</g>'
    }
    const [fill,edge]=({yuan:['#ffcb42','#904419'],jiao:['#e1edf1','#41566f'],
      fen:['#ff9970','#883710']})[kind]
    return '<g class="count-'+kind+'" transform="translate('+x+' '+y+') scale('+r/12+')">'+
      '<circle r="11" fill="'+fill+'" stroke="'+edge+'" stroke-width="2"/>'+
      '<path d="M-5 0L0 -5L5 0L0 5Z" fill="'+edge+'"/></g>'
  }
  function row(n,x,y,r,step,kind){
    return Array.from({length:n},(_,i)=>coin(x+i*step,y,r,kind)).join('')
  }
  function stamp(id,art){
    const piece=item(id)
    if(piece)piece.querySelector('[data-ga-preview]').insertAdjacentHTML('beforebegin',art)
  }
  if(!s.locked){
    if(!item('lock'))return
    for(const [id,x,n] of [['more',127,5],['up',317,1],['down',507,1]]){
      const slip=item(id)
      if(!slip)continue
      slip.querySelector('text').setAttribute('y',389)
      stamp(id,row(n,x-(n-1)*15,338,14,30)+(id==='down'?
        '<path d="M488 354L526 321" stroke="#972214" stroke-width="7"/>':''))
    }
    const tag=item('lock')
    tag.querySelector('text').setAttribute('y',162)
    stamp('lock',row(Math.floor(s.estimate/10),201,84,10,26,'ten')+
      row(s.estimate%10,201,110,11,26))
    return
  }
  stamp('big',row(5,62,313,9,20))
  for(const [id,x,r] of [['yuan',247,12],['jiao',392,10],['fen',537,8]])
    stamp(id,coin(x,316,r,id))
  // The pouch holds visible stacks of the exact paid amount, including cents.
  stamp('submit',row(Math.floor(s.paid/1000),90,92,8,15,'ten')+
    row(Math.floor(s.paid/100)%10,82,205,9,19)+
    row(Math.floor(s.paid/10)%10,82,222,8,19,'jiao')+row(s.paid%10,82,238,7,19,'fen'))
}

// Keep the object silhouette during a drag, even with captions turned off.
function carriedPiece(token,b){
  const r=b.getBBox(),ns='http://www.w3.org/2000/svg'
  const icon=document.createElementNS(ns,'svg')
  icon.setAttribute('viewBox',[r.x,r.y,r.width,r.height].join(' '))
  icon.setAttribute('width',Math.min(115,b.getBoundingClientRect().width))
  icon.setAttribute('height',72)
  icon.setAttribute('aria-hidden','true')
  for(const child of b.children)if(!child.hasAttribute('data-ga-preview'))icon.append(child.cloneNode(true))
  token.classList.add('carried')
  token.append(icon)
}
function equipStall(s,api,archive,active){
  if(s.passed||s.returned)return
  const scale=document.querySelector('#art')
  const piece=scale.querySelector(s.locked?'.recipient':'.basket')
  if(!piece)return
  const id=s.locked?'submit':'right'
  if(!s.locked&&!s.weight)return
  piece.dataset.focus=s.locked?'buyer':'basket'
  piece.setAttribute('tabindex','0')
  piece.setAttribute('role','button')
  piece.setAttribute('aria-label',s.locked?'交给顾客核对钱袋':'点秤盘添加一格')
  piece.onclick=e=>{
    if(s.locked)document.querySelector('[data-ga-action="submit"]').onclick(e)
    else archive.move(api,id,e)
  }
  piece.onkeydown=e=>{
    if(!['Enter',' '].includes(e.key))return
    e.preventDefault()
    if(!e.repeat)piece.onclick(e)
  }
  if(active===piece.dataset.focus)piece.focus({preventScroll:true})
}

// Turn the illustrated pieces themselves into the focusable, actionable
// elements. The original button definitions supply names, previews and
// deltas. Restore them before the next render reuses permanent controls.
function marketScene(){
  const ns='http://www.w3.org/2000/svg'
  const detached=[]
  const board=document.getElementById('board')
  function restore(){
    for(const [marker,b] of detached.splice(0))marker.replaceWith(b)
  }
  function element(name,attrs={}){
    const el=document.createElementNS(ns,name)
    for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v)
    return el
  }
  function enable(s,api,archive,active){
    const scale=document.getElementById('art'),drawer=board.querySelector('aside > svg')
    if(s.passed||s.returned)return
    const pointer=scale.querySelector('.pointer')
    if(!s.locked && pointer){
      const handle=scale.querySelector('[data-scale]')
      // Keep the existing pointer-capture gesture on the painted slider.
      for(const [name,value] of Object.entries({
        role:'slider',tabindex:0,'aria-valuemin':0,'aria-valuemax':30,
        'aria-valuenow':s.weight,'aria-valuetext':s.weight/10+' 千克',
        'aria-label':'秤砣，左右键移动一格'}))handle.setAttribute(name,value)
      handle.dataset.focus='knob'
      handle.onkeydown=event=>{
        const id={ArrowLeft:'left',ArrowDown:'left',ArrowRight:'right',ArrowUp:'right',PageUp:'jump'}[event.key]
        if(id){event.preventDefault();api.step(id)}
      }
      if(active==='knob')handle.focus({preventScroll:true})
      if(s.turn===0)pointer.append(element('path',{d:'M21 0H85M62 -17L85 0 62 17',transform:'translate('+(50+s.weight*18)+' 82)',fill:'none',stroke:'#ad4219','stroke-width':7}))
    }
    // The shelf holds three hooked weights. The till holds either the price
    // tag and adjustment slips, or a pouch, note and three distinct coins.
    function wire(root,slots){
      const layer=root.querySelector('.shop-art')
      if(!layer)return
      layer.removeAttribute('aria-hidden')
      root.setAttribute('role','group')
      const pieces=Array.from(layer.children)
      for(const [id,start,count,x,y] of slots){
        const source=board.querySelector('button[data-ga-action="'+id+'"]')
        if(!source)continue
        const piece=element('g',{'data-ga-action':id,tabindex:0,role:'button',
          'aria-label':source.getAttribute('aria-label')||source.textContent,
          'data-object':source.dataset.object})
        if(source.dataset.gaPrompt)piece.dataset.gaPrompt=source.dataset.gaPrompt
        piece.append(...pieces.slice(start,start+count))
        const preview=element('g',{'data-ga-preview':'','data-ga-impact':source.querySelector('[data-ga-preview]')?.dataset.gaImpact||'medium'})
        const delta=source.querySelector('[data-ga-delta]')
        const caption=(value,baseline,size)=>{
          const t=element('text',{x,y:baseline,'font-size':size,fill:'#113e3d'})
          t.textContent=value
          preview.append(t)
          return t
        }
        if(delta){
          const money=delta.dataset.gaDelta==='paid'
          if(money)caption(source.querySelector('[data-ga-preview]').firstChild.textContent.trim(),y-19,30)
          const t=caption(delta.textContent,money?y+16:y,money?26:34)
          t.dataset.gaDelta=delta.dataset.gaDelta
          t.dataset.gaValue=delta.dataset.gaValue
        }else caption(source.textContent,y,id==='submit'?34:40)
        if(id==='lock'){
          const hang=caption('挂牌',241,31)
          hang.setAttribute('fill','#ffedb9')
        }
        piece.append(preview)
        layer.append(piece)
        const marker=document.createComment('equipment')
        source.replaceWith(marker)
        detached.push([marker,source])
        piece.onclick=event=>archive.move(api,id,event)
        piece.onkeydown=event=>{
          if(!['Enter',' '].includes(event.key))return
          event.preventDefault()
          if(!event.repeat)piece.onclick(event)
        }
        if(active===id)piece.focus({preventScroll:true})
      }
    }
    wire(scale,[['left',0,1,130,476],['right',1,1,320,476],['jump',2,1,510,476]])
    wire(drawer,s.locked?
      [['big',0,1,102,361],['submit',1,3,157,159],['yuan',4,1,247,361],['jiao',5,1,392,361],['fen',6,1,537,361]]:
      [['lock',0,4,329,141],['more',6,1,127,371],['up',7,1,317,371],['down',8,1,507,371]])
  }
  return {restore,enable}
}

// The painted stall owns each hanging tag, note and coin. Keep the existing
// keyboard targets and their live amount previews on top of the same objects.
function paintEquipment(s) {
  const board=document.getElementById('board')
  board.classList.add('wide-stall')
  if(s.returned||s.passed)return
  const art=document.getElementById('art'), till=board.querySelector('aside > svg')
  const layer=(root,content)=>root.insertAdjacentHTML('beforeend',
    '<g aria-hidden="true" class="shop-art">'+content+'</g>')
  const line=(path,color,width)=>'<path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round"/>'
  const box=(x,y,w,h,r,color)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+color+'"/>'
  const circle=(cx,cy,r,fill)=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+fill+'"/>'
  const at=(x,y,body)=>'<g transform="translate('+x+' '+y+')">'+body+'</g>'
  const cream='#fff5d4',ink='#193e3b',gold='#ffd76d',shadow='#512c20'
  if(!s.locked){
    let weights=''
    for(let i=0;i<3;i++){
      const x=130+i*190
      weights+=at(x,421,circle(0,3,21,'#bf7836')+circle(0,3,10,ink)+
        '<path d="M-55 5H55L78 84H-78Z" fill="'+(i===1?gold:'#edbd70')+'"/>'+
        line('M-71 77H71','#995624',7)+line('M-47 13H47','#ffebac',5))
    }
    layer(art,weights)
    if(!board.querySelector('[data-ga-action=lock]'))return
    let labels=box(135,58,370,150,24,shadow)+box(135,50,370,150,24,gold)+
      box(149,65,342,119,15,cream)+circle(171,125,14,ink)+
      line('M171 125Q88 123 93 83T112 32','#efb764',7)+
      '<g class="hang-direction">'+line('M122 224H45L69 202M45 224L69 246',gold,10)+'</g>'
    for(let i=0;i<3;i++){
      const x=42+i*190
      const off=i===2&&!s.estimate
      labels+=at(x,304,box(0,6,170,105,14,shadow)+box(0,0,170,105,14,off?'#e3c9a8':cream)+
        circle(9,52,9,'#663820')+circle(161,52,9,'#663820')+
        line('M21 13H149M21 92H149',i===2?'#ac5537':'#247558',5))
    }
    layer(till,labels)
    if(!s.estimate){
      const inactive=[...till.querySelectorAll('text')].find(el=>el.textContent==='−1元')
      if(inactive)till.append(inactive)
    }
  }else{
    const notes=at(40,295,box(0,3,124,119,8,shadow)+box(0,0,124,119,8,'#b0efbd')+
      box(8,8,108,103,7,'#24664e')+box(12,12,100,95,6,'#ceffd4')+
      line('M18 18H40M84 101H106','#39825f',5))
    let purse='<path d="M81 35Q154 64 236 35L213 83Q305 213 226 241H84Q8 211 104 83Z" fill="#c16029"/>'+
      line('M102 81Q153 99 212 81',gold,10)+box(42,104,231,88,20,cream)
    for(let i=1;i<4;i++){
      const rim=i===1?'#ad6820':i===2?'#678d94':'#b56536'
      purse+=at(102+i*145,357,circle(0,1,62,shadow)+circle(0,0,62,rim)+
        circle(0,0,57,i===1?gold:'#dceae7')+circle(0,0,51,rim)+circle(0,0,48,i===1?cream:'#ebf8f5'))
    }
    layer(till,notes+purse)
  }
  for(const [id,short] of [['hint','提示'],['reset','重称']]){
    const button=board.querySelector('[data-ga-action="'+id+'"]')
    if(!button)continue
    const preview=button.querySelector('[data-ga-preview]')
    if(preview)preview.textContent=short
    else button.textContent=short
  }
}

// Insert before play.js and call marketObjects(s,api,archive) after cues().
// Only the rendered objects change. Each drop uses the same trusted event,
// legal move and learner session as the equivalent native button.
function marketObjects(s,api,archive,scene,active){
  // Starting the next order immediately must not carry the last sale over it.
  for(const flight of document.querySelectorAll('[data-exchange-flight]')){
    flight.exchangeMotion.cancel()
    flight.remove()
  }
  const board=document.getElementById('board')
  const scale=document.getElementById('art')
  const till=board.querySelector('aside > svg')
  const key=id=>board.querySelector('[data-ga-action="'+id+'"]')
  const svg=(el,html)=>el.insertAdjacentHTML('beforeend',html)
  const label=(x,y,t,size=32,fill='#143f3b')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'">'+t+'</text>'
  const cash=n=>(n/100).toFixed(2)
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
  const dragTargets=new Map()
  const failed=s.returned,done=failed||s.passed
  const order=s.spec[0]+' '+s.spec[2]/10+' 千克'
  board.classList.add('counter-world')
  board.dataset.outcome=failed?'returned':s.passed?'sold':'open'
  for(const b of board.querySelectorAll('[data-object]')){
    delete b.dataset.object
    b.removeAttribute('aria-label')
    b.onpointerdown=null
  }
  function place(id,x,y,w,h,kind,name,target){
    const b=key(id)
    if(!b)return
    if(x!==null){
      Object.assign(b.style,{left:x/6.4+'%',width:w/6.4+'%'})
      b.style.setProperty('top',y/5.6+'%','important')
      b.style.setProperty('height',h/5.6+'%','important')
    }
    b.dataset.object=kind
    b.title=name
    b.setAttribute('aria-label',name)
    if(target)dragTargets.set(b,{id,target})
    return b
  }
  const customer='<g class="buyer" transform="translate(61 24) scale(.81)"><path d="M163 383Q151 284 235 267H398Q486 284 477 383Z" fill="#eb8740"/><ellipse cx="320" cy="243" rx="106" ry="100" fill="#402f32"/><ellipse cx="320" cy="257" rx="91" ry="85" fill="#ffd49c"/><path d="M222 234Q257 100 411 191L422 238L332 196Q298 234 222 234" fill="#402f32"/><g fill="#143f3b"><circle cx="286" cy="252" r="8"/><circle cx="354" cy="252" r="8"/></g><path d="M290 294 Q320 '+(failed?262:327)+' 350 294" stroke="#82321c" stroke-width="9" stroke-linecap="round" fill="none"/></g>'
  if(!done&&!s.locked&&!key('lock'))svg(till,'<g transform="translate(-20 -2) scale(.51)">'+customer+'</g>')
  if(done){
    finishExchange(s,scale,till,customer,reduced)
    return
  }
  till.setAttribute('aria-label',"估价和付款")
  const dropScale=()=>s.locked?till.querySelector('.recipient'):scale.querySelector('.basket')
  const reach=id=>()=>key(id)
  const tray=s.locked
  if(!tray){
    for(const id of ['left','right','jump'])place(id,null,0,0,0,'weight',key(id)?.textContent+'，点按或拖到秤上',dropScale)
  }
  // Pricing and payment both use the same paper price tag and the same
  // reference line. Their values come entirely from the learner's choices.
  if(tray||key('lock'))till.innerHTML='<rect x="0" y="0" width="640" height="560" rx="26" fill="#864723"/>'+
    Array.from({length:7},(_,i)=>'<rect y="'+(80*i)+'" width="640" height="77" rx="9" fill="'+(i%2?'#d1894d':'#ce7d42')+'"/>').join('')+
    '<rect x="20" y="18" width="600" height="253" rx="32" fill="#113e3d"/><rect x="20" y="284" width="600" height="255" rx="24" fill="#663820"/>'
  const estimate=s.estimate*100
  if(!tray&&key('lock')){
    svg(till,'<path d="M294 18V68M346 18V68" stroke="#e6c281" stroke-width="12"/>')
    const tag=place('lock',135,50,370,150,'price','估价 '+s.estimate+' 元，点按或拖到秤上记下估价',dropScale)
    tag.querySelector('[data-ga-preview]').textContent='估价 '+s.estimate+' 元'
    for(const [i,id] of ['more','up','down'].entries()){
      const b=place(id,42+190*i,304,170,105,'ticket',key(id)?.textContent+'，点按或拖到估价牌',reach('lock'))
      if(!b&&id==='down')svg(till,label(500,372,'−1元',31,'#143f3b'))
    }
    place('hint',42,432,265,94,'tool','看提示')
    place('reset',332,432,265,94,'tool','重新称重')
  }else if(tray){
    // A movable knot on the payment line compares the cash in the pouch
    // to the hanging estimate. It never compares it to a hidden answer.
    const span=Math.max(estimate,s.paid,100)
    const mark=342+230*estimate/span,fill=230*s.paid/span
    const diff=s.paid-estimate
    const delta=diff===0?'与估价相同':(diff<0?'低于估价 ':'高于估价 ')+cash(Math.abs(diff))
    svg(till,'<path d="M465 18V73" stroke="#e6c281" stroke-width="10"/><path d="M324 49H580V130H324L297 89Z" fill="#ffdf86"/>'+
      label(448,103,'估 '+s.estimate+' 元',35)+
      '<path d="M342 165H572" stroke="#6e9790" stroke-width="18" stroke-linecap="round"/><path d="M342 165h'+fill+'" stroke="#82efc2" stroke-width="18" stroke-linecap="round"/>'+
      '<path d="M'+mark+' 139v52" stroke="#ffdc61" stroke-width="8"/>'+label(453,233,delta,31,'white'))
    const bag=place('submit',41,44,232,198,'bag','实付 '+cash(s.paid)+' 元，'+delta+'。点按或拖给顾客核对',dropScale)
    bag.querySelector('[data-ga-preview]').textContent='交付 '+cash(s.paid)
    for(const [i,id] of ['big','yuan','jiao','fen'].entries()){
      place(id,40+i*145,295,124,124,'coin',key(id)?.textContent+'，点按或拖进钱袋',reach('submit'))
    }
    for(const [i,id] of ['clear','back','hint','reset'].entries()){
      place(id,40+i*145,437,124,95,'tool',({clear:'收回钱款',back:'重新估价',hint:'看提示',reset:'重新称重'})[id])
    }
    svg(scale,'<g class="recipient"><rect x="35" y="411" width="570" height="107" rx="25" fill="#fff3cd"/>'+
      '<g transform="translate(-81 323) scale(.49)">' +customer+'</g>'+label(356,478,'交付',34)+'<path d="M265 464H151L183 442M151 464L183 486" fill="none" stroke="#9c410d" stroke-width="10"/></g>')

  }
  // Native button clicks and keyboard activation retain the original
  // archive handlers. A drag that misses never falls through to a click.
  paintEquipment(s)
  scene.enable(s,api,archive,['left','right','jump'].includes(active)?null:active)
  equipStall(s,api,archive,active)
  decorateStall(s)
  produceShelf(s,api,archive)
  marketProps(s)
  canopy(s,customer,active)
  for(const {id,target} of dragTargets.values()){
    const b=key(id)
    if(!b)continue
    {
      const preference=matchMedia('(prefers-reduced-motion: reduce)')
      // A keyboard or tap activation sends the chosen piece along the same
      // path as a drag. The animation cannot intercept the next action.
      const activate=b.onclick
      b.onclick=event=>{
        if(id==='submit'||preference.matches)return activate(event)
        const from=b.getBoundingClientRect(),to=target()?.getBoundingClientRect()
        if(to){
          const token=document.createElement('div')
          token.className='market-ghost'
          token.dataset.object=b.dataset.object
          carriedPiece(token,b)
          document.body.append(token)
          const points=[[from.x+from.width/2,from.y+from.height/2,1],
            [to.x+to.width/2,to.y+to.height*(id==='submit' ? .81 : .5),.6]]
          deliver(token,points,preference)
        }
        activate(event)
      }
    }
    b.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return
      const zone=target()
      if(!zone)return
      let ghost
      b.setPointerCapture(e.pointerId)
      const controller=new AbortController()
      const opts={signal:controller.signal}
      function move(ev){
        if(ev.pointerId!==e.pointerId)return
        if(!ghost&&Math.hypot(ev.clientX-e.clientX,ev.clientY-e.clientY)<7)return
        if(!ghost){
          ghost=document.createElement('div')
          ghost.className='market-ghost'
          ghost.dataset.object=b.dataset.object
          carriedPiece(ghost,b)
          document.body.append(ghost)
          zone.classList.add('drop-here')
        }
        ghost.style.left=ev.clientX+'px'
        ghost.style.top=ev.clientY+'px'
      }
      function end(ev){
        if(ev.pointerId!==e.pointerId)return
        controller.abort()
        if(!ghost)return
        ghost.remove()
        zone.classList.remove('drop-here')
        const r=zone.getBoundingClientRect()
        if(ev.type!=='pointerup')return
        const stop=click=>{if(click.detail){click.preventDefault();click.stopImmediatePropagation()}}
        b.addEventListener('click',stop,true)
        setTimeout(()=>b.removeEventListener('click',stop,true),0)
        if(ev.clientX>=r.left&&ev.clientX<=r.right&&ev.clientY>=r.top&&ev.clientY<=r.bottom&&b.dataset.gaAction===id)
          archive.move(api,id,ev)
      }
      b.addEventListener('pointermove',move,opts)
      for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,end,opts)
    }
  }
}

function orderCues(){
  const $=id=>document.getElementById(id)
  const panel=document.createElement('div')
  panel.id='order-note'
  panel.setAttribute('role','status')
  $('goal').dataset.gaGoal=''
  $('goal').after(panel)
  // Keep profile status beside the practice links, away from the scale.

  const labels={right:'再加一格',left:'减一格',jump:'加十格',lock:'称好后记下整元估价',
    reset:'重称',back:'重估',hint:'复习方法',
    submit:'请顾客核对本单',next:'换单',clear:'收回'}
  let last
  return (s,api,retry)=>{
    panel.replaceChildren()
    const profile=document.querySelector('nav small')
    if(profile)document.querySelector('details').before(profile)
    const failed=s.returned,won=api.status()==='won'
    const message=(text,key,value)=>{
      const el=document.createElement('span')
      el.textContent=text
      if(key)el.dataset[key]=value
      panel.append(el)
    }
    const previous=last
    if(failed){
      message('退单 · 本单三次核对有误','gaCause','')
      $('next').textContent='复习后重试本单'
      $('next').onclick=()=>retry(s.level)
    }else if(won)message('三单都已成交，试试下面的新情境！')
    else if(s.passed)message('已收款，准备下一单。')
    else {
      const left=3-(s.rejections||0)
      message(left===1?'再错退单！':'三错退单 '+(3-left)+'/3')
      if(s.level===0 && s.weight===11 && last===10 && !s.locked){
        message('已加一格','gaConfirmed','right')
        $('goal').textContent+=' · 再加一格'
      }
      if(s.level===0 && s.weight===10 && !s.locked){
        const b=$('board').querySelector('[data-ga-action=right]')
        if(b){
          b.dataset.gaPrompt='right'
          b.classList.add('lead')
        }
      }
    }
    last=s.weight
    const deltas={left:-1,right:1,jump:10,more:5,up:1,down:-1,big:500,yuan:100,jiao:10,fen:1}
    const units={weight:'格',estimate:'元',paid:'分'}
    const max={weight:30,estimate:100,paid:10000}
    for(const meter of Object.keys(units)){
      if(meter==='paid'&&!s.locked || meter==='estimate'&&s.locked)continue
      const m=document.createElement('span')
      m.textContent=({weight:'秤',estimate:'估',paid:'付'})[meter]+s[meter]+units[meter]
      Object.assign(m.dataset,{gaMeter:meter,gaMin:0,gaMax:max[meter]})
      panel.append(m)
    }
    for(const b of $('board').querySelectorAll('button[data-ga-action]')){
      const id=b.dataset.gaAction
      if (b.style.width.endsWith('%')){
        b.style.left=(parseFloat(b.style.left)+.8)+'%'
        b.style.width=(parseFloat(b.style.width)-1.6)+'%'
      }
      const preview=document.createElement('span')
      preview.dataset.gaPreview=''
      preview.dataset.gaImpact=['lock','submit'].includes(id)?'high':id==='hint'?'low':'medium'
      const title=labels[id]||b.textContent
      b.title=title
      function delta(meter,n){
        const change=document.createElement('span')
        change.textContent=(n>0?'+':'')+n+units[meter]
        change.dataset.gaDelta=meter
        change.dataset.gaValue=n
        preview.append(change)
      }
      if(id in deltas){
        const meter=['left','right','jump'].includes(id)?'weight':['more','up','down'].includes(id)?'estimate':'paid'
        if(meter==='paid')preview.append(b.textContent+' ')
        delta(meter,deltas[id])
        b.replaceChildren(preview)
      }else{
        preview.textContent=title
        if(['reset','next'].includes(id)){
          if(s.weight!==10)delta('weight',10-s.weight)
          if(!s.locked && s.estimate)delta('estimate',-s.estimate)
        }
        if(['reset','next','back','clear'].includes(id)&&s.paid)delta('paid',-s.paid)
        if(preview.querySelector('[data-ga-delta]')){
          preview.id='outcome-'+id
          b.setAttribute('aria-describedby',preview.id)
          panel.append(preview)
        }else{
          b.removeAttribute('aria-describedby')
          preview.textContent=b.textContent
          b.replaceChildren(preview)
        }
      }
    }
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches && s.turn){
      const pointer=$('art').querySelector('.pointer')
      if(pointer && previous!==undefined && s.weight!==previous)pointer.weighOffset=(previous-s.weight)*18

    }
  }
}

// The story uses a mechanical scale and a cash drawer. Every key is the
// original native button, kept keyboard accessible and bound by play.js.
function setupStall(bar) {
  const $=id=>document.getElementById(id)
  document.body.classList.add('stall')
  weightPreview($('art'))
  const board=$('board'), scale=$('art').parentNode, till=board.querySelector('aside')
  const help=till.querySelector('details')
  help.querySelector('summary').textContent="练习说明"
  const instructions=document.createElement('p')
  instructions.textContent=help.lastChild.textContent
  help.lastChild.remove()
  help.append(instructions,bar,document.querySelector('footer'))
  board.after($('feedback'),$('apply'),help)
  board.addEventListener('click',()=>{
    if ($('feedback').textContent) $('feedback').scrollIntoView({block:'nearest'})
  })
  $('level').after(document.querySelector('main>small'))
  scale.className=till.className='station'
  $('art').addEventListener('pointerdown',event=>{
    if(event.target.closest('[data-scale]'))event.preventDefault()
  })
  $('art').setAttribute('viewBox','0 0 640 560')
  const drawer=document.createElementNS('http://www.w3.org/2000/svg','svg')
  drawer.setAttribute('viewBox','0 0 640 560')
  drawer.setAttribute('aria-label','估价和付款')
  till.prepend(drawer)
  const dark='#153f42',cream='#fff3cd',gold='#ffd16a',green='#23766a'
  const rect=(x,y,w,h,c,r=16)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
  const label=(x,y,t,c=dark,f=32)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${f}">${t}</text>`
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  const wood=many(7,i=>rect(0,80*i,640,78,i%2?'#cd854a':'#da9659',0)+
    `<path d="M0 ${80*i+15} q220 20 380 0 t260 0" stroke="#a95729" stroke-width="3" fill="none" opacity=".36"/>`)
  const shade=many(8,i=>rect(i*80,-30,80,76,i%2?'#b23e2b':'#ffe0a3',22)+rect(i*80,-38,80,76,i%2?'#e95e42':'#fff4d0',22))
  function key(parent,b,x,y,w,h,face=cream,round=14){
    parent.append(b)
    Object.assign(b.style,{left:x/6.4+'%',top:y/5.6+'%',width:w/6.4+'%',height:h/5.6+'%'})
    return rect(x,y+6,w,h,'#60371f',round)+rect(x,y,w,h,face,round)+rect(x+10,y+4,w-20,5,'#ffffff66',3)
  }
  const fruit=(x,y,i)=>`<g transform="translate(${x} ${y}) rotate(${i%2?12:-10})">
    <ellipse cy="7" rx="32" ry="29" fill="#753d24"/>
    ${dot(0,0,32,['#d8442e','#ee8726','#70a634'][i])}
    <path d="M-24 0Q-21 -20 -6 -21" stroke="#fff6c2" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M0 -25Q-2 -49 23 -43Q19 -24 0 -25L-15 -36" fill="#176651" stroke="#195541" stroke-width="4"/></g>`
  let lastLevel, previousWeight
  return function render(s,active,action) {
    if (lastLevel!==s.level) window.scrollTo(0,0)
    const portions=action==='submit'&&s.passed&&!s.returned&&lastLevel===s.level
      ? $('art').querySelectorAll('.basket > .portion') : null
    const reuse=portions?.length===s.weight
    lastLevel=s.level
    for(const old of board.querySelectorAll('button[data-piece]'))old.remove()
    const keys={}
    for(const b of [...$('controls').children]){
      b.dataset.piece='yes'
      keys[b.dataset.gaAction || b.textContent]=b
    }
    const [veg,price,target]=s.spec
    const weighing=!s.locked&&!s.returned, x=50+s.weight*18
    const mass=s.weight/10+' 千克'
    const order=veg+' '+target/10+' 千克 · '+(price/100).toFixed(2)+' 元/千克'
    $('goal').textContent=order+(weighing && s.weight===target?' · 估到元':'')
    const units=reuse?0:s.weight
    let left=wood+rect(14,48,612,492,dark,34)+rect(24,55,592,474,green,28)+
      (s.locked&&!s.passed&&!s.returned?
        '<g class="payment-table">'+rect(29,52,582,145,'#103f40',20)+
        (s.paid?rect(53,76,534,96,cream,10)+label(320,135,mass+' × '+(price/100).toFixed(2)+' 元/千克',dark,36):'')+
        '</g>':
        rect(32,58,576,123,cream,18)+rect(50,101,540,6,dark,0)+
      many(31,i=>rect(48+i*18,104,4,i%5?12:24,dark,1)+(i%5?'':label(50+i*18,159,i/10)))+
      '<g class="pointer">'+rect(x-17,63,34,41,dark,7)+dot(x,82,9,gold)+'</g>')+
      rect(40,196,560,208,'#103f40',22)+
      '<g class="basket"><path d="M42 329H340L314 380H70Z" fill="#dd8a39" stroke="#ffdd80" stroke-width="5"/>'+many(units,i=>'<g class="portion" transform="translate('+(65+i%6*49)+' '+(345-Math.floor(i/6)*30)+') scale(.52)">'+fruit(0,0,s.level)+'</g>')+
      rect(47,364,300,17,cream,8)+rect(69,379,252,10,gold,4)+
      '</g>'+'<g class="scale-reading">'+label(472,375,mass,gold,38)+'</g>'+shade
    if(weighing)left+=`<g data-scale="${x}">
      <rect data-act="left" x="24" y="52" width="${x-24}" height="128" fill="transparent"/>
      <rect data-act="right" x="${x}" y="52" width="${616-x}" height="128" fill="transparent"/></g>`
    if(weighing){
      for(const [i,b] of [...$('controls').children].slice(0,3).entries()){
        b.textContent=['− 1 份','＋ 1 份','＋ 10 份'][i]
        key(scale,b,42+i*190,422,176,86,i===2?gold:cream);if(i===0)left+=rect(39,403,562,10,'#995723',5)
      }
    }else if(!s.passed || $('reset').hidden) left+=label(320,478,'估价 '+s.estimate+' 元',cream)
    const paid=(s.paid/100).toFixed(2)
    let right=wood+rect(18,52,604,489,'#713b26',32)+rect(25,50,590,480,'#edb65c',30)+
      rect(40,62,560,133,dark,16)+shade
    if(s.passed||s.returned){
      right+=label(320,145,'已成交 · '+paid+' 元',cream,42)+rect(65,222,510,152,cream)+
        label(320,279,veg+'  '+s.weight/10+' × '+(price/100).toFixed(2))+
        label(320,339,'应付 '+paid+' 元')+key(till,$('next'),62,401,516,98)
      if (!$('reset').hidden){
        const width=s.passed&&stackedCounter()?176:320
        left+=key(scale,$('reset'),320-width/2,422,width,86)
      }
    }else if(weighing){
      right+=label(377,112,veg,cream,38)+label(377,169,target/10+' 千克',gold,44)
      if(!keys.lock){
        right+=rect(50,215,540,181,cream)+label(320,284,'点果蔬或拖上秤')+
          label(320,352,'每份 0.1 千克')+key(till,$('hint'),150,417,340,82)
      }else{
        const choices=[...$('controls').children]
        for(const [i,b] of choices.slice(0,3).entries()){
          b.textContent=['＋ 5 元','＋ 1 元','− 1 元'][i]
          right+=key(till,b,47+i*187,211,171,81)
        }
        right+=key(till,keys.lock,47,312,546,88,gold)+key(till,$('hint'),47,420,262,80)+key(till,$('reset'),330,420,264,80)
      }
    }else{
      right+=label(320,118,'实付 '+paid+' 元',gold,44)+label(320,170,'半分进一分',cream)
      for(const [i,b] of [...$('controls').children].entries()){
        if(i<4){
          b.textContent=['5 元','1 元','1 角','1 分'][i]
          right+=key(till,b,46+i*140,210,124,103,i<2?'#c1edcc':'#fff1c5',i<2?12:50)
        }else right+=key(till,b,46+(i-4)*282,332,265,76)
      }
      right+=key(till,$('hint'),46,426,120,78)+key(till,$('reset'),175,426,182,78)+key(till,$('submit'),368,426,226,78)
    }
    const surface=$('art')
    if(weighing && s.weight!==target && !surface.querySelector('.offers') && s.weight>0 && previousWeight>0 &&
       ['right','left','jump'].includes(action) && surface.querySelector('[data-scale]') &&
       surface.querySelectorAll('.basket > .portion').length===previousWeight){
      stopCounterMotion()
      updateScale(s,previousWeight,surface)
    }else{
      surface.innerHTML=left
      if(reuse)surface.querySelector('.basket').append(...portions)
    }
    previousWeight=weighing?s.weight:null
    if(weighing)drawer.replaceChildren()
    else if(!s.passed&&!s.returned)drawer.innerHTML=right
    if(active)board.querySelector('[data-ga-action="'+active+'"]')?.focus({preventScroll:true})
  }
}

;(() => {
  const $ = id => document.getElementById(id)
  const query = new URLSearchParams(location.search)
  const difficulty = /^[012]$/.test(query.get('difficulty')) ? Number(query.get('difficulty')) : null
  const scenario = query.get('skill') || 'checkout'
  const {env, advanceOrder, screen} = window.GAME_RULES
  const links = []
  function updateLinks() {
    const next = advanceOrder(api.state().seed)
    for (const [link,query] of links) link.href = `?${query()}&seed=${next}`
  }
  const archive = marketArchive(difficulty, query)
  let retryLevel=null
  const kernel = window.GAKernel(window.GAME_RULES, reset => seed => reset(seed, s => {
    archive.resume(s)
    if(retryLevel!==null){
      Object.assign(s,window.GAME_RULES.start(retryLevel))
      retryLevel=null
    }
    if (difficulty !== null) env.setup(s, {difficulty, spec:env.task({seed:s.seed, difficulty, scenario})})
  }))
  const api = kernel.api
  let syncFlow
  api.structureWitness=()=>({routes:[{"seed":1,"actions":["right","right","bid1","pack1","submit","next","right","right","right","right","right","right","right","bid2","pack0","submit","next","jump","right","right","right","right","right","right","bid1","pack1","submit"]}]})
  api.structureParameters=window.GAME_RULES.structureParameters
  api.setStructureParameter=window.GAME_RULES.setStructureParameter
  const paymentMessage=paymentNotice()
  let quoteToFix
  function draw(event,move) {
    const correction=event==='step'&&move.id==='clear'&&quoteToFix
    const s = api.state(), ended = api.status() !== 'playing'
    const {art, readout, buttons, goal, feedback} = screen(s)
    updateLinks()
    const active = document.activeElement?.dataset.gaAction||document.activeElement?.dataset.focus
    const weighKey=active==='right'||active==='left'||active==='jump'
    if(s.passed||s.returned||event==='reset'){
      for(const token of document.querySelectorAll('[data-delivery-preview]')){
        token.finishDelivery()
      }
    }
    scene.restore()
    const legal = new Set(api.legalActions().map(a => a.id))
    $('level').textContent = s.remaining < 0 ? `第 ${s.level+1} / 3 关` : `新单 ${s.seed} · 剩 ${s.remaining} 步`
    if (s.skill) $('level').textContent = `${s.second?2:1}/2 · 剩 ${s.remaining} 步`
    $('goal').textContent = goal
    if(!stall)$('art').innerHTML = art
    $('readout').textContent = readout
    $('feedback').textContent = stall?paymentMessage(s,event==='step'?move.id:null,feedback):feedback
    $('feedback').classList.toggle('win', s.passed)
    $('controls').replaceChildren()
    function bind(b, id) {
      b.disabled = !legal.has(id)
      if (b.disabled) delete b.dataset.gaAction
      else b.dataset.gaAction = id
      b.onclick = event => archive.move(api, id, event)
    }
    for (const [id, label] of ended ? [] : buttons) {
      const b = document.createElement('button')
      b.textContent = label
      bind(b, id)
      $('controls').append(b)
      if ((!stall || !weighKey) && active === id && !b.disabled) b.focus({preventScroll:true})
    }
    for (const id of ['submit', 'reset', 'hint', 'next']) bind($(id), id)
    $('submit').textContent = s.remaining>=0 ? '核对' : '提交方案'
    $('hint').hidden = ended || !!s.checked
    $('submit').hidden = (s.remaining>=0 && !s.typing) || s.passed || ended || !!s.checked
    $('next').hidden = !s.passed && !ended
    $('reset').hidden = ended || s.remaining>=0
    $('next').textContent = ended ? (s.remaining < 0 ? '三关完成 · 从头再玩' : '重试本单') : '下一关 →'
    if (ended && s.skill) $('next').textContent = s.passed ? '两单完成 · 再练一组' : '重新练这组'
    if (ended) {
      $('next').disabled = false
      $('next').removeAttribute('aria-describedby')
      $('next').dataset.gaUi = 'restart'
      $('next').onclick = () => api.reset(s.skill && s.passed ? advanceOrder(s.seed) : s.seed)
    } else delete $('next').dataset.gaUi
    if (s.remaining<0) {
      $('submit').hidden = !legal.has('submit')
      $('reset').hidden = !legal.has('reset')
    }
    if (stall){
      const wait=$('wait')
      bind(wait,'wait')
      wait.hidden=ended
      stall(s,weighKey?null:active,event==='step'?move.id:null)
      cues(s,api,level=>{retryLevel=level;api.reset(s.seed)})
      if(event==='step'&&move.id==='clear'&&s.locked&&!s.paid){
        const meter=document.querySelector('#order-note [data-ga-meter=paid]')
        if(meter)meter.textContent='空袋 · 付0分'
      }
      marketObjects(s,api,archive,scene,active)
      quoteToFix=s.refusal?.match(/估价偏[高低]/)?.[0]
      offerShelf(s,api,archive,correction?null:active)
      vendorScene(s,api,archive,active)
      if(correction){
        $('goal').textContent=$('goal').textContent.replace('选袋付到分','点重新估价')
        $('feedback').textContent='钱款已收回。'+correction+'，请点「重新估价」，看总价的角位。'
        guideCorrection('back')
      }
      if(event==='step'&&move.id==='back'&&!s.locked){
        $('feedback').textContent='用加减牌改估价，看总价的角位，再记下估价。'
      }
      dressBuyer(s)
      marketCast(s,event==='step'?move.id:null)
      countertop(s,event==='step'?(move.id.startsWith('pack')?'yuan':move.id.startsWith('bid')?'lock':move.id):null)
    }
    syncFlow?.(ended,event)
    if (s.passed) $('next').focus({preventScroll:true})
  }
  $('art').onclick = e => {
    const id = e.target.closest('[data-act]')?.dataset.act
    if (id) api.step(id)
  }
  kernel.on(draw)
  const seed = Number(query.get('seed')) >>> 0
  const bar = document.createElement('div')
  bar.style.cssText = 'display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin:10px 0'
  bar.append('专项练习')
  const tier = document.createElement('select')
  tier.setAttribute('aria-label','专项难度')
  for (const [i,name] of ['整分','半分','辨进舍'].entries()) tier.add(new Option(name,i))
  tier.value = difficulty ?? 1
  bar.append(tier)
  tier.addEventListener('change',updateLinks)
  for (const [skill,label] of Object.entries({weighing:'读秤',estimate:'整元估价',payment:'精确结算',checkout:'完整新单'})) {
    const link = document.createElement('a')
    link.textContent = label
    links.push([link,()=>`skill=${skill}&difficulty=${tier.value}`])
    bar.append(link)
  }
  $('goal').before(bar)
  for (const [i, label] of ['练习三关','新单：整分','新单：半分','新单：辨进舍'].entries()) {
    const a = document.createElement('a')
    a.textContent = label + ' '
    if (i) links.push([a,()=>`difficulty=${i-1}`])
    else a.href = '?practice=1'
    document.querySelector('footer').append(a)
  }
  if(!archive.course){
    const course=document.createElement('a')
    course.textContent='返回课程'
    course.href=location.pathname
    document.querySelector('footer').prepend(course)
  }
  if(difficulty===null){
    const btn=document.createElement('button')
    btn.id='wait'
    btn.innerHTML='<svg viewBox="0 0 44 44" aria-hidden="true"><path fill="#153f42" d="M9 5H35V9H33C33 16 28 18 25 22C30 26 33 29 33 35H35V39H9V35H11C11 29 14 26 19 22C16 18 11 16 11 9H9Z"/><path fill="#ffefb6" d="M15 9H29Q29 15 22 19Q15 15 15 9M15 35Q15 29 22 25Q29 29 29 35Z"/><path fill="#a5411e" d="M16 35L22 29L28 35Z"/></svg>'
    btn.setAttribute('aria-label','让顾客稍等')
    btn.title='稍等 (W)'
    $('level').before(btn)
  }
  if(difficulty===null){
    const pause=document.createElement('button')
    pause.id='market-pause'
    pause.dataset.gaUi='pause'
    pause.setAttribute('aria-label','暂停')
    pause.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill="#153f42" d="M4 3h6v18H4zM14 3h6v18h-6z"/></svg>'
    $('wait').after(pause)
    const modal=document.createElement('dialog')
    modal.setAttribute('aria-label','休息一下')
    modal.innerHTML='<p>休息一下</p><button data-ga-ui="resume">继续</button> <button data-ga-ui="reset">重开</button>'
    document.body.append(modal)
    const [resume,restart]=modal.querySelectorAll('button')
    syncFlow=marketFlow(api,pause,modal,resume,restart)
    modal.onkeydown=e=>{
      if(e.key==='Tab'){e.preventDefault();(document.activeElement===resume?restart:resume).focus()}
    }
    document.addEventListener('keydown',e=>{if(modal.open&&e.key.toLowerCase()==='w')e.stopImmediatePropagation()},true)
  }
  const scene=marketScene()
  const cues=orderCues()
  const stall = difficulty===null ? setupStall(bar) : null
  if(stall)document.addEventListener('keydown',event=>{
    if(event.key.toLowerCase()!=='w' || event.repeat || event.altKey || event.ctrlKey || event.metaKey ||
       event.target.closest('input,textarea,select,[contenteditable]'))return
    api.step('wait')
  })
  api.reset(seed || (difficulty === null ? 1 : 100000))
  archive.connect(api)
})()

function marketFlow(api,pause,modal,resume,restart){
  const root=document.documentElement
  const gate=document.createElement('dialog')
  gate.setAttribute('aria-label','清晨菜市')
  gate.innerHTML='<h2>清晨菜市</h2><p>帮顾客买齐三单菜。</p><p>① 点果蔬或拖上秤，称到指定重量。<br>② 选摊主估到元。<br>③ 按原价算到分，配好钱交给顾客。</p><button data-ga-ui="start">开摊</button>'
  document.body.append(gate)
  const start=gate.querySelector('button')
  const finish=document.createElement('button')
  finish.dataset.gaUi='reset'
  finish.textContent='回到开摊'
  pause.after(finish)
  const icon=(node,shape)=>{
    if(!node||node.querySelector('svg'))return
    node.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" width="20" height="20" style="display:inline-block;vertical-align:middle;position:static;width:20px;height:20px" viewBox="0 0 24 24"><path fill="currentColor" d="'+shape+'"/></svg>')
  }
  const replay='M4 3v9h9L9 8A6 6 0 1 1 6 14H2A10 10 0 1 0 6 5Z'
  for(const button of [start,resume])icon(button,'M5 2v20L22 12Z')
  for(const button of [restart,finish])icon(button,replay)
  function show(state){
    if(root.dataset.gaState!==state)root.dataset.gaState=state
    pause.hidden=state!=='playing'
    finish.hidden=state!=='ended'
    for(const [panel,visible] of [[gate,state==='ready'],[modal,state==='paused']]){
      if(!visible&&panel.open)panel.close()
      if(visible&&!panel.open)panel.showModal()
    }
  }
  start.onclick=()=>{
    show('playing')
    document.querySelector('[data-ga-action=right]:not(:disabled)')?.focus({preventScroll:true})
  }
  resume.onclick=()=>{show('playing');pause.focus()}
  pause.onclick=()=>{show('paused');resume.focus()}
  restart.onclick=finish.onclick=()=>{api.reset(api.state().seed);show('ready')}
  gate.oncancel=modal.oncancel=e=>e.preventDefault()
  document.addEventListener('keydown',e=>{
    const state=root.dataset.gaState,key=e.key.toLowerCase()
    if(e.ctrlKey||e.metaKey||e.altKey)return
    if(state==='ready'&&(key==='enter'||key===' '))start.click()
    else if(key==='escape'&&state==='playing')pause.click()
    else if(key==='escape'&&state==='paused')resume.click()
    else if(key==='r'&&(state==='paused'||state==='ended'))restart.onclick()
    else if(key!=='w'||state==='playing')return
    e.preventDefault()
    e.stopImmediatePropagation()
  },true)
  show('ready')
  return (ended,event)=>{
    if(ended)show('ended')
    else if(event==='step'||root.dataset.gaState==='ended')show('playing')
    else if(event==='reset'&&root.dataset.gaState==='paused')show('ready')
    for(const id of ['reset','next'])icon(document.getElementById(id),id==='reset'?replay:'M2 10H14L9 5L12 2L22 12L12 22L9 19L14 14H2Z')
  }
}

function weightPreview(scale){
  let held=null
  const marker=document.createElementNS(scale.namespaceURI,'path')
  marker.setAttribute('class','weigh-preview')
  marker.setAttribute('aria-hidden','true')
  marker.setAttribute('pointer-events','none')
  marker.setAttribute('fill','#a52516')
  marker.setAttribute('stroke','#fff2a4')
  marker.setAttribute('stroke-width','4')
  marker.setAttribute('stroke-linejoin','round')
  marker.setAttribute('d','M-21 61H21L0 103Z')
  function release(){
    marker.remove()
    held=null
  }
  scale.addEventListener('pointerdown',event=>{
    if(!event.isPrimary||event.button!==0)return
    const key=event.target.closest('.shop-art [data-ga-action]')
    const change=key?.querySelector('[data-ga-delta="weight"]')
    const rail=scale.querySelector('[data-scale]')
    if(!change||!rail)return
    const position=Number(rail.dataset.scale)+18*Number(change.dataset.gaValue)
    if(!(position>=50&&position<=590))return
    held=event.pointerId
    marker.setAttribute('transform','translate('+position+' 0)')
    scale.append(marker)
  })
  window.addEventListener('pointerup',event=>{
    if(event.pointerId!==held)return
    held=null
    const current=marker.getAttribute('transform')
    setTimeout(()=>{
      if(held===null&&marker.isConnected&&marker.getAttribute('transform')===current)release()
    },180)
  },true)
  for(const name of ['pointercancel','lostpointercapture']){
    window.addEventListener(name,event=>{
      if(held===event.pointerId)release()
    },true)
  }
  window.addEventListener('blur',release)
  document.addEventListener('visibilitychange',release)
}

function paymentNotice(){
  let previous=0,emptyAgain=false
  return (s,action,feedback)=>{
    const taken=previous
    previous=s.paid||0
    if(action!=='clear'||!s.locked||s.paid||s.returned||s.passed){
      emptyAgain=false
      return feedback
    }
    if(taken){
      emptyAgain=false
      return '已收回 '+taken+' 分，可重新付款。'
    }
    emptyAgain=!emptyAgain
    return emptyAgain?'钱袋已空，请选钱袋。':'钱袋仍空，也可逐枚放钱。'
  }
}

function deliver(token,points,preference){
 token.style.left=token.style.top='0px'
 token.dataset.deliveryPreview=''
 const flight=token.animate(points.map(([x,y,k])=>({
   transform:'translate('+x+'px,'+y+'px) translate(-50%,-50%)',opacity:k})),
   {duration:390,easing:'ease-in-out'})
 function finish(){
  preference.removeEventListener('change',finish)
  flight.onfinish=flight.oncancel=null
  flight.cancel()
  token.remove()
 }
 token.finishDelivery=finish
 flight.onfinish=flight.oncancel=finish
 preference.addEventListener('change',finish)
 if(preference.matches)finish()
}
;(function touchReceipt(){
 let active
 function release(event){
  if(!active||event.pointerId!=null&&event.pointerId!==active.id)return
  active.node.classList.remove('checking-payment')
  active=null
 }
 window.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button!==0)return
  const submit=event.target.closest('#board [data-ga-action="submit"],#board .recipient')
  if(!submit)return
  const node=document.querySelector('#board aside.station > svg')
  if(!node)return
  active={node,id:event.pointerId}
  node.classList.add('checking-payment')
 },true)
 for(const type of ['pointerup','pointercancel','lostpointercapture','blur'])
  window.addEventListener(type,release,true)
})()
