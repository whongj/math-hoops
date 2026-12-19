(function(root){
const levels=[
 ['双星派对','rr',[3,1,1],[1,3,1]],
 ['不放回的奖池','rr',[3,2,0],[4,1,0]],
 ['规则大逆转','diff',[2,2,1],[2,2,0]],
 ['同色碰碰车','same',[4,1,0],[3,2,0]],
 ['星星保底','any',[2,3,0],[2,2,1]],
 ['夜场总决赛','diff',[2,2,0],[3,3,1]]
].map(([title,event,A,B])=>({title,event,A,B}))
const names={rr:'两次都是星球',diff:'两次颜色不同',same:'两次颜色相同',any:'至少一次星球'}
function count([r,b,rep],event){
 const n=r+b,total=n*(n-1+rep)
 let good=0
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
 if(!rep&&i===j)continue
 const a=i<r,c=j<r
 if(({rr:a&&c,diff:a!==c,same:a===c,any:a||c})[event])good++
 }
 return {good,total}
}
const init=i=>({i,seed:13841+i*103,n:0,A:0,B:0,pick:'',value:0,lastA:'',lastB:'',end:'',msg:''})
const actions=s=>['A','B',...(s.n<100?['sample']:[]),...(s.pick?['go',...(s.i>1?[...(s.value?['minus']:[]),...(s.value<count(levels[s.i][s.pick],levels[s.i].event).total?['plus']:[])]:[])]:[])]
function rand(s,n){s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return Math.floor(s.seed/4294967296*n)}
function step(s,id){
 if(s.end||!actions(s).includes(id))return
 const l=levels[s.i]
 if(id==='A'||id==='B'){if(s.pick!==id)s.value=0;s.pick=id;s.msg='';return}
 if(id==='plus'||id==='minus'){s.value+=id==='plus'?1:-1;return}
 if(id==='sample'){
 for(let j=0;j<10;j++)for(const k of ['A','B']){
  const [r,b,rep]=l[k],i=rand(s,r+b),a=i<r
  const c=rand(s,r+b-1+rep)<r-(!rep&&a?1:0)
  s['last'+k]=(a?'★':'●')+' '+(c?'★':'●')
  if(({rr:a&&c,diff:a!==c,same:a===c,any:a||c})[l.event])s[k]++
 }
 s.n+=10;s.msg='样本只供参考。每轮抽两次后恢复原装，试验次数不改变获奖机会。';return
 }
 const a=count(l.A,l.event),b=count(l.B,l.event)
 const best=a.good*b.total>b.good*a.total?'A':'B'
 const target=count(l[s.pick],l.event)
 const ok=s.pick===best&&(s.i<2||s.value===target.good)
 s.end=ok?'pass':'fail'
 const hint={rr:'先算第一颗抽星的方式，再看还剩几颗星。',diff:'分别算先星后蓝和先蓝后星，再相加。',same:'把两星、两蓝两种情况的数量相加。',any:'用全部有序结果数减去两次都蓝的数量。'}[l.event]
 const explain=([r,b,t])=>({rr:r+'×'+(r-1+t),diff:r+'×'+b+' + '+b+'×'+r,same:r+'×'+(r-1+t)+' + '+b+'×'+(b-1+t),any:(r+b)+'×'+(r+b-1+t)+' − '+b+'×'+(b-1+t)})[l.event]
 s.msg=ok?'路线 '+best+' 获胜！A 为 '+a.good+'/'+a.total+'，B 为 '+b.good+'/'+b.total+'。所选路线的有利结果数为 '+explain(l[best])+' = '+target.good+'。':(s.pick!==best?'路线判断有误。':'有利结果数有误。')+hint

}
root.Play={levels,names,init,actions,step,count}
})(typeof module==='object'?module.exports:window)
