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
// A, B and the plain crates are coefficients of three different monomials.
function combine(a,b,sign){return a.map((x,k)=>x+sign*b[k])}
const order=[
 ['同类合箱',[2,0,0],[3,0,0],1,[[2,5,6,1]],'两批都是 x 箱，箱数相加。'],
 ['回收空箱',[6,0,0],[8,0,0],-1,[[0,2,-4,-2]],'退货超过库存，记成负数。'],
 ['两种标记',[5,2,0],[-2,4,0],1,[[4,2,3],[2,4,6]],'x 和 y 分开统计。'],
 ['整车退货',[7,3,0],[2,-2,0],-1,[[9,5,7],[1,4,5]],'括号前是减号，里面每一项都变号。'],
 ['零散调拨',[2,-3,4],[-4,1,-2],1,[[6,2,-2],[4,-2,-4],[4,6,2]],'没有字母的常数单独装一格。'],
 ['清点欠单',[-2,4,-5],[-5,7,-3],-1,[[-7,-3,3],[11,3,-3],[-8,-2,2]],'卸掉整车，减去负数相当于加上相反数。']
]
const expr=a=>a.map((n,j)=>n?(n>0&&a.slice(0,j).some(Boolean)?'+':'')+((j<2&&abs(n)===1)?(n<0?'−':''):n)+['x','y',''][j]:'').join('')||'0'
const levels=order.map(([title,a,b,sign,opts,h])=>stage(title,expr(a)+(sign>0?' + ':' − ')+'('+expr(b)+')',opts.map((arr,i)=>dial(['分拣 x','分拣 y','散件'][i],arr)),h,{a,b,sign}))
window.Expedition={
 version:'1.3.0',title:'货箱分拣',goal:'合并同类项配平货单',intro:'按字母分区。进货记正，欠货记负。点货位调整净数量，再点上方货单核对装车。红箱表示欠货，3x 表示 3 箱 x。',go:'核对货单',open:'点货箱分拣 x',confirm:'已分拣 5 箱 x',then:'点上方货单核对装车',
 rule:{incoming:3},flip:-3,boundary:'两箱加三箱合为五箱，改成欠三箱后净数为负一。',expr,levels,
 preview(l,v){return v.some(x=>x===0)?'点空货位切换数量，负数表示欠货。':'点货箱换净数，点上方货单核对。'},
 test(l,v,c,i){
  const need=combine(l.a,i?l.b:[c.incoming,0,0],l.sign)
  const wrong=v.findIndex((n,j)=>n!==need[j])
  const diffs=v.map((n,j)=>{
   const d=n-need[j]
   return d===0?'':['x 箱','y 箱','散件'][j]+(d>0?'多 ':'少 ')+abs(d)
  }).filter(Boolean)
  const miss=diffs.length?'净数'+diffs.join('、')+'。'+(l.sign<0?'括号内各项变号。':'按同类项合并。'):'核对各分区的净数。'
  return outcome(wrong<0,need[0],'装车成功，净货 '+expr(v)+'。',miss)
 },
 drill:drill('同区合箱','分区装载',int=>({n:int(1,16),m:int(1,12),a:!!int(0,1),b:!!int(0,1)}),
 q=>({...q,prompt:'两张标签 '+q.n+(q.a?'x':'y')+' 和 '+q.m+(q.b?'x':'y')+'，怎样装车？'}),
 (q,id)=>(q.a===q.b)===(id==='A'),q=>q.a===q.b?'同类项合成 '+(q.m+q.n)+(q.a?'x':'y')+'。':'字母不同，分区记账。')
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
