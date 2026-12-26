;(() => {
  'use strict'
  const el = id => document.getElementById(id)
  const gradeName = n => n ? '零一二三四五六七八九'[n]+'年级' : '全部'
  const levels = ['','入门','进阶','挑战']
  const old = {'天平密室':'balance','造桥大师':'bridge','篮球大师':'hoops','概率游乐场':'chance'}
  const scenes = [
    {slug:'festival',name:'北京校园科技节',years:'5',topic:'校园科技节 / 故宫文创礼盒配送',action:'整理器材或打包纪念品，提交一套配送方案。'},
    {slug:'run',name:'北京校园跑',years:'6',topic:'校园跑 / 北京研学团物资采购',action:'为运动员或研学团准备物资，提交整单采购方案。'}
  ].map(item=>({...item,group:'综合挑战',type:'综合挑战',status:'可玩',prior:'可以直接试，提交后再看建议'}))
  const topics = [
    ...primaryMap.map(r=>({...r,type:({课内:'课内',经典:'经典应用',拓展:'思维拓展'})[r.kind]})),
    ...scenes,
    ...catalog.map(([years,group,subject,topic,prior,name,action])=>({
      years,group,subject,topic,prior,name,action,type:'初中专题',
      slug:old[name],status:old[name]?'可玩':'规划中'
    }))
  ]
  const art={
    orchard:`<path fill="#88be62" d="M60 160Q45 90 94 46T208 41V160Z"/><path fill="#733e29" d="M37 104C34 13 150 1 157 103L145 95C135 24 52 37 48 101Z"/>
      <g fill="#dc432b"><circle cx="65" cy="84" r="24"/><circle cx="134" cy="84" r="21"/><circle cx="104" cy="71" r="23"/></g>
      <path d="M65 64Q49 64 47 47Q65 44 65 64M102 52Q103 33 124 39Q124 53 102 52" fill="#175339"/>
      <path d="M67 103Q65 90 81 81Q88 77 89 68Q102 62 105 75Q105 82 119 93Q128 111 107 120H85Q70 120 67 103" fill="#ffe357"/>
      <path d="M43 95H163L151 144Q149 151 141 151H63Q54 151 52 143Z" fill="#b86327"/>
      <path stroke="#ffb547" stroke-width="10" d="M61 101L70 148M86 101L90 150M111 101V150M137 101L130 150"/>
      <rect x="34" y="93" width="136" height="15" rx="7" fill="#ffce6f"/><path d="M155 117Q192 108 191 133Q194 151 172 154Q155 154 151 141Z" fill="#ed5438"/><path d="M169 121Q158 101 178 99Q184 112 169 121" fill="#176347"/>`,
    warehouse:[['#009487','#88ece2','#05645c',60,96],['#3a5fb8','#91cbfc','#204785',113,76],['#f26649','#ffb272','#be352e',59,43],['#ff9d0b','#ffe968','#c65d14',106,16]].map(([front,top,side,x,y])=>
      `<g transform="translate(${x} ${y})"><path fill="${top}" d="M0 0L34 -14L83 0L48 14Z"/><path fill="${front}" d="M0 0L48 14V58L0 43Z"/><path fill="${side}" d="M48 14L83 0V44L48 58Z"/><path stroke="#fff9d5" stroke-width="3" fill="none" d="M0 1L48 15L83 1"/></g>`).join(''),
    festival:`<circle cx="118" cy="82" r="76" fill="#314d77"/><path d="M30 57H58M44 43V71M154 30H174M164 20V40" stroke="#ffdb57" stroke-width="5"/>
      <g transform="translate(123 68) rotate(34)"><path fill="#ffb839" d="M-16 31L0 115L18 31Z"/><path fill="#ff764b" d="M-20 1Q-53 25 -45 58L0 38L42 58Q49 23 20 2Z"/><path fill="#fff4cb" d="M-25 34Q-37 -22 0 -69Q36 -22 25 34Z"/><path fill="#ff764b" d="M-18 -39Q-9 -59 0 -69Q11 -58 18 -39Z"/><circle cy="-8" r="16" fill="#163455"/><circle cy="-8" r="11" fill="#6be4e5"/></g>
      <path fill="#8eb6e9" d="M15 160Q23 132 43 138Q50 113 76 137Q111 129 122 160Z"/>`,
    pigment:`<path d="M73 158Q114 108 188 116L201 160Z" fill="#77bed8"/>
      <g transform="rotate(-12 93 101)"><path d="M75 30V64L44 119Q31 141 56 146H122Q145 141 133 119L102 64V30" fill="#faffee" stroke="#225579" stroke-width="5"/><path d="M69 86L49 123Q42 138 63 139H118Q136 136 126 122L107 85Q85 94 69 86" fill="#ffcd25"/><path d="M68 31H109M87 108H110M87 123H116" stroke="#225579" stroke-width="5" stroke-linecap="round"/></g>
      <g transform="rotate(12 150 110)"><rect x="132" y="44" width="39" height="100" rx="18" fill="#fff" stroke="#225579" stroke-width="5"/><path d="M139 78Q153 73 164 81V124Q154 148 139 124Z" fill="#1372da"/><path d="M128 45H175" stroke="#225579" stroke-width="7" stroke-linecap="round"/></g><circle cx="130" cy="20" r="9" fill="#0ba881"/><circle cx="103" cy="34" r="5" fill="#0ba881"/>`,
    market:`<rect x="72" y="38" width="44" height="77" rx="5" fill="#f64e2f" transform="rotate(-14 72 38)"/><path d="M101 44L126 20L152 39V100H104Z" fill="#fffde7"/><path d="M126 20L153 22L179 42L152 39Z" fill="#337dc4"/><path d="M152 39L179 42V99H152Z" fill="#81bae8"/>
      <path d="M29 26H45L68 121H171" fill="none" stroke="#4c3231" stroke-width="9" stroke-linecap="round"/><path fill="#16745d" d="M46 61H193L176 111H60Z"/>
      <path stroke="#9be3ae" stroke-width="7" d="M78 73L84 99M105 73L106 99M134 73V99M163 73L157 99"/><g fill="#4c3231" stroke="#fff2d2" stroke-width="5"><circle cx="78" cy="138" r="13"/><circle cx="158" cy="138" r="13"/></g>`,
    run:`<g fill="none"><path stroke="#f37246" d="M25 192L116 74Q150 27 231 67" stroke-width="95"/><path stroke="#ffd4b0" d="M13 181L104 65Q140 13 242 52M37 203L128 84Q166 42 217 80" stroke-width="3"/><path stroke="#fff4d5" d="M116 111V21" stroke-width="6"/></g>
      <path fill="#ffe457" d="M118 21L182 36L118 56Z"/><path fill="#dcff87" d="M42 96L93 111L105 136L74 151L29 121Z"/><path fill="#fff9c8" d="M28 116L106 132L118 146L25 139Z" transform="rotate(12 70 130)"/><path stroke="#155654" stroke-width="4" d="M66 103L61 116M77 107L72 119"/>`,
    balance:`<path stroke="#ffe99b" stroke-width="8" d="M100 26V141M56 142H144M22 60L177 29"/><path stroke="#ffe99b" stroke-width="3" fill="none" d="M15 113L42 56L70 113M126 91L155 34L184 91"/><path fill="#ffc561" d="M10 113a32 32 0 0 0 64 0M123 91a32 32 0 0 0 64 0"/><rect x="29" y="86" width="27" height="27" rx="4" fill="#71d6ee"/>`,
    bridge:`<circle cx="135" cy="40" r="30" fill="#ffe091"/><path fill="#79d4c0" d="M0 160V122L50 58L100 107L149 31L200 102V160"/><path fill="#194845" d="M0 160V126H46V160M154 160V68H200V160"/><path stroke="#ff9950" stroke-width="10" d="M40 123L161 64"/><path stroke="#fff" stroke-width="3" stroke-dasharray="5 5" fill="none" d="M50 125H144V74"/>`,
    chance:`<circle cx="108" cy="84" r="72" fill="#242246" stroke="#a29bf8" stroke-width="10"/><circle cx="79" cy="60" r="25" fill="#6dd6ff"/><circle cx="140" cy="51" r="19" fill="#ff7668"/><circle cx="75" cy="114" r="21" fill="#60d4ae"/><circle cx="135" cy="108" r="32" fill="#ffd576"/><path fill="#8a4d1c" d="M134 88L140 102H156L144 112L148 128L134 119L120 128L124 112L112 102H128L134 88"/>`
  }
  const tiles = [
    ['orchard','动手分果篮'],['warehouse','转一转，装一装'],['festival','两套配送任务'],
    ['pigment','配出指定颜色'],['market','买齐货物不超支'],['run','两套采购任务'],
    ['balance','天平变换'],['bridge','跨越峡谷'],['hoops','抛物线投篮'],['chance','双机试抽']
  ]
  function tile([slug,subtitle]){
    const t=topics.find(t=>t.slug===slug)
    const challenge=t.type==='综合挑战'
    const img=slug==='hoops'?'<img src="cover.svg" alt="">':'<svg viewBox="0 0 200 160" aria-hidden="true">'+art[slug]+'</svg>'
    return `<a class="tile ${slug}" href="${Object.values(old).includes(slug)?'../math47/':''}${slug}/game/index.html">${img}<span>${gradeName(+t.years)}　/　${challenge?t.type:t.subject||'专项游戏'}</span><b>${t.name}</b>${t.subject?'':'<small>'+subtitle+'</small>'}<em>${t.status==='试玩中'?'试玩中':challenge?'去挑战':'开玩'}　↗</em></a>`
  }

  if(location.protocol==='file:')el('profile-tip').textContent='离线打开仅供练习。'
  const filters=['year','model','kind','state','query']
  const byYear=t=>!el('year').value||t.years.includes(el('year').value)
  const store='sg.primary.filters.1'
  const reset=()=>{for(const key of filters)el(key).value=''}
  const grades=['','5','6','7','8','9']
  for(const y of grades){
    const b=document.createElement('button')
    b.textContent=gradeName(y)
    b.onclick=()=>{reset();el('year').value=y;render()}
    b.dataset.grade=y
    el('grades').append(b)
    el('year').append(new Option(y?gradeName(y):'全部年级',y))
  }
  for(const group of new Set(topics.map(t=>t.group))){
    const item=document.createElement('optgroup')
    item.label=group
    item.append(new Option(group,group))
    for(const subject of new Set(topics.filter(t=>t.group===group&&t.subject).map(t=>t.subject))){
      item.append(new Option(subject,subject))
    }
    el('model').append(item)
  }
  try{
    const prefs=JSON.parse(sessionStorage.getItem(store))
    if(prefs)for(const key of filters)el(key).value=prefs[key]||''
  }catch{reset()}
  let token=''
  const completed=t=>t.status==='试玩中'?trialProgress.count(token,t.id):0
  function showTrials(){
    token=trialProgress.session()
    const history=el('trial-history'),list=history.querySelector('ul')
    list.replaceChildren()
    let total=0
    for(const t of primaryMap){
      const n=completed(t)
      if(!n)continue
      total+=n
      const li=document.createElement('li'),link=document.createElement('a')
      link.href='trial/index.html?id='+t.id
      link.textContent=t.name+' · '+n+'/3 · '+(n===3?'再玩一次':'继续')
      li.append(link);list.append(li)
    }
    history.hidden=!token
    history.querySelector('summary').textContent='试玩进度 · '+total+' / 105 关（单列，不计首答）'
    render()
  }
  function card(t){
    const year=t.years==='56'?'五、六年级':gradeName(+t.years)
    const live=!!t.slug
    const url=t.slug?.startsWith('trial-')?`trial/index.html?id=${t.id}`:`${Object.values(old).includes(t.slug)?'../math47/':''}${t.slug}/game/index.html`
    const challenge=t.type==='综合挑战'
    const meta=t.id?`${t.id} · ${t.type} · ${levels[t.level]}`:t.subject||t.type
    const more=t.id?`<details><summary>玩法、易错点与依据</summary>
      <p><b>怎么玩</b>　${t.rule}。</p><p><b>常见误区</b>　${t.error}。</p>
      <p><b>换个场景</b>　${t.transfer}。</p><p>${t.group} · 第三学段课标第 ${t.pages} 页${t.kind==='课内'?'':'，仅作先修依据'}。三版对应册次待核，先按基础选玩。</p>
      </details>`:''
    return `<article class="${live?'live':''}"><div class="row"><small>${year} · ${meta}</small><small>${t.status}${completed(t)?' · '+completed(t)+'/3':''}</small></div>
      <h3>${t.name}</h3><b>${t.topic}</b><p>${t.action}</p>
      <small>${challenge?'':'先修 · '}${t.prior}</small>${more}
      ${live?`<div class="links"><a href="${url}" aria-label="开玩 · ${t.name}">${challenge?'选情境':t.status==='试玩中'?'去试玩':'开玩'} ↗</a>${challenge?`<a href="${Object.values(old).includes(t.slug)?'../math47/':''}${t.slug}/game/index.html?scene=B">直达情境 B ↗</a>`:''}</div>`:''}</article>`
  }
  function render(){
    const {year,model,kind,state,query}=Object.fromEntries(filters.map(k=>[k,el(k).value]))
    // Only save search fragments that already appear in public catalog data.
    const known=topics.some(t=>Object.values(t).some(v=>String(v||'').includes(query)))
    try{sessionStorage.setItem(store,JSON.stringify({year,model,kind,state,query:known?query:''}))}catch{}
    for(const b of el('grades').children)b.setAttribute('aria-pressed',String(year===b.dataset.grade))
    const visible=tiles.filter(([slug])=>byYear(topics.find(t=>t.slug===slug)))
    const junior=visible.filter(([slug])=>!Object.values(old).includes(slug))
    const senior=visible.filter(([slug])=>Object.values(old).includes(slug))
    el('games').innerHTML=junior.map(tile).join('')+(senior.length?'<div class="lower">'+senior.map(tile).join('')+'</div>':'')
    const rows=topics.filter(t=>byYear(t)&&(!model||[t.group,t.subject].includes(model))&&(!kind||t.type===kind||(kind==='专项游戏'&&t.id&&t.slug))&&(!state||t.status===state)&&Object.values(t).join(' ').includes(query.trim()))
      .sort((a,b)=>Number(!!b.slug)-Number(!!a.slug))
    const total=rows.filter(t=>t.type!=='综合挑战').length
    el('count').textContent=rows.length?total+' 个主题'+(rows.length>total?' · '+(rows.length-total)+' 款综合挑战':'')+' · '+new Set(rows.map(t=>t.slug).filter(Boolean)).size+' 款可进入（含 '+rows.filter(t=>t.status==='试玩中').length+' 款试玩中）':'没有匹配结果，试试清空筛选。'
    el('list').innerHTML=rows.map(card).join('')
  }
  for(const k of filters)el(k).oninput=render
  el('clear').onclick=()=>{reset();render()}
  const rememberUser=e=>{el('archive').textContent=e.detail.user?'档案 · '+e.detail.user:'我的档案'}
  document.addEventListener('profilechange',rememberUser)
  document.addEventListener('profilechange',showTrials)
  window.addEventListener('pageshow',showTrials)
  window.addEventListener('storage',e=>{
    if(!e.key||e.key.startsWith('sg-primary.'))showTrials()
  })
  showTrials()
})()
