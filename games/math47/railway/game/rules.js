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
const plans=[
 ['直通北站',null,0,[[2,4]],null,[[1,2,3,-1]],'线路从原点出发，横向走 2 格，纵向升 4 格。'],
 ['市区接线',1,null,[[2,1]],null,[[1,2,-1,0]],'斜率固定，移动与纵轴的交点。'],
 ['山坡接轨',null,null,[[1,1],[2,3]],null,[[1,2,3],[1,0,-1]],'两站高度差除以横坐标之差，得到斜率。再找截距。'],
 ['向南下行',null,null,[[-1,4],[3,0]],null,[[1,-2,-1],[2,3,4]],'随着横坐标增加，高度下降。斜率是负数。'],
 ['跨线快车',null,null,[[-2,-1],[3,4]],[-1,5],[[2,1,-1],[-1,2,1],[1,2,3]],'同一个换乘点，代入两条线得到同样的高度。'],
 ['总站联运',null,null,[[0,3],[3,-3]],[1,-3],[[-1,1,-2],[0,3,-3],[0,1,2]],'先让金线通过两站，再解两条线路的交点横坐标。']
]
const formula=(m,b)=>'y='+(m===1?'':m===-1?'−':m)+'x'+(b?signed(b):'')
const levels=plans.map(([title,m,b,stops,other,opts,hint])=>stage(title,'经 '+stops.map(a=>'('+a+')').join('、')+(other?'，蓝线 '+formula(...other):m!==null?'，斜率 '+m:b!==null?'，截距 '+b:''),opts.map((a,j)=>dial(m!==null?'截距':['斜率','截距','换乘 x'][j],a)),hint,{m,b,stops,other}))
function lineParams(l,v){
 const m=l.m??v[0],b=l.b??v[l.m===null?1:0]
 return {m,b}
}
window.Expedition={version:'1.6.3',fieldFirst:true,denseLights:true,pressFeedback:true,numberFeedback:true,retryLabels:true,clearReadings:true,reviewBeforeSubmit:true,
 title:'铁路设计师',goal:'让金色铁路通过指定车站',intro:'斜率决定坡度，截距决定线路高低。让金线穿过所有圆形站点。后两关点换乘标记，找两线相交位置。',go:'列车试跑',
 open:'点金色铁路调斜率',confirm:'斜率调至 2，金线穿过车站',then:'点信号灯让列车试跑',rule:{height:4},flip:5,boundary:'斜率 2、截距 0，在 x=2 处恰为 4。站点升高到 5 后线路错过车站。',levels,lineParams,formula,
 preview(l,v){return v.length===1?'点金色铁路调整线路。':'点金线调斜率，点列车调截距。'},
 test(l,v,c,i){
  const {m,b}=lineParams(l,v),x=v[2]
  const offset=l.stops.reduce((n,[u,w])=>n+abs(m*u+b-(i?w:c.height)),0)
  const transfer=!l.other||m!==l.other[0]&&m*x+b===l.other[0]*x+l.other[1]
  return outcome(offset===0&&transfer,offset,'沿 '+formula(m,b)+' 准点抵达。',offset?'线路没有穿过全部车站。':'这个横坐标上两轨高度不同。')
 },
 drill:drill('上坡','下坡',int=>({x:int(-4,4),y:int(-6,6),dx:int(1,3)*(int(0,1)?1:-1),dy:int(1,4)*(int(0,1)?1:-1)}),
 q=>({x:q.x,y:q.y,x2:q.x+q.dx,y2:q.y+q.dy,right:q.dx>0,higher:q.dy>0,prompt:'两站为 ('+[q.x,q.y]+')、('+[q.x+q.dx,q.y+q.dy]+')。朝 x 增大的方向出发。'}),
 (q,id)=>(q.dy/q.dx>0)===(id==='A'),q=>'斜率是 '+q.dy+' ÷ '+q.dx+'。')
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
