// The kernel owns seed, turn and replay. No DOM, storage or wall-clock reads.
;(() => {
  'use strict'
  const bins = ['奇数','偶数','质数','合数','非质非合','2 的倍数','3 的倍数','5 的倍数']
  const levels = [[1,2,9],[15,17,20],[25,30,51,53]]
  const factors = n => Array.from({length:n},(_,i)=>i+1).filter(d=>n%d===0)
  const divisors = [2,3,5]
  // Replay one misconception at a time. Every new game restores the
  // mathematical definitions, including after a counterfactual replay.
  function defaults(){
    return {K1:{parityPlace:1},K2:{primeDivisorCount:2},K3:{lastDigitOnly:false}}
  }
  let policy=defaults()
  function init(){
    policy=defaults()
    return start(0)
  }
  function structureParameters(){
    return {K1:{...policy.K1},K2:{...policy.K2},K3:{...policy.K3}}
  }
  function setStructureParameter(id,key,value){
    const valid=id==='K1'&&key==='parityPlace'&&(value===1||value===10)||
      id==='K2'&&key==='primeDivisorCount'&&(value===2||value===3)||
      id==='K3'&&key==='lastDigitOnly'&&typeof value==='boolean'
    if(!valid)throw new Error('Invalid sorting parameter')
    policy[id][key]=value
  }
  function multiple(n,d){
    return (d===3&&policy.K3.lastDigitOnly?n%10:n)%d===0
  }
  const hint = '奇偶和 5 的倍数看末位，3 的倍数看数字和。恰有两个正因数才是质数。'
  function start(level,cards=levels[level]) {
    return {level,cards:cards.slice(),k:0,tags:cards.map(()=>[]),passed:false,feedback:'',
      errors:0,previewed:false,remaining:-1,spec:cards.slice()}
  }
  function status(s) {
    if(s.passed && (s.remaining>=0 || s.level===2))return 'won'
    return s.errors>=3 || s.remaining===0 ? 'lost' : 'playing'
  }
  function expected(n) {
    return [Math.floor(n/policy.K1.parityPlace)%2?0:1,n===1?4:factors(n).length===policy.K2.primeDivisorCount?2:3,
      ...[5,6,7].filter(i=>multiple(n,divisors[i-5]))]
  }
  // Count only stamps already placed. The meter never discloses missing stamps.
  function tally(s) {
    let valid=0,review=0
    s.tags.forEach((row,i)=>{
      if(!row.length)return
      const accepted=expected(s.cards[i])
      for(const j of row)accepted.includes(j)?valid++:review++
    })
    return {valid,review}
  }
  function progress(s) {
    if(s.remaining>=0)return Number(s.passed)
    if(s.passed)return (s.level+1)/3
    const {valid,review}=tally(s)
    // At most five stamps per card; only dispatch closes the batch.
    return (s.level+Math.max(0,valid-review)/(5*s.cards.length+1))/3
  }
  function issue(s) {
    for(const [i,n] of s.cards.entries()){
      const selected = s.tags[i], [parity,kind] = expected(n)
      if(!selected.includes(parity))return [i,n+' 号：看末位 '+n%10+'，检查奇偶筐。']
      if(!selected.includes(kind)){
        const list=factors(n)
        return [i,n+' 的正因数有 '+list.length+' 个（'+list.join('、')+'），检查质合筐。']
      }
      for(const [j,d] of divisors.entries()){
        const belongs=multiple(n,d)
        if(selected.includes(j+5)!==belongs)
          return [i,n+' 号'+(belongs?'漏了':'误入')+' '+d+' 的倍数筐。'+(d===3?'检查数字和。':'检查末位。')]
      }
    }
    return null
  }
 // Eligibility depends on required categories and confirmation state,
 // never on revealing a correct stamp before an attempt.
 function precheck(s){
  if(s.previewed||s.remaining>=0||s.level!==0)return false
  return s.tags.some(row=>!row.some(j=>j<2)||!row.some(j=>j>=2&&j<5))
 }
  const singleReset=s=>s.level>=1&&s.remaining<0
  function actions(s) {
    if(status(s)!=='playing')return []
    const idle=s.remaining===-1?[{id:'wait',idle:true,label:'稍等'}]:[]
    if(s.passed)return [{id:'next',label:'下一关'},...idle]
    const moves=bins.map((name,i)=>({id:'bin'+i,type:'stamp',label:(s.tags[s.k].includes(i)?'撤出':'放入')+name}))
    s.cards.forEach((n,i)=>{if(i!==s.k)moves.push({id:'card'+i,type:'pick',label:n+' 号'})})
    moves.push({id:'submit',label:'核对分筐'},{id:'hint',label:'看提示'})
    if(singleReset(s)?s.tags[s.k].length:(s.remaining>=0||s.errors||s.feedback||s.k||s.tags.some(t=>t.length)))
      moves.push({id:'reset',label:singleReset(s)?'清空这封信':'重来本关'})
    return moves.concat(idle)
  }
  function screen(s) {
    const labels = s.tags[s.k].map(i=>bins[i]).join('、')
    const buttons = actions(s).map(({id,label})=>[id,label,false])
    const goal='每张号码卡各选一个奇偶筐和质合筐，再选齐倍数筐。'
    return {goal,buttons,feedback:s.feedback,readout:s.cards[s.k]+' 号：'+(labels||'未入筐')}
  }
  function apply(s,{id}) {
    if(id!=='submit')s.previewed=false
    if(id==='wait'){s.feedback='慢慢想，邮差在等你。';return}
    if(s.remaining>0)s.remaining--
    s.feedback=''
    if(id==='next')Object.assign(s,start(s.level+1))
    else if(id==='reset'&&singleReset(s)){
      s.tags[s.k]=[]
      s.feedback='已清空这封信，其他信保留。'
    }else if(id==='reset'){
      const remaining=s.remaining
      Object.assign(s,start(s.level,s.spec),{remaining})
    }else if(id==='hint')s.feedback=hint
    else if(id==='submit'){
      const problem=issue(s)
      if(problem){
        s.k=problem[0]
        // The tutorial offers a free check while basic classifications are missing.
        // A fully stamped but incorrect batch still costs an attempt.
        const preview=precheck(s)
        s.previewed=preview
        if(!preview)s.errors++
        s.feedback=problem[1]+(preview?'预检免费，再点寄出。':s.errors===3?'本批未通过。':'还可核对 '+(3-s.errors)+' 次。')
      }else{
        s.passed=true
        s.feedback='分筐正确！奇数不一定是质数，一个号码可以进入多个倍数筐。'
      }
    }else if(id.startsWith('card'))s.k=Number(id.slice(4))
    else{
      const j=Number(id.slice(3)), selected=s.tags[s.k]
      if(selected.includes(j))s.tags[s.k]=selected.filter(x=>x!==j)
      else{
        // Mutually exclusive classifications, then independent multiple tests.
        const updated=selected.filter(x=>j<2?x>=2:j<5?x<2||x>=5:true)
        updated.push(j)
        s.tags[s.k]=updated
      }
    }
    if(!s.passed && s.remaining===0)s.feedback='练习步数用完，请重试本组。'
  }
  const tag=(i,ok)=>'K'+i+':'+(ok?'follow':'violate')
  function tags(s,{id}) {
    if(id.startsWith('bin')){
      const j=Number(id.slice(3))
      return [tag(j<2?1:j<5?2:3,expected(s.cards[s.k]).includes(j)!==s.tags[s.k].includes(j))]
    }
    if(id!=='submit')return []
    const answers=s.cards.map(expected)
    return [tag(1,answers.every((a,i)=>s.tags[i].includes(a[0]))),
      tag(2,answers.every((a,i)=>s.tags[i].includes(a[1]))),
      tag(3,answers.every((a,i)=>[5,6,7].every(j=>s.tags[i].includes(j)===a.includes(j))))]
  }
  // Unrank a distinct subset of the difficulty band. Odd strides permute
  // all 512 declared seeds. Different orders of a set are not new problems.
  function choose(n,r) {
    let c=1
    for(let i=1;i<=r;i++)c=c*(n-i+1)/i
    return c
  }
  function task({seed,difficulty}) {
    const [lo,hi,count]=[[1,19,3],[20,49,3],[50,99,4]][difficulty]
    const code=(Math.imul(seed,173)+37)&511
    let rank=Math.floor(code*choose(hi-lo+1,count)/512)
    const cards=[]
    for(let n=lo;cards.length<count;n++){
      const countHere=choose(hi-n,count-cards.length-1)
      if(rank<countHere)cards.push(n)
      else rank-=countHere
    }
    return cards
  }
  const env={
    task,
    setup(s,{difficulty,spec}){Object.assign(s,start(difficulty,spec),{remaining:64})},
    counterfactual(s){
      return [{...s,seed:(s.seed^1)>>>0},{...s,_rng:(s._rng^1)>>>0}]
    },
    observe(s){
      const {k,errors,remaining,level,passed,feedback}=s
      return {k,errors,remaining,level,passed,feedback,cards:s.cards.join(','),
        selected:s.tags.map(group=>group.join('/')).join(';'),goal:screen(s).goal,
        controls:actions(s).map(a=>a.label).join('｜')}
    },
    verify(s){
      const outcome=status(s)
      return outcome==='playing'?null:{outcome,success:outcome==='won',score:Number(outcome==='won')}
    }
  }
  window.GAME_RULES={bins,start,screen,init,structureParameters,setStructureParameter,status,actions,apply,tags,env,
    phase:s=>'level-'+(s.level+1),
    progress,tally,precheck,singleReset}
})()

