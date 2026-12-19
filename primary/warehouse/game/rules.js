;(()=>{
const rooms=[
 {title:'合上箱盖',size:[3,4,2],piece:[4,3,2],target:1},
 {title:'上下两层',size:[3,2,2],piece:[3,2,1],target:2},
 {title:'转角货位',size:[2,4,1],piece:[2,1,1],target:4},
 {title:'薄箱陷阱',size:[6,8,1],other:[4,3,4],piece:[4,3,2],target:2},
 {title:'预报容量',size:[4,2,2],piece:[2,2,1],target:4,predict:true},
 {title:'双仓调度',size:[8,6,1],other:[4,6,2],piece:[3,2,2],target:4,predict:true,reason:true}
]
const measure={height:2}
const volume=v=>v.reduce((x,y)=>x*y,1)
const room=s=>s.other?rooms[s.i].other:s.i?rooms[s.i].size:[3,4,measure.height]
const shape=s=>rooms[s.i].piece
const orient=([a,b,c])=>[...[ [a,b,c],[b,a,c],[a,c,b],[c,a,b],[b,c,a],[c,b,a] ].reduce((m,v)=>m.set(v.join(),v),new Map()).values()]
const block=s=>({at:[s.x,s.y,s.z],size:orient(shape(s))[s.r]})
const inside=(v,b)=>b.at.every((n,i)=>Number.isInteger(n)&&n>=0&&n+b.size[i]<=v[i])
const overlap=(a,b)=>a.at.every((n,i)=>n<b.at[i]+b.size[i]&&b.at[i]<n+a.size[i])
const collision=(s,b=block(s))=>s.cargo.findIndex(c=>overlap(c,b))
function issue(s,b=block(s)){
 const v=room(s)
 if(!inside(v,b)){
  const i=v.findIndex((n,j)=>b.at[j]+b.size[j]>n)
  return '沿'+'长宽高'[i]+'超出 '+(b.at[i]+b.size[i]-v[i])+' 格。试试转向或换位置。'
 }
 const k=collision(s,b)
 if(k>=0)return '和第 '+(k+1)+' 块重叠了，换个位置。'
 if(b.at[2]){
  for(let x=b.at[0];x<b.at[0]+b.size[0];x++)for(let y=b.at[1];y<b.at[1]+b.size[1];y++)
   if(!s.cargo.some(c=>c.at[2]+c.size[2]===b.at[2]&&[x,y].every((n,i)=>c.at[i]<=n&&c.at[i]+c.size[i]>n)))return '底下还有空位，先铺好下层。'
 }
 return ''
}
function boxJudge(s){
 const l=rooms[s.i],v=room(s),n=s.cargo.length
 const legal=s.cargo.every((c,j)=>orient(l.piece).some(a=>a.join()===c.size.join())&&!issue({...s,cargo:s.cargo.slice(0,j)},c))
 const fit=legal&&n===l.target
 const err=!legal?'箱中有积木越界或重叠。':!fit?n?'只装了 '+n+' 块，目标 '+l.target+' 块。'+(s.i===1?(s.z?'上层还空着，记得点放下。':'升到上一层再放一块。'):'检查空位，再放下积木。'):issue(s)||'箱子还是空的，记得点放下。':l.reason&&s.reason!==2?'想想同体积的箱子，哪条边可能挡住积木？':''
 const msg=err||'装下 '+n+' 块，共 '+volume(l.piece)*n+' 立方厘米。'+(s.pred?'预测 '+s.pred+' 块。':'')+'体积够，还要每条边都放得下。'
 return {ok:!err,msg,input:{v,cargo:s.cargo,pred:s.pred,reason:s.reason},parts:[{label:'摆放',ok:fit,text:n+' 块'},...(s.pred?[{label:'预测',ok:s.pred===l.target,text:s.pred+' 块'}]:[])]}
}
const actionsBox={x:'沿长',y:'沿宽',z:'升层',rotate:'旋转',put:'放下',remove:'取出',swap:'换箱',more:'加一',less:'减一',guess:'锁定预测',size:'只看体积',edge:'还看边长',go:'封箱'}
const validAngle=s=>orient(shape(s)).some(d=>d.every((n,i)=>n<=room(s)[i]))
function distance(s){
 const v=room(s),d=shape(s),r=orient(d)
 if(!validAngle(s))return 100
 let min=90
 for(let j=0;j<r.length;j++){
  const dim=r[j];if(v.some((len,i)=>len%dim[i]))continue
  const turn=(j-s.r+r.length)%r.length
  for(let z=0;z<=v[2]-dim[2];z++)for(let y=0;y<=v[1]-dim[1];y++)for(let x=0;x<=v[0]-dim[0];x++){
   const at=[x,y,z]
   if(issue(s,{at,size:dim}))continue
   min=Math.min(min,turn+at.reduce((a,n,i)=>a+(n-s['xyz'[i]]+v[i])%v[i],0))
  }
 }
 return min
}
const geometry=new Map()
function stepsLeft(s){
 const key=[s.i,s.other,s.r,s.x,s.y,s.z,JSON.stringify(s.cargo)].join('|')
 if(!geometry.has(key)){if(geometry.size>3000)geometry.clear();geometry.set(key,distance(s))}
 return geometry.get(key)
}
function moveBox(s,id){
 const l=rooms[s.i],v=room(s),j='xyz'.indexOf(id)
 if(j>=0){s[id]=(s[id]+1)%v[j];s.msg='位置 '+[s.x,s.y,s.z].join('、')+'。'+issue(s)}
 if(id==='rotate'){s.r=(s.r+1)%orient(shape(s)).length;s.msg='已转为 '+block(s).size.join('×')+'。'+(issue(s)||'试着放下。')}
 if(id==='put'){
  s.msg=issue(s)
  if(!s.msg){s.cargo=s.cargo.concat(block(s));s.msg='放好了 '+s.cargo.length+' 块。'}
 }
 if(id==='remove'){s.cargo=s.cargo.slice(0,-1);s.reason=0;s.msg='已取出上一块。'}
 if(id==='swap'){s.other=!s.other;s.x=s.y=s.z=s.r=0;s.msg='换到 '+room(s).join('×')+' 的箱子。'}
 if(id==='more'||id==='less'){s.n+=id==='more'?1:-1;s.msg='预计装下 '+s.n+' 块。'}
 if(id==='guess'){s.pred=s.n;s.msg='动手验证你的预测。'}
 if(id==='edge'||id==='size'){
  const choice=id==='edge'?2:1
  s.reason=s.reason===choice?0:choice
  s.msg=s.reason?'已选「'+actionsBox[id]+'」，再点取消。':'已取消，请重新选择理由。'
 }
 if(id==='go'){s.result=boxJudge(s);s.capacity=volume(room(s));s.end=s.result.ok?'pass':'fail';s.msg=s.result.msg}
}
window.Lesson={
 collision,
 title:'积木仓库',limitLabel:'封箱',subtitle:'让积木放进箱子，合上箱盖',intro:'蓝色线框是仓库，橙色是待放积木。点左边旋转，再点箱中橙块放下。每格边长 1 厘米。',first:'rotate',levels:rooms,config:measure,labels:actionsBox,room,block,issue,judge:boxJudge,orient,
 initial:()=>({x:0,y:0,z:0,r:0,cargo:[],other:false,n:2,pred:0,capacity:null,reason:0}),
 badge:s=>s.cargo.length+' 块',
 describe:s=>'箱 '+room(s).join('×')+'，积木 '+shape(s).join('×')+'。放下 '+rooms[s.i].target+' 块。',
 actions(s){
  const l=rooms[s.i],v=room(s)
  if(l.predict&&!s.pred)return ['guess',...(s.n>1?['less']:[]),...(s.n<8?['more']:[])]
  // First stack holds the footprint fixed. Unlock all three axes on the next order.
  if(s.i===1)return s.cargo.length===l.target?['go','remove']:['put','z',...(s.cargo.length?['remove','go']:[])]
  const moves=['go']
  if(s.cargo.length)moves.push('remove')
  if(s.cargo.length===l.target){if(l.reason)moves.push('size','edge');return moves}
  if(l.other&&!s.cargo.length)moves.push('swap')
  if(s.i>0)for(let i=0;i<3;i++)if(v[i]>1)moves.push('xyz'[i])
  return moves.concat('rotate','put')
 },
 step:moveBox,
 potential(s){const l=rooms[s.i];return (s.cargo.length+(s.cargo.length===l.target?0:1/(2+stepsLeft(s)))+(s.reason===2?.1:0))/(l.target+.1)},
 classify(s,id){
  if(id==='put')return grade(!issue(s)&&room(s).every((n,i)=>n%block(s).size[i]===0))
  if(id==='swap')return grade(!validAngle(s))
  if(id==='remove')return grade(stepsLeft(s)>=90&&s.cargo.length<rooms[s.i].target)
  if(['rotate','x','y','z'].includes(id)){const t={...s};moveBox(t,id);return grade(stepsLeft(t)<stepsLeft(s))}
  if(['edge','size'].includes(id))return s.reason===(id==='edge'?2:1)?[]:grade(id==='edge')
  if(['more','less'].includes(id))return grade(id==='more'?s.n<rooms[s.i].target:s.n>rooms[s.i].target)
  return []
 },
 hints(s){return ['对照箱子和积木的三条边。','看看积木哪条边朝上，底下有没有空缺。','每层沿长和宽分别数一数，再看有几层。体积相同也要试方向。']},
 problem(int){return {w:int(0,1)?4:2,h:3,x:int(0,1)?3:1,y:2}},
 reading({w,h,x,y}){return {w,h,x,y,tall:x>y,high:w>h,prompt:'箱底 '+w+'×'+h+'，积木底面 '+x+'×'+y+'。让较长的边对应较长的边，正方形保持原样。甲：原样，乙：转向。'}},
 evaluate({w,h,x,y},id){return {ok:(id==='A')===((w-h)*(x-y)>=0),feedback:'把长边对齐，正方形无需转向。'}}
}

// One deterministic campaign per game. Draft changes are separate from confirmation.
const P=window.Lesson, {levels,config,problem,reading,evaluate}=P
const choices=[{id:'A',label:'甲方案'},{id:'B',label:'乙方案'}]
const campaignScore=s=>s.i+Number(s.end==='pass')
const describe=s=>P.describe(s)
function init(i){
 return {i,stage:1,end:'',msg:'',action:null,remaining:P.challenge?1:[-1,3,2,2,1,1][i],result:null,...P.initial(i)}
}
const campaign={
 init:()=>init(0),
 status:s=>s.end==='pass'&&(P.challenge||s.i===levels.length-1)?'won':s.end==='fail'&&s.remaining===0?'lost':'playing',
 phase:s=>'level-'+(P.challenge?s.stage:s.i+1),
 progress:s=>(s.i+(s.end==='pass'?.99:s.end?0:.05+.88*P.potential(s)))/levels.length,
 actions:s=>s.end?[s.end==='fail'?move('retry','重试本关'):move('next','下一关')]:P.actions(s).map(id=>move(id,P.labels[id],P.types?.[id]||id)),
 apply(s,{id}){
  if(id==='retry'||id==='next'){
   const n=id==='next',left=s.remaining
   Object.assign(s,init(s.i+Number(n)))
   if(!n)s.remaining=left
   return
  }
  s.action=id;P.step(s,id,config)
  // Milestones are draft events only. Neither phase implies a correct choice.
  if(P.challenge){
   const first=P.kits?s.n>0:s.a>0
   const second=P.kits?s.carrier!==null:s.b>0
   if(first&&s.stage===1){s.stage=2;return}
   if(first&&second&&s.stage===2&&s.turn>0)s.stage=3
  }
  if(s.end==='fail'&&s.remaining>0)s.remaining--
 },
 tags(s,{id}){
  if(s.end)return []
  if(id==='go')return grade(P.judge(s).ok)
  return P.classify?.(s,id)||[]
 }
}
window.startLesson=init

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
   if(!s.drill)return {prompt:describe(s),question:s.i+1,total:levels.length,target:levels.length,score:campaignScore(s),feedback:s.msg||s.result?.reason||''}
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
