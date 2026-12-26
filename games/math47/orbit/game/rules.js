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
const dials=[
 ['拨动星针',[2,1],[-1,2],[0,0],90,[[0,90,180,-90]],'正角逆时针。绕原点逆时针转 90°，横纵坐标交换，新的横坐标变号。'],
 ['对径双星',[-1,3],[1,-3],[0,0],180,[[-90,90,180,0]],'中心对称就是旋转半周。原点是两个对应点的中点。'],
 ['移动轮轴',[3,1],[0,2],[1,0],90,[[0,90,-90],[0,2,1]],'先减中心坐标，旋转后把中心坐标加回来。轴在横轴上。'],
 ['逆转天轮',[-2,1],[2,3],[1,0],-90,[[90,180,-90],[-1,1,0]],'负角向顺时针转。对比两支星针的方向。'],
 ['双轴调心',[-1,-2],[3,4],[1,1],180,[[90,180,-90],[0,-1,1],[0,1,-1]],'对应点若正好相差半周，取它们的中点作轴心。'],
 ['星图还原',[1,-1],[-4,0],[-1,2],-90,[[180,90,-90],[0,-1,1],[0,1,2]],'先看副针相对主针的方向。轴心距每一对对应点等远。']
]
function spin([x,y],deg,[a,b]){
 const c=round(Math.cos(deg*Math.PI/180)),s=round(Math.sin(deg*Math.PI/180))
 return [a+(x-a)*c-(y-b)*s,b+(x-a)*s+(y-b)*c]
}
const levels=dials.map(([title,p,target,centre,deg,opts,hint],i)=>{
 const next=[p[0]+1,p[1]],second=spin(next,deg,centre)
 return stage(title,'('+p+') → ('+target+')'+(i<2?'，绕原点':i<4?'，轴心 y=0':'，副针到 ('+second+')'),opts.map((a,j)=>dial(['旋转','轴心 x','轴心 y'][j],a,!j?'°':'')),hint,{p,target,next,second})
})
const pointers=(l,[d,x=0,y=0])=>[spin(l.p,d,[x,y]),spin(l.next,d,[x,y])]
window.Expedition={version:'1.6.4',pressLayer:true,touchCue:true,pressFeedback:true,denseLights:true,fieldFirst:true,numberFeedback:true,retryLabels:true,clearReadings:true,reviewBeforeSubmit:true,
 title:'齿轮星盘',goal:'转动双针，重合两颗目标星',intro:'选角度和轴心。正角逆时针，负角顺时针。大星对大针，小星对副针。两针到轴心的距离都不能变。',go:'锁紧齿轮',
 open:'点星针旋转',confirm:'星针逆时针转了 90°',then:'点挂锁锁紧齿轮',rule:{starX:-1},flip:0,boundary:'绕原点将 (2,1) 逆转 90° 抵达 (−1,2)。目标横移至 0 后无法重合。',levels,pointers,
 preview(l,v){return v.length===1?'点星针转动，对齐双星后点锁。':'点星针转动，点齿轮移动轴心。'},
 test(l,v,c,i){
  const [[x,y],[u,w]]=pointers(l,v)
  const delta=abs(x-(i?l.target[0]:c.starX))+abs(y-l.target[1]),other=u===l.second[0]&&w===l.second[1]
  return outcome(!delta&&other,delta,'双星归位，轨道半径不变。',delta?'主针到了 ('+[x,y]+')，检查旋转方向和轴心。':'副针方向不同，调整旋转角。')
 },
 drill:drill('横坐标取反','纵坐标取反',int=>({x:int(1,8),y:int(1,8),ccw:!!int(0,1)}),
 q=>({...q,prompt:'('+[q.x,q.y]+') 绕原点'+(q.ccw?'逆':'顺')+'时针 90°，交换坐标后还需要怎样变换？'}),
 (q,id)=>spin([q.x,q.y],q.ccw?90:-90,[0,0])[0]===(id==='A'?-q.y:q.y),q=>'新坐标为 ('+spin([q.x,q.y],q.ccw?90:-90,[0,0])+')。')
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
