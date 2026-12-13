(function(root){
const levels=[
 ['溪谷木桥',4,3,5,'c',3],['海湾快线',8,6,10,'c',12],['雪峰栈道',12,5,13,'c',9],
 ['找回桥墩',12,9,15,'b',6],['定位东岸',15,8,17,'a',12],['直角验收',24,7,25,'c',21]
].map(([title,a,b,c,key,start])=>({title,a,b,c,key,start}))
function init(i){return {i,n:i===5?24:levels[i].start,end:'',msg:''}}
const kits=[[7,24,24],[7,24,25],[7,24,26]]
function actions(s){if(s.i===5)return ['kit0','kit1','kit2','build'];return [...(s.n>1?['minus']:[]),...(s.n<30?['plus']:[]),'build']}
function step(s,id){
 if(s.end||!actions(s).includes(id))return
 if(id.startsWith('kit')){s.n=kits[Number(id[3])][2];return}
 if(id!=='build'){s.n+=id==='plus'?1:-1;return}
 const l=levels[s.i],{a,b,c}={...l,[l.key]:s.n},sum=a*a+b*b
 const ok=sum===c*c
 s.end=ok?'pass':'fail'
 const which={a:'跨度',b:'高差',c:'桥梁'}[l.key]
 s.msg=a+'² + '+b+'² = '+sum+(ok?' = ':sum>c*c?' > ':' < ')+c+'²。'+(ok?'两端严丝合缝，可以通车！':which+(s.n<l[l.key]?'偏小':'偏大')+'，请重新测量。')
}
root.Play={kits,levels,init,actions,step}
})(typeof module==='object'?module.exports:window)
