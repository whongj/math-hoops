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
// Each seal represents a forward inference with a precondition and a conclusion.
// A counterexample must satisfy exactly the premise of the converse.
const laws={
 '对顶角':['两角对顶','两角相等'],'邻补角':['互为邻补角','两角互补'],'等边对等角':['三边相等','三个角相等'],
 '内角和':['三角形','和为180°'],'垂线性质':['同垂一直线','两线平行'],'平行性质':['两线平行','同位角相等'],
 '矩形定义':['是矩形','平行四边形'],'平行四边形':['平行四边形','对边相等'],
 '矩形性质':['是矩形','四个直角'],'正方形':['是正方形','是矩形'],
 '整倍数':['是4的倍数','是2的倍数'],'偶数定义':['是2的倍数','是偶数']
}
const cases=[
 ['角度证词','两角对顶','两角相等',[['邻补角','对顶角','内角和']],'对顶的两个角都与同一角互补。'],
 ['三边印章','三边相等','三个角相等',[['对顶角','平行性质','等边对等角','邻补角']],'相等的边所对的角相等。'],
 ['平面航线','同垂一直线','同位角相等',[['平行性质','垂线性质','邻补角'],['对顶角','内角和','平行性质']],'同一平面内，两条不同直线垂直于同一直线，则它们平行。'],
 ['装框争议','是矩形','对边相等',[['矩形性质','对顶角','矩形定义'],['矩形定义','平行四边形','平行性质']],'先证明它是平行四边形，再用对边关系。'],
 ['正方形听证','是正方形','四个直角',[['矩形性质','正方形','内角和'],['矩形定义','平行四边形','矩形性质'],['正方形','2×3矩形','三角形']],'反例要有四个直角，却不是正方形。比较矩形相邻两条边的长度。'],
 ['整数终审','是4的倍数','是偶数',[['偶数定义','平行性质','整倍数'],['矩形性质','偶数定义','整倍数'],[8,9,6]],'4 的倍数一定是偶数。找一个不能被 4 整除的偶数推翻逆命题。']
]
const levels=cases.map(([title,given,want,opts,hint])=>stage(title,given+' → '+want+(opts.length>2?'。另驳逆命题':''),opts.map((a,j)=>dial(['首证','续证','反例'][j],a)),hint,{given,want}))
function proof(l,v){
 const trail=[l.given]
 for(const t of v.slice(0,2)){
  const [from,to]=laws[t]
  if(trail.at(-1)!==from)break
  trail.push(to)
 }
 return trail
}
const counter=x=>typeof x==='number'?x%2===0&&x%4!==0:x==='2×3矩形'
window.Expedition={version:'1.6.7',fieldFirst:true,denseLights:true,numberFeedback:true,retryLabels:true,clearReadings:true,reviewBeforeSubmit:true,
 title:'推理法庭',goal:'用证据推出结论',intro:'轻点证据印章，前一步的结论必须能接上下一步。最后两案还要举反例，满足原结论同时不满足原条件。',go:'裁决',
 compactBrief(l){return ['','单步','两步','两步，另驳逆命题'][l.dials.length]},
 open:'点卡片换证',confirm:'选取了对顶角证据',then:'点法槌裁决',rule:{vertical:true},flip:false,boundary:'两角对顶可以应用对顶角相等。若取消对顶条件，仅知相邻则不成立。',levels,proof,laws,counter,
 preview(l,v){
  const chain=proof(l,v)
  if(chain.length===3&&chain.at(-1)!==l.want)return '两步相接，但未推出「'+l.want+'」。点右卡换证。'
  return v.length===1?'卡片上方是条件，下方是结论。':v.length===2?'左卡结论要接右卡条件。':'点右下角改反例，推翻逆命题。'},
 test(l,v,c,i){
  const chain=proof(!i&&!c.vertical?{given:'两角相邻'}:l,v)
  const ok=chain.at(-1)===l.want,extra=v.length<3||counter(v[2])
  return outcome(ok&&extra,chain.length-1,'证据相接，裁决成立。',!ok?(chain.length===1+Math.min(2,v.length)?'证据相接，但未推出「'+l.want+'」。':'第 '+chain.length+' 步缺少前提，证据链断开。'):'反例既要满足结论，又要否定原条件。')
 },
 drill:drill('反例成立','证据无效',int=>({mult:int(2,8),k:int(1,10),odd:!!int(0,1)}),
 q=>({mult:q.mult,value:q.mult*(2*q.k+Number(q.odd)),quotientOdd:q.odd,prompt:'“'+q.mult+' 的倍数都是 '+2*q.mult+' 的倍数”。用 '+q.mult*(2*q.k+Number(q.odd))+' 反驳。'}),
 (q,id)=>(q.mult*(2*q.k+Number(q.odd))%(2*q.mult)!==0)===(id==='A'),q=>'商为 '+(2*q.k+Number(q.odd))+'，'+(q.odd?'奇数':'偶数')+'。')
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
