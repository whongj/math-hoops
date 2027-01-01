window.trialProgress = (() => {
  const active='sg-primary.active'
  function session(){
    if(location.protocol==='file:')return ''
    try{
      const value=localStorage.getItem(active)||''
      return /^(?=[A-Z0-9]*[A-Z])(?=[A-Z0-9]*[0-9])[A-Z0-9]{4,8}\.[a-f0-9]{32}$/.test(value)?value:''
    }catch{return ''}
  }
  const prefix=(token,id)=>'sg-primary.trial.v1.'+token.split('.')[0]+'.'+id+'.'
  function count(token,id){
    if(!token||token!==session())return 0
    try{
      let n=0
      while(n<3&&localStorage.getItem(prefix(token,id)+n)==='1')n++
      return n
    }catch{return 0}
  }
  function save(token,id,level){
    if(!token)return '本页练习，未保存。'
    if(token!==session())return '编号已切换，未保存。请从地图重新进入。'
    try{
      localStorage.setItem(prefix(token,id)+level,'1')
      if(count(token,id)>level)return '已保存到试玩进度。'
    }catch{}
    return '无法保存试玩进度，请检查浏览器存储。'
  }
  return Object.freeze({session,count,save})
})()

const applications={
 '02':['给 18 颗珠子分组，每组一样多且无剩余。每组粒数有几种选法（含 1 和 18）？',6,'配对列出 1×18、2×9、3×6，共 6 个因数。'],
}
function application(id,token){
 const [question,answer,why]=applications[id]
 const form=document.getElementById('apply'),feedback=form.querySelector('p'),input=form.querySelector('input')
 form.hidden=false
 form.querySelector('label').textContent=question
 form.onsubmit=e=>{
  e.preventDefault()
  const raw=input.value.trim().replace('−','-')
  if(!/^-?(?:\d+\.?\d*|\.\d+)$/.test(raw)){feedback.textContent='请填写数字，可以用负号或小数点。';return}
  if(Number(raw)!==answer){feedback.textContent='再试一次，留意题目的单位和条件。';return}
  feedback.textContent='答对了！'+why
  if(!token)return
  if(token!==trialProgress.session()){feedback.textContent+=' 编号已切换，未保存。';return}
  try{localStorage.setItem('sg-primary.apply.v1.'+token.split('.')[0]+'.'+id,'1')}
  catch{feedback.textContent+=' 存储不可用，未保存。'}
 }
}

