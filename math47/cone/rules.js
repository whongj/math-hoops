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
const shades=[
 ['小夜灯罩',3,9,30,[[90,120,180,240]],'扇形弧长是整圆周长的圆心角份额。弧要围成半径为 3 的圆。'],
 ['花灯纸帽',5,8,42,[[180,270,225,120]],'母线为扇形半径。弧长大于半个圆时，角应大于 180°。'],
 ['橱窗纸罩',2,null,13,[[90,120,180],[8,4,6]],'侧面积等于 π 乘底半径再乘母线。匹配后仍要检查余纸。'],
 ['书桌灯罩',4,null,25,[[180,120,240],[9,6,8]],'预算只算侧面，不含底面。检查半圈和三分之二圈两种裁法。'],
 ['悬挂灯群',6,null,75,[[120,180,240],[18,8,12],[2,3,6]],'先筛去面积过大的裁法。余纸为限额减掉扇形面积。'],
 ['舞台大灯',5,null,80,[[90,180,120],[20,10,15],[10,5,15]],'先选能围出底边的扇形。按指定母线下限和余量复核。']
]
const levels=shades.map(([title,r,k,maxArea,opts,hint],i)=>stage(title,'底半径 '+r+'，'+(k?'母线 '+k:'母线 ≥ '+[0,0,5,6,11,14][i])+'，用纸 ≤ '+maxArea+'π',opts.map((o,j)=>dial(['圆心角','母线','余纸'][j],o,['°','','π'][j])),hint,{r,k,maxArea,minLength:k||[0,0,5,6,11,14][i]}))
function cut(l,[a,h=l.k]){
 return {h,arc:h*a/180,area:h*h*a/360}
}
window.Expedition={version:'1.6.3',fieldFirst:true,pressFeedback:true,denseLights:true,showAttempts:true,numberFeedback:true,retryLabels:true,clearReadings:true,reviewBeforeSubmit:true,
 title:'纸艺工坊',goal:'剪一个底边吻合的锥形罩',intro:'点扇面改角度，按弧长把两条半径粘合。母线就是扇形半径。预算和余纸都以 π 为单位，不需底面。',go:'卷起灯罩',
 open:'点扇形调圆心角',confirm:'扇形张至 120°',then:'点右侧灯罩卷起纸样',rule:{base:3},flip:4,boundary:'半径 9、圆心角 120°，弧长 6π。底半径若为 4 就短了 2π。',levels,cut,
 preview(l,v){return '点扇形调角度。虚线椭圆是灯罩底边。'},
 test(l,v,c,i){
  const {h,arc,area}=cut(l,v),delta=arc-2*(i?l.r:c.base),high=h>=l.minLength&&h>l.r,spare=l.maxArea-area
  const correct=!v[2]||near(v[2],spare)
  return outcome(near(delta,0)&&high&&spare>=0&&correct,delta,'灯罩合拢，侧面积 '+fmt(area)+'π。',!near(delta,0)?(delta<0?'边缘还留着缝隙。':'卷起后有一段重叠。'):!high?'母线至少 '+l.minLength+'，还差 '+fmt(l.minLength-h)+'。':spare<0?'扇形用纸 '+fmt(area)+'π，超出 '+fmt(-spare)+'π。':'核对裁完后的余纸。')
 },
 drill:drill('加大角度','减小角度',int=>({r:int(2,8),larger:!!int(0,1),step:int(1,5)*10}),
 q=>({r:q.r,h:2*q.r,angle:180+(q.larger?q.step:-q.step),reflex:q.larger,prompt:'扇形半径 '+2*q.r+'，角 '+(180+(q.larger?q.step:-q.step))+'°。要围出底半径 '+q.r+' 的罩子。'}),
 (q,id)=>(cut({k:2*q.r},[180+(q.larger?q.step:-q.step)]).arc<2*q.r)===(id==='A'),q=>'母线是底半径的两倍，应该用半圆。')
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
