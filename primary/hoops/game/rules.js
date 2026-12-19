// Fixed release (0,2). Horizontal x and height y are in metres.
(function(root){
const demo=[
 ['初次出手','拖动球场上的顶点，让虚线穿过篮筐中心。',5,0,0,2.8,3.3],
 ['突破防守','防守变高了。抬高弧线，再往左移一点，让球落回筐中。',5,3.2,0,3.5,3.225],
 ['弧顶特训','调节开口和顶点。越过防守后，从上方入筐。',5,3.4,0,3.4,3.5],
 ['远距离投篮','篮筐移到 6 米处。移动顶点并调整最高点，保持出手高度不变。',6,3.1,0,3,3.8],
 ['穿过窗口','在 x = 2 处穿过窗口，既不能碰上沿，也不能触及防守。',5,2.8,3.2,3,3.8],
 ['决胜时刻','出手前没有轨迹。用顶点式预测 x = 2 的高度和下降入筐的位置。三次机会。',6,3.45,3.95,3.3,3.525]
]
const court=([name,tip,d,min,max,h,k],i)=>({name,tip,d,min,max,h,k,i})
const levels=demo.map(court)
const exam=[[4.5,3.2,0],[4.5,2.75,3.2],[5.5,3.35,4],[5.5,2.95,3.35]].map(([d,min,max],i)=>court(['测量 · '+(i+1)+'/4','每题一次出手。计算后再提交。',d,min,max,2.8,3.3],6+i))
const round=(v,n=3)=>Number(v.toFixed(n))
const snap=(h,k)=>({h:Math.max(1.5,Math.min(5,Math.round(h*10)/10)),k:Math.max(2.5,Math.min(5,Math.round(k*40)/40))})
function arc(h,k){
 const a=(2-k)/(h*h)
 return {a,y:x=>a*(x-h)**2+k,down:k>3?h+Math.sqrt((k-3)/(-a)):null}
}
function assess(c,h,k){
 const f=arc(h,k),y=f.y(2),x=f.down,eps=1e-9
 let reason='命中', stop=x
 if(c.min&&y<=c.min+eps){reason='被挡';stop=2}
 else if(c.max&&y>=c.max-eps){reason='碰到上沿';stop=2}
 else if(x===null){reason='高度不足';stop=h}
 else if(Math.abs(x-c.d)>=.22-eps){reason=x<c.d?'偏短':'偏远';stop=Math.min(x,c.d+.56)}
 return {reason,hit:reason==='命中',stop:round(stop,6),at2:round(y,6),x:x===null?null:round(x,6),atRim:round(f.y(c.d),6)}
}
root.Hoops={levels,exam,arc,snap,assess,round,version:'1.1.0'}
})(typeof module==='object'?module.exports:window)
// GA kernel and the local player share this practice transition.
;(()=>{
const {levels,arc,assess,snap}=window.Hoops
const values=new Map()
function potential(s){
 const c=levels[s.i],code=s.i*100000+s.h*10000+s.k*40
 if(values.has(code))return values.get(code)
 const f=arc(s.h,s.k),y=f.y(2),gap=Math.abs((f.down??0)-c.d)+Math.max(0,c.min-y+.01)+(c.max?Math.max(0,y-c.max+.01):0)
 const v=assess(c,s.h,s.k).hit?.94:.80/(1+gap)
 values.set(code,v);return v
}
const initial=(i=0)=>({i,h:levels[i].h,k:levels[i].k,measuring:false,done:[],tries:0,result:null,status:'playing',lastAction:null})
const all=['shoot','reset-aim','h-plus','h-minus','k-plus','k-minus','a-plus','a-minus','continue']
const names=['投篮','还原参数','顶点右移','顶点左移','升高顶点','降低顶点','减小弯曲','增大弯曲','继续']
const moves=all.map((id,i)=>({id,label:names[i],type:id.split('-')[0],idle:id==='reset-aim'||id==='continue'}))
const def=window.GAME_RULES={
 init:()=>initial(),
 actions(s){return s.status!=='playing'?[]:s.result?[moves[8]]:moves.slice(0,s.i>=2?8:6)},
 apply(s,{id}){
  const c=levels[s.i];s.lastAction=id
  if(id==='continue'){
   if(s.result.hit){
    const next=s.i===5?levels.findIndex((_,i)=>!s.done.includes(i)):s.i+1
    Object.assign(s,initial(next),{done:s.done})
   }else s.result=null
  }else if(id==='shoot'){
   const r=assess(c,s.h,s.k);s.result=r;s.tries++
   if(r.hit&&!s.done.includes(s.i))s.done=[...s.done,s.i]
   if(r.hit&&s.done.length===6)s.status='won'
   if(s.i===5&&!r.hit&&s.tries>=3)s.status='lost'
  }else if(id==='reset-aim'){s.h=c.h;s.k=c.k}
  else{
   const amount=id.endsWith('plus')?1:-1
   Object.assign(s,id[0]==='h'?snap(s.h+amount*.1,s.k):snap(s.h,s.k+amount*(id[0]==='k'?.025:-.025)))
  }
 },
 status:s=>s.status,phase:s=>'stage-'+(s.i+1),
 progress(s){return (s.done.length+(s.result||s.done.includes(s.i)?0:potential(s)))/6},
 tags(s,a){return a.id==='shoot'?[assess(levels[s.i],s.h,s.k).hit?'K1:follow':'K1:violate']:[]},
 env:{
  observe(s){const {min,max,d}=levels[s.i];return {stage:s.i+1,h:s.h,k:s.k,court:{min,max,d},result:!!s.result,score:s.done.length}},
  task(){return {start:0}},setup(s,{spec}){Object.assign(s,initial(spec.start))},
  verify(s){return {success:s.status==='won',outcome:s.status,score:s.done.length}},
  counterfactual(s){return [{...s,seed:s.seed^1},{...s,_rng:s._rng^1}]}
 }
}
})()
