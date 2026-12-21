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
const charts=[
 ['一号码头',[-3,1],[2,1],[],[[1,5,3,4]],'向东是正方向。从负数到正数，需要先过零。'],
 ['西岸来信',[3,-2],[-2,-2],[],[[2,-3,-4,-5]],'同在横轴下方。到第三象限，先让横坐标变成负数。'],
 ['北湾引航',[-4,-2],[1,2],[[-2,1]],[[3,5,4],[-1,3,4]],'横移只改横坐标。向北再改纵坐标。'],
 ['回转水道',[3,3],[-2,-1],[[0,0]],[[-4,-6,-5],[-2,-4,-3]],'从第一象限到第三象限，横纵位移都为负。'],
 ['暗礁外港',[-4,2],[2,-1],[[0,2],[1,1]],[[4,5,6],[-1,-3,-4],['先横','先纵']],'先纵向再横向和相反顺序的终点相同，路径却不同。'],
 ['夜航归港',[4,-3],[-3,2],[[4,0],[-1,2],[0,-1]],[[-6,-5,-7],[3,5,6],['先纵','先横']],'分两段检验途经的所有格点。不要压到礁石。']
]
const levels=charts.map(([title,start,goal,rocks,opts,hint])=>stage(title,'从 ('+start+') 到 ('+goal+')，东、北为正',opts.map((o,j)=>dial(['横航','纵航','航序'][j],o,j<2?'格':'')),hint,{start,goal,rocks}))
function route(l,[dx,dy=0,order]){
 let [x,y]=l.start
 const path=[[x,y]]
 for(const d of order==='先纵'?[1,0]:[0,1]){
  const n=d?dy:dx
  for(let j=0;j<abs(n);j++){
   if(d)y+=Math.sign(n);else x+=Math.sign(n)
   path.push([x,y])
  }
 }
 return {x,y,path,hit:path.findIndex(([a,b])=>l.rocks.some(([u,w])=>u===a&&w===b))}
}
window.Expedition={version:'1.6.5',fieldFirst:true,denseLights:true,numberFeedback:true,retryLabels:true,clearReadings:true,reviewBeforeSubmit:true,
 title:'港口导航',goal:'绕开礁石进入金色港口',intro:'左下角是计划终点。船遇礁会提前停下，虚线是被阻断的航段。点船调横航，也能直接点横、纵航线。第五关起点左舵轮换航序，箭头指向第一段。',go:'点亮灯塔',
 open:'点帆船换横航',confirm:'航线向东延伸至 (2,1)',then:'点港口灯塔引船进港',rule:{pierX:2},flip:3,boundary:'从 −3 东行 5 格抵达 2。港口东移到 3 时船差一格。',levels,route,
 preview(l,v){return v.length<2?'点帆船换横航，核对终点后点右侧灯塔进港。':v.length===2?'点船调横航，点竖线调纵航，点灯塔进港。':'点航线调距离，点舵轮换航序，点灯塔进港。'},
 test(l,v,c,i){
  const {x,y,hit}=route(l,v),d=abs(x-(i?l.goal[0]:c.pierX))+abs(y-l.goal[1])
  return outcome(hit<0&&d===0,d,'航道畅通，顺利靠港。',hit>=0?'第 '+hit+' 格遇到红礁。换条航线。':'抵达 ('+[x,y]+')，还差 '+d+' 格。')
 },
 drill:drill('向西航行','向东航行',int=>({x:int(1,5)*(int(0,1)?1:-1),y:int(-3,3),d:int(1,6)*(int(0,1)?1:-1)}),
 q=>({x:q.x,y:q.y,port:q.x+q.d,portLeft:q.x+q.d<q.x,prompt:'船在 ('+[q.x,q.y]+')，港口在 ('+[q.x+q.d,q.y]+')。朝哪边航行？'}),
 (q,id)=>route({start:[q.x,q.y],rocks:[]},[id==='A'?-abs(q.d):abs(q.d)]).x===q.x+q.d,q=>'横坐标变化 '+signed(q.d)+'。')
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
