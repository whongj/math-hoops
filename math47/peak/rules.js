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
const routes=[
 ['山脚起测',45,30,false,false,0,[[15,30,45,60]],'45° 的直角三角形两条直角边相等。'],
 ['山脊斜距',30,60,true,false,0,[[60,20,30,45]],'已知斜边，求标角的对边。sin 30° = 1/2。'],
 ['陡坡仰望',60,20,false,false,0,[[20,34.6,40],['正弦','余弦','正切']],'对边除以邻边是正切。tan 60° = √3，结果保留一位小数。'],
 ['瞄准天顶',60,90,true,true,0,[[30,78,45],['正切','余弦','正弦']],'此处标记的是视线与竖直方向的夹角。高度差为邻边。'],
 ['台地观测',30,80,true,false,12,[[28,40,52],['余弦','正弦','正切'],[28,52,40]],'先算视线竖直分量，再加仪器海拔。'],
 ['云海定标',45,35,false,false,15,[[35,20,50],['余弦','正弦','正切'],[50,35,20]],'对标角用正切求高差，再加仪器海拔。不要把水平距离当斜距。']
]
const levels=routes.map(([title,deg,len,slope,zenith,base,opts,hint])=>stage(title,(zenith?'与竖直夹角 ':'仰角 ')+deg+'°，'+(slope?'斜距 ':'平距 ')+len+' 米'+(base?'，仪器海拔 '+base:'，取至 0.1 米'),opts.map((o,j)=>dial(['峰高','标角函数','高差'][j],o,j===1?'':'米')),hint,{deg,len,slope,zenith,base}))
const trig=(kind,deg)=>({正弦:Math.sin,余弦:Math.cos,正切:Math.tan})[kind](deg*Math.PI/180)
function measure(l,degrees){
 const kind=l.slope?(l.zenith?'余弦':'正弦'):'正切'
 return {kind,delta:round(10*l.len*trig(kind,degrees))/10}
}
window.Expedition={version:'1.6.4',pressFeedback:true,denseLights:true,fieldFirst:true,numberFeedback:true,retryLabels:true,clearReadings:true,reviewBeforeSubmit:true,
 title:'山顶观测站',goal:'测出山峰的海拔',intro:'没有标注时仪器海拔为 0。按图中标角选能直接乘所给距离的函数。高度差加仪器海拔才是峰高。',go:'校准观测',
 open:'点山顶旗子调峰高',confirm:'峰高调成 30 米',then:'点准星校准观测',rule:{elevation:45},flip:30,boundary:'平距 30 米仰角 45°，高差 30 米。仰角变为 30°，高差约 17.3 米。',levels,measure,
 preview(l,v){return v.length===1?'点峰顶调节高度。金色表示视线。':'点旗调高度，点望远镜换函数，点准星校准。'},
 test(l,[h,k,d],c,i){
  const {kind,delta}=measure(l,i?l.deg:c.elevation)
  const correct=!k||kind===k,known=!d||near(d,delta)
  return outcome(correct&&known&&near(h,l.base+delta),delta,'已测得峰高 '+h+' 米。',!correct?k+'用的是'+({正弦:'对边÷斜边',余弦:'邻边÷斜边',正切:'对边÷邻边'})[k]+'。改选高差÷'+(l.slope?'斜距':'平距')+'对应的函数。':!known?'核对仪器和山顶之间的高差。':'视线没对准峰顶，检查海拔。')
 },
 drill:drill('正弦','正切',int=>({slope:!!int(0,1),deg:int(2,8)*10,d:int(20,90)}),
 q=>({...q,prompt:'仰角 '+q.deg+'°，'+(q.slope?'斜距':'水平距离')+q.d+' 米。乘哪个函数可以直接得到高差？'}),
 (q,id)=>measure({...q,len:q.d},q.deg).kind===(id==='A'?'正弦':'正切'),q=>'高差约 '+measure({...q,len:q.d},q.deg).delta+' 米。')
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
