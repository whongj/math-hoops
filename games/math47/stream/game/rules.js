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
const pipes=[
 ['打开进水阀',[[1,0],[1,null]],[1,1],[[0,2,4,1]],'阀位不能使分母为零。两路流量之和要等于 1。'],
 ['分母检修',[[2,-1],[1,0]],[4,3],[[1,2,3,4]],'先排除禁用阀位，再把两支路化成同分母。'],
 ['配对转轮',[[2,-1],[1,2]],[5,6],[[1,4,3],[3,18,6]],'齿数要用两个原分母的最小公倍数。'],
 ['并流管道',[[3,-1],[1,1]],[11,12],[[2,3,5],[24,12,6]],'同一条支路的分子和分母要乘相同倍数。'],
 ['三路并联',[[1,-1],[1,1],[1,3]],[11,12],[[1,3,5],[6,24,12],[9,11,12]],'第三路加入后要三个分母一起通分。开孔数取合并后的分子。'],
 ['调水总闸',[[2,-1],[3,1],[1,2]],[43,30],[[1,3,4],[15,30,60],[41,39,43]],'先求最小公倍数，再把各支路换算为同样大小的份。']
]
const levels=pipes.map(([title,tubes,want,opts,hint])=>stage(title,'目标 '+(want[1]===1?'1':want.join('/'))+' 桶 / 分'+(opts.length>1?'，用最小公分母':''),opts.map((a,j)=>dial(['阀位 x','齿数','开孔'][j],a)),hint,{tubes,want}))
const gcd=(a,b)=>b?gcd(b,a%b):a
function mixing(l,x){
 const ds=l.tubes.map(([,d])=>d===null?2:x+d)
 if(ds.some(a=>a<=0))return {ds,blocked:true}
 const n=ds.reduce((u,v)=>u*v/gcd(u,v),1)
 const m=l.tubes.reduce((sum,[a],i)=>sum+a*(n/ds[i]),0)
 return {ds,n,m}
}
window.Expedition={version:'1.6.8',showAttempts:true,pressLayer:true,touchCue:true,pressFeedback:true,denseLights:true,numberFeedback:true,retryLabels:true,clearReadings:true,reviewBeforeSubmit:true,
 title:'水流合并',goal:'合流达到目标流量',intro:'点阀位换 x。各支路显示代入后的分式，分母须为正。齿数取原分母的最小公倍数，开孔数取通分相加后的分子。',go:'打开总闸',
 open:'点圆阀调阀位 x',confirm:'阀位调到 2，两路各流入半桶',then:'点红杆打开总闸',rule:{target:1},flip:2,boundary:'两路各 1/2，合流为 1。目标改为 2 时水量不足。',levels,mixing,
 preview(l,v){return mixing(l,v[0]).blocked?'分母非正，管线锁止。点圆阀调节。':v.length===3?'调阀位和齿数，开孔设为通分后的分子之和。':v.length>1?'点圆阀调节，点下方齿数换齿轮。':'点圆阀调整两条支路。'},
 test(l,[x,gear,holes],c,i){
  const {ds,n,m,blocked}=mixing(l,x)
  if(blocked)return outcome(false,-100,'该阀位不可用。','阀门锁止，分母不能为零或负数。')
  const err=m*l.want[1]-n*(i?l.want[0]:c.target),teeth=!gear||gear===n,ok=!holes||holes===m
  return outcome(!err&&teeth&&ok,err,'接通 '+m+'/'+n+' 桶 / 分。',err?'合流 '+m+'/'+n+' 桶 / 分，调节阀位。':!teeth?'齿数应为原分母的最小公倍数。':'通分后再合并分子。')
 },
 drill:drill('锁止','放行',int=>({stop:int(1,12),d:int(0,1)*int(1,5),p:int(1,9)}),
 q=>({stop:q.stop,valve:q.stop+q.d,atStop:q.d===0,prompt:'流量 '+q.p+'/(x−'+q.stop+')，阀位 '+(q.stop+q.d)+'。是否可通水？'}),
 (q,id)=>!!mixing({tubes:[[q.p,-q.stop]]},q.stop+q.d).blocked===(id==='A'),q=>'代入后分母为 '+q.d+'。')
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