// Append to rules.js. Ordinary play and whole-batch practice retain the original reducer.
;(() => {
  'use strict'
  const base=window.GAME_RULES
  const steps=[1,2,5]
  const divisor=[2,3,5]
  const parity=[['bin0','奇数'],['bin1','偶数']]
  const kind=[['bin2','质数'],['bin3','合数'],['bin4','非质非合']]
  const multiple=[['yes','能整除'],['no','不能整除']]
  function pairCount(n){
    let count=0
    for(let d=1;d*d<=n;d++)if(n%d===0)count+=d*d===n?1:2
    return count
  }
  function item(s){
    const n=s.cards[s.k]
    if(s.step===0)return {prompt:n+' 是奇数还是偶数？',aid:'个位是 '+n%10,
      value:n%10,choices:parity,rule:'K1',explain:n+' 的末位是 '+n%10+'。'}
    if(s.step===1){
      const count=pairCount(n)
      return {prompt:n+' 属于哪一类？',aid:'有 '+count+' 个正因数',
        value:count,choices:kind,rule:'K2',explain:n+' 有 '+count+' 个正因数。'}
    }
    const d=divisor[s.step-2],remainder=n%d
    return {prompt:n+' 能被 '+d+' 整除吗？',aid:n+' ÷ '+d+' = '+Math.floor(n/d)+' 余 '+remainder,
      value:remainder,choices:multiple,rule:'K3',explain:n+' 除以 '+d+' 余 '+remainder+'。'}
  }
  function correct(s,id){
    const n=s.cards[s.k]
    if(s.step===0)return id===(n%2?'bin0':'bin1')
    if(s.step===1)return id===(n===1?'bin4':pairCount(n)===2?'bin2':'bin3')
    return id===(n%divisor[s.step-2]===0?'yes':'no')
  }
  function drillView(s){
    const current=item(s)
    const total=s.cards.length*steps[s.level]
    const question=s.passed?total:1+s.k*steps[s.level]+s.step
    return {prompt:current.prompt,aid:current.aid,question,total,detail:s.feedback,
      buttons:base.status(s)==='playing'?current.choices.map(row=>row.slice()):[]}
  }
  function screen(s){
    if(!s.drill)return base.screen(s)
    const view=drillView(s)
    return {goal:view.prompt,readout:view.aid,feedback:view.detail,
      buttons:view.buttons.map(([id,label])=>[id,label,false])}
  }
  function actions(s){
    if(!s.drill)return base.actions(s)
    return drillView(s).buttons.map(([id,label])=>({id,label,type:'stamp'}))
  }
  function tags(s,action){
    if(!s.drill)return base.tags(s,action)
    return [item(s).rule+(correct(s,action.id)?':follow':':violate')]
  }
  function apply(s,action,tools){
    if(!s.drill)return base.apply(s,action,tools)
    const {id}=action
    const {explain}=item(s)
    s.remaining--
    if(!correct(s,id)){
      s.errors++
      s.feedback=(s.errors===3?'本组未通过。':'再想想，')+explain
      s.lastReward=-1
      return
    }
    s.lastReward=1
    s.feedback='答对了，'+explain
    if(s.step<2)s.tags[s.k].push(Number(id.slice(3)))
    else if(id==='yes')s.tags[s.k].push(5+s.step-2)
    if(s.step+1<steps[s.level])s.step++
    else if(s.k+1<s.cards.length){s.k++;s.step=0}
    else s.passed=true
  }
  const env={...base.env,
    setup(s,task){
      base.env.setup(s,task)
      Object.assign(s,{drill:true,step:0,lastReward:0})
    },
    observe(s){
      const view=screen(s)
      const question=s.drill?drillView(s):null
      const ended=base.status(s)!=='playing'
      return {cards:s.cards.join(','),selected:s.tags.map(t=>t.join('/')).join(';'),
        prompt:ended?(s.passed?'全部送达':'退件，请重试'):view.goal,
        aid:ended?'':view.readout,value:!ended&&s.drill?item(s).value:0,
        controls:view.buttons.map(([,label])=>label).join('｜'),feedback:view.feedback,
        progress:question?question.question+' / '+question.total+' 题':'第 '+(s.level+1)+' 关',
        attempts:'错误 '+s.errors+' / 3',passed:s.passed}
    },
    reward:s=>s.drill?s.lastReward:0
  }
  window.GAME_RULES={...base,env,fullSetup:base.env.setup,apply,actions,tags,screen,drillView,
    progress(s){
      if(!s.drill)return base.progress(s)
      const {question,total}=drillView(s)
      return s.passed?1:(question-1)/total
    }}
})()
