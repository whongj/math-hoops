(()=>{
 const $=id=>document.getElementById(id),id=new URLSearchParams(location.search).get('id')
 const topic=primaryMap.find(t=>t.id===id),make=games.get(id)
 if(!topic||!make){location.replace('../index.html#map');return}
 document.title=$('title').textContent=topic.name
 $('board').hidden=false
 const token=trialProgress.session()
 let level=trialProgress.count(token,id)%3,state,won,allowed
 function draw(){
  const {art,readout,buttons}=state.view()
  $('art').innerHTML=art;$('readout').textContent=readout
  allowed=new Map();const controls=$('controls'),focus=document.activeElement.dataset.move
  controls.replaceChildren()
  for(const [key,label,off] of buttons){
   const b=document.createElement('button');b.textContent=label;b.dataset.move=key;b.disabled=!!off||won
   if(!b.disabled)allowed.set(String(key),key)
   b.onclick=()=>move(String(key));controls.append(b)
   if(focus===String(key))b.focus({preventScroll:true})
  }
  $('submit').hidden=won;$('next').hidden=!won
  $('next').textContent=level===2?'三关完成 · 返回地图':'下一关 →'
  $('hint').disabled=won;$('feedback').classList.toggle('win',won)
 }
 function move(key){if(!allowed.has(key))return;const note=state.act(allowed.get(key));draw();$('feedback').textContent=typeof note==='string'?note:''}
 const art=$('art')
 let drag=null
 function svgX(e){
  return new DOMPoint(e.clientX,e.clientY).matrixTransform(art.getScreenCTM().inverse()).x
 }
 art.onpointerdown=e=>{
  const scale=e.target.closest('[data-scale]')
  if(!scale||won||!e.isPrimary||e.button!==0)return
  drag={pointer:e.pointerId,start:e.clientX,offset:svgX(e)-Number(scale.dataset.scale),moved:false,key:e.target.closest('[data-act]')?.dataset.act}
  art.setPointerCapture(e.pointerId)
 }
 art.onpointermove=e=>{
  if(drag?.pointer!==e.pointerId||won)return
  if(!drag.moved&&Math.abs(e.clientX-drag.start)<3)return
  drag.moved=true
  state.drag(svgX(e)-drag.offset)
  draw();$('feedback').textContent=''
 }
 art.onpointerup=e=>{
  if(drag?.pointer!==e.pointerId)return
  art.onpointermove(e)
  if(!drag.moved)move(drag.key)
  drag=null
 }
 art.onlostpointercapture=art.onpointercancel=e=>{if(drag?.pointer===e.pointerId)drag=null}
 art.onclick=e=>{
  if(e.detail&&e.target.closest('[data-scale]'))return
  move(e.target.closest('[data-act]')?.dataset.act)
 }
 function start(){drag=null;won=false;state=make(level);$('goal').textContent=state.goal;$('level').textContent=`第 ${level+1} / 3 关`;$('feedback').textContent='';draw()}
 $('submit').onclick=()=>{const result=state.check();won=result.ok;draw();$('feedback').textContent=(won?'过关！':'再试试：')+result.message;if(won){if(level===2)application(id,token);$('feedback').textContent+=' '+trialProgress.save(token,id,level);$('next').focus({preventScroll:true})}}
 $('next').onclick=()=>{if(level===2){location.href='../index.html#map';return}level++;start();scrollTo(0,0)}
 $('reset').onclick=start;$('hint').onclick=()=>{$('feedback').textContent=state.hint};start()
 if(trialProgress.count(token,id)===3)application(id,token)
})()
