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
const jobs=[
 ['直轨接续',58,false,0,[[52,58,122]],'两条平行线被截，同位角相等。'],
 ['交叉转辙',65,true,0,[[25,65,125,115]],'相邻角互补。先用 180° 减去标记角。'],
 ['道床加固',76,false,5,[[104,56,76],[7,5,3]],'内错角应相等。两轨之间垂直连接最短。'],
 ['桥段校正',48,true,8,[[42,48,132],[6,10,8]],'同旁内角和应为 180°。核对垂直净距。'],
 ['岔道回正',112,true,12,[[78,112,68],[11,13,12],[60,90,120]],'角度互补后，用垂直轨面的拉杆固定。'],
 ['压线验收',121,false,9,[[59,69,121],[12,9,8],[0,45,90]],'同位角相同。斜撑不能替代垂直间距。']
]
const levels=jobs.map(([title,a,opp,g,opts,hint],i)=>stage(title,(opp?'同旁内角':i===2?'内错角':'同位角')+' '+a+'°'+(g?'，垂距 '+g+' 米':''),opts.map((a,j)=>dial(['转轨','杆长','杆角'][j],a,j===1?'米':'°')),hint,{a,opp,g}))
const offset=(a,b,opp)=>opp?a+b-180:b-a
window.Expedition={
 version:'1.6.6',fieldFirst:true,denseLights:true,numberFeedback:true,retryLabels:true,clearReadings:true,title:'轨道校准',goal:'让两条轨道平行',intro:'以横穿轨道的直线为参照，转动下轨。第三关起，轨道平行后才架设拉杆。调节杆长，让杆端白点对准上轨金色十字。第五关起可调杆角。点上轨的扳手固定。',go:'扳手锁定',
 open:'点下轨转动',confirm:'下轨角度变为 58°',then:'点上轨扳手锁定轨道',rule:{angle:58},flip:59,boundary:'同位角均为 58° 时两轨平行。改成 59° 就出现一度偏差。',
 warning(l,v){
  if(!l.g)return offset(l.a,v[0],l.opp)?'转动下轨，让两轨平行。':''
  if(offset(l.a,v[0],l.opp))return '先使两轨平行，再接拉杆。'
  if((v[2]??90)!==90)return '轨道已平行，拉杆还要垂直。'
  if(v[1]!==l.g)return '已平行，拉杆'+(v[1]>l.g?'过长。':'过短。')
  return '拉杆正好，点扳手锁定。'
 },
 levels,offset,preview(l,v){return v.length===3?'点下轨转轨，点杆换长度，右下调杆角。点扳手锁定。':l.g?'点下轨调角度，点拉杆调长度。点扳手锁定。':'点下轨旋转。黄色直线是截线。'},test(l,v,c,i){
  const error=offset(i?l.a:c.angle,v[0],l.opp),normal=(v[2]??90)===90
  return outcome(error===0&&(!l.g||v[1]===l.g)&&normal,error,'两轨平行，校准完成。',error?(l.opp?'未平行，同旁内角应互补。':i===2?'未平行，内错角应相等。':'未平行，同位角应相等。'):!normal?'拉杆偏斜，没有取最短距离。':'杆长与垂距不符。')
 },
 drill:drill('设成等角','设成补角',int=>({angle:int(24,86),inside:!!int(0,1),same:!!int(0,1)}),
 q=>({...q,prompt:'已知 '+q.angle+'°。'+(q.inside?'同旁内角':'同位角')+(q.same?'是待调角，怎样设置？':'的邻补角是待调角，怎样设置？')}),
 (q,id)=>offset(q.angle,q.same?(id==='A'?q.angle:180-q.angle):(id==='A'?180-q.angle:q.angle),q.inside)===0,q=>'应转到 '+((q.inside===q.same)?180-q.angle:q.angle)+'°。')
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
