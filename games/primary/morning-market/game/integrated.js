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
      if(count(token,id)>level)return '已存入本机当前编号 '+token.split('.')[0]+' 的档案。'
    }catch{}
    return '无法保存本机编号进度，请检查浏览器存储。'
  }
  return Object.freeze({session,count,save})
})()

// Unit price in fen per metre, length in tenths. Keep the original
// thousandths of a yuan for both half-up decisions.
function application(id,token){
  const mills=833*15
  const whole=Math.floor((mills+500)/1000)
  const cents=Math.floor((mills+5)/10)
  const form=document.getElementById('apply')
  form.innerHTML='<strong>换个情境 · 帆船社买绳</strong>'+
    '<div>绳子每米 8.33 元，买 1.5 米。从同一个乘积分别四舍五入到整元和分。两个金额都要填。</div>'+
    '<label for="answer">估价（整元）</label><input id="answer" inputmode="numeric" autocomplete="off">'+
    '<label for="settlement">实付（元，精确到分）</label><input id="settlement" inputmode="decimal" autocomplete="off">'+
    '<button type="submit">核对两个金额</button><p role="status"></p>'
  form.hidden=false
  const feedback=form.querySelector('p')
  const read=selector=>form.querySelector(selector).value.normalize('NFKC').trim()
  form.onsubmit=e=>{
    e.preventDefault()
    if(!e.isTrusted||form.hidden)return
    const estimate=read('#answer'),paid=read('#settlement')
    if(!/^\d{1,6}$/.test(estimate)||!/^\d{1,6}(?:\.\d{1,2})?$/.test(paid)){
      feedback.textContent='请填两个金额。估价填整数，实付最多写两位小数。'
      return
    }
    const [yuan,fraction='']=paid.split('.')
    const price=Number(yuan)*100+Number(fraction.padEnd(2,'0'))
    const correct=Number(estimate)===whole&&price===cents
    const first=firstRecord(token,'rope',correct?'first':'retry')
    if(!correct){
      feedback.textContent='再试一次。先保留乘积的全部小数。估价看十分位，实付看千分位，不要拿实付再估价。'
      return
    }
    feedback.textContent='答对了！8.33 × 1.5 = 12.495。十分位是 4，估价 12 元。千分位是 5，实付 12.50 元。'+
      (first?' 迁移题记录 · '+first+'。':'')
    if(!token){feedback.textContent+=' 游客练习，未保存。';return}
    if(token!==trialProgress.session()){feedback.textContent+=' 编号已切换，未保存。';return}
    const user=token.split('.')[0]
    try{
      localStorage.setItem('sg-primary.apply.v2.'+user+'.'+id,'1')
      feedback.textContent+=' 已存入本机当前编号 '+user+' 的档案。'
    }catch{feedback.textContent+=' 存储不可用，未保存。'}
  }
}

// Only a submitted, passed story order can add a trial marker. Kernel
// exploration, restores, training and transfer drills have no archive rights.
function marketArchive(difficulty, query) {
  let story = !query.has('practice') && difficulty === null && !query.has('skill') && !query.has('difficulty') && !query.has('seed')
  const token = story ? trialProgress.session() : null
  const count = story ? trialProgress.count(token,'01') : 0
  let initial = true
  const $ = id => document.getElementById(id)
  const note = document.createElement('small')
  $('goal').before(note)
  if(story)queueMicrotask(()=>openMarketProfile(note))
  function explain() {
    note.textContent = !story ? '练习 · 不存档' :
      !token ? '游客练习 · 不保存进度' :
      token !== trialProgress.session() ? '编号已切换，请重新进入。本页不再保存。' :
      '编号 '+token.split('.')[0]+' · 已通过 '+trialProgress.count(token,'01')+' / 3 关 · 未看提示首次答对 '+[0,1,2].filter(n=>firstRecord(token,n)==='未看提示首次答对').length+' 关'
  }
  window.addEventListener('storage',explain)
  explain()
  function resume(s) {
    if (initial && story && count) Object.assign(s,window.GAME_RULES.start(count%3))
    initial = false
  }
  function move(api,id,event) {
    if (!api.step(id) || !story || !event.isTrusted) return
    const state=api.state()
    if (id==='hint') firstRecord(token,state.level,'hint')
    if (id==='lock' && !state.locked && state.estimate) firstRecord(token,state.level,'retry')
    if (id!=='submit') return
    const first=firstRecord(token,state.level,state.passed?'first':'retry')
    if(state.passed && first)$('feedback').textContent+=' 本关记录 · '+first+'。'
    const s = api.state()
    if (!s.passed || s.remaining!==-1) return
    $('feedback').textContent+=' '+trialProgress.save(token,'01',s.level)
    explain()
    if (s.level===2) application('01',token)
  }
  function connect(api) {
    if (story && count===3) application('01',token)
    if (difficulty===null) scaleDrag(api)
    const exposed = {...api}
    for (const key of ['step','restore','reset']) exposed[key] = (...args)=>{
      if (story) {
        story=false
        $('apply').hidden=true
        $('apply').onsubmit=null
        explain()
      }
      return api[key](...args)
    }
    // This page owns the flow. Publish the same kernel interface directly
    // so agent simulations do not create global, cross-profile GA history.
    Object.defineProperty(window,'__GA__',{value:exposed,configurable:true,writable:true,enumerable:true})
  }
  return {resume,move,connect,course:story}
}

