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
// Row-major columns FL, FR, BL, BR. The right view is ordered front to back.
const slots=['左前','右前','左后','右后']
const nets={
 '十字':[[0,1],[1,1],[2,1],[3,1],[1,0],[1,2]],
 '长条':[[0,0],[1,0],[2,0],[3,0],[4,0],[5,0]],
 '双排':[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]],
 '错翼':[[0,1],[1,1],[2,1],[3,1],[0,0],[2,2]],
 '同侧':[[0,1],[1,1],[2,1],[3,1],[0,0],[2,0]]
}
// The axes are signed unit vectors encoded by ±1,±2,±3. Rotate the local
// frame about each shared edge. Repeated normals imply a double-covered face.
function folds(net){
 const map=new Map(net.map(cell=>[cell.toString(),null])),todo=[net[0]]
 if(map.size!==6)return false
 map.set(net[0].toString(),[1,2,3])
 for(const p of todo){
  const [a,b,n]=map.get(p.toString())
  for(const [x,y,frame] of [[1,0,[-n,b,a]],[-1,0,[n,b,-a]],[0,1,[a,-n,b]],[0,-1,[a,n,-b]]]){
   const next=[p[0]+x,p[1]+y],k=next.toString()
   if(!map.has(k))continue
   if(!map.get(k)){map.set(k,frame);todo.push(next)}
   else if(map.get(k).some((v,i)=>v!==frame[i]))return false
  }
 }
 return todo.length===6&&new Set([...map.values()].map(f=>f[2])).size===6
}
function views([a,b,c,d]){
 return {front:[max(a,c),max(b,d)],right:[max(a,b),max(c,d)],above:[a,b,c,d].map(Number).map(x=>Number(x>0))}
}
const tasks=[
 ['首层堆货',[2,1,0,0],[0],[[1,2,3]]],
 ['后排补位',[0,1,2,3],[3],[[1,0,3,2]]],
 ['双列对齐',[3,2,1,0],[0,1],[[1,3,2],[1,0,2]]],
 ['调整盲区',[2,0,0,3],[2,3],[[2,1,0],[2,3,1]]],
 ['纸箱封口',[2,0,3,1],[0,1],[[1,2,3],[1,3,0],['长条','十字','双排']]],
 ['仓库全检',[1,2,3,0],[2,3],[[1,2,3],[3,0,1],['同侧','双排','错翼']]]
]
const levels=tasks.map(([title,base,which,opts])=>{
 const target=views(base)
 return stage(title,'正视 '+target.front.join('')+'，右视 '+target.right.join('')+'，俯视看金格',opts.map((o,j)=>dial(j<which.length?slots[which[j]]:'纸样',o,j<which.length?'层':'')),'正视从左到右，右视从前到后，都是取最高。俯视下排靠前。折好纸箱后六个面不能重叠。',{base,which,target})
})
function stacks(l,v){const a=l.base.slice();l.which.forEach((j,k)=>a[j]=v[k]);return a}
window.Expedition={version:'1.6.4',showAttempts:true,pressFeedback:true,denseLights:true,fieldFirst:true,numberFeedback:true,retryLabels:true,clearReadings:true,reviewBeforeSubmit:true,
 title:'仓库复原',goal:'把箱子堆成图纸上的三视图',intro:'点各堆调整层数。右图是订单，俯视金格表示有箱，下排靠前。最后要挑能折成立方体的单箱纸样。',go:'验收入库',
 open:'点左前方货箱',confirm:'左前一摞升到 2 层',then:'点三视图验收入库',rule:{left:2},flip:3,boundary:'前排左 2 右 1，后排空。若正视左列要求 3 层，便少一层。',levels,stacks,nets,views,
 preview(l,v){return '灰箱固定，点'+(l.which.length>1?'黄、绿':'黄')+'色货位换层数。'+(v[2]?'点左上纸样换展开图。':'对照正视和右视高度。')},
 test(l,v,c,i){
  const given=views(stacks(l,v)),want={...l.target,front:i?l.target.front:[c.left,l.target.front[1]]}
  const diff=k=>given[k].reduce((s,x,j)=>s+abs(x-want[k][j]),0)
  const missing=diff('above'),error=diff('front')+diff('right')+missing,wrap=!v[2]||folds(nets[v[2]])
  return outcome(error===0&&wrap,error,'视图吻合，装箱完毕。',missing?'俯视有堆位不符。':diff('front')?'前后两堆取最高，与正视比较。':diff('right')?'检查每排最高层数。':'折起来有面重合，换纸样。')
 },
 drill:drill('正视改变','正视不变',int=>({a:int(1,4),b:int(1,4)}),
 q=>({a:q.a,b:q.b,behind:q.b>q.a,front:q.a>q.b,prompt:'同列前堆 '+q.a+' 层，后堆 '+q.b+' 层。前堆加一层后，从正面看到的高度是否改变？'}),
 (q,id)=>(max(q.a,q.b)!==max(q.a+1,q.b))===(id==='A'),q=>'原高 '+max(q.a,q.b)+'，现在 '+max(q.a+1,q.b)+'。')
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
