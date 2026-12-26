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
const tracks=[
 ['南门接轨',0,[],null,[[45,90,120]],'切点处半径向右水平，切线应与它成直角。'],
 ['斜坡车站',35,[],null,[[35,55,125,145]],'轨道正反方向视为同一条直线。在半径方向上转 90°。'],
 ['内环三站',60,[6,8],true,[[120,150,60],['中线','中垂线','角平分线']],'内切圆到三边等距，圆心在角平分线的交点。'],
 ['外环三站',120,[6,8],false,[[60,120,30],['角平分线','中垂线','中线']],'到三顶点等距的是外心，用中垂线确定。'],
 ['厂区接线',45,[5,12],true,[[90,135,45],['中线','中垂线','角平分线'],[3,2,4]],'直角三角形内切圆半径等于两直角边之和减斜边，再除以 2。'],
 ['总站外环',140,[12,16],false,[[40,90,50],['角平分线','中垂线','中线'],[6,8,10]],'直角三角形斜边中点是外心，斜边长的一半是半径。']
]
const levels=tracks.map(([title,bearing,legs,inner,opts,hint])=>stage(title,'半径方向 '+bearing+'°'+(legs.length?'，直角边 '+legs.join('、')+'，'+(inner?'内切':'外接'):'，接直轨'),opts.map((a,j)=>dial(['轨向','作线','半径'][j],a,!j?'°':'')),hint,{bearing,legs,inner}))
function ring(l,[deg,kind,radius]){
 if(l.inner===null)return {x:0,y:0,r:1}
 const [a,b]=l.legs,c=hypot(a,b),inc=a*b/(a+b+c)
 const [x,y,r]=kind==='中线'?[a/3,b/3,min(a,b)/3]:kind==='中垂线'?[a/2,b/2,c/2]:[inc,inc,inc]
 return {x,y,r:radius??r}
}
window.Expedition={version:'1.6.3',showAttempts:true,fieldFirst:true,pressFeedback:true,denseLights:true,numberFeedback:true,retryLabels:true,clearReadings:true,reviewBeforeSubmit:true,
 title:'环城列车',goal:'让直轨与环线相切',intro:'以水平向右为 0°，逆时针为正。直轨过接点且垂直于半径。后续从三角形选辅助线交点作为圆心。',go:'列车接轨',
 open:'点列车换轨向',confirm:'轨向转为 90°，与半径垂直',then:'点红扳杆让列车接轨',rule:{ray:0},flip:10,boundary:'半径水平时竖直轨道相切。半径转动 10°，原轨不再与其垂直。',levels,ring,
 preview(l,v){return v.length===1?'点车头或直轨，切换接轨方向。':'点列车调轨向，点右下角选作线。'},
 test(l,v,c,i){
  const error=abs(v[0]-(i?l.bearing:c.ray))-90
  if(l.inner===null)return outcome(!error,error,'列车平滑接轨。','直轨与半径不是直角。')
  const {x,y,r}=ring(l,v),[a,b]=l.legs
  const distances=l.inner?[x,y,abs(b*x+a*y-a*b)/hypot(a,b)]:[hypot(x,y),hypot(x-a,y),hypot(x,y-b)]
  const correct=distances.every(d=>near(d,r))
  return outcome(!error&&correct,error,'环线位置和切向都已校准。',error?'接点的直轨和半径不垂直。':!near(min(...distances),max(...distances))?'圆心偏离等距点，检查作线。':'圆心正确，调整半径。')
 },
 drill:drill('作角平分线','作中垂线',int=>({inside:!!int(0,1),side:int(3,14)}),
 q=>({...q,prompt:'直角三角地块短边 '+q.side+' 米。要找与三'+(q.inside?'边':'个顶点')+'距离相等的位置，该作什么线？'}),
 (q,id)=>q.inside===(id==='A'),q=>q.inside?'内心到三边等距。':'外心到三个顶点等距。')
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
