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
const orders=[
 ['绣球花圃',20,24,5,9,[[5,6,3,2]],'宽和长加起来是 10。要同时满足面积和临街边长。'],
 ['不可能的园子',16,18,1,7,[[5,4,'退单',7]],'给定周长，正方形面积最大。若无实数解，可以退单。'],
 ['沿街月季',26,36,1,7,[[9,4,'退单'],[5,13,25]],'x²−13x+36=0。判别式 Δ 等于 13²−4×36。选能放下的根。'],
 ['方形庭院',32,64,6,10,[['退单',6,8],[-8,0,8]],'Δ 为 0 时两个根相同，能围出唯一的正方形。'],
 ['园区分区',24,35,3,6,[[7,5,6],[-4,0,4],[5,7,6]],'两根都为正时，还要匹配临街限制。另一边用半周长减去临街边。'],
 ['长廊花墙',38,84,9,13,[[7,9,12],[20,25,5],[9,12,7]],'用 Δ 判断可行性，再选择方向，验算两边的积。']
]
const levels=orders.map(([title,p,a,lo,hi,opts,hint])=>stage(title,'周长 '+p+'，面积 '+a+'，临街 '+lo+' 至 '+hi,opts.map((o,j)=>dial(['临街 x','Δ','进深'][j],o)),hint,{p,a,lo,hi}))
function garden(l,[x,d,z],a){
 const sum=l.p/2,delta=sum**2-4*a,back=z??(typeof x==='number'?sum-x:0)
 return {delta,back,area:x==='退单'?0:x*back,sum}
}
window.Expedition={version:'1.6.7',pressLayer:true,touchCue:true,fieldFirst:true,pressFeedback:true,denseLights:true,numberFeedback:true,retryLabels:true,clearReadings:true,reviewBeforeSubmit:true,
 stageGoal(l,v,s){return l.dials[0][1].includes('退单')?'核对围栏，无法施工时退单':this.goal},title:'花园围栏',goal:'按单围花园',intro:'先试临街边长，检查面积与进深。无实数解时退单。Δ 采用 x²−半周长×x+面积=0 的判别式。',go:'核对施工单',actionLabel:v=>v[0]==='退单'?'确认退单':'安装围栏',
 open:'点临街围栏换长度',confirm:'临街边调到 6 米',then:'点施工单核对围栏',rule:{area:24},flip:25,boundary:'周长 20，临街 6，进深 4，恰好 24 平方米。目标改为 25 就少一平方米。',levels,garden,
 preview(l,v){return v.length===1?'点花圃或临街围栏，切换边长。':'点花圃调临街，另点右下角调 Δ。'+(v.length===3?'点侧栏杆调进深。':'')},
 test(l,v,c,i){
  const [x,d]=v,a=i?l.a:c.area,{delta,back,area,sum}=garden(l,v,a)
  const sign=d===undefined||d===delta,edge=x>=l.lo&&x<=l.hi
  const valid=delta<0?x==='退单':edge&&back>0&&x+back===sum&&area===a
  return outcome(valid&&sign,delta,delta<0?'Δ 小于 0，订单已退回。':'围合 '+area+' 平方米，施工完成。',!sign&&!edge&&x!=='退单'?'重算判别式；临街 '+x+' 米也超出 '+l.lo+' 至 '+l.hi+' 米。':!sign?'按半周长重新计算判别式。':delta<0?'固定周长时，面积达不到。':x==='退单'?'存在可行的边长。':!edge?'临街一边超出可用范围。':x+back!==sum?'两边之和不是半周长。':'实际面积 '+area+'，不合要求。')
 },
 drill:drill('可以围合','无法围合',int=>({side:int(3,15),diff:int(-1,2)}),
 q=>({p:4*q.side,area:q.side**2+q.diff,capacity:q.side**2,beyond:q.diff>0,prompt:'周长 '+4*q.side+'，要围面积为 '+(q.side**2+q.diff)+' 的矩形，允许非整数边长。'}),
 (q,id)=>(garden({p:4*q.side},[q.side],q.side**2+q.diff).delta>=0)===(id==='A'),q=>'最大面积为 '+q.side**2+'。')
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
