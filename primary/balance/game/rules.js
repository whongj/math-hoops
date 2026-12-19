(function(root){
const levels=[
 ['取走砝码',1,3,0,8,2,'先选 3 克，同时从两边拿走，左盘只剩一个盒子。'],
 ['分装宝盒',3,0,0,12,2,'三只相同盒子一样重。把两盘各分成 3 份。'],
 ['两步开锁',2,4,0,10,2,'先移去多出的砝码，再把两侧等分。'],
 ['两边都有盒子',3,0,1,14,2,'先从两边各拿走相同数量的盒子。'],
 ['暗格中的钥匙',4,6,1,18,3,'左边只留一个盒子，右边只留砝码。'],
 ['最后的机关',5,9,2,30,3,'三步之内，把天平化为 x = 一个数。']
].map(([title,a,b,c,d,limit,tip])=>({title,a,b,c,d,limit,tip}))
function init(i){return {...levels[i],i,n:1,mode:i===1?'divide':i===3?'box':'weight',single:false,used:0,end:'',msg:'',history:[]}}
function actions(s){return ['weight','box','divide','both','left','apply',...(s.n>1?['minus']:[]),...(s.n<12?['plus']:[])]}
function step(s,id){
 if(s.end||!actions(s).includes(id))return
 s.msg=''
 if(id==='minus'||id==='plus'){s.n+=id==='plus'?1:-1;return}
 if(id==='both'||id==='left'){s.single=id==='left';return}
 if(id!=='apply'){s.mode=id;return}
 const {n,mode,single}=s
 const fail=msg=>{s.msg=msg;s.end='fail'}
 if(mode==='divide'&&(n===1||[s.a,s.b,...(single?[]:[s.c,s.d])].some(v=>v%n)))return fail('本关不能拆开盒子或砝码。份数要大于 1，还要能整除盘上的每一项。')
 const key=mode==='box'?'a':'b',other=mode==='box'?'c':'d'
 if(mode!=='divide'&&(s[key]<n||(!single&&s[other]<n)))return fail('盘里的物品不够。想一想，哪种物品可以从两盘同时拿走？')
 if(mode==='divide'){s.a/=n;s.b/=n;if(!single){s.c/=n;s.d/=n}}
 else{s[key]-=n;if(!single)s[other]-=n}
 s.used++;s.history.push((single?'左盘':'两盘')+(mode==='divide'?' ÷ '+n:' − '+n+(mode==='box'?'x':' g')))
 if(single)return fail('左盘变轻，天平失衡。要保留原来的解，等号两边必须做相同的变换。')
 if(s.a===1&&!s.b&&!s.c){s.end='pass';s.msg='锁已打开！每盒 '+s.d+' 克。代回原式，两边同样重。';return}
 if(s.used>=s.limit)return fail('步数用完了。尝试一次拿完同类的多余物品。')
 s.msg='天平仍然平衡。'+(s.c?'右边还有盒子。':s.b?'左盘还有砝码。':'接下来要把盒子分开。')
}
root.Play={levels,init,actions,step}
})(typeof module==='object'?module.exports:window)
