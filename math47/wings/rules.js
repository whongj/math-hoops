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
const AB='边AB',BC='边BC',CA='边CA',A='角A',B='角B',C='角C'
const gauges=[
 ['两边定位',[AB,BC],1,null,[[A,B,BC]],'夹角在两边的公共端点。边角边可以锁住形状和大小。'],
 ['锁定比例',[A,C],1,null,[[B,C,A,BC]],'三个角只能保证形状。还要至少一条对应边。'],
 ['铰链检修',[BC],2,null,[[BC,AB,CA],[BC,A,B]],'利用夹角或补齐三边。重复检验同一条边不会增加信息。'],
 ['限额校正',[B],2,C,[[B,C,A],[A,AB,B]],'已知一个角，再量一个角和一条边。避开高费探头。'],
 ['封闭三边',[],3,C,[[BC,AB,CA],[BC,AB,C],[A,BC,CA]],'可用三边定位，先看三个探头的可测范围。'],
 ['重装双翼',[],3,AB,[[AB,BC,A],[B,AB,A],[A,C,B]],'角边角或角角边都可锁紧。高费探头会超出额度。']
]
const levels=gauges.map(([title,known,cap,high,opts,hint])=>stage(title,(known.length?'已有 '+known.join('、'):'无预量')+'。限 '+cap+' 格'+(high?'，'+high+' 耗 2':''),opts.map((a,j)=>dial(['主尺','副尺','探头'][j],a)),hint,{known,cap,high}))
const cost=(l,v)=>v.reduce((a,b)=>a+(l.high===b?2:1),0)
function congruent(data){
 const items=[...new Set(data)],edges=items.filter(t=>t[0]==='边'),angles=items.filter(t=>t[0]==='角')
 if(edges.length===3)return '边边边'
 if(angles.length>=2&&edges.length)return edges.some(e=>angles.every(a=>e.includes(a[1])))?'角边角':'角角边'
 if(edges.length===2&&angles.some(a=>edges.every(e=>e.includes(a[1]))))return '边角边'
 return ''
}
window.Expedition={version:'1.6.6',fieldFirst:true,denseLights:true,numberFeedback:true,retryLabels:true,clearReadings:true,reviewBeforeSubmit:true,
 title:'双翼工坊',goal:'用全等条件复原机翼',intro:'点金环或量尺可免费换选，点机身才结算。普通测量每项 1 格，重复项照计但只算一个条件。用对应的三边、两边及夹角，或两角和一边作全等凭据。',go:'复原机翼',
 open:'点金色角 A',confirm:'主尺对准夹角 B',then:'点机身复原机翼',rule:{limit:1},flip:0,boundary:'已量 AB、BC，剩一格可量夹角 B。额度降为零时无法补齐。',levels,cost,congruent,
 preview(l,v){
  const repeat=v.find((x,i)=>l.known.includes(x)||v.indexOf(x)!==i)
  if(repeat)return repeat+' 重复，占额度但不增加条件。可免费换选。'
  return '点金环轮换主尺，换选免费。'+(l.high?l.high+' 耗 2 格。':'点机身结算。')
 },
 test(l,v,c,i){
  const left=(i?l.cap:c.limit)-cost(l,v),how=congruent(l.known.concat(v))
  return outcome(!!how&&left>=0,left,how+' 已锁定，左右翼全等。',left<0?'超出额度，换一把低费尺。':'没有凑齐全等条件。检查夹角、重复和边长。')
 },
 drill:drill('锁紧铰链','继续测量',int=>({pair:int(0,2),joint:!!int(0,1),far:!!int(0,1)}),
 q=>{const [a,b]=[[AB,BC],[BC,CA],[CA,AB]][q.pair],angle=q.joint?a[2]:q.far?a[1]:b[2];return {pair:q.pair,onFirst:a.includes(angle),onSecond:b.includes(angle),prompt:'量得 '+a+'、'+b+' 和角 '+angle+'。能按边角边锁紧吗？'}},
 (q,id)=>q.joint===(id==='A'),q=>q.joint?'角在两条边之间。':'此角不是夹角。')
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
