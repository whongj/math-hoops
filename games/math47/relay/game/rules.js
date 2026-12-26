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
// Eight times per team, paired symmetrically around 10 seconds. Quartiles
// are medians of the lower and upper groups of four; use population variance.
const squad=digits=>[...digits].flatMap(c=>[10-Number(c),10+Number(c)]).sort((a,b)=>a-b)
const trials=[
 ['预赛选拔','方差',['1223','0112','0125'],[['甲','乙','丙']],'平均用时相同，离均值越近，偏差平方和越小。'],
 ['稳定首发','四分位距',['0014','1223','0125'],[['乙','丙','甲']],'箱子的长度表示中间一半数据的跨度，和两端的须不同。'],
 ['外圈干扰','四分位距',['0125','0005','1112'],[['丙','乙','甲'],[2,5,0]],'取上下半组各自的中位数，第三四分位数减第一四分位数。'],
 ['晚场复选','方差',['0005','1124','1223'],[['甲','乙','丙'],[9,4.5,6.25]],'把每个数与 10 的差平方后相加，再除以 8。'],
 ['双重筛选','方差',['1124','1112','1223'],[['丙','乙','甲'],[4,3,2],[3.5,1.75,4.5]],'先选方差小的队，再填写选中队的两项指标。'],
 ['决赛名单','四分位距',['1112','1123','0014'],[['乙','甲','丙'],[3,1,4],[1.75,3.75,4.25]],'先按箱长选队。这支队的方差不一定也最低。']
]
const levels=trials.map(([title,metric,codes,opts,hint])=>stage(title,'选'+metric+'最小队',opts.map((a,j)=>dial(!j?'选队':j===1&&opts.length===2?metric:['','箱长','方差'][j],a)),hint,{metric,codes}))
function stats(arr){
 const mean=arr.reduce((a,b)=>a+b,0)/arr.length
 const variance=arr.reduce((a,b)=>a+(b-mean)**2,0)/arr.length
 const q1=(arr[1]+arr[2])/2,q3=(arr[5]+arr[6])/2
 return {q1,q3,variance,width:q3-q1,values:arr}
}
const table=(l,last)=>l.codes.map((z,j)=>stats(squad(j===1&&last!==undefined?z.slice(0,-1)+last:z)))
window.Expedition={version:'1.6.12',holdPress:true,pressLayer:true,touchCue:true,pressFeedback:true,denseLights:true,fieldFirst:true,numberFeedback:true,retryLabels:true,clearReadings:true,reviewBeforeSubmit:true,directChoice:true,
 title:'接力教练',goal:'选最稳队',intro:'各队均值 10 秒。方差＝偏差平方和÷8。箱子两端是前、后四数的中位数，箱长即四分位距。',go:'出赛',
 compactBrief(l){return l.metric+'最小'},
 open:'点乙队图',confirm:'已选乙队',then:'点棒出赛',rule:{spread:2},flip:5,boundary:'乙队最远两次相差均值 2 秒时方差 1.5 最小。若改为 5 秒则方差 6.75，甲队更稳。',levels,table,
 preview(l,v){return v.length===1?'点图选队，金色为已选。':'下方另填指标，换队不改值。'},
 test(l,v,c,i){
  const data=table(l,i?undefined:c.spread),field=l.metric==='方差'?'variance':'width',team=data['甲乙丙'.indexOf(v[0])]
  const best=team[field]===min(...data.map(t=>t[field])),box=v.length<2||v[1]===team[v.length===2?field:'width'],varOK=v.length<3||v[2]===team.variance
  return outcome(best&&box&&varOK,team[field],v[0]+'队入选，'+l.metric+'为 '+team[field]+'。',!best?'另一队的'+l.metric+'更小。':!box?'核对'+l.dials[1][0]+'。':'方差要计入所有八次用时。')
 },
 drill:drill('派甲队','派乙队',int=>({mean:int(8,14),p:int(2,4),shift:int(0,1)?-1:1}),
 q=>({mean:q.mean,a:q.p,b:q.p+q.shift,larger:q.shift>0,prompt:'两队平均都是 '+q.mean+' 秒，甲两次分别快慢 '+q.p+' 秒，乙分别快慢 '+(q.p+q.shift)+' 秒。选方差小的。'}),
 (q,id)=>(q.p*q.p<(q.p+q.shift)**2)===(id==='A'),q=>'甲乙方差分别为 '+q.p*q.p+'、'+(q.p+q.shift)**2+'。')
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
