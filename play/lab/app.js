const $=id=>document.getElementById(id)
const {games,range}=FieldLab
const hide=(id,b=true)=>$(id).hidden=b
const text=(id,s)=>$(id).textContent=s
const modes=[...new Set(games.map(g=>g.kind))]
const prefix=`explore-v1:${modes.length===3?'':modes.join('-')+':'}`
let code='',data={},saved=null,mode=modes[0],grade=0,game,id,index,t,p,moves,undo,hints,locked,phase,busy=false
let memory=data,revision=0,lastSubmission=-1
function showStatus(s='') {text('notice',s||(code?`本机代号 ${code} · 已交记录保存在当前浏览器`:window.centerPass?'中心编号仅记录过关。详细答题过程保留到刷新，另选足迹代号后只存入足迹。':'自由练习 · 仅当前页，刷新清空。保存前请在「我的足迹」新建代号。'))}
function lobby(){
  phase='lobby';hide('home',false);hide('history',false);hide('room');hide('lobby',false)
  $('modes').innerHTML=modes.map(k=>`<button aria-pressed="${mode===k}">${k}</button>`).join('')
  $('grades').innerHTML=range(mode==='奥赛'?10:5).map(i=>`<button aria-pressed="${grade===i}">${i?i+' 年级':'全部'}</button>`).join('')
  const items=games.map((g,j)=>[g,j]).filter(([g])=>g.kind===mode&&(!grade||grade===g.grade))
  text('count',`${items.length} 个任务 · `+({专项:'每款六关，先试再看线索。',综合:'每款两种情境，交卷后分项回看。',奥赛:'三次实验 → 说出发现 → 独立新任务。新任务只记第一次。'})[mode])
  $('list').innerHTML=items.map(([g,j])=>`<button data-id="${j}"><span>${g.icon}</span><small>${g.grade} 年级　${data[j]?.attempts?.length?'已尝试':'开始 ↗'}</small><b>${g.title}</b>${g.kind==='综合'?'独立方案':g.kind==='奥赛'?'3 次实验 · 1 道新任务':g.topic}</button>`).join('')
}
$('modes').onclick=e=>{if(e.target.tagName==='BUTTON'){mode=e.target.textContent;grade=0;lobby()}}
$('grades').onclick=e=>{if(e.target.tagName==='BUTTON'){grade=parseInt(e.target.textContent)||0;lobby()}}
function current(){return data[id]??={attempts:[]}}
function openGame(j,replay=false){
  if(busy)return
  id=j;game=games[id];hide('lobby');hide('room',false)
  const log=current()
  index=replay?0:log.progress||0
  if(index===game.count&&game.kind==='奥赛'&&!replay){
    if(log.transfer)return end()
    if(log.idea)return blind(true)
    return reflect()
  }
  if(index===game.count)index=0
  start()
}
$('list').onclick=e=>{const b=e.target.closest('[data-id]');if(b)openGame(Number(b.dataset.id))}
function header(step,title,goal){
  text('step',step);text('title',title);text('goal',goal);text('feedback','')
  text('badge',`${game.grade} 年级　/　${game.kind}`)
  for(const k of ['play','reflect','blind','undo','hint','submit','next'])hide(k)
  for(const k of ['restart','history','back'])hide(k,phase==='blind')
  hide('stop',phase!=='blind');hide('home',phase==='blind')
  window.scrollTo(0,0)
}
function start(){
  revision++;phase='play';t=game.make(index);p=t.fields.map(f=>f.min);moves=[];undo=[];hints=current().help?.[index]||0;locked=false
  header(`${index+1} / ${game.count}`,game.icon+' '+game.title,t.goal)
  for(const k of ['play','undo','submit'])hide(k,false)
  hide('hint',!t.clue);text('submit','提交方案');text('hint',hints?`已看 ${hints}/3`:'看线索')
  $('controls').innerHTML=t.fields.map((f,j)=>`<div class="line"><label for="f${j}">${f.name}</label>${f.format!==String||f.max<12?`<select id="f${j}" data-field="${j}">${range(1+(f.max-f.min)/f.step).map(k=>{const v=f.min+k*f.step;return `<option value="${v}">${f.format(v)}</option>`}).join('')}</select>`:`<input type="number" value="${f.min}" min="${f.min}" max="${f.max}" step="${f.step}" id="f${j}" data-field="${j}">`}</div>`).join('')+(t.moves?`<div class="pads">${t.moves.map(([s,d])=>`<button data-move="${d}">${s}</button>`).join('')}</div>`:'')
  draw()
}
function draw(){
  $('stage').innerHTML=t.paint(t.fields.length?p:moves,moves)
  $('stage').classList.toggle('won',locked)
  $('undo').disabled=!undo.length
  document.querySelectorAll('[data-field]').forEach((el,j)=>{
    if(!el.hasAttribute('aria-invalid'))el.value=p[j]
    el.disabled=locked
  })
  document.querySelectorAll('[data-move]').forEach(el=>el.disabled=locked||!t.allowed(moves,Number(el.dataset.move)))
  document.querySelectorAll('[data-toggle]').forEach(el=>el.disabled=locked)
}
function change(fn){
  if(locked||busy)return
  revision++;undo.push([[...p],[...moves]]);fn();text('feedback','');draw()
}
$('controls').onchange=e=>{
  const el=e.target
  if(!el.hasAttribute('data-field'))return
  if(!el.value||!el.validity.valid){text('feedback',`请输入 ${el.min} 到 ${el.max}，步长 ${el.step}。`);el.required=true;el.setAttribute('aria-invalid','true');return}
  el.removeAttribute('aria-invalid')
  change(()=>p[Number(el.dataset.field)]=Number(el.value))
}
$('controls').onclick=e=>{if(e.target.hasAttribute('data-move'))change(()=>moves.push(+e.target.dataset.move))}
$('stage').onclick=e=>{
  if(!e.target.hasAttribute('data-toggle'))return
  const k=+e.target.dataset.toggle
  change(()=>moves=moves.includes(k)?moves.filter(x=>x!==k):[...moves,k])
}
$('undo').onclick=()=>{if(undo.length&&!locked&&!busy){revision++;[p,moves]=undo.pop();draw();text('feedback','')}}
$('hint').onclick=async()=>{
  const levels=t.hints||['先看看目标里有几个限制。','换一个数，只改一处，比较两次结果。',t.clue]
  const n=Math.min(3,hints+1)
  if(!await persist(log=>{log.help??={};log.help[index]=n}))return
  hints=n;text('feedback',levels.slice(0,n).join(' '));text('hint',`线索 ${hints}/3`)
}
function reflect(){
  phase='reflect';header('记录发现','先说说你的发现','不要只报答案。试着解释为什么，或举个相反的例子。')
  $('idea').value='';$('said').checked=false;hide('reflect',false);hide('submit',false);text('submit','封存发现，打开新任务')
}
function blind(resumed=false){
  phase='blind';const [goal,...fields]=transfer[game.grade-1]
  header('独立新任务','换个地方试试',goal);hide('blind',false);hide('submit',false);text('submit','提交首次答案')
  $('answers').innerHTML=fields.map(s=>`<label>${s}<input maxlength="70" autocomplete="off"></label>`).join('')
  hide('interruption',!resumed)
  $('assist').value='';$('familiar').value='';$('reason').value=''
}
$('stop').onclick=async()=>{
  if(busy||phase!=='blind'||!confirm('中止后不保存这次草稿，重开此题只作练习。确定中止吗？'))return
  if(await persist(log=>{log.stopped=true})){
    phase='paused';hide('history',false);hide('home',false);lobby()
  }
}
function end(){
  phase='done';header('已完成',game.title,game.kind==='奥赛'?'新任务已交。结论和理由等待复核，重练不覆盖第一次。':'所有任务已走完。重练不会替换此前的提交。')
  text('feedback','可从「我的足迹」查看本次操作和提交。');hide('next',false);text('next','回到选题')
}
async function persist(mutator){
  if(busy)return false
  busy=true
  try{
    const copy=structuredClone(data);mutator(copy[id]);const bytes=JSON.stringify(copy)
    if(code){
      if(!navigator.locks)throw Error()
      await navigator.locks.request(prefix+code,()=>{
        if(localStorage.getItem(prefix+code)!==saved)throw Error()
        localStorage.setItem(prefix+code,bytes);saved=bytes
      })
    }
    data=copy;if(!code)memory=copy
    return true
  }catch{
    const message='存储失败或记录冲突，本次未保存。请先另记答案，重新进入原代号，或退出代号继续自由练习。'
    showStatus(message);text('feedback',message);hide('history',false);return false
  }finally{busy=false}
}
$('submit').onclick=async()=>{
  if(busy)return
  if(phase==='reflect'){
    const idea=$('idea').value.trim()||($('said').checked?'另纸或口述':'')
    if(!idea)return text('feedback','请先留下自己的发现。')
    if(await persist(log=>{log.idea??=idea;log.openedAt??=new Date().toISOString();log.progress=game.count}))blind()
    return
  }
  if(phase==='blind'){
    const answers=[...$('answers').querySelectorAll('input')].map(e=>e.value.trim()),reason=$('reason').value.trim(),assist=$('assist').value
    const familiar=$('familiar').value,interrupted=!$('interruption').hidden
    if(!answers.every(Boolean)||!reason||!assist||!familiar)return text('feedback','请补全答案、理由、见题和帮助情况。不会的地方可以写“不知道”。')
    if(await persist(log=>{log.transfer??={answers,reason,assist,familiar,interrupted,time:new Date().toISOString()}}))end()
    return
  }
  if(phase!=='play'||locked)return
  for(const el of $('controls').querySelectorAll('input'))if(!el.reportValidity()||el.hasAttribute('aria-invalid'))return
  if(lastSubmission===revision)return text('feedback','请先调整方案再试。')
  const checks=t.check(t.fields.length?p:moves,moves),ok=Object.values(checks).every(v=>v===true)
  const attempt={level:index+1,version:1,changes:undo.length,inputs:t.fields.map((f,j)=>[f.name,f.format(p[j])]),moves:[...moves],hints,checks,ok}
  if(!await persist(log=>{log.attempts.push(attempt);log.progress=index+Number(ok)}))return
  if(ok&&!code)window.centerPass?.(game.title,index)
  lastSubmission=revision
  text('feedback',Object.entries(checks).map(([k,v])=>`${v===true?'✓':'○'} ${k}：${v===true?'达成':v}`).join('　'))
  if(!ok)return
  locked=true;draw();for(const k of ['undo','hint','submit'])hide(k)
  hide('next',false);text('next',index+1<game.count?'继续 →':game.kind==='奥赛'?'说说发现':'完成')
}
$('next').onclick=()=>{
  if(phase==='done')return lobby()
  if(!locked)return
  if(++index<game.count)return start()
  if(game.kind!=='奥赛'||current().transfer)return end()
  if(current().idea)return blind(true)
  reflect()
}
$('back').onclick=$('home').onclick=()=>{if(!busy)lobby()}
$('restart').onclick=()=>{if(!busy&&phase!=='blind')openGame(id,true)}
function switchCode(c,raw){
  code=c;saved=raw;data=c?JSON.parse(raw):memory
  for(const key of ['idea','reason','assist','familiar'])$(key).value=''
  for(const key of ['records','answers','controls','stage','feedback'])text(key,'')
  showStatus();$('log').close();lobby()
}
$('create').onclick=()=>{
  try{
    const c=crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8,'0').toUpperCase()
    if(!navigator.locks||localStorage.getItem(prefix+c)!==null)throw Error()
    localStorage.setItem(prefix+c,'{}');switchCode(c,'{}')
  }catch{alert('无法新建代号。请使用支持本地存储的普通浏览器，仍可自由练习。')}
}
$('resume').onclick=()=>{
  const c=prompt('输入八位代号')?.trim().toUpperCase();if(!c)return
  try{
    const raw=localStorage.getItem(prefix+c),parsed=JSON.parse(raw)
    if(!/^[A-F0-9]{8}$/.test(c)||!parsed||Array.isArray(parsed)||typeof parsed!=='object')throw Error()
    for(const [key,log] of Object.entries(parsed)){
      if(!/^\d+$/.test(key)||!games[key]||!Array.isArray(log.attempts)||log.attempts.some(a=>a.version!==1||!Array.isArray(a.inputs)||!Array.isArray(a.moves)||!a.checks))throw Error()
      if(log.progress!==undefined&&(!Number.isInteger(log.progress)||log.progress<0||log.progress>games[key].count))throw Error()
      if(log.transfer&&!Array.isArray(log.transfer.answers))throw Error()
    }
    switchCode(c,raw)
  }catch{alert('本机没有可用的这份记录，或版本不匹配。原存档未修改。')}
}
$('exit').onclick=()=>switchCode('',null)
$('history').onclick=()=>{
  if(busy)return
  const lines=[code||'本页练习']
  for(const [j,log] of Object.entries(data)){
    if(!log.attempts.length)continue
    lines.push('\n'+games[j].title)
    const seen=new Set()
    for(const a of log.attempts){
      lines.push(`第${a.level}关 · ${seen.has(a.level)?'重试':'首答'} · ${a.hints?'用过线索':'未点线索'} · ${a.ok?'通过':'未过'} · 调整 ${a.changes} 次`)
      lines.push([...a.inputs.map(x=>x.join(' ')),...a.moves].join('，'))
      for(const [k,v] of Object.entries(a.checks))if(v!==true)lines.push(`${k}：${v}`)
      seen.add(a.level)
    }
    if(log.idea)lines.push('发现：'+log.idea)
    if(log.idea&&!log.transfer)lines.push(log.stopped?'已中止，重开仅练习':'已展示，未交卷，重开仅练习')
    if(log.transfer){
      const r=log.transfer
      const source=r.interrupted?'中断后练习':r.familiar==='没见过'&&r.assist==='无帮助'?'自报独立，待观察者核实':'不能认定独立迁移'
      lines.push(`新任务首次交卷（${source}）：`+r.answers.join('；'),'理由：'+r.reason,'自报：'+(r.familiar||'见题情况未记录')+'，'+r.assist)
    }
  }
  text('records',lines.join('\n'));$('log').showModal()
}
showStatus();lobby()

// Resolve a direct link by title so a reordered catalog cannot open another game.
const selectedTitle=new URLSearchParams(location.search).get('game')
const selectedIndex=games.findIndex(g=>g.title===selectedTitle)
if(selectedIndex>=0){
  mode=games[selectedIndex].kind
  grade=games[selectedIndex].grade
  lobby()
  openGame(selectedIndex)
}
