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
// Linear segments between hourly gauges. It is sufficient to inspect the two
// endpoints and every knot inside a proposed sailing interval.
const tides=[
 ['探入浅湾',[1,3,2,1,0,1],3,5,0,[[0,1,2,4]],'横轴是小时，纵轴是水深。找水深达到 3 米的时刻。'],
 ['引航窗口',[4,3,5,4,2,1],2,2,0,[[0,1,4,6]],'横轴仅到 5 时。找恰好 2 米的时刻，不向图外延长。'],
 ['涨潮候船',[1,2,3,4,5,4],3,4,1,[[1,2,3],[2,4,3]],'从起航到靠岸的水深都要满足要求，航时恰好 1 小时。'],
 ['峡口净空',[4,5,3,2,3,5],2,3,2,[[0,1,2],[3,4,5]],'上下限都要检查，水太高会碰到桥。'],
 ['暗滩巡查',[2,4,1,3,4,5],3,5,2,[[1,2,3],[3,5,4],['下降','上升']],'不能只看两端。第 2 小时出现浅滩。再比较首尾水深。'],
 ['黄昏离港',[2,4,5,4,3,2],2,4,2,[[1,2,3],[3,4,5],['上升','不变','下降']],'观察整个区间的极值，判断靠岸时比出发时升了还是降了。']
]
const levels=tides.map(([title,water,lo,hi,time,opts,hint])=>stage(title,'水深 '+(lo===hi?'恰好 '+lo:lo+' 至 '+hi)+' 米'+(time?'，航行 '+time+' 小时'+(opts.length===3?'，比首尾':''):''),opts.map((a,j)=>dial(!j?'出发':j===1?'到达':'变化',a,j<2?'时':'')),hint,{water,lo,hi,time}))
const trip=(l,[a,b=a])=>a<=b&&b<l.water.length&&a>=0?l.water.slice(a,b+1):[]
window.Expedition={version:'1.6.8',pressLayer:true,touchCue:true,directChoice:true,pressFeedback:true,denseLights:true,fieldFirst:true,numberFeedback:true,retryLabels:true,clearReadings:true,reviewBeforeSubmit:true,
 title:'潮汐旅行',goal:'在水深允许时通行',intro:'横轴读小时，纵轴读米。选一段全程可通的航程。红线是上下限，水深刚好贴线时也能通过。',go:'出发航行',
 open:'点帆船选时刻',confirm:'出发改到 1 时，水深 3 米',then:'点船锚出发航行',rule:{minimum:3},flip:4,boundary:'1 时水深 3 米，刚好达到下限。若要求至少 4 米便不可通行。',levels,trip,
 preview(l,v){return v.length===1&&l.dials[0][1].includes(6)?'点金圈选时刻。6 时在图外，没有水深记录。':v.length===1?'点帆船或金线调整出发时刻。':'点金圈选起点，点白虚线换终点。'},
 test(l,v,c,i){
  const depth=trip(l,v),n=depth.length,time=n===l.time+1,delta=depth.at(-1)-depth[0]
  const slack=n?min(min(...depth)-(i?l.lo:c.minimum),l.hi-max(...depth)):-10
  const trend=!v[2]||v[2]===(delta>0?'上升':delta<0?'下降':'不变')
  return outcome(time&&slack>=0&&trend,slack,'航道可通，全程水深符合要求。',!n?'时间超出观测范围或倒置。':!time?'航行时长不合。':slack<0?'所选时段的水深越界了。':'比较靠岸与出发两次读数。')
 },
 drill:drill('水深上升','水深下降',int=>({start:int(4,10),d:int(1,3)*(int(0,1)?1:-1),a:int(2,9),forward:!!int(0,1)}),
 q=>({h1:q.start,h2:q.start+q.d,t1:q.a,t2:q.a+(q.forward?1:-1),secondLater:q.forward,secondDeeper:q.d>0,prompt:q.a+' 时水深 '+q.start+' 米，'+(q.a+(q.forward?1:-1))+' 时为 '+(q.start+q.d)+' 米。按时间从早到晚判断。'}),
 (q,id)=>(q.d*(q.forward?1:-1)>0)===(id==='A'),q=>'按时间先后，水深变化 '+signed(q.d*(q.forward?1:-1))+' 米。')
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
