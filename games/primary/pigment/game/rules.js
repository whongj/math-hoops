;(()=>{
const recipes=[
 {title:'新叶绿',a:2,b:3,total:20,unit:2,x:10,y:10},
 {title:'浅海湾',a:1,b:1,total:30,unit:5,x:0,y:0},
 {title:'放大样本',a:2,b:3,total:100,unit:10,x:20,y:30},
 {title:'追加订单',a:2,b:3,total:150,unit:10,x:40,y:60},
 {title:'黄昏印花',a:3,b:2,total:75,unit:5,x:0,y:0,predict:true},
 {title:'抢救错色',a:3,b:5,total:80,unit:5,x:50,y:30,explain:true}
]
const paintOrder={target:20}
const recipe=s=>({...recipes[s.i],total:s.i?recipes[s.i].total:paintOrder.target})
function sample(s){
 const {a,b,total}=recipe(s)
 const ratio=s.x+s.y>0&&s.x*b===s.y*a,volume=s.x+s.y===total
 return {ratio,volume,delta:s.x+s.y-total}
}
function verifyPaint(s){
 const {ratio,volume,delta}=sample(s),{a,b,total,explain}=recipe(s)
 const why=!explain||s.reason===1,ok=volume&&ratio&&why
 const summary=!volume?(delta>0?'超出 ':'还缺 ')+Math.abs(delta)+' 毫升。':!ratio?'总量正好。':!why?'颜色调好了。再想想，多配一些怎样保持颜色不变？':''
 const msg=ok?'黄 '+s.x+'、蓝 '+s.y+' 毫升。共 '+(a+b)+' 份，每份 '+total/(a+b)+' 毫升。两色同时按倍数变化，比例不变。':summary+(!volume||!ratio?(ratio?'比例正好。':'比例还要调整。'):'')
 return {ok,msg,input:{x:s.x,y:s.y,total,a,b,pred:s.pred,reason:s.reason},parts:[{label:'配方',ok:ratio,text:s.x+'∶'+s.y},{label:'总量',ok:volume,text:s.x+s.y+' 毫升'},...(s.pred?[{label:'预测',ok:s.pred===s.x&&ok,text:'黄 '+s.pred+' 毫升'}]:[]),...(explain?[{label:'保持原色',ok:why,text:['未选',paintLabels.scale,paintLabels.add][s.reason]}]:[])]}
}
const paintLabels={lessY:'减黄',addY:'加黄',lessB:'减蓝',addB:'加蓝',reserve:'预测黄量',scale:'同比放大',add:'同加一勺',go:'混合验色'}
window.Lesson={
 title:'神奇调色师',subtitle:'按配方调出指定总量',limitLabel:'验色',intro:'黄与蓝要配成 2∶3，共 20 毫升。先点「减黄」，再调蓝色。刻度比眼睛更可靠。',
 first:'lessY',types:{lessY:'pourOut',lessB:'pourOut',addY:'pourIn',addB:'pourIn'},config:paintOrder,levels:recipes,labels:paintLabels,recipe,judge:verifyPaint,
 describe(s){const r=recipe(s);return '黄∶蓝 '+r.a+'∶'+r.b+'，共 '+r.total+' 毫升。'},
 initial:i=>({x:recipes[i].x,y:recipes[i].y,delta:null,pred:null,reason:0}),
 actions(s){
  const r=recipe(s),ids=[]
  if(s.x>0)ids.push('lessY')
  if(s.x<r.total)ids.push('addY')
  if(r.predict&&s.pred===null)return s.x?ids.concat('reserve'):ids
  if(s.y>0)ids.push('lessB')
  if(s.y<r.total)ids.push('addB')
  if(r.explain)ids.push('scale','add')
  ids.push('go');return ids
 },
 step(s,id){
  const {unit}=recipe(s)
  if(id==='go'){s.result=verifyPaint(s);s.msg=s.result.msg;s.end=s.result.ok?'pass':'fail';s.delta=sample(s).delta;return}
  if(id==='reserve'){s.pred=s.x;s.msg='已预测黄色 '+s.x+' 毫升。再调蓝。';return}
  if(id==='scale'||id==='add'){s.reason=id==='scale'?1:2;s.msg='选了「'+paintLabels[id]+'」。两管用量未变。';return}
  if(id.endsWith('Y'))s.x+=id==='addY'?unit:-unit
  else s.y+=id==='addB'?unit:-unit
  s.msg='黄 '+s.x+'，蓝 '+s.y+' 毫升。'
 },
 badge:s=>(s.x+s.y)+' mL',
 potential(s){const r=recipe(s),m=r.total*r.a/(r.a+r.b);return .8*(1-(Math.abs(s.x-m)+Math.abs(s.y-(r.total-m)))/r.total)+.1*Number(s.reason===1)+.08*Number(s.pred!==null)},
 classify(s,id){
  if(id==='reserve')return []
  if(id==='add'||id==='scale')return grade(id==='scale')
  const q={...s};this.step(q,id);return grade(this.potential(q)>this.potential(s))
 },
 hints(s){const r=recipe(s);return ['看两根量管的刻度，合起来够订单吗？','配方里哪种颜料应该多？两种各占几份？','把 '+r.total+' 毫升按总份数分成相等的份，再分别量取。']},
 problem(int){const a=int(1,4),b=5-a,unit=int(2,18);return {a,b,unit}},
 reading({a,b,unit}){return {yellowParts:String(a),b,unit,prompt:'黄蓝配方 '+a+'∶'+b+'，共 '+unit*5+' 毫升。哪一种要量得更多？甲：黄，乙：蓝。'}},
 evaluate({a,b,unit},id){return {ok:(id==='A')===(a*unit>b*unit),feedback:'黄 '+a*unit+' 毫升，蓝 '+b*unit+' 毫升。'}}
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
