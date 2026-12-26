;(()=>{
// Shared notation. All quantities live in the subject modules.
const {abs,round,min,max,floor,ceil,sqrt,pow,hypot}=Math
const signed=x=>x>0?'+'+x:String(x)
const near=(a,b)=>abs(a-b)<1e-7
const fmt=x=>typeof x==='number'?String(+x.toFixed(3)):String(x)
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a)
const dial=(title,options,unit='')=>[title,options,unit]
const outcome=(ok,reading,pass,miss)=>({ok,reading,pass,miss})
const stage=(title,brief,dials,hint,data)=>({title,brief,dials,hint,...data})
const drill=(a,b,problem,reading,check,feedback)=>({a,b,problem,reading,evaluate:(q,id)=>({ok:check(q,id),feedback:feedback(q)})})
const chart=[
 ['静水起航',12,0,0,2,[[4,6,5,7]],'路程除以静水速度等于航时。'],
 ['逆流加速',0,18,2,3,[[2,5,8,10]],'逆水速度是静水速度减水速，而且必须大于零。'],
 ['折返一圈',24,12,2,6,[[2,6,8],[2,4,3]],'顺流用加法，逆流用减法。两段时间相加。'],
 ['接驳码头',24,12,1,7,[[1,7,5],[3,4,5]],'两段里程不同，不能把两段速度简单平均。'],
 ['矛盾航单',0,12,2,1,[[4,2,6],['有效','逆速负','增根'],['发船','停航']],'同艇两次逆流 12 千米却写着相差一小时。消去分母，再将根代回原式。'],
 ['逆流决赛',30,12,2,5,[[0.4,6,8],[2,4,3],['增根','都行','逆速负']],'清分母后两根是 0.4 和 8。检查分母是否为零，再检查逆流是否可行。']
]
const levels=chart.map(([title,d,u,flow,T,opts,hint],i)=>stage(title,i===4?'12/(v−2) − 12/(v−2) = 1':(d?'顺 '+d:'')+(u?' 逆 '+u:'')+' 千米，水速 '+flow+'，共 '+T+' 小时',opts.map((a,j)=>dial((i===4?['候选根','判别','调度']:['船速 v','顺航时','另一根'])[j],a)),hint,{d,u,flow,T,conflict:i===4}))
function sail(l,v){
 const a=v+l.flow,b=v-l.flow
 const invalid=l.u>0&&b<=0
 const out=l.d&&a>0?l.d/a:0,back=l.u&&b>0?l.u/b:0
 return {a,b,out,back,invalid}
}
window.Expedition={version:'1.6.5',pressFeedback:true,denseLights:true,numberFeedback:true,retryLabels:true,clearReadings:true,reviewBeforeSubmit:true,
 stageGoal(l){return l.conflict?'核验航单，判断能否发船':this.goal},title:'渡船竞速',goal:'按规定航时驶抵码头',intro:'速度单位为千米每小时。顺流加水速，逆流减水速。要恰好按时抵达。核验可疑航单时，分母为零的根必须舍去。',go:'核验发船',
 open:'点渡船调船速 v',confirm:'船速调至 6，航时 2 小时',then:'点木码头核验发船',rule:{hours:2},flip:3,boundary:'静水行 12 千米，速度 6 时恰好 2 小时。航时改为 3 小时就提前了。',levels,sail,
 preview(l,v){return l.conflict?'点船换候选根，核验原式。':l.d&&l.u?'点船换船速，点顺航时间改分配，点码头核验靠岸。':'点渡船换速度。对照计划时间。'},
 test(l,[v,t,j],c,i){
  const {out,back,b,invalid}=sail(l,v)
  if(l.conflict){
   const residual=l.u-l.u-l.T*b
   return outcome(!residual&&t==='增根'&&j==='停航',residual,'增根已排除，撤回矛盾航单。',residual?'这不是清分母后的根。':t!=='增根'?'代回原式，分母恰为 0。':'原航单无解，不能发船。')
  }
  const diff=out+back-(i?l.T:c.hours),time=t===undefined||t===out,reason=!j||j==='逆速负'&&.4-l.flow<0
  return outcome(!invalid&&near(diff,0)&&time&&reason,invalid?-99:diff,'准点靠岸，共 '+l.T+' 小时。',invalid?(b===0?'分母为零，逆流速度为零。':'逆水速度为负，无法返航。'):!near(diff,0)?'实际 '+fmt(out+back)+' 小时，核对两段速度。':!time?'顺航分配 '+t+' 小时，实际 '+l.d+' ÷ '+(v+l.flow)+' = '+fmt(out)+' 小时。':'另一根虽有定义，但逆水速度为负。')
 },
 drill:drill('可以返航','不能返航',int=>({u:int(4,12),delta:int(-2,1)+1}),
 q=>({u:q.u,v:q.u+q.delta,above:q.delta>0,prompt:'船速 '+(q.u+q.delta)+'，水速 '+q.u+'，需逆流航行 8 千米。'}),
 (q,id)=>!sail({flow:q.u,u:8,d:0},q.u+q.delta).invalid===(id==='A'),q=>'逆流速度为 '+q.delta+'。')
}

})();
;(()=>{
// One scene has one to three manipulable objects. Their settings form a finite
// design space. The subject's constraint function evaluates the actual state.
const P=window.Expedition
const config={...P.rule}
const levels=P.levels
const ids=['x','y','z']
const values=(l,pos)=>l.dials.map((d,i)=>d[1][pos[i]])
const level=s=>levels[s.i]
const selected=s=>values(level(s),s.pos)
const calculation=s=>P.test(level(s),selected(s),config,s.i)
const position=(l,fn)=>{
 const out=[]
 function walk(pos){
  if(pos.length===l.dials.length){if(fn(values(l,pos)))out.push([...pos]);return}
  l.dials[pos.length][1].forEach((_,j)=>walk([...pos,j]))
 }
 walk([])
 return out
}
function init(i){
 const l=levels[i]
 return {i,pos:l.dials.map(()=>0),remaining:[-1,-1,5,6,1,1][i],action:'',end:'',msg:'',reading:null}
}
// Distance is measured in reachable forward clicks, with a wrap at each dial.
// Kept out of the public training observation and the scene.
const targets=levels.map((l,i)=>position(l,v=>P.test(l,v,config,i).ok))
const distance=(l,from,to)=>to.reduce((sum,to,j)=>sum+(to-from[j]+l.dials[j][1].length)%l.dials[j][1].length,0)
const potential=s=>.9/(1+Math.min(...targets[s.i].map(to=>distance(level(s),s.pos,to))))
const campaignScore=s=>s.i+Number(s.end==='pass')
const describe=s=>level(s).brief+' '+selected(s).join('，')
function adjust(s,id){
 const j=ids.indexOf(id)
 if(j<0||j>=s.pos.length)throw Error('未知调节器')
 s.pos[j]=(s.pos[j]+1)%level(s).dials[j][1].length
}
const campaign={
 init:()=>init(0),
 status:s=>s.end==='pass'&&s.i===5?'won':s.end==='fail'&&s.remaining===0?'lost':'playing',
 phase:s=>['discover','combine','master'][Math.floor(s.i/2)],
 progress:s=>(s.i+(s.end==='pass'?.99:s.end?0:potential(s)))/6,
 actions(s){
  if(s.end)return s.end==='pass'?[move('next','下一关')]:[move('retry','重试本关')]
  return [...level(s).dials.map(([name],i)=>move(ids[i],name)),move('go',P.go)]
 },
 apply(s,{id}){
  if(id==='next'||id==='retry'){
   const left=s.remaining, prior=s.pos
   Object.assign(s,init(s.i+Number(id==='next')))
   if(id==='retry'){s.remaining=left;if(s.i>=2)s.pos=prior}
   return
  }
  s.action=id
  if(id==='go'){
   const r=calculation(s)
   s.reading=r.reading
   s.msg=r.ok?r.pass:r.miss
   s.end=r.ok?'pass':'fail'
   if(!r.ok&&s.remaining>0)s.remaining--
  }else adjust(s,id)
 },
 tags(s,{id}){
  if(s.end||id!=='go')return []
  return grade(calculation(s).ok)
 }
}
const choices=[{id:'A',label:P.drill.a},{id:'B',label:P.drill.b}]
const {problem,reading,evaluate}=P.drill
window.Trip={init,calculation,selected,targets,values,position,level,ids,distance,config}
// Six public lessons and a seeded practice ladder use exactly the same maths.
// Numeric reset is always the original campaign. A descriptor starts a drill.
const stock=JSON.stringify(config)
const stateOfRule=()=>({K1:{...config}})
const changeRule=(rule,key,value)=>{
 if(rule!=='K1'||!Object.hasOwn(config,key)||typeof value!==typeof config[key])throw Error('无效规则参数')
 config[key]=value
}
const move=(id,label,type=id)=>({id,label,type,idle:id==='wait'})
const grade=ok=>[ok?'K1:follow':'K1:violate']
const original={...campaign}
const current=s=>s.drill?.items[Math.min(s.drill.cursor,s.drill.items.length-1)]
const drillOutcome=d=>d.cursor<d.items.length?'playing':d.score>=d.target?'won':'lost'
function exercise(seed,difficulty=2){
 let state=seed>>>0
 const random=()=>{
  state=(state+0x6d2b79f5)>>>0
  let t=state
  t=Math.imul(t^(t>>>15),t|1)
  t^=t+Math.imul(t^(t>>>7),t|61)
  return ((t^(t>>>14))>>>0)/4294967296
 }
 return task({difficulty},random)
}
function task({difficulty},random){
 const [length,target]=[[3,1],[5,3],[8,8]][difficulty-1]
 const int=(lo,hi)=>lo+Math.floor(random()*(hi-lo+1))
 return {target,items:Array.from({length},()=>problem(int))}
}
function setup(s,{spec}){s.drill={...spec,cursor:0,score:0,feedback:'',reward:0}}
const service=window.GAME_RULES={
 init(...args){Object.assign(config,JSON.parse(stock));return original.init(...args)},
 structureParameters:stateOfRule,setStructureParameter:changeRule,
 startDrill(s,seed,difficulty){setup(s,{spec:exercise(seed,difficulty)})},
 status:s=>s.drill?drillOutcome(s.drill):original.status(s),
 phase:s=>s.drill?'drill':original.phase(s),
 progress:s=>s.drill?s.drill.score/s.drill.items.length:original.progress(s),
 actions(s){
  if(service.status(s)!=='playing')return []
  if(s.drill)return choices
  return [...original.actions(s),move('wait','思考一下')]
 },
 apply(s,a,tools){
  if(s.drill){
   const d=s.drill,{ok,feedback}=evaluate(current(s),a.id)
   d.feedback=(ok?'正确。':'再想想。')+feedback
   d.cursor++;d.score+=Number(ok);d.reward=ok?1:-1
  }else if(a.id!=='wait')original.apply(s,a,tools)
 },
 tags(s,a){
  if(s.drill)return grade(evaluate(current(s),a.id).ok)
  return a.id==='wait'?[]:original.tags(s,a)
 },
 env:{
  task,setup,
  observe(s){
   if(!s.drill)return {prompt:describe(s),question:s.i+1,total:6,target:6,score:campaignScore(s),feedback:s.msg||s.result?.reason||''}
   const d=s.drill
   return {...reading(current(s)),question:Math.min(d.cursor+1,d.items.length),total:d.items.length,target:d.target,score:d.score,feedback:d.feedback}
  },
  verify(s){const outcome=service.status(s);return {success:outcome==='won',outcome,score:s.drill?s.drill.score:campaignScore(s)}},
  reward:s=>s.drill?s.drill.reward:service.status(s)==='won'?1:service.status(s)==='lost'?-1:0,
  counterfactual(s){
   const variants=[{...s,_rng:s._rng^1},{...s,seed:s.seed^1}]
   if(s.drill&&s.drill.cursor+1<s.drill.items.length){
    const copy=JSON.parse(JSON.stringify(s))
    copy.drill.items[copy.drill.cursor+1]=problem((lo,hi)=>hi)
    variants.push(copy)
   }
   return variants
  }
 }
}
})()
