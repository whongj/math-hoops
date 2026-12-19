;(()=>{
// Monetary amounts stay in fen, including the handwritten offers.
const raceConfig={firstShares:2}
const journeys=[
 {title:'背心订单',teams:['红队','蓝队'],goods:'背心',total:60,budget:55000,bluePrice:850},
 {title:'北京研学',teams:['古建','湿地'],goods:'材料包',total:50,budget:44500,bluePrice:750}
]
const order=s=>({...journeys[s.i],ratio:s.i?[3,2]:[raceConfig.firstShares,5-raceConfig.firstShares]})
const yuan=c=>c===null?'未填':(c/100).toFixed(2).replace(/\.?0+$/,'')+'元'
const offerSteps={hundred:10000,ten:1000,unit:100,jiao:10,fen:1}
const rosterSteps={plus:['a',3],one:['a',1],minus:['a',-1],addB:['b',3],oneB:['b',1],lessB:['b',-1]}
const tariffs=(s,a,b)=>[800*a+1000*b,1000*a+order(s).bluePrice*b]
function orderJudge(s){
 const {ratio,total,budget,teams}=order(s),{a,b,store,offers}=s
 const cost=tariffs(s,a,b),allocation=a+b===total&&a*ratio[1]===b*ratio[0]
 const quotes=offers.map((c,j)=>c===null?null:c===cost[j])
 // If an overlarge roster makes both orders impossible, a shop selection
 // cannot supply independent evidence of a budgeting mistake.
 const choice=cost.every(c=>c>budget)?null:cost[store]<=budget
 const viable=allocation&&choice===true,incorrect=quotes.includes(false)
 const ok=viable&&!incorrect
 const parts=[
  {label:'人数',ok:allocation,text:teams[0]+' '+a+' 人、'+teams[1]+' '+b+' 人，'+(a+b!==total?'共 '+(a+b)+' 人，要求 '+total+' 人。':(allocation?'符合':'不符合')+' '+ratio.join('∶')+'。')},
  ...quotes.map((v,i)=>({label:'甲乙'[i]+'店报价',ok:v,text:v===null?'没有填写，无法判断计算。':'按你的人数，'+yuan(offers[i])+(v?'算对了。':'需核算，实际为 '+yuan(cost[i])+'。')})),
  {label:'选店',ok:choice,text:choice===null?'按这份人数，两家都超预算。先核对人数。':'按你的人数，'+'甲乙'[store]+'店要 '+yuan(cost[store])+(choice?'，预算够。':'，超出 '+yuan(cost[store]-budget)+'。')},
  {label:'整单',ok:viable,text:viable?'人数与采购预算都符合要求。':'这份订单还不能按要求发出。'}
 ]
 const recommend=[...(!allocation?['pigment']:[]),...(incorrect||choice===false?['market']:[])]
 const msg=ok?'整单可以发出！'+(quotes.includes(null)?'未填的报价无法判断。':'两份报价都算对了。'):
  (!allocation?'再检查人数。':'')+(incorrect?'有报价需重算。':quotes.every(Boolean)?'按你的人数，两份报价都算对了。':'')+(choice===false?'选的店超预算了。':'')
 return {ok,msg,input:{teams,total,ratio,a,b,budget,offers:offers.slice(),store,cost},parts,recommend}
}
const orderLabels={plus:'加3人',one:'加一人',minus:'减一人',addB:'加3人',oneB:'加一人',lessB:'减一人',
 quoteA:'甲店报价',quoteB:'乙店报价',pickA:'选甲店',pickB:'选乙店',go:'确认整单',
  hundred:'+100元',ten:'+10元',unit:'+1元',jiao:'+1角',fen:'+1分',erase:'清空',zero:'填零元',save:'收好报价'}
window.Lesson={
 challenge:true,title:'北京校园跑',subtitle:'给每人备一件，整单只选一家店',
 intro:'点队服加3人，也可填人数。点柜台上的货选店，报价选填。点货车确认整单，之前随时能改。',
 first:'plus',types:{plus:'increase',addB:'increase',one:'increase',oneB:'increase',minus:'decrease',lessB:'decrease',quoteA:'quote',quoteB:'quote',pickA:'choose',pickB:'choose'},levels:journeys,config:raceConfig,labels:orderLabels,order,yuan,judge:orderJudge,
 initial:()=>({a:0,b:0,offers:[null,null],editing:null,cents:null,store:null,distribution:null}),
 describe(s){
  const {teams,ratio,goods,total,budget}=order(s)
  return total+' 人，'+teams.join('和')+'人数比 '+ratio.join('∶')+'。每人一件对应'+goods+'，每件 10 元。甲店仅'+teams[0]+'八折，乙店仅'+teams[1]+(s.i?'七五折':'八五折')+'。整单选一家，预算 '+yuan(budget)+'。'
 },
 badge:s=>s.editing!==null?'甲乙'[s.editing]+'店报价':s.store!==null?'选了'+'甲乙'[s.store]+'店':s.a+s.b?'共'+(s.a+s.b)+'人':'待编队',
 actions(s){
  if(s.editing!==null){
   const list=Object.keys(offerSteps).filter(k=>s.cents+offerSteps[k]<=199999)
   list.push(s.cents!==null?'erase':'zero')
   return list.concat('save')
  }
  const list=Object.keys(rosterSteps).filter(k=>{
   const [team,by]=rosterSteps[k],v=s[team]+by
   return v>=0&&v<=99
  })
  list.push('quoteA','quoteB')
  if(s.store!==0)list.push('pickA')
  if(s.store!==1)list.push('pickB')
  if(s.a&&s.b&&s.store!==null)list.push('go')
  return list
 },
 input(s,key,value){
  const raw=String(value).trim(),v=Number(raw),actions=[]
  if(key==='cents'){
   if(raw==='')return s.cents!==null?['erase']:[]
   if(!/^\d+(?:\.\d{1,2})?$/.test(raw)||v>1999.99)return null
   let rest=Math.round(v*100)
   if(rest===s.cents)return []
   if(s.cents!==null)actions.push('erase')
   if(!rest)return actions.concat('zero')
   for(const [id,by] of Object.entries(offerSteps)){
    actions.push(...Array(Math.floor(rest/by)).fill(id));rest%=by
   }
  }else{
   if(!['a','b'].includes(key)||!/^\d+$/.test(raw)||v>99)return null
   const diff=v-s[key]
   if(diff<0)return Array(-diff).fill(key==='a'?'minus':'lessB')
   actions.push(...Array(Math.floor(diff/3)).fill(key==='a'?'plus':'addB'),...Array(diff%3).fill(key==='a'?'one':'oneB'))
  }
  return actions
 },
 step(s,id){
  if(id==='go'){
   s.result=orderJudge(s);s.distribution=s.result.parts[0].ok;s.msg=s.result.msg;s.end=s.result.ok?'pass':'fail';return
  }
  if(id in rosterSteps){const [key,n]=rosterSteps[id];s[key]+=n}
  if(id==='quoteA'||id==='quoteB'){s.editing=Number(id==='quoteB');s.cents=s.offers[s.editing]}
  if(id==='zero')s.cents=0
  if(id in offerSteps)s.cents=(s.cents??0)+offerSteps[id]
  if(id==='erase')s.cents=null
  if(id==='save'){s.offers[s.editing]=s.cents;s.cents=null;s.editing=null}
  if(id==='pickA'||id==='pickB')s.store=Number(id==='pickB')
  s.msg=s.editing!==null?'可直接填总价，留空就不报。':order(s).teams[0]+' '+s.a+' 人，'+order(s).teams[1]+' '+s.b+' 人。'+(s.store===null?'整单选一家店。':!s.a||!s.b?'请填两组人数。':'核对后确认整单。')
 },
 classify(s,id){
  if(id in rosterSteps){
   const v=order(s),[k,amount]=rosterSteps[id],target=v.total*v.ratio[k==='a'?0:1]/5
   return grade(Math.abs(s[k]+amount-target)<Math.abs(s[k]-target))
  }
  if(id==='pickA'||id==='pickB'){
   const {total,ratio,budget}=order(s),a=total*ratio[0]/5
   return grade(tariffs(s,a,total-a)[Number(id==='pickB')]<=budget)
  }
  if(id==='save'&&s.cents!==null)return grade(s.cents===tariffs(s,s.a,s.b)[s.editing])
  return []
 },
 potential(s){
  const {total,ratio,budget}=order(s),target=total*ratio[0]/(ratio[0]+ratio[1])
  const dist=Math.abs(s.a-target)+Math.abs(s.b-total+target)
  return .78*Math.max(0,1-dist/total)+.16*Number(tariffs(s,target,total-target)[s.store]<=budget)+.03*Number(s.editing===null)
 },
 problem(int){
  const p=int(2,6),q=p+int(1,3),factor=int(2,9),swap=int(0,1),first=int(0,1)
  return {red:swap?q:p,blue:swap?p:q,factor,first,cut:int(1,4)}
 },
 reading({red,blue,factor,first,cut}){
  const total=(red+blue)*factor
  return {red,blue,total,redA:first===0,cut,moreRed:red>blue,prompt:total+' 人，红蓝比 '+red+'∶'+blue+'。每人一件 10 元背心。甲仅'+'红蓝'[first]+'色、乙仅'+'蓝红'[first]+'色打'+(10-cut)+'折。整单哪家花钱少？'}
 },
 evaluate({red,blue,factor,first,cut},id){
  const pay=[red,blue].map(n=>factor*((red+blue)*1000-n*cut*100))
  return {ok:(pay[first]<pay[1-first])===(id==='A'),feedback:'甲店 '+yuan(pay[first])+'，乙店 '+yuan(pay[1-first])+'。'}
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
