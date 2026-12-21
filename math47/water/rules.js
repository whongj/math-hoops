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
// Rates are inferred from two meter readings, never from the preference order.
const meters=[
 ['宿舍试算',[0,3],[6,2],8,[['甲','乙','同价']],'查两条线在第 8 吨的高度，费用越低越好。'],
 ['节水小组',[4,2],[0,4],2,[['甲','乙','同价']],'若两条线在计划用量处相交，账单相同。'],
 ['错峰灌溉',[0,4],[12,2],4,[['乙','甲','同价'],[3,8,6]],'列出两种费用相等时的方程，再选择交点左侧较低的线。'],
 ['社团扩容',[15,1],[0,4],9,[['乙','同价','甲'],[3,5,7]],'高用量时，固定费用高的套餐也可能更划算。'],
 ['校舍抄表',[2,3],[10,2],10,[['甲','乙','同价'],[5,6,8],[2,3,4]],'甲的两次读数相减后，除以相差的吨数，得到每吨费用。'],
 ['用水公约',[6,4],[18,2],3,[['同价','乙','甲'],[5,6,7],[3,2,4]],'先还原甲套餐的计价直线，再分辨计划用量在交点哪侧。']
]
const levels=meters.map(([title,A,B,x,opts,hint])=>stage(title,'计划用 '+x+' 吨，选费用最低的方案'+(opts.length===3?'，复原甲线':''),opts.map((a,j)=>dial(['套餐','交点','甲单价'][j],a,['','吨','元'][j])),hint,{A,B,x}))
function expense([base,rate],q){return base+rate*q}
window.Expedition={version:'1.6.5',pressFeedback:true,denseLights:true,fieldFirst:true,numberFeedback:true,retryLabels:true,clearReadings:true,reviewBeforeSubmit:true,directChoice:true,
 title:'节水管家',goal:'挑省钱套餐',intro:'横轴用水量，纵轴费用。计价表列出 0 吨和 4 吨的费用。按两点还原甲线，找到交点，再比较同一用量的账单。',go:'办理套餐',
 compactBrief(l){return '用 '+l.x+' 吨'+(l.dials.length===3?'，复原甲线':'')},
 open:'点乙套餐计价行',confirm:'已切换到乙套餐',then:'点水龙头办理套餐',rule:{fee:6},flip:10,boundary:'8 吨时甲 24 元、乙 22 元。乙固定费调为 10 后总额为 26，甲更省。',levels,expense,
 preview(l,v){return v.length>1?'点计价行选套餐，点乙线圆圈选交点。'+(v.length>2?'点甲线调单价。':''):'点计价行选套餐。同价请点左下角。'},
 test(l,[plan,x,k],c,i){
  const B=i?l.B:[c.fee,l.B[1]],diff=expense(l.A,l.x)-expense(B,l.x)
  const pick=plan===(diff===0?'同价':diff>0?'乙':'甲'),cross=!x||expense(l.A,x)===expense(B,x),slope=!k||k*4+l.A[0]===expense(l.A,4)
  return outcome(slope&&cross&&pick,diff,'办妥，共 '+min(expense(l.A,l.x),expense(B,l.x))+' 元。',!slope?'甲线没有通过两个计费点。':!cross?'所选 '+x+' 吨处甲 '+expense(l.A,x)+' 元、乙 '+expense(B,x)+' 元，并非交点。':diff===0?'计划用量处两线等高，选同价。':'查看计划用量处较低的线。')
 },
 drill:drill('办理甲','办理乙',int=>({cross:int(3,14),more:!!int(0,1),flat:int(1,5),step:int(1,3)}),
 q=>({...q,prompt:'两线在 '+q.cross+' 吨相交。甲每吨 '+(q.flat+1)+' 元，乙每吨 '+q.flat+' 元。这次用 '+(q.cross+(q.more?1:-1)*q.step)+' 吨，选择便宜方案。'}),
 (q,id)=>{const x=q.cross+(q.more?1:-1)*q.step;return (expense([0,q.flat+1],x)<expense([q.cross,q.flat],x))===(id==='A')},q=>q.more?'超过交点用量，低单价更省。':'低于交点用量，低固定费更省。')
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
