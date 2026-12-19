(()=>{
 const $=id=>document.getElementById(id),id=new URLSearchParams(location.search).get('id')
 const topic=primaryMap.find(t=>t.id===id),make=games.get(id)
 if(!topic||!make){location.replace('../index.html#map');return}
 document.title=$('title').textContent=topic.name
 $('board').hidden=false
 let level=0,state,won,allowed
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
 $('art').onclick=e=>move(e.target.closest('[data-act]')?.dataset.act)
 function start(){won=false;state=make(level);$('goal').textContent=state.goal;$('level').textContent=`第 ${level+1} / 3 关`;$('feedback').textContent='';draw()}
 $('submit').onclick=()=>{const result=state.check();won=result.ok;draw();$('feedback').textContent=(won?'过关！':'再试试：')+result.message;if(won)$('next').focus({preventScroll:true})}
 $('next').onclick=()=>{if(level===2){location.href='../index.html#map';return}level++;start();scrollTo(0,0)}
 $('reset').onclick=start;$('hint').onclick=()=>{$('feedback').textContent=state.hint};start()
})()
