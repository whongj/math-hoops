// Join only completed items for the active local identity, with no answer export.
let totals=new Map(),viewer=''
function progressFor(t){
 const count=totals.get(t.key)||0
 if(!count)return ''
 let label='已通过 '+count+' / '+t.total
 if(t.key.startsWith('trial-')){
  const id=t.key.slice(6)
  try{
   if(id==='01'&&localStorage.getItem('sg-primary.apply.v2.'+viewer+'.'+id)==='1')
    label+=' · 换题成功（估价与实付）'
   else if(localStorage.getItem('sg-primary.apply.v1.'+viewer+'.'+id)==='1')
    label+=id==='01'?' · 换题成功（布料题）':' · 换题成功'
  }catch{}
 }
 return label
}
function update(data){
 const token=trialProgress.session()
 viewer=token.split('.')[0]
 totals=new Map()
 if(viewer&&data.user===viewer){
  for(const t of catalogItems){
   let count=0
   if(t.key.startsWith('trial-'))count=trialProgress.count(token,t.key.slice(6))
   else if(t.key.startsWith('p-')){
    const rows=data.records.filter(r=>r.version===Profile.version&&r.game===t.key.slice(2)&&r.ok)
    count=new Set(rows.map(r=>r.task)).size
   }else{
    try{
     for(let i=0;i<t.total;i++)if(localStorage.getItem('sg.center.v1.'+viewer+'.'+t.key+'.'+i)==='1')count++
    }catch{}
   }
   if(count)totals.set(t.key,count)
  }
 }
 el('progress').textContent=viewer?'编号 '+viewer+' · '+totals.size+' 款有进度':'游客练习 · 本机存档'
 el('played').disabled=!viewer
 if(!viewer)el('played').checked=false
 render()
}
document.addEventListener('profilechange',event=>{
 // Profile's native routes are relative to the primary gallery.
 for(const a of el('profile').querySelectorAll('a')){
  const href=a.getAttribute('href')
  if(!href.startsWith('../../'))a.setAttribute('href','../../games/primary/'+href)
 }
 update(event.detail)
})
window.addEventListener('storage',async event=>{
 if(!event.key||event.key.startsWith('sg.')||event.key.startsWith('sg-primary.')){
  const data=await Profile.history()
  if(data.user===Profile.user())update(data)
 }
})
