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
// The same island census list and shuffled household numbers reproduce a survey.
// Cost is 1 per interview. Preview a plan freely, then fund exactly one boat.
function survey(N,n,seed,method='全岛'){
 let a=range(1,N)
 function draw(){seed=seed*16807%2147483647;return (seed-1)/2147483646}
 if(method==='码头')a=a.slice(0,N/4)
 for(let i=a.length-1;i>0;i--){
  const j=floor(draw()*(i+1));[a[i],a[j]]=[a[j],a[i]]
 }
 const homes=a.slice(0,method==='加倍'?n*2:n),hits=homes.filter(id=>id<=N/4||id%5===0)
 return {homes,hits,k:hits.length,n:homes.length}
}
const voyages=[
 ['北礁入户',100,10,[[10,20,50,80]],'先算抽中几户养鱼，再按同样比例推到全岛。'],
 ['灯塔访谈',200,10,[[40,60,80,100]],'样本和总体户数不同。每一户代表多少户？'],
 ['报社制图',300,20,[[50,75,90],[20,50,25]],'图中的养鱼户占比与样本占比相同。'],
 ['岛民大会',400,20,[[160,180,200],[55,45,40]],'不要把未养鱼户的比例画进金色扇区。'],
 ['小岛专线',500,20,[[150,200,250],[25,75,50],['码头','全岛','加倍']],'每户 1 枚。只在码头抽样不能代表内陆，双倍船费超过预算。'],
 ['环岛调查',600,20,[[120,180,300],[35,70,30],['加倍','码头','全岛']],'只有名单覆盖全岛且每户都有机会入样，才按样本比例估算。']
]
const levels=voyages.map(([title,N,n,opts,hint],i)=>stage(title,N+' 户，限访 '+n+' 户',opts.map((a,j)=>dial(['估计','养鱼占比','抽样'][j],a,['户','%',''][j])),hint,{N,n,seed:2026+i}))
const samples=levels.map(l=>Object.fromEntries(['全岛','码头','加倍'].map(kind=>[kind,survey(l.N,l.n,l.seed,kind)])))
const view=(l,v)=>samples[l.seed-2026][v[2]||'全岛']
window.Expedition={version:'1.6.10',directChoice:true,pressLayer:true,touchCue:true,showAttempts:true,fieldFirst:true,denseLights:true,pressFeedback:true,numberFeedback:true,retryLabels:true,clearReadings:true,reviewBeforeSubmit:true,
 title:'海岛普查',goal:'估算全岛养鱼户数',intro:'船员从打乱的名单中抽户。用养鱼样本估计户数，给金色扇区选比例。每访一户一枚，预览免费，只为最终方案付费。',go:'提交调查',
 open:'点岛下方的户数按钮选估计值',confirm:'估计数改为 20 户',then:'点调查船提交调查',rule:{total:100},flip:150,boundary:'10 户有 2 户养鱼，按比例推至 100 户是 20 户。总体改成 150 户应估为 30 户。',
 levels,view,preview(l,v){return v.length<2?'点房屋循环调估计，点下方数字直选。样本不变。':v.length===2?'点下方数字选户数，点圆图调占比。':'点左下角换抽样，数字选户数，圆图调占比。'},
 test(l,v,c,i){
  const {k,n}=view(l,v),N=i?l.N:c.total,biased=v[2]==='码头',good=v.length<2||v[1]*n===k*100
  const estimate=v[0]*n===N*k
  return outcome(estimate&&good&&n<=l.n&&!biased,N*k-v[0]*n,'样本推算约 '+v[0]+' 户养鱼。',n>l.n?'访谈超支。缩小抽样规模。':biased?'码头样本遗漏了内陆家庭。':(!estimate&&!good?'估计和扇区都不符':!estimate?'估计户数不符':'扇区比例不符')+'。样本 '+k+'/'+n+'，全岛 '+N+' 户。')
 },
 drill:drill('超过一半','不足一半',int=>{const n=int(5,19);return {n:2*n,k:n+(int(0,1)?1:-1)*int(1,n-1),scale:int(3,12)}},
 q=>({n:q.n,k:q.k,N:q.n*q.scale,minority:q.n-q.k>q.k,prompt:'全岛 '+q.n*q.scale+' 户，抽 '+q.n+' 户有 '+q.k+' 户养鱼。按此估计，养鱼户的比例是？'}),
 (q,id)=>(2*q.k*q.scale>q.n*q.scale)===(id==='A'),q=>'约有 '+q.k*q.scale+' 户养鱼。')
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
