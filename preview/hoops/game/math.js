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
