// Anonymous browser archive. No account, network request or changes to basketball keys.
;(() => {
  'use strict'
  const VERSION='1.0.0', ACTIVE='sg-primary.active', root=document.getElementById('profile')
  const games={orchard:'丰收果园',warehouse:'积木仓库',festival:'北京校园科技节',pigment:'神奇调色师',market:'超市经营家',run:'北京校园跑'}
  const scenes={festival:{A:'校园科技节',B:'故宫文创礼盒配送'},run:{A:'校园跑物资采购',B:'北京研学团物资采购'}}
  const practice='仅练习，本次不会进入档案。', failure='本机存储不可用，'+practice
  const changed='编号已切换，请返回中心重新进入。'
  const mismatch='档案与本页不一致，请回到中心核对记录。'
  const valid=id=>typeof id==='string'&&/^(?=.*[A-Z])(?=.*[0-9])[A-Z0-9]{4,8}$/.test(id)
  const offline=location.protocol==='file:'
  const sid=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')
  const clone=x=>JSON.parse(JSON.stringify(x))
  const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y)
  function owner(){
    if(offline)return {user:'',message:'离线文件无法跨页存档，'+practice}
    try{
      const token=localStorage.getItem(ACTIVE)||'',user=token.split('.')[0]
      if(valid(user))return {user,token,message:''}
      return {user:'',message:'未选编号，'+practice}
    }catch{return {user:'',message:failure}}
  }
  const link=(game,scene)=>(root?'':'../../')+(Object.hasOwn(games,game)?game+'/game/index.html'+(scenes[game]?.[scene]?'?scene='+scene:''):'index.html')
  const problem=(condition)=>{if(!condition)throw Error(mismatch)}
  const req=r=>new Promise((resolve,reject)=>{
    r.onsuccess=()=>resolve(r.result)
    r.onerror=()=>reject(r.error)
  })
  function database(){
    return new Promise((resolve,reject)=>{
      let stopped=false
      const r=indexedDB.open('sg-primary',1)
      r.onupgradeneeded=()=>{
        const db=r.result
        const attempts=db.createObjectStore('attempts',{keyPath:'id'})
        attempts.createIndex('key','key')
        attempts.createIndex('user','user')
        db.createObjectStore('summary',{keyPath:'key'}).createIndex('user','user')
        db.createObjectStore('progress',{keyPath:'key'}).createIndex('user','user')
      }
      r.onblocked=()=>{stopped=true;reject(Error(mismatch))}
      r.onerror=()=>reject(r.error)
      r.onsuccess=()=>{
        const db=r.result
        db.onversionchange=()=>db.close()
        if(stopped)db.close()
        else resolve(db)
      }
    })
  }
  // A failed call never triggers a second write. Commit and read-back use distinct transactions.
  async function transaction(identity,write,fn){
    const db=await database()
    try{
      if(!identity.user||identity.token!==owner().token)throw Error(changed)
      const tx=db.transaction(['summary','attempts','progress'],write?'readwrite':'readonly')
      const finish=new Promise((resolve,reject)=>{
        tx.oncomplete=resolve
        tx.onabort=()=>reject(tx.error||Error(mismatch))
      })
      try{
        const data=await fn(tx.objectStore('summary'),tx.objectStore('attempts'),tx.objectStore('progress'))
        if(identity.token!==owner().token)throw Error(changed)
        await finish
        if(identity.token!==owner().token)throw Error(changed)
        return data
      }catch(e){
        try{tx.abort()}catch{}
        await finish.catch(()=>{})
        throw e
      }
    }finally{db.close()}
  }
  function validate(key,summary,progress,rows){
    rows.sort((a,b)=>a.seq-b.seq)
    if(rows.length){
      problem(summary&&summary.user===key[0]&&summary.count===rows.length&&summary.revision===rows.length&&summary.first===rows[0].id&&summary.last===rows.at(-1).id&&progress)
      problem(rows.every((r,i)=>r.seq===i+1&&same(key,r.key)&&same(key,[r.user,r.game,r.version,r.scene,r.task])))
      problem(rows.every(r=>typeof r.ok==='boolean'&&Array.isArray(r.parts)&&Array.isArray(r.recommend)))
    }else problem(!summary)
    if(progress){
      problem(same(key,progress.key)&&same(key,[progress.user,progress.game,progress.version,progress.scene,progress.task]))
      problem(progress.completed===rows.some(r=>r.ok)&&(rows.length||progress.pending))
    }
    return {first:rows[0],last:rows.at(-1),count:rows.length,hints:progress?.hints||0,completed:!!progress?.completed}
  }
  async function lookup(key,s,a,p){
    const [summary,progress,rows]=await Promise.all([req(s.get(key)),req(p.get(key)),req(a.index('key').getAll(key))])
    return {...validate(key,summary,progress,rows),rows,progress}
  }
  const explain=e=>e.message===changed?changed:e.message===mismatch?mismatch:e.name==='QuotaExceededError'?'本机空间不足，'+practice:failure
  async function history(){
    const identity=owner(),empty={user:identity.user,records:[],progress:[],message:identity.message}
    if(!identity.user)return empty
    try{
      return await transaction(identity,false,async(...stores)=>{
        const [summaries,records,progress]=await Promise.all(stores.map(t=>req(t.index('user').getAll(identity.user))))
        const buckets=new Map()
        const group=k=>{
          const id=JSON.stringify(k)
          if(!buckets.has(id))buckets.set(id,{key:k,rows:[]})
          return buckets.get(id)
        }
        for(const r of summaries)group(r.key).summary=r
        for(const r of records)group(r.key).rows.push(r)
        for(const r of progress)group(r.key).progress=r
        for(const b of buckets.values())validate(b.key,b.summary,b.progress,b.rows)
        records.sort((a,b)=>b.at-a.at||b.seq-a.seq)
        return {...empty,records,progress}
      })
    }catch(e){return {...empty,message:explain(e)}}
  }
  const sessions=new WeakMap()
  async function open(game,task){
    task=String(task)
    const identity=owner()
    const slot={user:identity.user,game,task,first:null,last:null,count:0,hints:0,completed:false,message:identity.message}
    if(!identity.user)return slot
    if(!Object.hasOwn(games,game)||!(scenes[game]?['A','B'].includes(task):/^[1-6]$/.test(task)))return {...slot,message:mismatch}
    const key=[slot.user,game,VERSION,scenes[game]?task:'lesson',task]
    try{
      const data=await transaction(identity,false,(...stores)=>lookup(key,...stores))
      Object.assign(slot,{first:data.first||null,last:data.last||null,count:data.count,hints:data.hints,completed:data.completed})
      sessions.set(slot,{identity,key,count:data.count,help:0})
    }catch(e){slot.message=explain(e)}
    return slot
  }
  const makeProgress=([user,game,version,scene,task],data,hints,completed,pending)=>({
    key:[user,game,version,scene,task],user,game,version,scene,task,
    hints:Math.max(hints,data.hints),completed:completed||data.completed,pending,at:Date.now()
  })
  const level=value=>typeof value==='boolean'?Number(value):Number.isInteger(value)&&value>=0&&value<=3?value:0
  async function hint(slot,n){
    const session=sessions.get(slot)
    if(!session||session.result)return {saved:false,message:slot.message||mismatch}
    const {identity,key,count}=session
    session.help=Math.max(session.help,level(n))
    try{
      await transaction(identity,true,async(s,a,p)=>{
        const data=await lookup(key,s,a,p)
        if(data.count!==count)throw Error(mismatch)
        const pending=Math.max(data.progress?.pending||0,session.help)
        await req(p.put(makeProgress(key,data,pending,false,pending)))
        slot.hints=Math.max(data.hints,pending)
      })
      return {saved:true,message:''}
    }catch(e){slot.message=explain(e);return {saved:false,message:slot.message}}
  }
  async function saveOnce(session,payload){
    const {identity,key,count}=session,[user,game,version,scene,task]=key
    const id=sid()
    let committed=false
    try{
      const data=await transaction(identity,true,async(s,a,p)=>{
        const before=await lookup(key,s,a,p)
        const existing=await req(a.get(id))
        if(existing){
          problem(same(existing.key,key)&&same(existing.input,payload.input))
          return {record:existing}
        }
        if(before.count!==count){
          problem(before.count>count)
          return {conflict:true,record:before.first}
        }
        const seq=count+1,help=Math.max(level(payload.help),session.help,before.progress?.pending||0)
        const record={
          id,key,user,game,version,scene,task,seq,at:Date.now(),revision:payload.revision??0,
          variant:payload.variant??'',input:payload.input??{},ok:payload.ok===true,
          help,independent:seq===1&&!help,parts:payload.parts||[],recommend:payload.recommend||[]
        }
        await req(a.add(record))
        await req(s.put({user,key,first:before.first?.id||id,last:id,count:seq,revision:seq}))
        await req(p.put(makeProgress(key,before,help,record.ok,0)))
        return {record}
      })
      if(data.conflict)return {...data,saved:false,message:'另一页已提交，保留原首答。请核对后重新开始练习。'}
      committed=true
      const after=await transaction(identity,false,(...stores)=>lookup(key,...stores))
      const record=after.rows.find(r=>r.id===id)
      problem(same(record,data.record))
      const label=record.seq===1?(record.help?'首次受助':'首次独立'):'练习'
      return {record,saved:true,conflict:false,message:label+'已保存 · '+user}
    }catch(e){
      const conflict=committed||[changed,mismatch].includes(e.message)
      return {saved:false,record:null,conflict,message:committed?'未能确认保存，请回中心查档案后再试。':explain(e)}
    }
  }
  function save(slot,payload){
    const session=sessions.get(slot)
    if(!session)return Promise.resolve({saved:false,conflict:slot.message===mismatch||slot.message===changed,record:null,message:slot.message||practice})
    if(owner().token!==session.identity.token)return Promise.resolve({saved:false,conflict:true,record:null,message:changed})
    // Two clicks share this promise and the same attempt ID until an explicit new open().
    session.result??=saveOnce(session,clone(payload))
    return session.result
  }
  window.Profile=Object.freeze({open,hint,save,history,user:()=>owner().user,link,version:VERSION})
  if(!root)return
  const style=document.createElement('style')
  style.textContent=`
  #profile{background:#edf6f0;border:1px solid #c9dfd0;color:#173c35;border-radius:20px;margin:18px 0;padding:16px 20px;line-height:1.6;overflow-wrap:anywhere;font:15px/1.6 system-ui,sans-serif}
  #profile .pf-flex{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px}
  #profile strong{font-weight:750;color:#154336}
  #profile form,#profile details{margin:10px 0 2px}
  #profile summary{cursor:pointer;min-height:44px;line-height:1.55;padding:10px 0;font-weight:650}
  #profile button,#profile input,#profile a{box-sizing:border-box;min-height:44px;padding:8px 14px;cursor:pointer;background:white;color:#17473c;border-radius:12px;border:1px solid #aecbbb;font:600 14px/1.6 system-ui,sans-serif;flex:none;width:auto}
  #profile a{display:inline-flex;align-items:center;text-decoration:none}
  #profile #profile-use,#profile a:hover{background:#185243;color:white;border-color:#185243}
  #profile input{width:10em;cursor:text;letter-spacing:.04em;text-transform:uppercase}
  #profile :is(a,button,input,summary):focus-visible{outline:3px solid #d5723c;outline-offset:2px}
  #profile small{display:block;color:#49665d;font:13px/1.65 system-ui,sans-serif}
  #profile p{margin:4px 0;font-size:14px}
  #profile .pf-entry{padding:6px 14px;border-radius:14px;background:white}
  #profile .pf-entry summary{font-size:14px}
  #profile .pf-tag{display:inline-block;margin:5px 8px 3px 0;background:#d6ecdd;padding:4px 10px;border-radius:12px}
  #profile-message{color:#86420b}
  @media(max-width:540px){#profile{padding:12px}#profile button,#profile a{padding:8px 10px}#profile .pf-flex{gap:8px}}
  `
  document.head.append(style)
  root.innerHTML=`
    <div class="pf-flex"><strong>我的档案</strong><span id="profile-user"></span><span id="profile-progress"></span></div>
    <p role="status" id="profile-message"></p><div id="profile-practice" class="pf-flex"></div>
    <details id="profile-choose"><summary>创建或切换匿名编号</summary>
      <small>用 4–8 位字母和数字，不要填姓名或电话。保存好编号，下次输入它就能继续。</small>
      <form class="pf-flex"><input id="profile-id" type="text" maxlength="8" aria-label="匿名编号" placeholder="匿名编号" autocomplete="off" spellcheck="false">
      <button id="profile-use" type="submit">使用编号</button><button id="profile-new" type="button">随机新编号</button><button id="profile-leave" type="button">退出编号</button></form>
      <small>只存在这台设备的此站点和浏览器中。编号不是密码，合用设备时请退出。清除站点数据后无法找回。</small>
      <p id="profile-error" role="alert"></p>
    </details>
    <details id="profile-history"><summary>查看挑战与练习记录</summary><div id="profile-items"></div></details>`
  const el=id=>root.querySelector('#profile-'+id)
  const line=(tag,content,cls)=>{
    const e=document.createElement(tag)
    e.textContent=content
    if(cls)e.className=cls
    return e
  }
  const route=(game,label,scene)=>{
    const a=line('a',label)
    a.setAttribute('href',link(game,scene))
    return a
  }
  const name=r=>games[r.game]+' · '+(scenes[r.game]?.[r.task]||'第 '+r.task+' 关')
  const label=r=>r.seq===1?(r.help?'首次受助':'首次独立'):'第 '+r.seq+' 次 · 练习'
  function entry(r){
    const row=line('details','','pf-entry')
    row.append(line('summary',name(r)+'　'+label(r)+'　'+(r.ok?'已完成':'再试试')))
    row.append(line('small',new Date(r.at).toLocaleString('zh-CN')+' · 版本 '+r.version+' · '+(r.help?'提示第 '+r.help+' 层':'未用数学提示')))
    for(const part of r.parts){
      const status=part.ok===true?'符合':part.ok===false?'再想想':'证据不足'
      row.append(line('p',part.label+' · '+status+'　'+(part.text||'')))
    }
    if(r.version===VERSION){
      const links=line('div','','pf-flex')
      for(const game of r.recommend)if(Object.hasOwn(games,game))links.append(route(game,'练一练 · '+games[game]))
      row.append(links)
    }
    return row
  }
  function render(data){
    const {user,message,records,progress}=data
    el('message').textContent=message
    el('user').textContent=user?'编号 '+user:'尚未使用编号'
    el('choose').open=!user&&!offline
    el('choose').hidden=offline
    el('history').hidden=!user
    const current=records.filter(r=>r.version===VERSION)
    el('progress').textContent=user&&!message?'已通过 '+progress.filter(p=>p.version===VERSION&&p.completed&&!scenes[p.game]).length+' / 24 关 · 已试 '+current.filter(r=>scenes[r.game]&&r.seq===1).length+' / 4 个情境':''
    const links=el('practice')
    links.replaceChildren()
    for(const game of ['festival','run']){
      const attempts=current.filter(r=>r.game===game)
      if(!attempts.length)continue
      const next=Object.keys(scenes[game]).find(k=>!attempts.some(r=>r.task===k))
      for(const g of attempts[0].recommend)if(Object.hasOwn(games,g))links.append(route(g,'建议练习 · '+games[g]))
      if(next)links.append(route(game,'换个情境 · '+scenes[game][next],next))
    }
    const list=el('items')
    list.replaceChildren()
    for(const p of progress.filter(p=>p.version===VERSION&&!scenes[p.game])){
      list.append(line('span',name(p)+' · '+(p.completed?'通过':'待完成')+(p.hints?' · 提示 '+p.hints+' 层':''),'pf-tag'))
    }
    if(!records.length)list.append(line('p',message||'还没有提交记录。'))
    for(const r of records)list.append(entry(r))
    document.dispatchEvent(new CustomEvent('profilechange',{detail:data}))
  }
  let renderToken=0
  async function refresh(){
    const id=++renderToken
    const data=await history()
    if(id===renderToken&&owner().user===data.user)render(data)
  }
  async function select(user){
    el('error').textContent=''
    if(user&&!valid(user)){el('error').textContent='请同时使用字母和数字，共 4–8 位。';return}
    try{
      if(user)localStorage.setItem(ACTIVE,user+'.'+sid())
      else localStorage.removeItem(ACTIVE)
      if(owner().user!==user)throw Error(failure)
    }catch{el('error').textContent='未能切换编号，请检查站点存储权限。';return}
    el('id').value=''
    el('history').open=false
    el('items').replaceChildren()
    el('practice').replaceChildren()
    el('progress').textContent=''
    el('user').textContent=''
    await refresh()
  }
  root.querySelector('form').onsubmit=e=>{e.preventDefault();select(el('id').value.trim().toUpperCase())}
  el('new').onclick=async()=>{
    el('new').disabled=true
    try{
      const db=await database()
      try{
        // A generated number must never reopen a classmate's existing records.
        for(let tries=0;tries<10;tries++){
          const id='P'+String(crypto.getRandomValues(new Uint32Array(1))[0]%10000000).padStart(7,'0')
          const stores=['summary','attempts','progress'],tx=db.transaction(stores,'readonly')
          const counts=await Promise.all(stores.map(name=>req(tx.objectStore(name).index('user').count(id))))
          if(counts.every(n=>n===0)&&id!==owner().user)return await select(id)
        }
        el('error').textContent='新编号暂时用完，请自行输入。'
      }finally{db.close()}
    }catch{el('error').textContent=failure}
    finally{el('new').disabled=false}
  }
  el('leave').onclick=()=>select('')
  window.addEventListener('storage',e=>{if(e.key===ACTIVE||e.key===null){el('history').open=false;refresh()}})
  window.addEventListener('pageshow',refresh)
  refresh()
})()
