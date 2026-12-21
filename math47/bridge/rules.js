(function(root){
const levels=[
 ['溪谷木桥',4,3,5,'c',3],['海湾快线',8,6,10,'c',12],['雪峰栈道',12,5,13,'c',9],
 ['找回桥墩',12,9,15,'b',6],['定位东岸',15,8,17,'a',12],['直角验收',24,7,25,'c',21]
].map(([title,a,b,c,key,start])=>({title,a,b,c,key,start}))
const fits=(a,b,c)=>a*a+b*b===c*c
function init(i){return {i,legSquares:null,n:i===5?24:levels[i].start,end:'',msg:''}}
const kits=[[7,24,24],[7,24,25],[7,24,26]]
function actions(s){if(s.i===5)return ['kit0','kit1','kit2','build'];return [...(s.n>1?['minus']:[]),...(s.n<30?['plus']:[]),'build']}
function step(s,id,config={}){
 if(s.end||!actions(s).includes(id))return
 if(id.startsWith('kit')){s.n=kits[Number(id[3])][2];return}
 if(id!=='build'){s.n+=id==='plus'?1:-1;return}
 const l=s.i===0&&config.span?{...levels[0],a:config.span}:levels[s.i],{a,b,c}={...l,[l.key]:s.n},sum=a*a+b*b
 s.legSquares=sum
 const ok=fits(a,b,c)
 s.end=ok?'pass':'fail'
 const which={a:'跨度',b:'高差',c:'桥梁'}[l.key]
 s.msg=a+'² + '+b+'² = '+sum+(ok?' = ':sum>c*c?' > ':' < ')+c+'²。'+(ok?'两端严丝合缝，可以通车！':which+(s.n<l[l.key]?'偏小':'偏大')+'，请重新测量。')
}
const fresh=i=>({...init(i),remaining:[-1,3,2,2,1,1][i]})
root.Play={fits,kits,levels,init:fresh,actions,step}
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
const config={span:4}
const labels={minus:'减一',plus:'加一',build:'验收',kit0:'选 24 米',kit1:'选 25 米',kit2:'选 26 米'}
const describe=s=>{const l=P.levels[s.i];return [l.a,l.b,l.c].map((n,i)=>'abc'[i]===l.key?'?':n).join('，')+'。所选长度 '+s.n}
const potential=s=>.94/(1+.35*Math.abs(s.n-P.levels[s.i][P.levels[s.i].key]))
function classify(s,id){
 if(id!=='build')return []
 const trial={...s}
 P.step(trial,id,config)
 return grade(trial.end==='pass')
}
const choices=[{id:'minus',label:'缩短 1 米'},{id:'plus',label:'延长 1 米'}]
function problem(int){
 const [p,q,r]=[[3,4,5],[5,12,13],[8,15,17],[7,24,25],[20,21,29]][int(0,4)]
 const scale=int(1,4),swap=int(0,1)
 return {a:(swap?p:q)*scale,b:(swap?q:p)*scale,n:r*scale+(int(0,1)?1:-1)}
}
function reading(q){
 const {a,b,n}=q,sum=a*a+b*b
 return {...q,sum,square:n*n,largerSquare:sum>n*n?'legs':'deck',prompt:'跨度 '+a+' 米，高差 '+b+' 米，桥面 '+n+' 米。两直角边平方和为 '+sum+'，桥面长度的平方为 '+n*n+'。如何调整桥面？'}
}
function evaluate(q,id){
 const n=q.n+(id==='plus'?1:-1),sum=q.a*q.a+q.b*q.b
 return {ok:P.fits(q.a,q.b,n),feedback:'两直角边平方和 '+sum+'，调整后的桥面长度平方 '+n*n+'。'}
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
