;(()=>{
// The sorter deals whole pieces in rounds. Remainders can stay on the bench
// or be added to the first kit. A draft pallet is never clipped to fit a case.
const festivalConfig={depth:6}
const festivals=[
 {title:'科技节 · 器材出发',items:['齿轮','轴'],stock:[24,36],carrier:'箱',sizes:[[12,6,4],[18,16,1]]},
 {title:'故宫文创 · 礼盒配送',items:['书签','贴纸'],stock:[18,30],carrier:'架',sizes:[[12,5,2],[9,8,2]]}
]
function dispatch(s){
 const l=festivals[s.i],box=s.rotated?[3,4,2]:[4,3,2]
 const sizes=s.i?l.sizes:[[12,festivalConfig.depth,4],l.sizes[1]]
 const cases=sizes.map((v,i)=>'甲乙'[i]+l.carrier+' '+v.join('×'))
 return {...l,box,sizes,cases}
}
function kits(s){
 const {stock}=dispatch(s)
 const per=stock.map(x=>s.n?Math.floor(x/s.n):0)
 const spare=stock.map((x,j)=>x-per[j]*s.n)
 const first=per.map((x,j)=>x+(s.n&&s.front?spare[j]:0))
 return {per,first,left:s.n&&s.front?[0,0]:spare}
}
const commonFactor=(x,y)=>y?commonFactor(y,x%y):x
function dispatchJudge(s){
 const {stock,items,box,sizes,cases}=dispatch(s),{per,first,left}=kits(s)
 const used=left.every(v=>v===0),same=per.every((v,j)=>v===first[j]),best=commonFactor(...stock)
 const most=s.n===best&&used&&same
 const inside=sizes[s.carrier],grid=inside.map((x,j)=>Math.floor(x/box[j]))
 const capacity=grid.reduce((x,y)=>x*y,1),load=s.loaded===s.n&&s.n<=capacity
 const ok=most&&load
 const content=values=>items.map((item,j)=>item+' '+values[j]).join('、')
 const parts=[
  {label:'用完',ok:used,text:used?'两种材料都用完了。':'台上还剩'+content(left)+'。'},
  {label:'相同',ok:same,text:same?'每盒都是'+content(per)+'。':'首盒有'+content(first)+'，其余每盒有'+content(per)+'。'},
  {label:'最多',ok:most,text:most?s.n+' 套是最多的。':s.n<best?'你配了 '+s.n+' 套，还能配出更多相同的套装。':'要用完又一样多，两种材料都得刚好分完。'},
  {label:'装载',ok:load,text:cases[s.carrier]+'，按 '+box.join('×')+' 摆，'+(grid.includes(0)?['长','宽','高'][grid.indexOf(0)]+'度不足，一盒也放不进。':'能摆 '+grid.join('×')+'，你的 '+s.n+' 盒'+(load?'放得下。':'放不下。'))}
 ]
 const recommend=[...(!most?['orchard']:[]),...(!load?['warehouse']:[])]
 const msg=ok?s.n+' 盒全部就位，出发！':(most?'分套完成。':'再检查分套。')+(load?'这 '+s.n+' 盒能装下。':inside[2]<box[2]?'容器太矮，平转也放不进。':'再核对摆向和容器大小。')
 return {ok,msg,input:{stock,n:s.n,first,per,left,front:s.front,loaded:s.loaded,inside,box,grid},parts,recommend,capacity}
}
const dispatchLabels={plus:'加一盒',minus:'减一盒',front:'余料入首盒',caseA:'选甲',caseB:'选乙',rotate:'转向',place:'装一盒',loadAll:'装全部',unload:'卸一盒',go:'确认发货'}
window.Lesson={
 challenge:true,title:'北京校园科技节',subtitle:'配出最多套相同的材料，再一起运走',
 intro:'点左边料斗加一盒。选容器和摆向，点虚线框装盒。草稿可撤回。点货车确认发货。',
 first:'plus',levels:festivals,config:festivalConfig,labels:dispatchLabels,dispatch,kits,judge:dispatchJudge,
 initial:()=>({n:0,front:false,rotated:false,carrier:null,loaded:0,capacity:null}),
 describe(s){
  const {stock,items,cases}=dispatch(s)
  return items[0]+' '+stock[0]+'，'+items[1]+' '+stock[1]+'。全用完，每盒相同，盒数最多。盒子 4×3×2，只能平转。'+cases.join('，')+'（长宽高，厘米）。'
 },
 badge:s=>s.loaded?'拟装'+s.loaded+'盒':s.n?s.n+' 盒':'待分装',
 actions(s){
  const ids=[]
  if(s.n<Math.min(...festivals[s.i].stock))ids.push('plus')
  if(s.n)ids.push('minus','front')
  if(s.carrier!==0)ids.push('caseA')
  if(s.carrier!==1)ids.push('caseB')
  if(s.carrier!==null){
   ids.push('rotate')
   if(s.loaded<s.n)ids.push('place')
   if(s.loaded+1<s.n)ids.push('loadAll')
   if(s.loaded)ids.push('unload')
   if(s.loaded&&s.loaded===s.n)ids.push('go')
  }
  return ids
 },
 step(s,id){
  if(id==='go'){
   s.result=dispatchJudge(s);s.capacity=s.result.capacity;s.msg=s.result.msg;s.end=s.result.ok?'pass':'fail';return
  }
  if(id==='plus'||id==='minus'){
   s.n+=id==='plus'?1:-1
   s.loaded=Math.min(s.loaded,s.n)
   if(!s.n)s.front=false
  }
  if(id==='front')s.front=!s.front
  if(id==='caseA'||id==='caseB')s.carrier=Number(id==='caseB')
  if(id==='rotate')s.rotated=!s.rotated
  if(id==='place'||id==='unload')s.loaded+=id==='place'?1:-1
  if(id==='loadAll')s.loaded=s.n
  s.msg=!s.n?'先点「加一盒」。':s.carrier===null?'已分装 '+s.n+' 盒，可修改。':
   s.loaded<s.n?'装载 '+s.loaded+' / '+s.n+' 盒。':'共 '+s.loaded+' 盒。核对后确认发货。'
 },
 potential(s){
  const l=dispatch(s),target=commonFactor(...l.stock)
  const f=s.carrier===null?0:l.sizes[s.carrier].reduce((n,x,j)=>n*Math.floor(x/l.box[j]),1)
  return .47*(1-Math.abs(s.n-target)/target)+.16*Number(f>=target)+.34*Math.min(target,s.loaded)/target
 },
 problem(int){
  const x=int(2,7),y=int(2,6),z=int(1,4),long=int(0,1),tall=int(0,1)
  return {x,y,z,long,tall,more:int(0,1)===1}
 },
 reading({x,y,z,long,tall,more}){
  const size=i=>[4*(x+Number(i===long)),3*y,2*z*(i===tall?2:1)].join('×')
  return {x,y,z,longA:long===0,tallA:tall===0,more,prompt:'小盒按 4×3×2 厘米同向摆，不旋转。甲箱内 '+size(0)+'，乙箱内 '+size(1)+' 厘米，哪箱能放的盒数更'+(more?'多':'少')+'？'}
 },
 evaluate({x,y,z,long,tall,more},id){
  const capacity=i=>(x+Number(i===long))*y*z*(i===tall?2:1)
  return {ok:((capacity(0)>capacity(1))===more)===(id==='A'),feedback:'甲可放 '+capacity(0)+' 盒，乙可放 '+capacity(1)+' 盒。'}
 }
}

// One deterministic campaign per game. Draft changes are separate from confirmation.
const P=window.Lesson, {levels,config,problem,reading,evaluate}=P
const choices=[{id:'A',label:'甲方案'},{id:'B',label:'乙方案'}]
const campaignScore=s=>s.i+Number(s.end==='pass')
const describe=s=>P.describe(s)
function init(i){
 return {i,stage:1,end:'',msg:'',action:null,remaining:P.challenge?1:[-1,3,2,2,1,1][i],result:null,...P.initial(i)}
}
const campaign={
 init:()=>init(0),
 status:s=>s.end==='pass'&&(P.challenge||s.i===levels.length-1)?'won':s.end==='fail'&&s.remaining===0?'lost':'playing',
 phase:s=>'level-'+(P.challenge?s.stage:s.i+1),
 progress:s=>(s.i+(s.end==='pass'?.99:s.end?0:.05+.88*P.potential(s)))/levels.length,
 actions:s=>s.end?[s.end==='fail'?move('retry','重试本关'):move('next','下一关')]:P.actions(s).map(id=>move(id,P.labels[id],P.types?.[id]||id)),
 apply(s,{id}){
  if(id==='retry'||id==='next'){
   const n=id==='next',left=s.remaining
   Object.assign(s,init(s.i+Number(n)))
   if(!n)s.remaining=left
   return
  }
  s.action=id;P.step(s,id,config)
  // Milestones are draft events only. Neither phase implies a correct choice.
  if(P.challenge){
   const first=P.kits?s.n>0:s.a>0
   const second=P.kits?s.carrier!==null:s.b>0
   if(first&&s.stage===1){s.stage=2;return}
   if(first&&second&&s.stage===2&&s.turn>0)s.stage=3
  }
  if(s.end==='fail'&&s.remaining>0)s.remaining--
 },
 tags(s,{id}){
  if(s.end)return []
  if(id==='go')return grade(P.judge(s).ok)
  return P.classify?.(s,id)||[]
 }
}
window.startLesson=init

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
   if(!s.drill)return {prompt:describe(s),question:s.i+1,total:levels.length,target:levels.length,score:campaignScore(s),feedback:s.msg||s.result?.reason||''}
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