// Translate pointer movement to the same legal actions as the scale buttons.
function scaleDrag(api) {
  const art=document.getElementById('art')
  const x=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(art.getScreenCTM().inverse()).x
  let drag
  art.onpointerdown=e=>{
    const scale=e.target.closest('[data-scale]')
    if(!scale || !e.isPrimary || e.button!==0 || api.state().passed)return
    drag={id:e.pointerId,start:e.clientX,offset:x(e)-Number(scale.dataset.scale),key:e.target.closest('[data-act]')?.dataset.act}
    art.setPointerCapture(e.pointerId)
  }
  art.onpointermove=e=>{
    if(drag?.id!==e.pointerId || (!drag.moved && Math.abs(e.clientX-drag.start)<3))return
    drag.moved=true
    const target=Math.max(0,Math.min(30,Math.round((x(e)-drag.offset-50)/18)))
    const delta=target-api.state().weight
    for(let i=0;i<Math.abs(delta);i++)if(!api.step(delta>0?'right':'left'))break
  }
  art.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return
    art.onpointermove(e)
    if(!drag.moved && drag.key)api.step(drag.key)
    drag=null
  }
  art.onlostpointercapture=art.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null}
  art.onclick=e=>{if(!e.detail && e.target.closest('[data-act]'))api.step(e.target.closest('[data-act]').dataset.act)}
}

// Keep the first observed attempt separate from the legacy completion flags.
// Never infer a first result from a replay of an already completed task.
function firstRecord(token,part,result){
  if(!token || token!==trialProgress.session())return ''
  const user=token.split('.')[0]+'.01'
  const key='sg-primary.first.v1.'+user+'.'+part
  const prior=part==='rope'?'sg-primary.apply.v2.'+user:part==='transfer'?'sg-primary.apply.v1.'+user:'sg-primary.trial.v1.'+user+'.'+part
  try{
    let first=localStorage.getItem(key)
    if(first==='hint' && result && result!=='hint'){
      first='hint-'+result
      localStorage.setItem(key,first)
    }
    if(!first && result && localStorage.getItem(prior)!=='1'){
      localStorage.setItem(key,result)
      first=result
    }
    return {hint:'用过提示','hint-retry':'看提示后首次有误','hint-first':'看提示后首次答对',retry:'首次有误',first:'未看提示首次答对'}[first] || ''
  }catch{return ''}
}

// The same anonymous browser-local ID as the primary map. Never send it.
function openMarketProfile(note) {
  const button=document.createElement('button')
  button.id='my-orders'
  button.textContent='学习档案'
  note.before(button)
  const dialog=document.createElement('dialog')
  dialog.id='order-profile'
  dialog.setAttribute('aria-labelledby','orders-heading')
  dialog.innerHTML='<h2 id="orders-heading">我的菜市订单</h2><p id="order-user"></p><ol></ol><form><label>本机编号<input required maxlength="8" autocomplete="off" autocapitalize="characters" aria-describedby="order-format"></label><p id="order-format">用 4 到 8 位英文字母和数字组合，不填姓名。切换后会重新载入，未交订单不保存。</p><button>使用编号</button></form><button id="order-leave">退出编号</button><button id="order-close">返回游戏</button><p role="alert"></p>'
  document.body.append(dialog)
  const find=selector=>dialog.querySelector(selector)
  const error=text=>{find('[role=alert]').textContent=text}
  function refresh(){
    const token=trialProgress.session()
    const id=token.split('.')[0]
    find('#order-user').textContent=id?'编号 '+id:'游客练习不保存进度'
    find('ol').replaceChildren()
    find('#order-leave').hidden=!id
    if(location.protocol==='file:'){
      find('form').hidden=true
      return error('离线文件仅可练习，请从数学中心打开游戏保存进度。')
    }
    if(!id)return
    try{
      for(const part of [0,1,2,'transfer','rope']){
        const extra=part==='transfer'||part==='rope'
        const key=part==='rope'?'sg-primary.apply.v2.'+id+'.01':extra?'sg-primary.apply.v1.'+id+'.01':'sg-primary.trial.v1.'+id+'.01.'+part
        const done=localStorage.getItem(key)==='1'
        if(part==='transfer'&&!done&&!firstRecord(token,part))continue
        const item=document.createElement('li')
        item.textContent=(part==='rope'?'帆船绳 · 估价与实付':extra?'旧版布料题':'第 '+(part+1)+' 单')+' · '+(done?'已完成':'未完成')+
          ' · '+(firstRecord(token,part)||'暂无首次记录')
        find('ol').append(item)
      }
    }catch{error('无法读取本机档案。')}
  }
  function choose(id){
    if(id&&!/^(?=.*[A-Z])(?=.*[0-9])[A-Z0-9]{4,8}$/.test(id))return error('编号需要同时包含英文字母和数字，共 4 到 8 位。')
    try{
      if(!id)localStorage.removeItem('sg-primary.active')
      else {
        const sid=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')
        localStorage.setItem('sg-primary.active',id+'.'+sid)
      }
      location.reload()
    }catch{error('无法保存编号，请检查浏览器的本机存储设置。')}
  }
  button.onclick=()=>{error('');refresh();dialog.showModal()}
  find('form').onsubmit=e=>{e.preventDefault();choose(find('input').value.trim().toUpperCase())}
  find('#order-leave').onclick=()=>choose('')
  find('#order-close').onclick=()=>dialog.close()
  dialog.addEventListener('keydown',e=>e.stopPropagation())
  window.addEventListener('storage',e=>{if(dialog.open&&e.key==='sg-primary.active')dialog.close()})
}
