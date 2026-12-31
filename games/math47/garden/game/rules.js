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
// A square plot and a cubic planter use side lengths, not arbitrary signed roots.
const lessons=[
 ['方形花圃',2,16,0,[[3,4,-4,8]],'边长不能是负数。找平方等于面积的正数。'],
 ['立方花盆',3,125,0,[[3,4,6,5]],'体积是边长的三次方。'],
 ['裁边定位',2,10,.1,[[2.9,3,3.1,3.2],[3.4,3.3,3.2]],'下界平方要小于 10，上界平方要大于 10。'],
 ['根系空间',3,50,.1,[[2.9,3.6,3.7,3.8],[3.5,3.8,3.7]],'把两个边界都乘三次，检查能否夹住体积。'],
 ['石板误差',2,7,.01,[[2.6,2.64,2.67],[2.63,2.69,2.65]],'误差区间不能超过 0.01 米。比较两端的平方。'],
 ['温室裁材',2,17,.01,[[4.1,4.11,4.12],[4.14,4.13,4.11]],'用连续两个百分位数夹住真实边长。']
]
const levels=lessons.map(([title,d,n,g,opts,h])=>stage(title,(d===2?'面积 ':'体积 ')+n+(d===2?' 平方米':' 立方米')+(g?'，间距 '+g+' 米':''),opts.map((a,i)=>dial(!g?'边长':i?'上界':'下界',a,'米')),h,{d,n,g}))
window.Expedition={
 version:'1.3.10',title:'造景师',goal:'按面积裁出方形花圃',intro:'试切边长，核对面积或体积。金线标出目标正面。遇到开不尽的数，用两个正数夹住真实边长。',go:'裁切材料',
 open:'点花圃调边长',confirm:'边长调到 4 米',then:'点右上角锯子裁切材料',rule:{area:16},flip:25,boundary:'边长 4 米能裁出 16 平方米的花圃。改为 25 平方米就不够。',
 stageGoal(l){return l.g?(l.d===3?'用两端夹住立方根，点锯子裁切':'用两端夹住平方根，点锯子裁切'):l.d===3?'按体积裁出立方花盆':this.goal},
 levels,preview(l,[a,b]){
  if(!l.g)return '点花圃或花盆换边长。'
  if(a>=b)return (a>b?'下界超过上界。':'两端重合。')+'请把上界移到下界右侧。'
  return '点金色和蓝色木桩调两端，当前间距 '+fmt(b-a)+' 米。'
 },test(l,v,c,i){
  const [a,b]=v,n=i?l.n:c.area,lo=a**l.d,hi=b**l.d,exact=!l.g
  const ok=a>0&&(exact?lo===n:lo<n&&hi>n&&near(b-a,l.g))
  const diff=lo<n?'少':'多'
  const exactMiss='边长'+diff+' '+fmt(abs(a-n**(1/l.d)))+' 米，'+(l.d===2?'面积':'体积')+diff+' '+abs(lo-n)+(l.d===2?' 平方米。':' 立方米。')
  return outcome(ok,n-lo,exact?'刚好铺满，边长 '+a+' 米。':'根位于 '+a+' 与 '+b+' 之间。',a<=0?'边长必须为正。':exact?exactMiss:b<=a?'上界要大于下界。':!near(b-a,l.g)?'两端间距须为 '+l.g+' 米。':lo>=n?'下界太高，向左移。':'上界太低，向右移。')
 },
 drill:drill('切短','加长',int=>{const n=int(3,25),d=int(2,3);return {span:n+(int(0,1)?1:-1),d,size:n**d}},
 q=>({...q,cut:q.span**q.d,oversize:q.span**q.d>q.size,prompt:'目标'+(q.d===2?'面积':'体积')+q.size+'。边长 '+q.span+'，实际为 '+q.span**q.d+'。怎样改变边长？'}),
 (q,id)=>(q.span+(id==='A'?-1:1))**q.d===q.size,q=>'试切的结果是 '+q.span**q.d+'。')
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
