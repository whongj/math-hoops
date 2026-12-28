(function(root){
const levels=[
 ['用天平解谜',1,3,0,8,2,'先选 3 克，同时从两边拿走，左盘只剩一个盒子。'],
 ['分装宝盒',3,0,0,12,2,'三只相同盒子一样重。把两盘各分成 3 份。'],
 ['分步开锁',2,4,0,10,3,'先移去多出的砝码，再把两侧等分。'],
 ['两边都有盒子',3,0,1,14,2,'先从两边各拿走相同数量的盒子。'],
 ['暗格中的钥匙',4,6,1,18,3,'左边只留一个盒子，右边只留砝码。'],
 ['最后的机关',5,9,2,30,3,'三步之内，把天平化为 x = 一个数。']
].map(([title,a,b,c,d,limit,tip])=>({title,a,b,c,d,limit,tip}))
function init(i){return {...levels[i],i,n:i===0?2:1,mode:i===1?'divide':i===3?'box':'weight',single:false,used:0,end:'',msg:'',history:[]}}
function actions(s){return ['weight','box','divide','both','left',...(s.mode==='divide'&&s.n===1?[]:['apply']),...(s.n>1?['minus']:[]),...(s.n<12?['plus']:[])]}
function step(s,id,config={}){
 if(s.end||!actions(s).includes(id))return
 s.msg=''
 if(id==='minus'||id==='plus'){s.n+=id==='plus'?1:-1;return}
 if(id==='both'||id==='left'){s.single=id==='left';return}
 if(id!=='apply'){s.mode=id;return}
 if(config.bothPans===false)s.single=true
 const {n,mode,single}=s
 const fail=msg=>{s.msg=msg;s.end='fail'}
 if(mode==='divide'&&(n===1||[s.a,s.b,...(single?[]:[s.c,s.d])].some(v=>v%n)))return fail('本关不能拆开盒子或砝码。份数要大于 1，还要能整除盘上的每一项。')
 const key=mode==='box'?'a':'b',other=mode==='box'?'c':'d'
 if(mode!=='divide'&&(s[key]<n||(!single&&s[other]<n)))return fail('盘里的物品不够。想一想，哪种物品可以从两盘同时拿走？')
 if(mode==='divide'){s.a/=n;s.b/=n;if(!single){s.c/=n;s.d/=n}}
 else{s[key]-=n;if(!single)s[other]-=n}
 s.used++;s.history.push((single?'左盘':'两盘')+(mode==='divide'?' ÷ '+n:' − '+n+(mode==='box'?'x':' g')))
 if(single)return fail('左盘变轻，天平失衡。要保留原来的解，等号两边必须做相同的变换。')
 if(s.a===1&&!s.b&&!s.c){s.end='pass';s.msg='锁已打开！每盒 '+s.d+' 克。代回原式，两边同样重。';return}
 if(s.used>=s.limit)return fail('等式仍成立，但步数用完了。试试一次拿完同类的多余物品。')
 s.msg='天平仍然平衡。'+(s.c?'右边还有盒子。':s.b?'左盘还有砝码。':'接下来要把盒子分开。')
}
const fresh=i=>({...init(i),remaining:[-1,3,3,3,1,1][i]})
root.Play={levels,init:fresh,actions,step}
})(typeof module==='object'?module.exports:window)

;(()=>{
if(typeof window==="undefined")return
const P=window.Play
const campaignScore=s=>s.i+Number(s.end==='pass')
const types={weight:'chooseOperation',box:'chooseOperation',divide:'chooseOperation',both:'choosePan',left:'choosePan',plus:'adjust',minus:'adjust',A:'choose',B:'choose',kit0:'kit',kit1:'kit',kit2:'kit'}
const campaign={
 init:()=>P.init(0),
 status:s=>s.end==='pass'&&s.i===5?'won':s.remaining===0&&s.end==='fail'?'lost':'playing',
 phase:s=>'level-'+(s.i+1),
 progress:s=>(s.i+(s.end==='pass'?.99:s.end?0:potential(s)))/6,
 actions:s=>s.end==='fail'?[move('retry','重试本关')]:s.end?[move('next','下一关')]:P.actions(s).map(id=>move(id,labels[id],types[id])),
 apply(s,{id}){
  if(id==='retry'){Object.assign(s,P.init(s.i),{remaining:s.remaining});return}
  if(id==='next'){Object.assign(s,P.init(s.i+1));return}
  P.step(s,id,config)
  if(s.end==='fail'&&s.remaining>0)s.remaining--
 },
 tags(s,{id}){if(s.end)return [];return classify(s,id)}
}
const config={bothPans:true}
const labels={weight:'砝码',box:'盒子',divide:'等分',left:'只动左盘',both:'两盘一起',plus:'加一',minus:'减一',apply:'执行'}
const describe=s=>s.a+'x+'+s.b+'='+s.c+'x+'+s.d+'，数量 '+s.n+'，操作 '+labels[s.mode]+'，'+labels[s.single?'left':'both']
const target=s=>s.c?['box',s.c]:s.b?['weight',s.b]:['divide',s.a]
function potential(s){
 const [mode,n]=target(s),count=Number(s.c>0)+Number(s.b>0)+Number(s.a-s.c!==1)
 // Each remaining term needs a separate operation. A balanced but
 // stranded puzzle cannot count as progress toward opening this lock.
 if(count>s.limit-s.used)return 0
 const gap=Math.abs(n-s.n)+Number(s.mode!==mode)+Number(s.single)
 return .95-.25*(count-1)-gap/40-.02*s.used
}
function classify(s,id){
 // A single pan cannot preserve equality, and one cannot remove a
 // missing object or divide all integer items by a nonexistent divisor.
 if(id==='left'||id==='both')return grade(id==='both')
 if(id==='weight')return grade(s.b>0&&s.d>0)
 if(id==='box')return grade(s.a>0&&s.c>0)
 if(id==='divide'){
  for(let n=2;n<=s.a;n++)if(!(s.a%n||s.b%n||s.c%n||s.d%n))return grade(true)
  return grade(false)
 }
 if(id!=='apply')return []
 const trial={...s,history:[...s.history]}
 P.step(trial,id,config)
 // A legal operation on both pans preserves the equality even if it
 // uses the last available move. Invalid operations never increment used.
 return grade(!trial.single&&trial.used===s.used+1)
}
const choices=[{id:'weight',label:'两盘移走砝码'},{id:'box',label:'两盘移走盒子'}]
function problem(int){
 const boxes=int(0,1),n=int(1,12),x=int(1,16)
 return {a:1+n*boxes,b:n*(1-boxes),c:n*boxes,d:x+n*(1-boxes),n}
}
function reading(q){
 const {a,b,c,d,n}=q
 return {...q,boxesOnRight:c>0,prompt:a+'x + '+b+' = '+c+'x + '+d+'。两盘同时移走 '+n+' 个相同物品，一步留下 x = 常数，应该移走什么？'}
}
function evaluate(q,id){
 const trial={...P.init(0),...q,mode:id,limit:1}
 P.step(trial,'apply')
 return {ok:trial.end==='pass',feedback:trial.msg}
}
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
