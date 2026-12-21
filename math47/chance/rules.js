(function(root){
const levels=[
 ['双星派对','rr',[3,1,1],[1,3,1]],
 ['不放回的奖池','rr',[3,2,0],[4,1,0]],
 ['规则大逆转','diff',[2,2,1],[2,2,0]],
 ['同色碰碰车','same',[4,1,0],[3,2,0]],
 ['星星保底','any',[2,3,0],[2,2,1]],
 ['夜场总决赛','diff',[2,2,0],[3,3,1]]
].map(([title,event,A,B])=>({title,event,A,B}))
const names={rr:'两次都是星球',diff:'两次颜色不同',same:'两次颜色相同',any:'至少一次星球'}
function count([r,b,rep],event){
 const n=r+b,total=n*(n-1+rep)
 let good=0
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
 if(!rep&&i===j)continue
 const a=i<r,c=j<r
 if(({rr:a&&c,diff:a!==c,same:a===c,any:a||c})[event])good++
 }
 return {good,total}
}
const init=i=>({i,favourable:null,seed:13841+i*103,n:0,A:0,B:0,pick:'',value:0,lastA:'',lastB:'',end:'',msg:''})
const actions=s=>['A','B',...(s.n<100?['sample']:[]),...(s.pick?['go',...(s.i>1?[...(s.value?['minus']:[]),...(s.value<count(levels[s.i][s.pick],levels[s.i].event).total?['plus']:[])]:[])]:[])]
function rand(s,n){s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return Math.floor(s.seed/4294967296*n)}
function step(s,id,config={}){
 if(s.end||!actions(s).includes(id))return
 const l=levels[s.i]
 if(id==='A'||id==='B'){if(s.pick!==id)s.value=0;s.pick=id;s.msg='';return}
 if(id==='plus'||id==='minus'){s.value+=id==='plus'?1:-1;return}
 if(id==='sample'){
 for(let j=0;j<10;j++)for(const k of ['A','B']){
  const [r,b,rep]=l[k],i=rand(s,r+b),a=i<r
  const c=rand(s,r+b-1+rep)<r-(!rep&&a?1:0)
  s['last'+k]=(a?'★':'●')+' '+(c?'★':'●')
  if(({rr:a&&c,diff:a!==c,same:a===c,any:a||c})[l.event])s[k]++
 }
 s.n+=10;s.msg='样本只供参考。每轮抽两次后恢复原装，试验次数不改变获奖机会。';return
 }
 const selected=arr=>config.starFirst===false?[arr[1],arr[0],arr[2]]:arr
 const a=count(selected(l.A),l.event),b=count(selected(l.B),l.event)
 const best=a.good*b.total>b.good*a.total?'A':'B'
 const target=count(selected(l[s.pick]),l.event)
 s.favourable=target.good
 const ok=s.pick===best&&(s.i<2||s.value===target.good)
 s.end=ok?'pass':'fail'
 const hint={rr:'先算第一颗抽星的方式，再看还剩几颗星。',diff:'分别算先星后蓝和先蓝后星，再相加。',same:'把两星、两蓝两种情况的数量相加。',any:'用全部有序结果数减去两次都蓝的数量。'}[l.event]
 const explain=([r,b,t])=>({rr:r+'×'+(r-1+t),diff:r+'×'+b+' + '+b+'×'+r,same:r+'×'+(r-1+t)+' + '+b+'×'+(b-1+t),any:(r+b)+'×'+(r+b-1+t)+' − '+b+'×'+(b-1+t)})[l.event]
 s.msg=ok?'路线 '+best+' 获胜！A 为 '+a.good+'/'+a.total+'，B 为 '+b.good+'/'+b.total+'。所选路线的有利结果数为 '+explain(l[best])+' = '+target.good+'。':(s.pick!==best?'路线判断有误。':'有利结果数有误。')+hint

}
const fresh=i=>({...init(i),remaining:[-1,3,2,2,1,1][i]})
root.Play={levels,names,init:fresh,actions,step,count}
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
const config={starFirst:true}
const labels={A:'选 A',B:'选 B',sample:'试抽',plus:'加一',minus:'减一',go:'确认'}
const describe=s=>{const l=P.levels[s.i];return P.names[l.event]+'，A '+l.A.join('/')+'，B '+l.B.join('/')+'（星球数/蓝球数/放回标志）。选择 '+s.pick+'，有利数 '+s.value}
function best(s){
 const l=P.levels[s.i],a=P.count(l.A,l.event),b=P.count(l.B,l.event)
 return a.good*b.total>b.good*a.total?['A',a.good]:['B',b.good]
}
function potential(s){
 const [key,n]=best(s)
 return !s.pick?.08:s.pick!==key?.02:s.i<2?.95:.95-.67*Math.abs(n-s.value)/P.count(P.levels[s.i][key],P.levels[s.i].event).total
}
function classify(s,id){
 if(id==='A'||id==='B')return grade(best(s)[0]===id)
 if(id!=='go')return []
 const trial={...s}
 P.step(trial,id,config)
 return grade(trial.end==='pass')
}
const choices=[{id:'A',label:'选奖池 A'},{id:'B',label:'选奖池 B'}]
function problem(int){
 const size=int(5,12),a=int(2,size-2),b=int(a+1,size-1),rep=int(0,1)
 return {size,starsA:int(0,1)?a:b,sum:a+b,rep,star:int(0,1)===1}
}
function reading(q){
 const {size,starsA,sum,rep}=q,starsB=sum-starsA
 return {size,starsA,starsB,rep,star:q.star,moreStars:starsA>starsB?'A':'B',prompt:'每池 '+size+' 颗球，A 有 '+starsA+' 颗星球，B 有 '+starsB+' 颗星球。连续抽两次，'+(rep?'放回':'不放回')+'。两次都是'+(q.star?'星球':'蓝球')+'，哪个奖池概率更高？'}
}
function evaluate(q,id){
 const {size,starsA,sum,rep}=q,starsB=sum-starsA
 const chance=n=>P.count(q.star?[n,size-n,rep]:[size-n,n,rep],'rr')
 const a=chance(starsA),b=chance(starsB)
 return {ok:id===(a.good*b.total>b.good*a.total?'A':'B'),feedback:'比较指定颜色的首抽个数与次抽剩余个数的乘积。'}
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
