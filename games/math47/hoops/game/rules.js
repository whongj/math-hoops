// Fixed release (0,2). Horizontal x and height y are in metres.
(function(root){
const demo=[
 ['初次出手','拖动球场上的顶点，让虚线穿过篮筐中心。',5,0,0,2.8,3.3],
 ['突破防守','防守变高了。抬高弧线，再往左移一点，让球落回筐中。',5,3.2,0,3.5,3.225],
 ['弧顶特训','调节开口和顶点。越过防守后，从上方入筐。',5,3.4,0,3.4,3.5],
 ['远距离投篮','篮筐移到 6 米处。移动顶点并调整最高点，保持出手高度不变。',6,3.1,0,3,3.8],
 ['穿过窗口','在 x = 2 处穿过窗口，既不能碰上沿，也不能触及防守。',5,2.8,3.2,3,3.8],
 ['决胜时刻','出手前没有轨迹。用顶点式预测 x = 2 的高度和下降入筐的位置。三次机会。',6,3.45,3.95,3.3,3.525]
]
const court=([name,tip,d,min,max,h,k],i)=>({name,tip,d,min,max,h,k,i})
const levels=demo.map(court)
const exam=[[4.5,3.2,0],[4.5,2.75,3.2],[5.5,3.35,4],[5.5,2.95,3.35]].map(([d,min,max],i)=>court(['测量 · '+(i+1)+'/4','每题一次出手。计算后再提交。',d,min,max,2.8,3.3],6+i))
const round=(v,n=3)=>Number(v.toFixed(n))
const snap=(h,k)=>({h:Math.max(1.5,Math.min(5,Math.round(h*10)/10)),k:Math.max(2.5,Math.min(5,Math.round(k*40)/40))})
function arc(h,k){
 const a=(2-k)/(h*h)
 return {a,y:x=>a*(x-h)**2+k,down:k>3?h+Math.sqrt((k-3)/(-a)):null}
}
function assess(c,h,k){
 const f=arc(h,k),y=f.y(2),x=f.down,eps=1e-9
 let reason='命中', stop=x
 if(c.min&&y<=c.min+eps){reason='被挡';stop=2}
 else if(c.max&&y>=c.max-eps){reason='碰到上沿';stop=2}
 else if(x===null){reason='高度不足';stop=h}
 else if(Math.abs(x-c.d)>=.22-eps){reason=x<c.d?'偏短':'偏远';stop=Math.min(x,c.d+.56)}
 return {reason,hit:reason==='命中',stop:round(stop,6),at2:round(y,6),x:x===null?null:round(x,6),atRim:round(f.y(c.d),6)}
}
root.Hoops={levels,exam,arc,snap,assess,round,version:'1.1.0'}
})(typeof module==='object'?module.exports:window)
;(()=>{
if(typeof window==="undefined")return
const {levels,arc,assess,snap}=window.Hoops
const config={distance:levels[0].d}
const courtFor=s=>s.i===0?{...levels[0],d:config.distance}:levels[s.i]
const initial=(i=0)=>({i,h:levels[i].h,k:levels[i].k,measuring:false,done:[],tries:0,result:null,rimHeight:null,status:'playing',lastAction:null})
const all=['shoot','reset-aim','h-plus','h-minus','k-plus','k-minus','a-plus','a-minus','continue']
const names=['投篮','还原参数','顶点右移','顶点左移','升高顶点','降低顶点','减小弯曲','增大弯曲','继续']
const moves=all.map((id,i)=>({id,label:names[i],type:id.split('-')[0],idle:id==='reset-aim'||id==='continue'}))
const def=window.GAME_RULES={
 init:()=>initial(),
 actions(s){return s.status!=='playing'?[]:s.result?[moves[8]]:moves.slice(0,s.i>=2?8:6)},
 apply(s,{id}){
  const c=courtFor(s);s.lastAction=id
  if(id==='continue'){
   if(s.result.hit){
    const next=s.i===5?levels.findIndex((_,i)=>!s.done.includes(i)):s.i+1
    Object.assign(s,initial(next),{done:s.done})
   }else s.result=null
  }else if(id==='shoot'){
   const r=assess(c,s.h,s.k);s.result=r;s.rimHeight=r.atRim;s.tries++
   if(r.hit&&!s.done.includes(s.i))s.done=[...s.done,s.i]
   if(r.hit&&s.done.length===6)s.status='won'
   if(s.i===5&&!r.hit&&s.tries>=3)s.status='lost'
  }else if(id==='reset-aim'){s.h=c.h;s.k=c.k}
  else{
   const amount=id.endsWith('plus')?1:-1
   Object.assign(s,id[0]==='h'?snap(s.h+amount*.1,s.k):snap(s.h,s.k+amount*(id[0]==='k'?.025:-.025)))
  }
 },
 status:s=>s.status,phase:s=>'stage-'+(s.i+1),
}
const active=window.GAME_RULES
const tries=[Infinity,7,6,5,4,3]
const distances=new Map(),cache=new Map()
function remaining(s){
 const id=s.i*1e6+Math.round(s.h*10)*1000+Math.round(s.k*40)
 if(cache.has(id)&&config.distance===5)return cache.get(id)
 const c=courtFor(s),key=[c.d,c.min,c.max].join('/')
 if(!distances.has(key)){
  const valid=[]
  for(let i=15;i<=50;i++)for(let j=121;j<=200;j++){
   if(assess(c,i/10,j/40).hit)valid.push([i,j])
  }
  distances.set(key,valid)
 }
 const x=Math.round(s.h*10),y=Math.round(s.k*40)
 let steps=140
 for(const [a,b] of distances.get(key))steps=Math.min(steps,Math.abs(x-a)+Math.abs(y-b))
 if(config.distance===5)cache.set(id,steps)
 return steps
}
const campaign={
 ...active,
 actions:s=>active.actions(s).map(a=>({...a,idle:false})),
 apply(s,a,t){
  active.apply(s,a,t)
  if(a.id==='shoot'&&!s.result.hit&&s.tries>=tries[s.i])s.status='lost'
 },
 progress(s){
  if(s.result?.hit)return (s.done.length-.02)/6
  return (s.done.length+.94/(1+.2*remaining(s)))/6
 },
 tags(s,a){
  if(a.id==='shoot')return grade(assess(courtFor(s),s.h,s.k).hit)
  if(!/^[hka]-/.test(a.id))return []
  // Distance to feasible arcs on the same finite control grid. A move away
  // from every nearest feasible set is a detour relative to a shortest aim.
  const next={...s};active.apply(next,a)
  const gain=remaining(s)-remaining(next)
  return gain===0?[]:grade(gain>0)
 }
}
const campaignScore=s=>s.done.length
const describe=s=>'第 '+(s.i+1)+' 场，篮筐距离 '+courtFor(s).d+' 米，顶点 ('+s.h+', '+s.k+')，剩余 '+(tries[s.i]-s.tries)+' 球。'
const choices=[{id:'h-minus',label:'顶点左移 0.1 米'},{id:'h-plus',label:'顶点右移 0.1 米'}]
function problem(int){
 const h=int(25,39)/10,k=int(134,166)/40
 const d=Number((arc(h,k).down+(int(0,1)?1:-1)*int(25,32)/100).toFixed(3))
 return {h,k,d}
}
function reading({h,k,d}){
 const x=arc(h,k).down
 return {h,k,d,x,side:x>d?'long':'short',prompt:'顶点 ('+h+', '+k+')，下降至 3 米时 x≈'+x.toFixed(3)+'。篮筐在 '+d+' 米处，偏差须小于 0.22 米。固定顶点高度，应怎样微调？'}
}
function evaluate(q,id){
 const h=snap(q.h+(id==='h-plus'?.1:-.1),q.k).h
 const r=assess(q,h,q.k)
 return {ok:r.hit,feedback:'调整后下降交点 x≈'+r.x.toFixed(3)+'，与篮筐相差 '+Math.abs(q.d-r.x).toFixed(3)+' 米。'}
}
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
