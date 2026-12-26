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
// The key of the coefficient table is the square-free radicand. Key 1
// denotes a rational term. Cancel like terms before comparison.
function simplify(list){
 const by={}
 for(let [n,d] of list){
  if(d===0)continue
  for(let a=floor(sqrt(d));a>1;a--)if(d%(a*a)===0){d/=a*a;n*=a;break}
  by[d]=(by[d]||0)+n
 }
 for(const d in by)if(by[d]===0)delete by[d]
 return by
}
function expr(list){
 let out=''
 for(const [n,d] of list)if(n)out+=(n<0?'−':out?'+':'')+(abs(n)===1&&d!==1?'':abs(n))+(d===1?'':'√'+d)
 return out||'0'
}
const gems=[
 ['石英切片',[[1,8]],[2],[[1,2,4]],'√8 = √(4×2)，先把 4 开方。'],
 ['透蓝长晶',[[1,75]],[3],[[3,15,5,25]],'找最大的完全平方因数，不能直接把因数搬出根号。'],
 ['双色矿床',[[1,18],[1,12]],[2,3],[[2,3,6],[1,4,2]],'先分别化简。根号下不同，放到不同轨道。'],
 ['剥离杂质',[[1,50],[-1,8],[1,27]],[2,3],[[2,4,3],[9,3,6]],'只有最简被开方数相同才能合并系数。'],
 ['白晶嵌合',[[1,32],[1,48],[-1,12],[1,9]],[2,3,1],[[2,4,8],[1,4,2],[9,3,0]],'完全平方数会变为整数，单独装入白槽。'],
 ['寒光共鸣',[[1,72],[-1,18],[1,75],[-1,27],[1,20]],[2,3,5],[[6,4,3],[5,3,2],[4,2,1]],'依次合并 √2、√3、√5，不能用近似长度代替。']
]
const levels=gems.map(([title,ore,bases,opts,hint])=>stage(title,'原矿 '+expr(ore),opts.map((a,j)=>dial(bases[j]===1?'整数':'√'+bases[j]+' 份',a)),hint,{ore,bases}))
const match=(l,v)=>v.map((n,j)=>[n,l.bases[j]])
window.Expedition={version:'1.6.3',pressFeedback:true,denseLights:true,fieldFirst:true,numberFeedback:true,retryLabels:true,clearReadings:true,reviewBeforeSubmit:true,
 title:'晶石合成',goal:'合成与原矿等长的晶石',intro:'把平方因子移出根号。点各颜色矿槽调节份数，只有同类晶石才能合并。横条用于估长，验收按精确值。',go:'合成晶石',
 open:'点晶石槽调 √2 份数',confirm:'已放入 2 份 √2 晶石',then:'点红色原矿合成晶石',rule:{ore:8},flip:18,boundary:'√8 和 2√2 等长。原矿换成 √18 时需要 3 份 √2。',levels,match,expr,
 preview(l,v){return '点晶石槽换份数，按根号内的数分组。点右上红晶合成。'},
 test(l,v,c,i){
  const ideal=simplify(i?l.ore:[[1,c.ore]]),actual=simplify(match(l,v))
  const wrong=l.bases.find(d=>ideal[d]!==actual[d])
  return outcome(wrong===undefined,ideal[l.bases[0]]||0,'精确配平 '+expr(match(l,v))+'。',wrong===undefined?'已对齐。':'检查'+(wrong===1?'整数':'√'+wrong)+'槽的系数。')
 },
 drill:drill('合并','分槽',int=>({a:int(2,9),b:int(2,8),u:int(2,3),w:int(2,3)}),
 q=>({first:q.a*q.a*q.u,second:q.b*q.b*q.w,oddCore:q.u===3,otherOddCore:q.w===3,prompt:'√'+q.a*q.a*q.u+' 与 √'+q.b*q.b*q.w+' 化简后，能放进同一个槽吗？'}),
 (q,id)=>(Object.keys(simplify([[1,q.a*q.a*q.u],[1,q.b*q.b*q.w]])).length===1)===(id==='A'),q=>'化简为 '+q.a+'√'+q.u+' 和 '+q.b+'√'+q.w+'。')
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
