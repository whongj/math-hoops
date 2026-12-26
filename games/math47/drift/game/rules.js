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
const targets=[
 ['滑进卡槽',1,2,4,0,[[0,4,2,6]],'沿一条横线数格，所有顶点一起向右。'],
 ['倒车入库',9,3,-6,0,[[0,-3,-5,-6]],'横向为负表示向左。数起点到对应角的格数。'],
 ['抬高底板',1,1,5,3,[[0,6,5],[0,3,2]],'对齐两个左下角，再检查上边的缺口。'],
 ['下沉台阶',8,5,-4,-3,[[-3,-4,-5],[-2,-4,-3]],'向左和向下都用负数。'],
 ['铆钉错位',2,4,6,-3,[[4,5,6],[-2,-3,-4],[1,0,-1]],'铆钉也要平移一样多。额外偏移会拉歪上边。'],
 ['嵌合验收',9,1,-7,4,[[-6,-8,-7],[5,3,4],[-1,1,0]],'不允许旋转或变形。每个点的平移向量都必须相同。']
]
const levels=targets.map(([title,x,y,dx,dy,opts,hint])=>stage(title,'角点 ('+x+','+y+') → ('+(x+dx)+','+(y+dy)+')，右上为正',opts.map((a,j)=>dial(['横移','竖移','钉偏移'][j],a,'格')),hint,{x,y,dx,dy}))
const tile=[[0,0],[3,0],[3,1],[1,1],[1,2],[0,2]]
const placed=(l,[dx,dy=0,extra=0])=>tile.map(([x,y],j)=>[x+l.x+dx+(j===4?extra:0),y+l.y+dy])
const same=(a,b)=>a.every(([x,y],j)=>x===b[j][0]&&y===b[j][1])
window.Expedition={
 version:'1.6.0',numberFeedback:true,retryLabels:true,title:'漂移拼板',goal:'把拼板嵌入金色槽',intro:'点拼板横移。第三关起点右下角竖移。检查铆钉，保证每个角移动的方向和距离都一样。点右侧手柄压合。',go:'压入卡槽',
 open:'点青色拼板横移',confirm:'拼板向右平移 4 格',then:'点右侧手柄压入卡槽',rule:{offset:4},flip:5,boundary:'向右 4 格刚好对齐。槽口改到右侧 5 格则差一格。',
 warning(l,v){
  if(l===levels[0]&&v[0]===0)return ''
  return same(placed(l,v),placed(l,[l.dx,l.dy]))?'点右侧手柄压入卡槽':'尚未入槽，核对六个角。'
 },
 levels,placed,test(l,v,c,i){
  const points=placed(l,v),slot=placed(l,[i?l.dx:c.offset,l.dy]),ok=same(points,slot)
  const miss=points.filter(([x,y],j)=>x!==slot[j][0]||y!==slot[j][1]).length
  return outcome(ok,miss,'六个角都已对齐。',points[0][0]!==slot[0][0]?'角点横坐标未对齐。':points[0][1]!==slot[0][1]?'还要上下调整。':'铆钉额外移动，拼板变了形。')
 },
 drill:drill('一起平移','重新校正',int=>({x:int(-7,8),y:int(-5,5),k:int(0,1)*2-1,fix:int(0,1)}),
 q=>({x:q.x,y:q.y,dx:q.fix?q.k:0,extendsRight:q.fix*q.k>0,extendsLeft:q.fix*q.k<0,prompt:'底角移动 ('+q.x+','+q.y+')，顶角移动 ('+(q.x+q.fix*q.k)+','+q.y+')。能平移到位吗？'}),
 (q,id)=>same(placed({x:0,y:0},[q.x,q.y]),placed({x:0,y:0},[q.x,q.y,q.fix*q.k]))===(id==='A'),q=>'两个角的横移量相差 '+q.fix+' 格。')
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
