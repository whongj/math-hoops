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
const floors=[
 ['搬运上楼',180,60,0,1,5,[[2,3,4,5]],'每人按 60 千克算。选能送走的最大人数。'],
 ['预留空间',500,70,80,2,8,[[4,7,5,6]],'先扣下 80 千克器材，再分配乘客。'],
 ['双重限制',520,65,65,3,6,[[7,4,6,5],[3,4,2]],'每次至少送 3 人，最多 6 人。标出下界。'],
 ['小队接送',560,80,80,4,7,[[5,7,6],[3,5,4]],'人数和载重都有上界，取较小值。'],
 ['余量倒推',560,70,105,3,8,[[5,7,6],['≥','≤']],'负数作除数时要换方向。余量要非负。'],
 ['紧急轮班',630,75,120,5,7,[[7,5,6],[4,6,5],['≥','≤']],'先还原不等号，再核对最少和最多人数。']
]
const levels=floors.map(([title,capacity,kg,gear,least,seats,opts,hint],i)=>stage(title,
 (capacity-gear)+' 千克可载，每人 '+kg+'。限 '+least+' 到 '+seats+' 人'+(i>=4?'，−'+kg+'x ≥ −'+(capacity-gear)+'':''),
 opts.map((a,j)=>dial(!j?'载客':typeof a[0]==='string'?'除后符号':'下界',a,typeof a[0]==='string'?'':'人')),hint,{capacity,kg,gear,least,seats}))
const full=(l,n,c)=>c-l.gear-l.kg*n
window.Expedition={
 version:'1.5.1',numberFeedback:true,title:'升降梯',goal:'不超重，多载人',intro:'点轿厢换人数，点两侧金色梯门出发。载重和限员都不能超，人数要尽可能多。后面还需设置人数下界和除法后的不等号。',
 go:'关门上升',open:'点轿厢调整人数',confirm:'电梯内有 3 人',then:'点金色梯门关门上升',rule:{capacity:180},flip:179,boundary:'3 人共 180 千克，减少 1 千克载重就超限。',levels,
 warning(l,[n,second,third]){
  const extra=n*l.kg+l.gear-l.capacity
  if(extra>0)return '超重 '+extra+' 千克，请减少人数再关门。'
  if(n>l.seats)return '超出限员 '+(n-l.seats)+' 人，请先减少人数。'
  if(n<l.seats&&-extra>=l.kg)return '还可载人，尽量多送且不超重。'
  if(typeof second==='number'&&second!==l.least)return '核对人数下界。'
  if(typeof (third??second)==='string'&&(third??second)!=='≤')return '核对除法后的不等号。'
  return ''
 },
 preview(l,v){return v[0]+' 人共 '+(v[0]*l.kg)+' 千克。'},
 test(l,v,c,i){
  const kg=i?l.capacity:c.capacity,n=v[0],rem=full(l,n,kg)
  const okRange=n>=l.least&&n<=l.seats&&rem>=0
  const best=n===l.seats||rem<l.kg,lo=typeof v[1]!=='number'||v[1]===l.least,sign=i<4||v.at(-1)==='≤'
  const ceiling=(kg-l.gear)/l.kg,spare=min(l.seats,floor(ceiling))-n
  const pass=(i>=4?'x ≤ '+fmt(ceiling)+'，最多可乘 '+n+' 人。':'已运送 '+n+' 人。')+'余量 '+rem+' 千克。'
  const miss=rem<0?'超重 '+(-rem)+' 千克。':n>l.seats?'超出限员 '+(n-l.seats)+' 人。':n<l.least?'少于最低人数。':!best?'还能多送 '+spare+' 人。':!lo?'下界不符合最小人数。':'负数作除数，方向要变。'
  return outcome(okRange&&best&&lo&&sign,rem,pass,miss)
 },
 drill:drill('保留方向','反转方向',int=>({k:(int(0,1)?-1:1)*int(2,90),n:int(2,12)}),
 q=>({...q,negative:q.k<0,prompt:q.k+'x ≥ '+q.k*q.n+'，两边同除以 '+q.k+' 后怎样处理不等号？'}),
 (q,id)=>(q.k*(q.n+1)>=q.k*q.n)===(id==='A'),q=>'解得 x '+(q.k<0?'≤':'≥')+' '+q.n+'。')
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
