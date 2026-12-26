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
// Display a polynomial in descending powers. Coefficients are signed integers.
function polyText(values){
 const chunks=[]
 values.forEach((n,j)=>{
  if(!n)return
  const power=values.length-j-1
  chunks.push((n<0?'−':chunks.length?'+':'')+(abs(n)===1&&power?'':abs(n))+['','x','x²','x³'][power])
 })
 return chunks.join('')||'0'
}
// A rectangular order may be split into k repeated strips. Each strip has
// sides ax+b and cx+d, so x stays symbolic when the tiles are checked.
const pieces={
 'x':[1,0],'2x':[2,0],'3x':[3,0],'x+1':[1,1],'x+2':[1,2],'x+3':[1,3],'x+4':[1,4],
 'x−1':[1,-1],'x−2':[1,-2],'x−3':[1,-3],'x−4':[1,-4],'2x+1':[2,1],'2x−1':[2,-1]
}
const floors=[
 ['走廊铺面','x',1,[1,4,0],[['x+2','x+4','x−4','x']],'提取公因式 x 后，看另一边还剩什么。'],
 ['双拼花砖','2x',1,[2,-6,0],[['x+3','x−1','x−3','3x']],'面积的两项都除以固定边长 2x。'],
 ['回字边框',null,1,[1,0,-9],[['x+1','x+3','x+4'],['x−4','x−2','x−3']],'平方差等于和与差的积。'],
 ['方形拼花',null,1,[1,-4,4],[['x+2','x−1','x−2'],['x−4','x−2','x+2']],'常数是 4，一次项是负数。试着做成正方形。'],
 ['并排长廊',null,null,[2,0,-8],[['x+1','x+2','x+4'],['x−4','x−1','x−2'],[1,2,3]],'先拆成相同的两条，再逐条分解平方差。'],
 ['大堂复原',null,null,[12,0,-3],[['x+1','x+3','2x+1'],['x−1','2x−1','x−3'],[2,1,3]],'先提公因数 3。4x² 是 2x 的平方。']
]
const levels=floors.map(([title,edge,k,want,opts,hint])=>stage(title,polyText(want)+(edge?'，固定边 '+edge:'，'+(k?'单条':'并排整条'))+'。x > 4',opts.map((a,j)=>dial(['竖边尺','横边尺','条数'][j],a)),hint,{edge,k,want}))
function layout(l,[u,v=l.edge,k=l.k]){
 const [a,b]=pieces[u],[c,d]=pieces[v]
 return {u,v,k,a,b,c,d,poly:[k*a*c,k*(a*d+b*c),k*b*d]}
}
window.Expedition={version:'1.6.11',holdPress:true,pressLayer:true,touchCue:true,pressFeedback:true,fieldFirst:true,denseLights:true,numberFeedback:true,retryLabels:true,clearReadings:true,reviewBeforeSubmit:true,
 title:'地砖拼图',goal:'还原边长铺满地面',intro:'地面面积写成了整式。选择边长和并排条数，让每一种尺寸都能铺满。地砖图用 x = 5 试排。',go:'铺好地砖',
 open:'点地砖换竖边尺',confirm:'竖边尺换成 x+4',then:'点右侧泥铲铺好地砖',rule:{coefficient:4},flip:3,boundary:'固定边 x 乘 x+4 还原 x²+4x，订单改为 x²+3x 时多铺一列。',levels,layout,polyText,
 preview(l,v){return '点地砖调竖边，点泥铲铺砖。试排取 x = 5，订单须对所有 x > 4 成立。'},
 test(l,v,c,i){
  const {poly,k,u,v:side}=layout(l,v),goal=[...l.want]
  if(!i)goal[1]=c.coefficient
  const ok=poly.every((n,j)=>n===goal[j])
  return outcome(ok,poly[1]-goal[1],(k===1?'':k)+'('+u+')('+side+') 恰好铺满。',poly[0]!==goal[0]?'条数或二次项系数不合。':poly[2]!==goal[2]?'边长的常数项乘积不合。':'铺出 '+polyText(poly)+'，检查一次项。')
 },
 drill:drill('一加一减','两边同号',int=>({n:int(1,9),difference:!!int(0,1),minus:!!int(0,1)}),
 q=>({n:q.n,difference:q.difference,linear:q.difference?0:(q.minus?-2:2)*q.n,prompt:'将 '+polyText([1,q.difference?0:(q.minus?-2:2)*q.n,q.n*q.n*(q.difference?-1:1)])+' 分解，两个常数项的符号怎么选？'}),
 (q,id)=>(id==='A')===q.difference,q=>'常数项为 '+(q.difference?-1:1)*q.n*q.n+'。')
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
