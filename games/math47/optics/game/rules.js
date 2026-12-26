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
// Bearings are measured from the east ray. A flat mirror oriented at m
// reflects an incident direction a to 2m - a, modulo a full turn.
const norm=a=>((a%360)+360)%360
const ray=(incoming,m)=>norm(2*m-incoming)
const tasks=[
 ['折向高塔',0,90,4,[[30,45,60]],'镜面方向平分来光的行进方向与出光方向所夹的角。'],
 ['透明穹顶',20,100,6,[[40,50,65,60]],'两条方向线与镜面夹角相等。'],
 ['灯带接线',10,70,5,[[30,40,60],[7,4,5]],'调好镜面，再给定光段长度。'],
 ['暗房复位',-30,90,8,[[45,20,30],[6,8,10]],'用带符号的方向计算夹角。'],
 ['潜望镜',30,10,6,[[20,40,50],[30,45,60]],'先算第一次出光方向，再把它作为下一面镜的入光方向。'],
 ['双镜接力',10,50,7,[[25,40,20],[15,60,50],[5,8,7]],'两次反射后方向变化等于两面镜方向差的两倍。']
]
const levels=tasks.map(([title,a,b,len,options,hint],i)=>stage(title,'入射 '+a+'°，目标出射 '+b+'°，末段应为 '+len+' 米',options.map((o,j)=>{
 const length=j===(i>=4?2:1)
 return dial(length?'末段':j===0?'转镜':'次镜',o,length?'米':'°')
}),hint,{a,b,len,double:i>=4}))
function shoot(l,v,incoming){
 const first=ray(incoming,v[0])
 return {first,out:l.double?ray(first,v[1]):first,reach:v[l.double?2:1]??l.len}
}
window.Expedition={
 version:'1.6.3',denseLights:true,numberFeedback:true,retryLabels:true,clearReadings:true,title:'光路修复',goal:'让光点停在接收器圆心',intro:'向右为 0°，逆时针为正。点镜面转动，光点停在金圈中心后点光源通电。第三关起可调光段。第五关起，主镜带动次镜和金圈一起移动。出光方向变化量等于次镜与主镜角度差的两倍。',go:'接通光路',
 compactBrief(l){return '入射 '+l.a+'°，目标 '+l.b+'°，需长 '+l.len+'\u00a0米'},
 open:'点镜面转动',confirm:'镜面转到 45°',then:'点金色光源接通光路',rule:{incoming:0},flip:10,boundary:'镜面 45° 时水平光向上反射。入射方向增加 10° 则反射方向变成 80°。',levels,shoot,
 warning(l,v){
  if(l===levels[0])return ''
  const {out,reach}=shoot(l,v,l.a)
  if(out!==l.b)return '还没对准圆心，转动镜面。'
  return reach!==l.len?'调整末段，停在圆心。':'点金色光源通电。'
 },
 preview(l,v){
  const {first,out,reach}=shoot(l,v,l.a)
  if(out===l.b)return reach===l.len?'光点已停在金圈中心。':reach<l.len?'方向已对，末段还不够长。':'方向已对，光点越过了圆心。'
  if(l.double){
   const available=l.dials[1][1].some(m=>ray(first,m)===l.b)
   return '首段 '+first+'°。'+(available?'点次镜调整。':'次镜范围不够，先转主镜。')
  }
  return '点镜面调方向，金圈是接收器。'
 },
 test(l,v,c,i){
  const {out,reach}=shoot(l,v,i?l.a:c.incoming)
  return outcome(out===l.b&&reach===l.len,out,'接通！出射方向 '+out+'°。',out!==l.b?'出光方向 '+out+'°，未对准。':reach<l.len?'光段太短。':'光点越过圆心 '+(reach-l.len)+' 米。')
 },
 drill:drill('镜面增角','镜面减角',int=>({start:int(0,50),m:int(28,62),change:int(1,8)*(int(0,1)?1:-1)}),
 q=>({...q,positive:q.change>0,prompt:'入光固定在 '+q.start+'°，镜面为 '+q.m+'°。出光方向要变 '+signed(2*q.change)+'°，镜面怎样转？'}),
 (q,id)=>ray(q.start,q.m+(id==='A'?1:-1)*abs(q.change))===ray(q.start,q.m+q.change),q=>'镜面转 '+signed(q.change)+'°，出光方向改变两倍。')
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
