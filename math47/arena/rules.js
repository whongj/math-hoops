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
// Anonymous, synthetic counts of made baskets, grouped by half court and
// maximum flight height. No learner identifiers or personal events are read.
const projects=[
 ['西场优先',[3,4,2,1],[4,4],[5,3],[6,8],[['甲','乙']]],
 ['东场高弧',[4,2,3,5],[4,5],[5,4],[9,7],[['乙','甲']]],
 ['学生联赛',[2,2,3,4],[4,5],[5,4],[8,7],[['乙','甲'],[7,11,9]]],
 ['旧馆节能',[4,3,2,3],[5,4],[4,5],[8,6],[['甲','乙'],[6,12,9]]],
 ['净空改造',[4,5,3,1],[5,3],[4,4],[8,7],[['乙','甲'],[8,7,9],[1,2,3]]],
 ['方案答辩',[6,2,5,7],[5,4],[4,5],[7,9],[['甲','乙'],[16,13,18],[4,3,5]]]
]
const levels=projects.map(([title,hits,A,B,budget,opts])=>stage(title,'净高 西/东　甲 '+A.join('/')+'，乙 '+B.join('/')+' 米。费用 '+budget.join('/'),opts.map((a,j)=>dial(['方案','保留','多保留'][j],a,j?'球':'')),'西、东场各有两种弧线。净高至少等于峰高才能保留这类命中，分别相加。',{hits,A,B,budget}))
const capacity=(hits,plan)=>hits.reduce((n,w,i)=>n+(plan[floor(i/2)]>=4+i%2?w:0),0)
for(const l of levels)l.hint+=' '+l.brief+'。'
window.Expedition={version:'1.6.6',showAttempts:true,pressFeedback:true,denseLights:true,fieldFirst:true,numberFeedback:true,retryLabels:true,clearReadings:true,reviewBeforeSubmit:true,
 title:'球场规划师',goal:'多保留命中',intro:'点球场切换方案，场顶显示当前净高。模拟命中按球心最高点分组，净高已扣球半径，可贴线。合计两场能保留的命中数，平局选费用低的。',go:'改造球场',
 compactBrief(l){return '费用 甲 '+l.budget[0]+' 乙 '+l.budget[1]},
 open:'点球场换方案',confirm:'选择乙方案，西场净高 5 米',then:'点篮球改造球场',rule:{westHigh:4},flip:1,boundary:'西场高球 4 次时，乙保留 7 球，甲 5 球。若高球仅 1 次，乙只能保留 4 球。',levels,capacity,
 preview(l,v){return '点球场对比方案。实线为 4 米弧线，虚线为 5 米弧线。'},
 test(l,[plan,kept,extra],c,i){
  const hits=l.hits.slice()
  if(!i)hits[1]=c.westHigh
  const a=capacity(hits,l.A),b=capacity(hits,l.B),chosen=plan==='甲'?a:b
  const right=a===b?l.budget[plan==='甲'?0:1]===min(...l.budget):chosen===max(a,b)
  const n=kept===undefined||kept===chosen,d=extra===undefined||extra===abs(a-b)
  return outcome(right&&n&&d,b-a,'已选'+plan+'，保留 '+chosen+' / '+hits.reduce((x,y)=>x+y)+' 球。',!right?(a===b?'保留数相同，选费用低的。':'甲保留 '+a+' 球，乙保留 '+b+' 球，相差 '+abs(a-b)+' 球。'):!n?'两场分开统计再相加。':'用保留数较大者减去较小者。')
 },
 drillResult(q,reward){
  const westRaised=(q.west>q.east)===(reward>0)
  const courts=[q.west,q.east].map((n,i)=>{
   const raised=i===0?westRaised:!westRaised,roof=raised?20:66
   const balls=Array.from({length:n},(_,j)=>`<circle cx="${26+23*(j%12)}" cy="${130+22*Math.floor(j/12)}" r="8" fill="${raised?'#77efd7':'#ff8277'}"/>`).join('')
   return `<g transform="translate(${i*340+8} 0)"><path d="M12 116V${roof}H310V116" fill="none" stroke="#fff4d6" stroke-width="7"/><path d="M22 115Q147 -50 300 115" fill="none" stroke="${raised?'#77efd7':'#ff8277'}" stroke-width="6"/>${balls}<text x="160" y="224" text-anchor="middle" fill="#fff4d6" font-size="30">${i?'东':'西'}场${raised?'保留':'被挡'} ${n} 球</text></g>`
  }).join('')
  return `<svg viewBox="0 0 696 240" width="100%" role="img" aria-label="末题高弧球：${westRaised?'西':'东'}场加高，另一场被挡">${courts}</svg>`
 },
 drill:drill('加高西场','加高东场',int=>({n:int(6,18),d:int(1,5)*(int(0,1)?1:-1),normal:int(6,20)}),
 q=>({west:q.n,east:q.n+q.d,higherEast:q.d>0,prompt:'当前两场都能容纳普通球 '+q.normal+' 个。超高弧线西场 '+q.n+' 个，东场 '+(q.n+q.d)+' 个，只能加高一处。'}),
 (q,id)=>capacity([q.normal,q.n,0,q.n+q.d],id==='A'?[5,4]:[4,5])===q.normal+max(q.n,q.n+q.d),q=>'选择能多保留 '+max(q.n,q.n+q.d)+' 球的一侧。')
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
