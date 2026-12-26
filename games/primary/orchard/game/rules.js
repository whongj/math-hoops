;(()=>{
const configFruit={apples:8}
const fruitLevels=[
 {title:'第一车鲜果',a:8,b:12,n:3},
 {title:'错放的苹果',a:10,b:15,n:5,skew:true},
 {title:'梨也要分完',a:12,b:18,n:4},
 {title:'两种装法',a:8,b:24,n:4,compare:true},
 {title:'预订果篮',a:27,b:18,n:6,predict:true},
 {title:'集市大订单',a:36,b:48,n:7,predict:true,reason:true}
]
const gcd=(a,b)=>b?gcd(b,a%b):a
const inventory=s=>[s.i?fruitLevels[s.i].a:configFruit.apples,fruitLevels[s.i].b]
function splitFruit(s){
 const [a,b]=inventory(s), x=Math.floor(a/s.n),y=Math.floor(b/s.n)
 const baskets=Array.from({length:s.n},(_,i)=>[x+(i===0?s.shift:i===1?-s.shift:0),y])
 const rest=[a-s.n*x,b-s.n*y]
 const equal=baskets.every(([u,v])=>u===x&&v===y)
 const clean=equal&&rest.every(v=>v===0)
 return {a,b,baskets,x,y,rest,clean,equal,best:gcd(a,b)}
}
function fruitJudge(s){
 const l=fruitLevels[s.i],{a,b,x,y,rest,clean,equal,best}=splitFruit(s)
 let issue=!s.packed?'先动手分装一遍。':!equal?'前两篮的苹果数量不同。':!clean?'还剩苹果 '+rest[0]+' 个、梨 '+rest[1]+' 个。':s.n!==best?'都分完了！还能多装几篮。':l.compare&&!s.trials.some(n=>n!==s.n)?'再试一种能分完的装法，比较篮数。':l.reason&&s.why!==2?'最多的理由还要同时考虑两种水果。':''
 const msg=issue||s.n+' 篮，每篮 '+x+' 个苹果、'+y+' 个梨。能同时整除 '+a+' 和 '+b+' 的最大数是 '+best+'，叫最大公因数。'
 return {ok:!issue,msg,input:{a,b,baskets:splitFruit(s).baskets,rest,prediction:s.pred,why:s.why,trials:s.trials},parts:[{label:'相同且分完',ok:clean,text:'余 '+rest.join('、')},{label:'篮数最多',ok:clean&&s.n===best,text:s.n+' 篮'}]}
}
const fruitLabels={minus:'少一篮',plus:'多一篮',pack:'分装',fix:'挪苹果',guess:'记下预测',why1:'只看苹果',why2:'两种都看',go:'交货'}
window.Lesson={
 title:'丰收果园',limitLabel:'交货',subtitle:'把水果分成最多的相同果篮',intro:'8 个苹果和 12 个梨都要用完。先点「分装」，看还剩多少，再调篮数。',first:'pack',
 levels:fruitLevels,config:configFruit,labels:fruitLabels,split:splitFruit,judge:fruitJudge,
 badge:s=>['why1','why2'].includes(s.action)?fruitLabels[s.action]:s.n+' 篮',
 initial:i=>({n:fruitLevels[i].n,packed:false,shift:0,trials:[],pred:0,why:0,left:null}),
 describe:s=>inventory(s).join(' 个苹果，')+' 个梨。每篮一样，全部分完，篮数最多。',
 actions(s){
  const l=fruitLevels[s.i],list=[]
  if(!s.packed&&(!l.predict||s.pred))list.push('pack')
  if(!l.skew&&(!l.compare||s.packed)){
   if(s.n>2)list.push('minus')
   if(s.n<Math.min(...inventory(s)))list.push('plus')
  }
  if(l.skew&&s.packed)list.push('fix')
  if(l.predict&&!s.pred)list.push('guess')
  if(l.reason)list.push('why1','why2')
  if(s.packed)list.push('go')
  return list
 },
 step(s,id){
  const l=fruitLevels[s.i]
  if(id==='go'){
   s.result=fruitJudge(s);s.msg=s.result.msg;s.end=s.result.ok?'pass':'fail';s.left=splitFruit(s).rest[0];return
  }
  if(id==='guess'){s.pred=s.n;s.msg='已预订 '+s.n+' 篮，再分装验证。';return}
  if(id.startsWith('why')){s.why=+id.slice(-1);s.msg='已选「'+fruitLabels[id]+'」。';return}
  if(id==='plus'||id==='minus')s.n+=id==='plus'?1:-1
  if(id==='pack'){s.packed=true;s.shift=l.skew?1:0}
  if(id==='fix')s.shift=1-s.shift
  if(!s.packed){s.msg='准备 '+s.n+' 篮。';return}
  const {rest,equal,clean,x,y,best}=splitFruit(s)
  if(clean&&!s.trials.includes(s.n))s.trials=s.trials.concat(s.n)
  if(!equal)s.msg='前两篮装得不一样。'
  else if(!clean)s.msg='每篮 '+x+' 个苹果、'+y+' 个梨。还剩 '+rest[0]+' 个苹果、'+rest[1]+' 个梨。'
  else if(s.n!==best)s.msg='正好分完，还能多分。'
  else if(l.reason&&!s.why)s.msg='全部装好，先选理由再交货。'
  else s.msg='全部装好，试试交货。'
 },
 // Assess the decision against the same maximum, including moving away from a feasible split.
 classify(s,id){
  const f=splitFruit(s)
  if(id==='plus'||id==='minus')return grade(id==='plus'?s.n<f.best:s.n>f.best)
  if(id==='fix')return grade(!f.equal)
  if(id.startsWith('why'))return grade(id==='why2')
  return []
 },
 potential(s){
  const l=fruitLevels[s.i],f=splitFruit(s)
  return .25*(1-Math.abs(s.n-f.best)/f.a)+.14*Number(s.packed)+.09*Number(f.equal)+.24*Number(l.compare&&s.trials.some(n=>n!==f.best))+.1*Number(!!s.pred)+.13*Number(s.why===2)
 },
 hints(s){
  const f=splitFruit(s)
  return ['看看剩下的苹果和梨，也比一比前两篮。','剩下的水果够每篮再放一个吗？试着改篮数。','分别列出 '+f.a+' 和 '+f.b+' 能分尽的篮数，找两列里共同的最大数。']
 },
 problem(int){
  const n=2,a=2*int(2,32),b=10*int(1,8)+int(1,4)
  return {n,a,b}
 },
 reading({n,a,b}){return {n,a,b,ones:String(b%10),prompt:a+' 个苹果和 '+b+' 个梨分到两篮，能每篮相同又全分完吗？甲：能，乙：不能。'}},
 evaluate({n,a,b},id){return {ok:(!(a%n||b%n))===(id==='A'),feedback:'看两种水果的个位，是不是都能被 2 整除。'}}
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
