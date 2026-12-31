// Combined runtime only. Never copy answers, identities or scores between archives.
;(()=>{
 const session=()=>{
  try{
   if(location.protocol==='file:')return ''
   const value=localStorage.getItem('sg-primary.active')||''
   return /^(?=[A-Z0-9]*[A-Z])(?=[A-Z0-9]*[0-9])[A-Z0-9]{4,8}\.[a-f0-9]{32}$/.test(value)?value:''
  }catch{return ''}
 }
 const token=session()
 if(!token)return
 const user=token.split('.')[0]
 function passed(key,i){
  if(token!==session()||!Number.isInteger(i)||i<0||i>=6)return
  try{localStorage.setItem('sg.center.v1.'+user+'.'+key+'.'+i,'1')}catch{/* practice only */}
 }
 const game=document.currentScript.dataset.game
 if(game==='explore'){
  window.centerPass=(title,i)=>passed('x-'+title,i)
  return
 }
 const progress=document.querySelector(game==='hoops'?'#shoot':'#actions')
 if(!progress)return
 function record(){
  const s=window.__GA__?.state()
  if(!s||s.drill||s.measuring)return
  if(game==='hoops'?s.result?.hit:s.end==='pass')passed('m-'+game,s.i)
 }
 new MutationObserver(record).observe(progress,{childList:true,subtree:true,characterData:true})
 window.addEventListener('pagehide',record)
})()
