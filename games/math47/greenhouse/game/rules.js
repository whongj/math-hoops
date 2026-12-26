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
// Display a polynomial in descending powers. Coefficients are signed integers.
function polyText(values){
 const chunks=[]
 values.forEach((n,j)=>{
  if(!n)return
  const power=values.length-j-1
  chunks.push((n<0?'−':chunks.length?'+':'')+(abs(n)===1&&power?'':abs(n))+['','x','x²','x³'][power])
 })
 return chunks.join('')||'0'
}
const orders=[
 ['育苗增宽',1,0,[1,2,0],[[1,2,3]],'原有 x 乘 x。宽边每增加 1，总面积增加 x。'],
 ['连片畦田',2,0,[2,6,0],[[4,-2,3,1]],'两排长都是 x。新增面积是 2x 乘加宽量。'],
 ['方形暖棚',1,null,[1,6,9],[[1,3,2],[2,1,3]],'完全平方有两块相同的长条，还有一个小正方形。'],
 ['隔热通道',1,null,[1,0,-4],[[1,-3,-2],[3,2,1]],'一边缩短、另一边增加同样的量，一次项刚好抵消。'],
 ['香草组培',null,null,[2,3,-2],[[1,-1,2],[2,1,-1],[1,3,2]],'先乘出二次项，再看外侧与内侧两项之和。'],
 ['连栋温室',null,null,[3,-7,-6],[[-2,3,-3],[1,2,3],[2,1,3]],'两边常数的积要为负。两次交叉相乘再相加，核对一次项。']
]
const levels=orders.map(([title,k,d,want,opts,hint])=>stage(title,'订单面积 '+polyText(want)+'，x > 5',opts.map((a,j)=>dial(['宽度变化','长度变化','排数'][j],a)),hint,{k,d,want}))
function panels(l,[a,b=l.d,k=l.k]){
 return {a,b,k,w:polyText([1,a]),h:polyText([k,b]),area:[k,k*a+b,a*b]}
}
window.Expedition={version:'1.6.5',fieldFirst:true,denseLights:true,numberFeedback:true,retryLabels:true,clearReadings:true,reviewBeforeSubmit:true,
 title:'温室扩建',goal:'拼出订单要求的面积',intro:'宽从 x 起，长从排数乘 x 起。加装或拆下两侧模块，让总面积对任意 x > 5 都符合订单。',go:'封顶验收',
 open:'点温室增宽',confirm:'温室宽边增至 x+2',then:'点玻璃顶封顶验收',rule:{linear:2},flip:3,boundary:'x 乘以 x+2 得 x²+2x。若订单一次项系数改为 3，缺一条 x。',levels,panels,polyText,
 preview(l,v){const p=panels(l,v);return '宽 '+p.w+'，长 '+p.h+(p.a<0||p.b<0?'。负数表示拆除红色部分。':'。点色块调整。')},
 test(l,v,c,i){
  const {area}=panels(l,v),[k,a,b]=l.want,goal=[k,i?a:c.linear,b],wrong=goal.findIndex((n,j)=>n!==area[j])
  const j=max(0,wrong),delta=area[j]-goal[j],unit=['x²','x',''][j]
  const term=n=>n===0?'0':unit&&abs(n)===1?(n<0?'-':'')+unit:n+unit
  const why=['二次项','一次项','常数项'][j]+term(area[j])+'，订单'+term(goal[j])+'，'+(delta>0?'多':'少')+term(abs(delta))+'。'
  return outcome(wrong<0,area[1]-goal[1],'已封顶，面积 '+polyText(area)+'。',why)
 },
 drill:drill('相消','保留',int=>({a:int(1,9),k:int(1,4),neg:!!int(0,1)}),
 q=>({...q,prompt:'('+polyText([1,q.a])+')('+polyText([q.k,(q.neg?-1:1)*q.a*q.k])+') 展开后，一次项怎样处理？'}),
 (q,id)=>(panels({},[q.a,(q.neg?-1:1)*q.a*q.k,q.k]).area[1]===0)===(id==='A'),q=>'一次项系数为 '+(q.neg?0:2*q.a*q.k)+'。')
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
