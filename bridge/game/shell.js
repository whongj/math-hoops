(()=>{
const $=id=>document.getElementById(id),R=window.Play,V=window.View
let s=R.init(0),pending=false
const button=(id,title,css='',aria=title)=>'<button class="'+css+'" data-ga-action="'+id+'" aria-label="'+aria+'">'+title+'</button>'
const stepper=(value,name='数值')=>'<div class="stepper">'+button('minus','−','','减少'+name)+'<div class="qty">'+value+'</div>'+button('plus','+','','增加'+name)+'</div>'
const svg=(name,content)=>'<svg viewBox="0 0 720 432" role="img" aria-label="'+name+'" xmlns="http://www.w3.org/2000/svg">'+content+'</svg>'
const status=()=>s.end==='pass'&&s.i===5?'won':s.end==='fail'?'lost':'playing'
function draw(){
 const done=s.end==='pass',id=document.activeElement?.dataset?.gaAction
 $('grade').textContent=V.subject+'　/　'+(s.i+1)+' · 6'
 $('title').textContent=status()==='won'?'六关全通！':R.levels[s.i].title
 $('steps').innerHTML=R.levels.map((_,i)=>'<i class="'+(i<s.i||done&&i===s.i?'past':i===s.i?'now':'')+'"></i>').join('')
 $('steps').setAttribute('aria-label','第'+(s.i+1)+'关，共六关')
 const v=V.draw(s,{button,stepper,svg})
 $('scene').innerHTML=v.scene;$('panel').innerHTML=v.panel;$('clue').innerHTML=v.clue
 $('feedback').className=done?'good':s.end?'bad':'';$('feedback').textContent=s.msg||v.tip
 $('actions').innerHTML=s.end?button(done?'next':'retry',done?(s.i===5?'再玩一轮 ↻':'下一关 →'):'重试本关 ↻','primary'):v.actions
 $('panel').querySelectorAll('button,input').forEach(b=>b.disabled=!!s.end||(b.tagName==='BUTTON'&&!legal().includes(b.dataset.gaAction)))
 const b=$('actions').firstElementChild
 if(s.end)b.dataset.gaUi=done&&s.i===5?'restart':done?'next':'retry'
 document.documentElement.dataset.gaState=status()==='playing'?'playing':'ended'
 if(id)document.querySelector('[data-ga-action="'+id+'"]:not(:disabled)')?.focus({preventScroll:true})
}
function redraw(){if(!pending){pending=true;requestAnimationFrame(()=>{if(pending){pending=false;draw()}})}}
function legal(){return s.end?(s.end==='pass'&&s.i<5?['next']:[]):R.actions(s)}
function action(id,live=false){
 if(s.end&&live&&id==='retry')s=R.init(s.i)
 else if(s.end&&live&&id==='next'&&s.i===5)s=R.init(0)
 else if(!legal().includes(id))return false
 else if(id==='next')s=R.init(s.i+1)
 else R.step(s,id)
 live?draw():redraw()
 return true
}
document.addEventListener('input',e=>{
 if(e.target.id!=='cut'||s.end)return
 const n=Number(e.target.value)
 while(n!==s.n){if(!action(n>s.n?'plus':'minus'))break}
 const v=V.draw(s,{button,stepper,svg})
 $('scene').innerHTML=v.scene;document.querySelector('.qty').textContent=s.n+' 米'
 $('panel').querySelectorAll('button').forEach(b=>b.disabled=!legal().includes(b.dataset.gaAction))
 pending=false
})
document.addEventListener('click',e=>{const b=e.target.closest('button[data-ga-action]');if(!b||b.disabled)return;action(b.dataset.gaAction,true)})
$('manual').innerHTML=V.help
$('book').onclick=()=>document.querySelector('dialog').showModal()
$('reset').onclick=()=>{s=R.init(0);draw()}
const clone=()=>structuredClone(s)
window.__GA__={version:1,status,phase:()=>'level-'+(s.i+1),state:clone,snapshot:clone,restore(v){s=structuredClone(v);redraw()},reset(){s=R.init(0);redraw()},step:a=>action(a.id||a),legalActions:()=>legal().map(id=>({id,type:id})),progress:()=>(s.i+(s.end==='pass'?1:0))/6}
draw()
})()
