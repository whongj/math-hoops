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
const sets=[
 ['开场曲','平均数',[[8,9,9,8,1],[8,8,8,8,8],[6,7,6,7,6]],0,[['甲','乙','丙']],'总分除以人数。甲有一票特别低，会把平均分拉下来。'],
 ['独奏时段','中位数',[[1,10,9,9,4],[8,8,8,7,9],[10,7,10,7,7]],0,[['乙','丙','甲']],'排序后取正中间的一票。'],
 ['观众返场','众数',[[1,6,6,6,6],[1,7,7,9,5],[2,8,8,8,1]],0,[['甲','丙','乙'],[5,4,6]],'先修正甲的首票，再比较每首出现最多的分值。'],
 ['加权合奏','加权平均',[[9,4,4,4,4],[5,6,6,6,6],[6,5,5,5,5]],2,[['乙','丙','甲'],[1,4,2]],'其余四票权重都是 1。要占一半，首票权重等于其余之和。'],
 ['不协和音','加权平均',[[1,10,8,7,7],[10,6,7,5,7],[8,7,6,6,8]],2,[['甲','乙','丙'],[1,2,4],[7,8,9]],'先用甲后四票的平均数修正甲首票。加权总和除以权重之和。'],
 ['压轴曲','加权平均',[[0,8,10,8,10],[6,10,10,10,10],[10,9,9,8,9]],3,[['甲','乙','丙'],[1,4,2],[10,9,8]],'首票占三分之一，另外四票共占三分之二。比较精确分数。']
]
const levels=sets.map(([title,stat,scores,ratio,opts,hint])=>stage(title,stat+'最高'+(ratio?'，首票占 1/'+ratio:'')+(opts.length>1&&(!ratio||opts.length===3)?'，修正甲首票':''),opts.map((a,j)=>dial(!j?'曲目':ratio&&j===1?'首票权':'甲首票',a)),hint,{stat,scores,ratio}))
function score(a,stat,w){
 if(stat==='中位数')return a.slice().sort((a,b)=>a-b)[2]
 if(stat==='众数'){
  const times=x=>a.filter(t=>t===x).length
  return a.reduce((m,x)=>times(x)>times(m)?x:m)
 }
 return (w*a[0]+a.slice(1).reduce((n,j)=>n+j,0))/(w+4)
}
function play(l,v,solo=l.scores[1][0]){
 const rows=l.scores.map(a=>a.slice()),weight=l.ratio?v[1]:1
 const repair=v.length>1&&(!l.ratio||v.length===3)
 const expected=rows[0].slice(1).reduce((a,b)=>a+b,0)/4
 if(repair)rows[0][0]=v.at(-1)
 rows[1][0]=solo
 const marks=rows.map(a=>score(a,l.stat,weight))
 return {rows,marks,weight,repaired:!repair||v.at(-1)===expected,index:'甲乙丙'.indexOf(v[0])}
}
window.Expedition={version:'1.6.7',fieldFirst:true,pressFeedback:true,denseLights:true,numberFeedback:true,retryLabels:true,clearReadings:true,reviewBeforeSubmit:true,directChoice:true,
 title:'乐队选曲',goal:'选出统计得分最高的曲目',intro:'三曲各有五票。播放后，五票柱合为得分柱，差值按当前设置计算。首票加权时，其余每票权重为 1。要求修正时，用甲后四票的平均数替换甲首票。',go:'播放曲目',
 open:'点乙曲的谱面',confirm:'已选中乙曲',then:'点喇叭播放曲目',rule:{vote:8},flip:1,boundary:'乙原均分 8 胜过甲的 7。若乙首票变为 1，均分 6.6，甲反超。',levels,play,
 preview(l,v){return v.length===1?'点谱面选曲，点喇叭播放。':'点谱面选曲，再核对首票。'},
 test(l,v,c,i){
  const {marks,weight,repaired,index}=play(l,v,i?l.scores[1][0]:c.vote)
  const w=!l.ratio||weight*l.ratio===weight+4,best=marks[index]===max(...marks)
  return outcome(repaired&&w&&best,marks[index],'已选 '+v[0]+' 曲，得分 '+fmt(marks[index])+'。',v[0]+' 曲当前 '+fmt(marks[index])+' 分。'+(!repaired?'甲的首票校正值不对。':!w?'首票占比是权重除以总权重。':'还有得分更高的曲目。'))
 },
 drill:drill('平均数','中位数',int=>({p:int(4,8),extreme:!!int(0,1)}),
 q=>({...q,prompt:'五票 '+[1,q.p,q.p,q.p,q.p+1]+'。将 1 改成 0，哪一个统计量会'+(q.extreme?'变小':'保持不变')+'？'}),
 (q,id)=>q.extreme===(id==='A'),q=>'中位数仍为 '+q.p+'，平均数下降 0.2。')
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
