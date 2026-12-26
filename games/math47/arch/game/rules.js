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
const routes=[
 ['空车试行',6,0,0.25,5,[[6,4,3,2]],'以拱门中心为零。车顶左右两个角的横坐标分别是正负半车宽。'],
 ['设备入场',7,0,1,6,[[4,1,2,3]],'把车高代入拱门公式。两个交点之间就是极限宽度。'],
 ['偏心隧道',8,1,0.5,6,[[3,4,6],[0,2,1]],'将车道中心移到抛物线对称轴，才能获得最大净宽。'],
 ['跨区联运',7,-1,0.25,4.75,[[4,8,6],[0,-1,1]],'先对齐对称轴。左右车角都不高于拱顶曲线才可通行。'],
 ['货运车队',9,2,1,5,[[2,4,6],[0,1,2],[5,9,11]],'h = −x²+4x+5，配方后最高点在 x=2。'],
 ['城市通道',9,1,0.25,5,[[6,10,8],[0,-1,1],[8.75,10,9]],'先确定对称轴和最高点。由车高处的两个根计算净宽。']
]
const levels=routes.map(([title,H,m,a,h,opts,hint],i)=>{
 const formula=i===4?'−x²+4x+5':i===5?'−0.25x²+0.5x+8.75':H+'−'+(a===1?'':a)+(m?'(x'+signed(-m)+')':'x')+'²'
 return stage(title,'拱高 '+formula+'，车高 '+h,opts.map((o,j)=>dial(['车宽','车心 x','最高点高'][j],o)),hint,{H,m,a,h})
})
const height=(l,x)=>l.H-l.a*(x-l.m)**2
function clearance(l,[w,x=l.m]){
 return min(height(l,x-w/2),height(l,x+w/2))-l.h
}
window.Expedition={version:'1.6.3',pressFeedback:true,denseLights:true,fieldFirst:true,numberFeedback:true,retryLabels:true,clearReadings:true,reviewBeforeSubmit:true,
 title:'拱门车队',goal:'让最宽的车通过拱门',intro:'选车时检查车顶两个角，刚好贴住拱门也可通过。后续还要调整车道中心，报告拱门最高点的高度。',go:'车队通行',
 open:'点车身换车宽',confirm:'车宽改为 4',then:'点栏杆让车队通行',rule:{height:6},flip:5,boundary:'车高 5、车宽 4，两个上角恰好贴拱。拱顶降至 5 时便无法通过。',levels,height,
 preview(l,v){return v.length===1?'点车身换车宽，检查两个红点。':'点车身调宽度，点右下角 x 调车道。'},
 test(l,v,c,i){
  const lane=i?l:{...l,H:c.height},space=clearance(lane,v)
  const wide=near(v[0]**2*l.a,4*(lane.H-l.h))
  const peak=v[2]===undefined||v[2]===lane.H
  return outcome(space>=0&&wide&&peak,space,'车队放行，两侧净空都符合要求。',space<0?'车角越过拱线，检查车道或宽度。':!wide?'仍有更宽的车能通过。':'核对抛物线的顶点高度。')
 },
 drill:drill('放行','拦下',int=>({h:int(2,7),w:int(1,4),margin:int(-2,1)}),
 q=>({top:q.h+q.w**2+q.margin,corner:q.h+q.margin,h:q.h,w:q.w,tight:q.margin<0,prompt:'拱高 '+(q.h+q.w**2+q.margin)+'−x²。居中车高 '+q.h+'，半宽 '+q.w+'，能贴线通过吗？'}),
 (q,id)=>(clearance({H:q.h+q.w**2+q.margin,a:1,m:0,h:q.h},[2*q.w])>=0)===(id==='A'),q=>'两侧净空余量 '+q.margin+'。')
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
