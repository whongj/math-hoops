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
// Simulated lots only. Fixed streams make comparing allocations reproducible.
// The precision rule belongs to this game and is not a confidence interval.
function simulate(seed,p,n){
 const data=[]
 for(let j=0;j<n;j++){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  data.push(seed/4294967296<p?1:0)
 }
 return data
}
function sample(data,n){
 const rows=data.slice(0,n),count=rows.reduce((a,b)=>a+b,0)
 const half=rows.slice(0,n/2).reduce((a,b)=>a+b,0)
 return {n,count,half,pct:100*count/n,diff:abs(100*(2*half-count)/n)}
}
const lots=[
 ['育苗第一盘',60,5,0,[[20,60,40,80]],'看前半批和全批的发芽频率。两数相差不超过 5 个百分点，还要在预算内。'],
 ['干燥试验',100,4,1,[[40,60,80,100]],'相差正好 5 个百分点仍超过本关的 4 点上限。'],
 ['雨棚留样',60,5,2,[[40,60,80],[50,35,37]],'频率是发芽数除以试验数。按百分数四舍五入到个位。'],
 ['浸种对照',80,5,3,[[40,60,80],[83,85,88]],'半批到整批趋稳后，用全批发芽比例估计。'],
 ['两棚调度',140,5,4,[[40,80,60],[40,80,60],[50,51,55]],'两棚要分别平稳且用完预算。合并时把两棚发芽数与试验数分别相加。'],
 ['春播决策',140,3,6,[[40,80,100],[100,40,60],[50,57,60]],'两棚用完 140 粒。先核对各棚波动，再按总数估计，不能直接平均百分比。']
]
const chance=[.5,.7,.4,.8,.65,.3,.75,.4]
const levels=lots.map(([title,budget,tolerance,start,opts,hint])=>{
 const twin=opts.length===3
 const data=Array.from({length:twin?2:1},(_,j)=>simulate(780+start+j,chance[start+j],120))
 return stage(title,(twin?'两棚用完 ':'至多 ')+budget+' 粒，各差 ≤ '+tolerance+' 点',opts.map((o,j)=>dial(!j?'甲棚':twin&&j===1?'乙棚':'估计',o,j===opts.length-1&&j?'%':'粒')),hint,{data,budget,tolerance})
})
function trials(l,v){
 const crops=l.data.map((a,j)=>sample(a,v[j]))
 const used=crops.reduce((n,q)=>n+q.n,0),total=crops.reduce((n,q)=>n+q.count,0)
 return {crops,used,total,estimate:round(total*100/used)}
}
window.Expedition={version:'1.6.4',pressFeedback:true,denseLights:true,fieldFirst:true,showAttempts:true,numberFeedback:true,retryLabels:true,clearReadings:true,reviewBeforeSubmit:true,
 title:'种子研究所',goal:'让发芽率趋稳',intro:'模拟种植，比较前半批与全批的发芽百分比。差距按百分点计。先预览样本再分配种子，估计值取全批的整数百分比。',go:'确认播种',
 open:'点甲棚育苗盘',confirm:'甲棚试验数调到 60 粒',then:'点种子袋确认播种',rule:{budget:60},flip:40,boundary:'60 粒时，前 30 粒发芽 15 粒，全批发芽 31 粒，差约 1.67 点。预算若为 40 粒则超支。',levels,trials,
 preview(l,v){const {used}=trials(l,v);return l.data.length===2&&used!==l.budget?'先用完 '+l.budget+' 粒，再估计。'+(used<l.budget?'还剩 ':'超出 ')+abs(used-l.budget)+' 粒。':v.length>1?'另点右下角填估计：总发芽数÷总粒数，按百分数四舍五入到个位。':'点育苗盘调数量。白线左边是前半批，整盘是全批。'},
 test(l,v,c,i){
  const {crops,used,total,estimate}=trials(l,v),left=(i?l.budget:c.budget)-used
  const enough=left>=0&&(crops.length===1||left===0)
  const stable=crops.every(q=>q.diff<=l.tolerance)
  const claimed=v.length===1||estimate===v.at(-1)
  return outcome(enough&&stable&&claimed,left,used+' 粒发芽 '+total+' 粒，估计 '+estimate+'%。',!enough?(left<0?'种子不够，少用一些。':'两棚要用完预算。'):!stable?'半批与全批频率相差太大。':'合并发芽数与总数，再四舍五入。')
 },
 drill:drill('继续试验','达到标准',int=>({p:int(30,70),tol:int(3,7),d:int(0,1)?1:-1}),
 q=>({first:q.p,later:q.p+q.tol+q.d,limit:q.tol,within:q.d<0,prompt:'前半发芽率 '+q.p+'%，全批 '+(q.p+q.tol+q.d)+'%。要求差不超过 '+q.tol+' 个百分点。'}),
 (q,id)=>(q.tol+q.d>q.tol)===(id==='A'),q=>'实际相差 '+(q.tol+q.d)+' 点。')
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
