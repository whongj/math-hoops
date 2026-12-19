;(()=>{
const stockList=[
 {title:'画册开市',item:'画册',prices:[5000,4500],rates:[80,90],need:1,budget:4000},
 {title:'文具补货',item:'彩笔',prices:[2000,2000],rates:[95,80],need:2,budget:3200},
 {title:'货架比价',item:'背包',prices:[10000,8000],rates:[70,80],need:1,budget:7500},
 {title:'小店团购',item:'水杯',prices:[2500,2400],rates:[80,85],need:5,budget:10000},
 {title:'上架定价',item:'画册',prices:[2000,2400],rates:[90,80],need:3,budget:5500,margin:150,sale:90,start:1400},
 {title:'周末特卖',item:'背包',prices:[6000,5500],rates:[85,90],need:4,budget:20000,margin:250,sale:80,start:6000,why:true}
]
const shopConfig={price:5000}
const goods=s=>({...stockList[s.i],prices:s.i?stockList[s.i].prices:[shopConfig.price,4500]})
const money=n=>Number.isSafeInteger(n)?(n/100).toFixed(2).replace(/\.00$/,'')+'元':'—'
const off=r=>r===100?'原价':r/10+'折'
function bill(s){
 const g=goods(s),u=g.prices.map((p,j)=>p*g.rates[j]/100),totals=u.map(n=>n*s.q),spent=totals[s.shop]??null
 const income=g.sale?s.tag*g.sale/100:null,margin=income===null||spent===null?null:income-u[s.shop]
 return {g,u,totals,spent,income,margin}
}
function settle(s){
 const {g,u,totals,spent,income,margin}=bill(s)
 const units=s.q===g.need,within=spent!==null&&spent<=g.budget,best=spent===Math.min(...totals)
 const sale=!g.margin||margin>=g.margin&&margin-100*g.sale/100<g.margin
 const reason=!g.why||s.why===2
 const issue=!units?(s.q<g.need?'货架还缺 '+(g.need-s.q)+' 件。':'多进了 '+(s.q-g.need)+' 件。'):''
 const debt=spent>g.budget?'超支 '+money(spent-g.budget)+'，无法进货。':''
 const problem=issue+debt||(!best?'另一店的整单更便宜。':!sale?margin<g.margin?'折后毛利不够。':'还能把标价调低。':!reason?'再想想两家打折的原价。':'')
 const ok=!problem
 const msg=problem||'原价 '+money(g.prices[s.shop])+'，付 '+g.rates[s.shop]+'%，每件 '+money(u[s.shop])+'。共付 '+money(spent)+'，余 '+money(g.budget-spent)+'。'+(g.sale?'每件毛利 '+money(margin)+'。':'')
 return {ok,msg,input:{shop:s.shop,q:s.q,tag:s.tag,why:s.why,totals,spent,income,margin},parts:[{label:'采购量',ok:units,text:s.q+' 件'},{label:'预算',ok:within,text:money(spent)},{label:'比价',ok:best,text:totals.map(money).join('、')},...(g.sale?[{label:'定价',ok:sale,text:'每件毛利 '+money(margin)}]:[])]}
}
const shopLabels={A:'选甲店',B:'选乙店',more:'多买',less:'少买',raise:'涨一元',cut:'降一元',rate:'折数低',pay:'实付少',go:'结账'}
window.Lesson={
 title:'超市经营家',subtitle:'比价进货，花最少的钱备齐商品',limitLabel:'结账',intro:'用 40 元进 1 本画册。先选乙店看小票，再试甲店，比较实付。',first:'B',
 levels:stockList,config:shopConfig,labels:shopLabels,goods,bill,money,off,judge:settle,
 types:{A:'shop',B:'shop',more:'quantity',less:'quantity',raise:'price',cut:'price',rate:'reason',pay:'reason'},
 initial:i=>({shop:null,compared:false,q:1,tag:stockList[i].start||0,why:0,cost:null}),
 describe(s){const g=goods(s);return money(g.budget)+' 内买 '+g.need+' 件'+g.item+'，花费最低。'},
 badge:s=>s.shop===null?(s.i?'待选店':'先选乙店'):'甲乙'[s.shop]+' × '+s.q,
 actions(s){
  const g=goods(s),a=[]
  if(s.shop!==0)a.push('A')
  if(s.shop!==1)a.push('B')
  if(s.shop===null)return a
  if(s.q<(s.i===1?g.need:g.need+2))a.push('more')
  if(s.q>1)a.push('less')
  if(g.sale){if(s.tag<g.start+1200)a.push('raise');if(s.tag>g.start-200)a.push('cut')}
  if(g.why)a.push('rate','pay')
  return s.i===1&&s.q<g.need?a:a.concat('go')
 },
 step(s,id){
  if(id==='go'){s.result=settle(s);s.msg=s.result.msg;s.cost=bill(s).spent;s.end=s.result.ok?'pass':'fail';return}
  if(id==='A'||id==='B'){
   if(s.shop!==null&&s.shop!==Number(id==='B'))s.compared=true
   s.shop=Number(id==='B')
  }
  if(id==='more'||id==='less')s.q+=id==='more'?1:-1
  if(id==='raise'||id==='cut')s.tag+=id==='raise'?100:-100
  if(id==='rate'||id==='pay')s.why=id==='pay'?2:1
  const {spent,g,margin}=bill(s)
  s.msg='甲乙'[s.shop]+'店付 '+money(spent)+'，'+(spent<=g.budget?'余 '+money(g.budget-spent):'差 '+money(spent-g.budget))+'。'+(g.sale?'每件毛利 '+money(margin):'')
 },
 potential(s){
  const {g,u}=bill(s),cost=Math.min(...u)
  const tag=g.sale?Math.ceil((cost+g.margin)/g.sale)*100:0
  return .12*Number(s.shop!==null)+.18*Number(u[s.shop]===cost)+.3/(1+Math.abs(s.q-g.need))+.28/(1+Math.abs(s.tag-tag)/100)+.1*Number(s.why===2)
 },
 classify(s,id){const t={...s};this.step(t,id);return grade(this.potential(t)>this.potential(s))},
 hints(s){const g=goods(s);return ['看小票，省下的钱和要付的钱一样吗？','两家折扣分别从哪个原价算起？',g.sale?'标价乘售价折率，再减每件进价，和毛利要求比一比。':'原价乘实际支付的百分比，再乘数量。']},
 problem(int){const a=int(1,6)*1000,b=int(1,2)*5,lo=int(6,8)*10;return {a,b,lo,sw:!!int(0,1),high:!!int(0,1)}},
 reading({a,b,lo,sw,high}){const r=sw?[lo,lo+b]:[lo+b,lo];return {a,r1:r[0],r2:r[1],smallerA:sw,high,prompt:'同一商品原价 '+money(a)+'，甲付 '+r[0]+'%，乙付 '+r[1]+'%。哪家'+(high?'花钱多':'更省钱')+'？'}},
 evaluate({a,b,lo,sw,high},id){const prices=[a*lo/100,a*(lo+b)/100];if(!sw)prices.reverse();return {ok:(id==='A')===(high?prices[0]>prices[1]:prices[0]<prices[1]),feedback:'甲 '+money(prices[0])+'，乙 '+money(prices[1])+'。'}}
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
