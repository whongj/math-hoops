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
const days=[
 ['开张备货',2,5,3,0,0,0,6,3,0,[[1,3,2,4]],'每盒 2 元，先看至少要卖几盒，再查预算。'],
 ['果汁热卖',3,5,6,0,0,0,15,5,0,[[2,4,5,6]],'预算只能买整盒，采购不能透支。'],
 ['午休双摊',2,4,3,4,6,5,14,5,0,[[2,3,4],[1,4,2]],'超过需求的库存卖不掉，但要支付进货款。'],
 ['补货账本',3,5,4,2,4,5,16,7,0,[[3,4,2],[2,5,4]],'低成本的乙摊最多能卖 5 份，先保留它的额度。'],
 ['定价试水',2,4,3,4,6,5,18,6,15,[[2,4,3],[5,3,2],[6,7]],'乙每提价一元少卖两份。净收入要扣掉全部进货款。'],
 ['闭市复盘',4,6,5,3,5,9,31,9,28,[[3,5,4],[4,6,5],[5,6,7]],'先看两边能卖几份，再用实际销量算营收，减去进货款。']
]
const levels=days.map(([title,a,p,m,b,q,n,fund,need,net,opts,hint])=>stage(title,'预算 '+fund+' 元，至少售 '+need+' 份'+(net?'，净赚 ≥ '+net+'\u00a0元':''),opts.map((a,j)=>dial(['甲拟购','乙拟购','乙定价'][j],a,j<2?'份':'元')),hint,{a,p,m,b,q,n,fund,need,net}))
function book(l,[x,y=0,price=l.q]){
 const cost=x*l.a+y*l.b,limit=max(0,l.n-2*(price-l.q))
 const A=min(l.m,x),B=min(limit,y),sold=A+B,revenue=A*l.p+B*price
 return {cost,limit,A,B,sold,revenue,profit:revenue-cost}
}
window.Expedition={version:'1.6.4',pressFeedback:true,denseLights:true,fieldFirst:true,numberFeedback:true,retryLabels:true,clearReadings:true,reviewBeforeSubmit:true,
 title:'摊主日记',goal:'在预算内完成销量',intro:'每摊显示进价、售价、需求上限。点摊位备货，未售不退。乙每提价 1 元，需求减少 2 份。',go:'收摊对账',
 open:'点甲摊进货',confirm:'甲摊已备货 3 份',then:'点收银机对账',rule:{budget:6},flip:5,boundary:'3 份需 6 元。预算缩为 5 元时不能备齐。',levels,book,
 preview(l,v){const b=book(l,v);return b.cost>l.fund?'超预算 '+(b.cost-l.fund)+' 元，红框是预选，再点摊位调整。':'预计净赚 '+b.profit+' 元'+(v[2]?'。点乙摊上限改价。':'。点摊位换进货量。')},
 warning(l,v){return book(l,v).cost>l.fund?'请先减少进货量。':''},
 test(l,v,c,i){
  const {cost,sold,profit}=book(l,v),balance=(i?l.fund:c.budget)-cost
  return outcome(balance>=0&&sold>=l.need&&profit>=l.net,balance,'已售 '+sold+' 份，净赚 '+profit+' 元。',balance<0?'进货超支 '+(-balance)+' 元。':sold<l.need?'实售 '+sold+' 份，还差 '+(l.need-sold)+' 份。':'净收入 '+profit+' 元，目标还差 '+(l.net-profit)+' 元。')
 },
 drill:drill('盈利','亏损',int=>{const a=int(1,7),x=int(3,12);return {a,x,p:2*a,m:floor(x/2)+(int(0,1)?1:-1)}},
 q=>({...q,cost:q.a*q.x,revenue:q.m*q.p,moreThanHalf:q.m*2>q.x,prompt:'购 '+q.x+' 份，每份 '+q.a+' 元。只卖 '+q.m+' 份，每份 '+q.p+' 元，余货不退。'}),
 (q,id)=>(book({...q,n:0,q:0,b:0},[q.x]).profit>0)===(id==='A'),q=>'净收入 '+(q.m*q.p-q.a*q.x)+' 元。')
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