// Compiled after the shared profile helpers and the original 02 transfer task.
;(()=>{
 const query=new URLSearchParams(location.search)
 const difficulty=/^[012]$/.test(query.get('difficulty'))?Number(query.get('difficulty')):null
 const rules=window.GAME_RULES
 const active='sg-primary.active',recent='sg-primary.sorter.created'
 const $=id=>document.getElementById(id)
 // Never list the centre's users. Only IDs issued here in this tab may
 // be picked again. The centre's current session is accepted as-is.
 function created(){
  const list=JSON.parse(sessionStorage.getItem(recent)||'[]')
  return list.filter(id=>typeof id==='string'&&/^P[0-9]{7}$/.test(id))
 }
 function unusedInCentre(id){
  return new Promise((resolve,reject)=>{
   const request=indexedDB.open('sg-primary')
   let absent=false
   request.onupgradeneeded=event=>{
    // The centre owns its schema. A first visit must not create an empty DB.
    absent=event.oldVersion===0
    request.transaction.abort()
   }
   request.onerror=()=>absent?resolve(true):reject(request.error)
   request.onblocked=reject
   request.onsuccess=()=>{
    const db=request.result
    try{
     const stores=['summary','attempts','progress']
     const tx=db.transaction(stores,'readonly')
     const queries=stores.map(name=>tx.objectStore(name).index('user').count(id))
     tx.oncomplete=()=>resolve(queries.every(q=>q.result===0))
     tx.onabort=reject
    }catch(error){reject(error)}
    finally{db.close()}
   }
  })
 }
 async function freshID(known){
  for(let attempt=0;attempt<10;attempt++){
   const value=crypto.getRandomValues(new Uint32Array(1))[0]%10000000
   const id='P'+String(value).padStart(7,'0')
   if(known.includes(id)||id===trialProgress.session().split('.')[0])continue
   if(Object.keys(localStorage).some(key=>key.startsWith('sg-primary.')&&key.split('.').includes(id)))continue
   if(await unusedInCentre(id))return id
  }
  throw Error('no unused number')
 }
 let level=0
 window.sorterKernel=()=>window.GAKernel(rules,reset=>seed=>reset(seed,s=>{
  if(difficulty!==null){
   const spec=rules.env.task({seed:s.seed,difficulty,scenario:'sort'})
   if(query.get('practice')==='full')rules.fullSetup(s,{difficulty,spec})
   else rules.env.setup(s,{difficulty,spec})
  }else if(level)Object.assign(s,rules.start(level))
  level=0
 }))
 window.sorterArchive=api=>{
  const form=document.getElementById('apply')
  const note=document.getElementById('profile')
  let story=!['seed','difficulty','practice','skill'].some(k=>query.has(k))
  const token=story?trialProgress.session():''
  const count=()=>trialProgress.count(token,'02')
  const pupil=token.split('.')[0]
  const stale=()=>story&&token!==trialProgress.session()
  function clearTransfer(){
   form.hidden=true
   form.onsubmit=null
   form.querySelector('input').value=''
   form.querySelector('p').textContent=''
  }
  function show(){
   if(stale())clearTransfer()
   const message=!story?'练习模式 · 不计进度':stale()?'编号已切换，请刷新游戏':
    !token?'游客练习 · 不保存进度':'编号 '+pupil+' · 已通过 '+count()+' / 3 关'
   note.textContent=message
   $('profile-current').textContent=message+(story&&token&&!stale()?'。请记下编号，以后可在数学游戏中心重新选择。':'')
   for(const b of document.querySelectorAll('.choose-profile'))b.hidden=!story
  }
  function practice(){
   story=false
   clearTransfer()
   $('profiles').close()
   show()
  }
  let switching=false
  const error=message=>{$('profile-error').textContent=message}
  async function choose(event,id){
   if(!story||!event.isTrusted||switching||!$('profiles').open)return
   switching=true
   try{
    const known=created()
    if(id===null){
     id=await freshID(known)
     if(!$('profiles').open||!story)return
     if(stale())return error('编号已切换，请刷新游戏。')
     sessionStorage.setItem(recent,JSON.stringify([...known,id]))
    }else if(id&&!known.includes(id))return
    if(stale())return error('编号已切换，请刷新游戏。')
    if(id){
     const nonce=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('')
     const next=id+'.'+nonce
     localStorage.setItem(active,next)
     if(trialProgress.session()!==next)throw Error('session changed')
    }else localStorage.removeItem(active)
    clearTransfer()
    location.reload()
   }catch{error('无法切换编号，请检查浏览器的本机存储权限。')}
   finally{switching=false}
  }
  $('make-profile').onclick=e=>choose(e,null)
  $('leave-profile').onclick=e=>choose(e,'')
  $('profile-close').onclick=()=>$('profiles').close()
  for(const button of document.querySelectorAll('.choose-profile'))button.onclick=()=>{
   if(!story)return
   show()
   $('profile-active').textContent=$('profile-current').textContent
   $('profile-list').replaceChildren()
   $('profile-saved').hidden=true
   const blocked=location.protocol==='file:'||stale()
   $('make-profile').disabled=blocked
   $('leave-profile').disabled=blocked||!token
   error(location.protocol==='file:'?'请从站点进入游戏，离线文件只能练习。':'')
   if(!blocked){
    try{
     for(const id of created()){
      const b=document.createElement('button')
      b.textContent=id
      b.disabled=id===pupil
      b.onclick=e=>choose(e,id)
      $('profile-list').append(b)
      $('profile-saved').hidden=false
     }
    }catch{error('无法读取编号，请检查浏览器的本机存储权限。')}
   }
   $('profiles').showModal()
  }
  function sync(){
   if(stale())$('profiles').close()
   show()
  }
  addEventListener('storage',sync)
  addEventListener('pageshow',sync)
  const exposed={...api,structureWitness:()=>({"routes":[{"seed":1,"actions":["bin0","bin4","card1","bin1","bin2","bin5","card2","bin0","bin3","bin6","submit","next","bin0","bin3","bin6","bin7","card1","bin0","bin2","card2","bin1","bin3","bin5","bin7","submit","next","bin0","bin3","bin7","card1","bin1","bin3","bin5","bin6","bin7","card2","bin0","bin3","bin6","card3","bin0","bin2","submit"]}]})}
  exposed.structureParameters=rules.structureParameters
  exposed.setStructureParameter=rules.setStructureParameter
  for(const key of ['step','restore','reset'])exposed[key]=(...args)=>{
   if(story)practice()
   return api[key](...args)
  }
  Object.defineProperty(window,'__GA__',{value:exposed,configurable:true,writable:true,enumerable:true})
  clearTransfer()
  let readyCount=count()
  level=readyCount%3
  api.reset(Number(query.get('seed'))>>>0||(difficulty===null?1:100000))
  show()
  if(story&&count()===3){
   $('opening').append(form)
   application('02',token)
  }
  return {
   begin(){
    if(!story||!token||stale())return
    const latest=count()
    if(latest===readyCount)return
    readyCount=latest
    level=latest%3
    clearTransfer()
    api.reset(api.state().seed)
    show()
   },
   move(id,event){
    if(!event?.isTrusted&&story)practice()
    if(!api.step(id))return false
    if(story&&id==='submit'){
     const s=api.state()
     if(s.passed&&s.remaining===-1){
      const status=trialProgress.save(token,'02',s.level)
      show()
      if(token&&count()<=s.level)note.textContent=status
      if(s.level===2&&!stale()){
       $('counter').before(form)
       application('02',token)
       form.scrollIntoView({block:'nearest'})
      }
     }
    }
    return true
   },
   restart(event){
    if(!event?.isTrusted&&story)practice()
    clearTransfer()
    readyCount=count()
    level=api.status()==='won'?0:api.state().level
    api.reset(api.state().seed)
    show()
   }
  }
 }
})()
