;(() => {
  'use strict'
  const ink = '#153f42', teal = '#188575', gold = '#ffc659', coral = '#e16a45', paper = '#fffdf4'
  const draw = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('')
  const box = (x,y,w,h,c=paper,r=10) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
  const dot = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
  const line = (x,y,u,v,c=ink,w=4) => `<path d="M${x} ${y} L${u} ${v}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`
  const label = (x,y,s,size=24,c=ink) => `<text x="${x}" y="${y}" font-size="${size}" fill="${c}" text-anchor="middle">${s}</text>`
  const tap = (id,art) => `<g data-act="${id}">${art}</g>`
  const no = message => ({ok:false,message})
  const yes = message => ({ok:true,message})
  const gcd = (a,b) => b ? gcd(b,a%b) : a
  const lcm = (a,b) => a*b/gcd(a,b)
  // 各旋钮到上限后回到起点，所有计量使用整数。
  const turn = (v,end,start=0) => v===end ? start : v+1
  const cash = n => (n/100).toFixed(2)


  function defaults(){
    return {K1:{ticksPerMove:1},K2:{roundUpAtMills:500},K3:{jiaoCents:10}}
  }
  let units = defaults()
  function setStructureParameter(rule,key,value){
    if(!Object.hasOwn(units,rule) || !Object.hasOwn(units[rule],key) ||
       !Number.isInteger(value) || value<1 || value>({K1:30,K2:1000,K3:100})[rule]) throw Error('Invalid market unit')
    units[rule][key]=value
  }
  function order(level, saved){
    const [veg,price,target] = saved?.spec ?? [['番茄',320,12],['甜橙',450,17],['青苹果',575,26]][level]
    let weight=10, estimate=0, locked=false, paid=0
    if (saved) ({weight, estimate, locked, paid} = saved)
    const bill = () => roundUnits(weight*price,10)
    return {
      goal:`买 ${target/10} 千克${veg}，每千克 ${cash(price)} 元。先称重，按总价四舍五入到整元估价，记下后按实际总价付款到分（半分进一分）。`,
      hint:'拖动秤砣，或点左右两侧挪一格，每格 0.1 千克。重量乘单价，估价看角位，结账再看分的下一位。',
      drag(x){
        if(!locked)weight=Math.max(0,Math.min(30,Math.round((x-50)/18)))
      },
      save: () => ({weight, estimate, locked, paid, spec:[veg,price,target]}),
      view(){
        const x=50+weight*18
        const art=draw(10,i=>box(i*64,0,64,36,i%2?teal:gold,8))+
          box(22,52,596,144)+line(50,104,590,104)+
          draw(31,i=>line(50+i*18,104,50+i*18,i%5?114:125,ink,3)+(i%5?'':label(50+i*18,154,i/10)))+
          box(x-16,65,32,39,ink,5)+dot(x,81,7,gold)+label(320,185,`${weight/10} 千克`)+
          (locked?'':`<g data-scale="${x}">`+(weight?tap('left',box(26,52,x-26,105,'transparent')):'')+
            (weight<30?tap('right',box(x,52,614-x,105,'transparent')):'')+'</g>')+
          box(28,262,204,56,'#c78a52')+draw(Math.ceil(weight/3),i=>{
            const u=54+i%5*37,y=258-Math.floor(i/5)*33
            return dot(u,y,18,[coral,'#ff9a26','#86b747'][level])+line(u,y-14,u+7,y-21,teal,5)+dot(u-7,y-6,4,paper)
          })+label(130,301,veg)+box(253,211,360,110,ink)+
          label(433,250,`估价  ${estimate} 元`,26,gold)+label(433,295,locked?`已付  ${cash(paid)} 元`:'请先记下估价',26,paper)
        return {art,readout:locked?`估价 ${estimate} 元，已付 ${cash(paid)} 元`:`秤上 ${weight/10} 千克，估价 ${estimate} 元`,
          buttons:storyButtons({locked,paid,weight,estimate})}
      },
      act(id){
        if(locked){
          if(id==='back') {locked=false; paid=0}
          else if(id==='clear') paid=0
          else {
            const amount=({big:500,yuan:100,jiao:units.K3.jiaoCents,fen:1})[id]
            if(paid+amount<=10000) paid+=amount
          }
          return
        }
        if(id==='left' && weight) weight=Math.max(0,weight-units.K1.ticksPerMove)
        if(id==='right' && weight<30) weight=Math.min(30,weight+units.K1.ticksPerMove)
        if(id==='jump' && weight<=20) weight+=10
        if(id==='up'&&estimate<100) estimate++
        if(id==='more'&&estimate<=95) estimate+=5
        if(id==='down' && estimate) estimate--
        if(id==='lock'){
          if(weight!==target) return '重量还没对准订单，先挪动秤砣。'
          locked=true
        }
      },
      check(){
        if(weight!==target) return no(`比订单${weight>target?'多':'少'} ${Math.abs(weight-target)/10} 千克。`)
        if(!locked) return no('记下整元估价，再分元、角、分付款。')
        const error=estimate*100-bill()
        if(estimate!==roundUnits(weight*price,1000)) return no(`估价偏${error>0?'高':'低'}，重新估价时看总价的角位。`)
        if(paid!==bill()) return no(`${paid===estimate*100?'估价不能直接付款。':''}实付${paid>bill()?'多':'少'}了 ${cash(Math.abs(paid-bill()))} 元。`)
        return yes(`成交！${weight/10} × ${cash(price)} = ${weight*price/1000}，应付 ${cash(paid)} 元，估价与实付相差 ${cash(Math.abs(error))} 元。`)
      }
    }
  }

// Two receipts per skill: automatic guide, then optional help on another order.
const practice = {
  weighing: ['K1','读秤','克','读出袋中净重，换算成多少克？','每小格 0.1 千克。1 千克 = 1000 克。'],
  estimate: ['K2','整元估价','元','总价四舍五入到整元是多少？','重量乘单价，直接看原积的角位，不要先取到分。'],
  payment: ['K3','精确结算','分','应付多少分？半分进一分。','重量乘单价，看元的第三位小数，再把元换成分。']
}
function receipt(s) {
  const [,name,unit,question,guide] = practice[s.skill]
  const [veg,price,target] = s.spec
  const scale = s.skill === 'weighing'
  const ticks = scale ? `秤从 0 千克起，指针在第 ${target} 小格，每小格 0.1 千克。` : `买 ${target/10} 千克${veg}，每千克 ${cash(price)} 元。`
  const goal = `${name} · ${s.second?'换单试做（可看提示）':'跟着练'}｜${scale?veg+' · 每千克 '+cash(price)+' 元（读秤不用单价） · ':''}${ticks}${question}`
  const x = 50 + target*18
  const art = box(24,18,592,304)+label(320,68,veg+' · '+name,32)+ (scale ?
    line(50,158,590,158)+draw(31,i=>line(50+i*18,158,50+i*18,i%5?173:190,ink,3)+(i%5?'':label(50+i*18,222,i/10)))+
    line(x,106,x,153,coral,7)+dot(x,110,10,coral)+label(320,272,'千克秤 · 每格 0.1 千克') :
    label(320,140,`净重 ${target/10} 千克 × 单价 ${cash(price)} 元/千克`,25)+
    box(82,180,476,94,ink)+label(320,239,`我的${name}：${s.entry || '____'} ${unit}`,30,gold))
  const buttons = s.checked ? [['next','换一单试做 →']] : [
    ...Array.from('1234567890', d=>['key'+d,d,s.entry.length===4]), ['erase','退一位',!s.entry]]
  const readout = `${s.checked?'已核对':'填写'}：${s.entry || '____'} ${unit}`+(s.second?'':'\n'+guide)
  return {goal, art, buttons, guide, readout}
}
function openReceipt(s, spec, second) {
  Object.assign(s,{spec, weight:spec[2], second, entry:'', checked:false, feedback:''})
  s.goal = receipt(s).goal
}
function assess(s) {
  const [, price, weight] = s.spec, product = price*weight, value = Number(s.entry)
  const [rule,,unit] = practice[s.skill]
  const expected = rule==='K1' ? weight*100 : roundUnits(product, rule==='K2'?1000:10)
  const ok = value===expected
  let reason
  if (rule==='K1') {
    reason = '从零点起数间隔，不数零刻线。'
    reason += '每格是十分之一千克，换成克后再乘格数。'
  } else if (rule==='K2') {
    reason = '先取到分再估价可能改变进舍。直接看原积的角位。'
  } else {
    reason = '1 元是 100 分；分位后满 5 才进一分，注意连续进位。'
  }
  return {rule, ok, feedback:ok ? '核对正确！' : `${s.entry} ${unit}未通过。${reason}退一位可改数。`}
}
function practiceMove(s,id) {
  if (id==='next') return openReceipt(s,s.transfer,true)
  if (id==='hint') s.feedback = receipt(s).guide
  else if (id==='submit') {
    const result = assess(s)
    s.feedback = result.feedback
    s.checked = result.ok
    s.passed = result.ok && s.second
  } else {
    s.entry = id==='erase' ? s.entry.slice(0,-1) : (s.entry+id.slice(3)).replace(/^0(?=\d)/,'')
    s.feedback = ''
  }
}
// Full generated orders only. The tray and keypad feed the same three checks.
const stations = [
  ['weighing','配砝码','克','1 千克 = 1000 克。把订单换成克，再合计砝码。'],
  ['estimate','挂估价牌','元','千克数乘每千克单价。直接看原积的角位，满 5 才进一元。'],
  ['payment','配零钱','分','重新看原积的第三位小数，满 5 进一分，注意连续进位。1 元 = 100 分。']
]
function amount(s) {
  const [,price,ticks] = s.spec
  return s.station===0 ? ticks*100 : roundUnits(price*ticks,s.station===1 ? 1000 : 10)
}
function bundle(stage,n) {
  if (stage===0) return [Math.floor(n/500)*500,n%500].filter(Boolean).map(x=>x+'克').join(' + ')
  if (stage===1) return n+'元'
  return [Math.floor(n/100)+'元',Math.floor(n/10)%10+'角',n%10+'分'].join(' + ')
}
function tray(s) {
  // Vary interval origin and order across prompts; replay the same tray on retry.
  const [,price,ticks] = s.spec
  let state = price*101+ticks*7+s.station
  function pick(n) {
    state = (state + 0x6d2b79f5) >>> 0
    let x = Math.imul(state ^ state>>>15, state|1)
    x ^= x + Math.imul(x ^ x>>>7, x|61)
    return ((x ^ x>>>14)>>>0)%n
  }
  const count = s.skill==='weighing' ? [2,4,5][s.level] : s.skill==='estimate' && s.level===2 ? 6 : 3+s.level, stride = s.station===0 ? 100 : 1
  const first = Math.max(stride,amount(s)-stride*(count<=3 ? pick(count) : 1+pick(count-2)))
  const values = Array.from({length:count},(_,i)=>first+i*stride)
  for (let i=count-1;i>0;i--) {
    const j=pick(i+1)
    ;[values[i],values[j]]=[values[j],values[i]]
  }
  return values
}
function counterStart(s) {
  Object.assign(s,{station:0,entry:'',typing:false,weight:0,estimate:0,paid:0,locked:false,feedback:'',passed:false})
}
function counterButtons(s) {
  const buttons = s.typing ? [...Array.from('1234567890',d=>['key'+d,d,s.entry.length===4]),['erase','退一位',!s.entry]] :
    tray(s).map((n,i)=>['pick'+i,bundle(s.station,n)])
  buttons.push(['switch',s.typing?'改用托盘':'自己填数'])
  if (s.entry) buttons.push(['clear','撤下重选'])
  // Keep the previous station confirmed.
  return buttons
}
function counterView(s) {
  const [,name,unit] = stations[s.station]
  const summary = `称重 ${s.weight?s.weight/10+' 千克':'—'} ｜ 估价 ${s.locked?s.estimate+' 元':'—'} ｜ 付款 ${s.passed?cash(s.paid)+' 元':'—'}`
  const selection = s.entry ? (s.typing?s.entry+unit:bundle(s.station,+s.entry)) : '待放入'
  const parts=selection.split(' + ')
  const objects = !s.entry || s.typing ? label(320,161,selection,32,gold) : parts.map((part,i)=>{
    const x=320+(i-(parts.length-1)/2)*164
    if (s.station===0) return box(x-18,108,36,24,gold)+box(x-62,124,124,62,gold)+label(x,165,part,26)
    if (s.station===1) return box(x-90,112,180,76,paper)+label(x,163,part,34)
    return dot(x,149,49,i===0?gold:paper)+label(x,158,part,24)
  }).join('')
  const art = box(24,18,592,306)+label(320,65,`${s.station+1}/3 · ${name}`,30)+
    box(58,92,524,114,ink)+objects+
    line(118,222,522,222,teal,8)+label(320,280,summary,21)
  return {art,buttons:counterButtons(s),readout:s.passed?'交易完成':`${name}：${s.typing?'输入'+unit+'数':'选一组放入托盘'}，核对前可以更换。`}
}
function counterMove(s,id) {
  const [,name,unit,guide] = stations[s.station]
  s.feedback=''
  if (id==='reset') return counterStart(s)
  if (id==='hint') { s.feedback=guide; return }
  if (id==='back') {
    if (--s.station===0) s.weight=0
    s.estimate=0; s.locked=false; s.entry=''
    s.feedback='已撤回，请重新'+stations[s.station][1]+'。'
    return
  }
  if (id==='submit') {
    if (+s.entry!==amount(s)) {
      s.feedback=`${name}未通过。${guide} 可撤下或直接修改。`
      return
    }
    s.feedback=`${name}已核对。`
    if (s.station===2) {
      s.paid=+s.entry; s.passed=true; s.feedback+='交易完成！'; return
    }
    if (s.station===0) s.weight=+s.entry/100
    else { s.estimate=+s.entry; s.locked=true }
    s.station++; s.entry=''
    s.feedback+='接下来'+stations[s.station][1]+'。'
    return
  }
  if (id==='switch') s.typing=!s.typing
  s.entry=id.startsWith('pick') ? String(tray(s)[+id.slice(4)]) : id.startsWith('key') ?
    (s.entry+id.slice(3)).replace(/^0(?=\d)/,'') : id==='erase' ? s.entry.slice(0,-1) : ''
  s.feedback=s.entry ? '托盘：'+(s.typing?s.entry+unit:bundle(s.station,+s.entry))+'。请核对。' : '托盘已清空。'
}
// Appended inside number.js's private scope by build.cjs. Prices are cents/kg,
// weights are tenths of a kg: the product is in thousandths of a yuan.
function roundUnits(product, unit) {
  return Math.floor((product + (unit===1000 ? unit-units.K2.roundUpAtMills : unit/2)) / unit)
}
// Offsets are relative to the declared split origins, not binary boundaries.
function advanceOrder(seed, offset=1) {
  if (seed < 100000 || seed > 100511) return 100000
  const index = (seed-100000)%256
  return seed-index + (index+offset)%256
}
// Permute all 512 indices bijectively (odd multiplier modulo 2^9).
// Each tier uses a disjoint price grid, with no branch on the split name.
function task({seed, difficulty, scenario='checkout'}) {
  if (Object.hasOwn(practice,scenario)) {
    // Keep both orders within the same 256-seed split.
    return {skill:scenario, first:task({seed,difficulty}), transfer:task({seed:advanceOrder(seed,125),difficulty})}
  }
  const index = (Math.imul(seed, 173) + 37) & 511
  const p = index >> 3, w = index & 7
  const target = [[5,7,9,11,13,15,17,19], [9,11,13,15,17,19,21,23], [7,11,13,17,19,21,23,29]][difficulty][w]
  // Exact cents; half-cent ties; varying third decimal (both directions).
  const price = [220 + 10*p, 225 + 10*p, 320 + 10*Math.floor(p/8) + [1,2,3,4,6,7,8,9][p%8]][difficulty]
  return [['番茄','甜橙','青苹果'][difficulty], price, target]
}
function start(level, spec) {
  const game = order(level)
  const s = {level, ...game.save(), passed:false, feedback:'', remaining:spec ? 64 : -1}
  if (spec) s.spec = spec
  s.goal = order(level, s).goal
  return s
}
function setup(s, {difficulty, spec}) {
  Object.assign(s, start(difficulty, spec.first || spec))
  if (spec.skill) {
    Object.assign(s,{skill:spec.skill, transfer:spec.transfer})
    openReceipt(s,spec.first,false)
  } else counterStart(s)
}
const current = s => order(s.level, s)
const status = s => s.passed && (s.remaining >= 0 || s.level === 2) ? 'won' : s.remaining === 0 ? 'lost' : 'playing'
const types = {left:'weigh', right:'weigh', jump:'weigh', up:'estimate', more:'estimate', down:'estimate',
  big:'pay', yuan:'pay', jiao:'pay', fen:'pay'}
function view(s) {
  return s.skill ? receipt(s) : s.station!==undefined ? counterView(s) : current(s).view()
}
function screen(s) {
  const lost = status(s)==='lost'
  const budget = s.skill ? '两单共64步，错'+limit(s)+'次结束，答对再换单。' : '共64步，错'+limit(s)+'次结束，提示和提交也各用一步。'
  const goal = s.goal + (s.remaining<0 ? '' : ' '+budget+' 重量按每格 0.1 千克计。')
  const display = view(s)
  const feedback = lost ? (s.skill ? '步数用完，可重新练这组。' : '步数用完，可重试本单。') : s.feedback
  if (s.remaining<0 && !s.passed) {
    const tip = {
      weighing:'① 称重 · 拖动秤砣，或按按钮挪动。每小格 0.1 千克，十格 1 千克。',
      estimate:'② 估价 · 千克数乘单价，看角位四舍五入到元，再点「记下估价」。',
      payment:'③ 付款 · 按原乘积保留到分，半分进一分。凑齐后提交，可收回钱款重付。'
    }
    return {...display, goal:s.goal.split('。')[0]+'。'+tip[storyPhase(s)], feedback}
  }
  return {...display, goal, feedback, readout:lost ? '本轮已结束' : display.readout}
}

function storyButtons({locked,paid,weight,estimate}) {
  const choices = locked?[['big','付 5 元',paid>9500],['yuan','付 1 元',paid>9900],['jiao','付 1 角',paid>9990],['fen','付 1 分',paid>=10000],['clear','收回钱款'],['back','重新估价']]:
            [['left','左移一格',weight===0],['right','右移一格',weight===30],['jump','右移十格',weight>20],['more','估价加 5 元',estimate>95],['up','估价加 1 元',estimate>=100],['down','估价减 1 元',!estimate],['lock','记下估价']]
  if (locked || weight!==10 || estimate) return choices
  return choices.filter(([key])=>types[key]==='weigh')
}
function storyPhase(s) {
  if (s.passed) return 'passed'
  if (s.locked) return 'payment'
  return s.weight===s.spec[2] || s.estimate ? 'estimate' : 'weighing'
}
const rules = window.GAME_RULES = {
  advanceOrder, screen, start,
  init: () => { units=defaults(); return start(0) },
  structureParameters:()=>JSON.parse(JSON.stringify(units)), setStructureParameter,
  status,
  env: {
    task, setup,
    counterfactual(s){
      const variants=[{...s,_rng:(s._rng^1)>>>0},{...s,seed:(s.seed^1)>>>0}]
      if(s.skill&&!s.second){
        const [veg,price,ticks]=s.transfer
        variants.push({...s,transfer:[veg,price+10,ticks]})
      }
      return variants
    },
    observe(s) {
      const {weight,estimate,paid,locked,passed,remaining,skill,second,station,typing} = s
      const display = screen(s)
      const goal = display.goal+'\n'+display.readout
      const stage = skill ? skill + (second ? ':transfer' : ':guided') : stations[station]?.[0] || 'checkout'
      const entry = station!==undefined && !typing && s.entry ? bundle(station,+s.entry) : s.entry || ''
      const controls = rules.actions(s).map(move=>move.label).join('｜')
      return {goal, feedback:display.feedback, weight, estimate, paid, locked, passed, remaining, entry, stage, controls}
    },
    verify(s) {
      const outcome = rules.status(s)
      return outcome === 'playing' ? null : {success:outcome === 'won', outcome, score:Number(outcome === 'won')}
    }
  },
  tags(s, {id}) {
    const [,price,target] = s.spec
    const tag = (rule, correct) => rule + (correct ? ':follow' : ':violate')
    if (s.skill) {
      if (id !== 'submit' || !s.entry) return []
      const {rule,ok} = assess(s)
      return [tag(rule,ok)]
    }
    if (s.station!==undefined) return id==='submit' ? [tag('K'+(1+s.station),+s.entry===amount(s))] : []
    if (id === 'lock' && !s.locked) {
      const tags = [tag('K1', s.weight === target)]
      if (s.weight === target) tags.push(tag('K2', s.estimate === roundUnits(target*price, 1000)))
      return tags
    }
    // An incorrect estimate stops the checkout before payment is assessed.
    if (id === 'submit' && s.locked && s.estimate === roundUnits(target*price, 1000)) {
      return [tag('K3', s.paid === roundUnits(target*price, 10))]
    }
    return []
  },
  // Coverage keeps the original scale-side (including estimate) vs till phases.
  phase: s => s.remaining<0 ? storyPhase(s) : s.passed ? 'passed' : s.skill || (s.locked ? 'payment' : 'weighing'),
  progress: s => s.skill ? (Number(s.second)+Number(s.checked))/2 : s.remaining >= 0 ? (s.station+Number(s.passed))/3 : (() => {
        // A staged closeness measure for the public course only. Training
        // rewards and archived completions stay binary and independent.
        if(s.passed)return (s.level+1)/3
        const [,price,target]=s.spec
        const product=price*target
        const estimate=roundUnits(product,1000),due=roundUnits(product,10)
        const weight=Math.max(0,1-Math.abs(s.weight-target)/Math.max(1,Math.abs(target-10)))
        const quote=Math.max(0,1-Math.abs(s.estimate-estimate)/estimate)
        let part=.25*weight
        if(s.weight===target)part+=.25*quote
        // Overpayment requires withdrawing the whole bag before trying again.
        if(s.locked&&s.estimate===estimate)part+=s.paid>due ? .05 : .1+.35*s.paid/due
        return (s.level+part)/3
      })(),
  view,
  actions(s) {
    if (status(s)!=='playing') return []
    if (s.skill) {
      const moves = receipt(s).buttons.filter(b=>!b[2]).map(([id,label])=>({id,label}))
      if (!s.checked) {
        if (s.entry) moves.push({id:'submit',label:'核对'})
        moves.push({id:'hint',label:'看提示'})
      }
      return moves
    }
    const reset = {id:'reset', label:'重来本关'}
    if (s.passed) return [{id:'next', label:'下一关 →'}, reset]
    if (s.station!==undefined) {
      const moves = counterButtons(s).filter(b=>!b[2]).map(([id,label])=>({id,label}))
      if (s.entry) moves.push({id:'submit',label:'核对'})
      return [...moves,reset,{id:'hint',label:'看提示'}]
    }
    const moves = storyButtons(s).filter(([, , off]) => !off)
      .map(([id, label]) => ({id, label, type:types[id] || id}))
    if (s.locked) moves.push({id:'submit', label:'提交方案'})
    if (s.locked || s.weight!==10 || s.estimate) moves.push(reset)
    return [...moves, {id:'hint', label:'看提示'}]
  },
  apply(s, {id}) {
    if (s.remaining > 0) s.remaining--
    if (s.skill) return practiceMove(s,id)
    if (s.station!==undefined) return counterMove(s,id)
    if (id === 'next' || id === 'reset') {
      s.invoiceYuan=null
      const {remaining} = s
      Object.assign(s, start(s.level + Number(id === 'next'), remaining >= 0 ? s.spec : null), {remaining})
      return
    }
    s.invoiceYuan=null
    const game = current(s)
    if (id === 'hint') s.feedback = game.hint
    else if (id === 'submit') {
      const result = game.check()
      s.invoiceYuan = roundUnits(s.weight*s.spec[1],1000)
      s.passed = result.ok
      s.feedback = (result.ok ? '过关！' : '再试试：') + result.message
    } else {
      s.feedback = game.act(id) || ''
      Object.assign(s, game.save())
    }
  }
}
// Insert after the rules object inside rules.js. Only generated full orders
// have a station. Both the kernel and the browser share this scratch work.
;(() => {
  const original = {counterButtons,counterMove,counterView,...rules}
  const tried = (s,value) => s.rejected?.[s.station]?.includes(String(value))
  const retry = [
    '每格合 100 克。把千克数换成格数，再检查砝码总数。',
    '保留原积。角位满 5 进一元，不要先取到分。',
    '回到原积。厘位满 5 进一分，逢十再进位。'
  ]
  function draft(s) {
    const [,price,ticks] = s.spec
    const value = s.entry || '□'
    if (!s.station) return `${ticks/10} 千克 × 1000 = ${value} 克？`
    const product = `${ticks/10} × ${cash(price)}`
    return `${product} ≈ ${value} ${stations[s.station][2]}？`
  }
  counterButtons = function(s) {
    const buttons = original.counterButtons(s)
    if (!s.typing) {
      const values = tray(s)
      for (const button of buttons) {
        if (!button[0].startsWith('pick')) continue
        const value = values[+button[0].slice(4)]
        if (String(value)===s.entry) button[1]='取下 '+button[1]
        if (tried(s,value)) button[1]+=' · 已错'
      }
    }
    return buttons
  }
  rules.actions = function(s) {
    const moves = original.actions(s)
    return s.station!==undefined && tried(s,s.entry) ? moves.filter(m=>m.id!=='submit') : moves
  }
  counterMove = function(s,id) {
    const {station,entry} = s
    if (id==='reset') delete s.rejected
    if (id.startsWith('pick') && String(tray(s)[+id.slice(4)])===entry) id='clear'
    original.counterMove(s,id)
    if (id==='submit' && station===s.station && !s.passed) {
      s.rejected ??= [[],[],[]]
      s.rejected[station].push(entry)
    }
    if (tried(s,s.entry)) {
      s.feedback=`${s.entry} ${stations[station][2]} 已试错。请修改。\n${retry[station]}`
    }
  }
  counterView = function(s) {
    const display = original.counterView(s)
    if (s.passed) return display
    // Keep the original objects in the tray. Replace the lower summary
    // with a live check of the learner's own number, never the answer.
    const equation = draft(s)
    const head = display.art.split(line(118,222,522,222,teal,8))
    if (head.length!==2) throw Error('Check counter layout')
    const captions = s.station ? ['元','角','分','厘'] : ['千克','×','1000','克']
    display.art=head[0]+label(320,246,equation,30)+captions.map((text,i)=>{
      const x=44+140*i
      const marked = s.station && i===(s.station===1?1:3)
      return box(x,263,132,53,marked?gold:'#d5ede6')+label(x+66,299,text,30)
    }).join('')
    const history = s.rejected?.[s.station] || []
    const prior = history.length ? '\n已试错（'+stations[s.station][2]+'）'+history.slice(-5).join('、') : ''
    const guide = ['1 千克 = 1000 克','看角位，满 5 进一元','看厘位，满 5 进一分。1 元 = 100 分'][s.station]
    display.readout = guide+'\n'+(tried(s,s.entry)?'请换一组或修改数字。':display.readout)+prior
    return display
  }
})()
// Installed after workpad.js. The counter stations stay distinct in the UI
// and public observation. Coverage uses the original scale-side / till split.
;(() => {
  const unsorted = tray, buttons = counterButtons, move = counterMove, view = counterView
  tray = s => unsorted(s).sort((a,b)=>a-b)
  function adjust(s){
    return !s.typing && s.entry && !s.rejected?.[s.station]?.includes(s.entry)
  }
  counterButtons = function(s){
    const choices = buttons(s)
    if (!adjust(s)) return choices
    const values = tray(s), index = values.indexOf(+s.entry)
    const stride = ['100 克','1 元','1 分'][s.station]
    const controls = choices.filter(([id])=>!id.startsWith('pick'))
    return [['left','− '+stride,index===0],['right','＋ '+stride,index===values.length-1],...controls]
  }
  counterMove = function(s,id){
    if (id==='left' || id==='right'){
      const values=tray(s)
      id='pick'+(values.indexOf(+s.entry)+(id==='left'?-1:1))
    }
    move(s,id)
    if (s.rejected?.[s.station]?.includes(s.entry)){
      s.feedback='未通过。'+s.feedback
    }
  }
  counterView = function(s){
    const display=view(s)
    if (s.passed || s.typing) return display
    const guide=adjust(s) ? '按加减微调，或直接核对。' : '从小到大，选一组放入托盘。'
    display.readout=display.readout.replace('选一组放入托盘，核对前可以更换。',guide)
    return display
  }
})()
// Complete orders only. The limits describe the physical scale and till,
// independent of the customer's order and the tray of possible answers.
;(() => {
  const buttons=counterButtons, move=counterMove, view=counterView, actions=rules.actions
  const limits=[3000,99,9999]
  const desks=['称重','估价','付款']
  function progress(s) {
    return desks.map((name,i)=>i<s.station || s.passed ? '✓ '+name : i===s.station ? '▶ '+name : name).join('　')
  }
  function reading(s) {
    const grams=Number(s.entry)
    if (!grams) return '从零起读，每格 100 克，最多 3000 克。'
    if (grams%100) {
      const canFinish = grams<=30 || (grams<=300 && grams%10===0)
      return grams+' 克不在整格上。'+(canFinish?'检查末两位，或继续填。':'请退一位，检查末两位。')
    }
    return grams+' 克 = '+grams/100+' 格 = '+grams/1000+' 千克。与订单比一比。'
  }
  function drawScale(grams) {
    const x=62+grams/3000*516
    return line(62,276,578,276,ink,4)+
      draw(31,i=>line(62+i*17.2,276,62+i*17.2,i%10?287:296,ink,3))+
      draw(4,i=>label(62+i*172,321,i+'kg',26))+
      line(x,263,x,286,coral,7)+dot(x,264,7,coral)
  }
  counterButtons=function(s) {
    const choices=buttons(s).filter(([id])=>s.typing || id!=='clear')
    if (!s.typing && s.entry && !s.rejected?.[s.station]?.includes(s.entry)){
      const row = tray(s).map((value,index)=>[
        'pick'+index,bundle(s.station,value)+(s.rejected?.[s.station]?.includes(String(value))?' · 已错':''),
        String(value)===s.entry
      ])
      choices.splice(2,0,...row)
    }
    for (const key of choices) {
      const id=key[0]
      if (id.startsWith('key')) {
        const n=Number(s.entry+id.slice(3))
        key[2]=key[2] || !n || n>limits[s.station]
      }
      if (id==='switch' && s.entry){
        if (s.typing) key[2]=true
        else key[1]='带入手填'
      }
    }
    return choices
  }
  rules.actions=function(s) {
    const legal=actions(s)
    if (s.station===undefined) return legal
    return legal.filter(({id})=>{
      // Keep reset available on the original order. Correct a pending draft
      // locally instead of silently abandoning the whole transaction.
      if (id==='hint' && s.feedback===stations[s.station][3]) return false
      if (id==='reset') return (!s.typing && !s.entry) || s.station>0 || !!s.rejected
      if (id==='submit' && !s.station) return +s.entry>=100
      return true
    })
  }
  counterMove=function(s,id) {
    const stage=s.station, entry=s.entry
    move(s,id)
    if (id==='hint') s.feedback=stations[stage][3]
    if (id==='switch' && entry && s.typing){
      s.entry=entry
      s.feedback='已带入 '+entry+' '+stations[stage][2]+'，可以退一位修改。'
    }
    if (id==='submit' && (s.passed || s.station>stage)) {
      const result=[s.weight/10+' 千克',s.estimate+' 元',cash(s.paid)+' 元'][stage]
      s.feedback=desks[stage]+'核对正确，'+result+'。'+(s.passed?'三站完成，交易成功！':'下一站，'+desks[s.station]+'。')
    }
    if (s.typing && !s.station && (id.startsWith('key') || id==='erase') &&
        !s.rejected?.[0]?.includes(s.entry)) s.feedback=reading(s)
  }
  counterView=function(s) {
    const display=view(s)
    if (!s.passed && s.typing && !s.station) {
      const head=display.art.split(box(44,263,132,53,'#d5ede6'))
      if (head.length!==2) throw Error('Check workpad layout')
      display.art=head[0]+drawScale(Number(s.entry))
      display.readout=display.readout.replace('1 千克 = 1000 克','1 千克 = 1000 克，每格 100 克。')
    }
    const note=s.typing && s.entry && !s.passed?'\n换输入方式前，先撤下重选。':''
    display.readout=progress(s)+'\n'+display.readout+note
    return display
  }
})()
// Each order has the same number of choices and the same step as before.
// Translate a whole row together to keep its labels within the device.
;(() => {
  const row=tray, view=counterView, move=counterMove
  const limits=[3000,99,9999]
  const names=['克','元','分']
  tray=function(s){
    const values=row(s)
    const excess=Math.max(0,values.at(-1)-limits[s.station])
    return excess ? values.map(value=>value-excess) : values
  }
  function readDraft(s){
    const value=Number(s.entry)
    if (!s.station) return value+' 克 = '+value/1000+' 千克'
    if (s.station===1) return '估价牌写着 '+value+' 元'
    return value+' 分 = '+Math.floor(value/100)+' 元 '+Math.floor(value/10)%10+' 角 '+value%10+' 分'
  }
  function tryAgain(s){
    const word=readDraft(s)+'，未通过。'
    if (!s.station) {
      if (Number(s.entry)%100) return word+'秤砣只能停在整格，检查克数的末两位。'
      return word+'每格 0.1 千克。数一数，和顾客要的重量相同吗？'
    }
    if (s.station===1) return word+'从乘积直接估到元。看角位，满 5 才向元进 1。'
    return word+'看原积小数点后第三位。满 5 就向分进 1，遇到 10 分再换成 1 角。'
  }
  counterMove=function(s,id){
    const {station,entry}=s
    move(s,id)
    if (id==='switch' && entry && s.typing && Number(entry)>limits[station]) {
      // Reject an incompatible draft restored from an older build. Never
      // round or clip a child's submitted quantity to a new number.
      s.entry=''
      s.feedback='原数超过上限，请重新填写。'
    }
    if (id==='submit' && station===s.station && !s.passed) s.feedback=tryAgain(s)
  }
  counterView=function(s){
    const display=view(s)
    if (s.passed) return display
    if (s.typing) display.readout+='\n最多填 '+limits[s.station]+' '+names[s.station]+'。'
    if (s.entry) display.readout+='\n'+readDraft(s)
    return display
  }
})()
// A tray button presents a complete bundle for immediate checking. A typed
// amount remains a draft until the customer is asked to check it.
;(() => {
  const buttons=counterButtons, move=counterMove, view=counterView, tags=rules.tags
  const picked=(s,id)=>String(tray(s)[Number(id.slice(4))])
  const direction=(s,n)=>Number(n)<amount(s)?'偏小':'偏大'
  counterButtons=function(s){
    if(s.typing)return buttons(s)
    const choices=tray(s).map((n,i)=>{
      const tried=excluded(s.rejected?.[s.station],n,amount(s))
      return ['pick'+i,bundle(s.station,n)+(tried?' · '+direction(s,n):''),!!tried]
    })
    choices.push(s.returnToKeys?['clear','重新填数']:['switch','自己填数'])
    // Endorsed quantities are fixed.
    return choices
  }
  rules.tags=function(s,action){
    return s.station!==undefined && action.id.startsWith('pick') ?
      tags({...s,entry:picked(s,action.id)},{id:'submit'}) : tags(s,action)
  }
  counterMove=function(s,id){
    const station=s.station
    if(id.startsWith('pick')){
      s.entry=picked(s,id)
      id='submit'
    }
    move(s,id)
    if(id==='submit' && s.station===station && !s.passed){
      s.feedback='这次'+direction(s,s.entry)+'。'+s.feedback
      if(!s.typing)s.entry=''
    }
  }
  counterView=function(s){
    const display=view(s)
    if(!s.typing && !s.passed){
      const history=s.rejected?.[s.station] || []
      const tried=history.slice(-5).map(v=>v+stations[s.station][2]+direction(s,v))
      const guide=display.readout.split('\n').slice(0,2)
      display.readout=[...guide,'点一组交给顾客，立即核对。',...(tried.length?['已试错 '+tried.join('、')]:[])].join('\n')
    }
    return display
  }
})()
// Generated receipts live solely in the kernel snapshot. No profile access.
;(() => {
  const move=counterMove, view=counterView
  counterMove=function(s,id){
    const i=s.station
    move(s,id)
    s.attempts ??= Array.from({length:3},()=>({tries:0,hints:0}))
    const row=s.attempts[i]
    if(id==='hint')row.hints++
    if(id==='submit'||id.startsWith('pick')){
      row.tries++
      if(row.tries===1){
        row.firstCorrect=s.passed || s.station>i
        row.hintsBeforeFirst=row.hints
      }
    }
  }
  counterView=function(s){
    const display=view(s)
    if(!s.attempts)return display
    const rows=s.attempts
    const first=rows.filter(r=>r.firstCorrect&&!r.hintsBeforeFirst).length
    const hints=rows.reduce((n,r)=>n+r.hints,0)
    const checks=rows.reduce((n,r)=>n+r.tries,0)
    const summary='本轮未看提示首次答对 '+first+'/3 · 提示 '+hints+' 次 · 作答 '+checks+' 次'
    display.readout+='\n'+summary
    if(s.passed)display.readout+='\n练习完成，不计入课程档案。'
    return display
  }
})()
// Only a rejected order counts. Successful weighing alone is not a complete
// order. Resetting the draft cannot undo earlier checks of the same order.
;(() => {
  const apply=rules.apply, status=rules.status, actions=rules.actions
  rules.status=s=>s.returned?'lost':status(s)
  rules.actions=s=>s.returned?[]:actions(s)
  rules.apply=(s,action)=>{
    const {id}=action
    apply(s,action)
    if(s.remaining!==-1)return
    if(id==='next')s.rejections=0
    if(id==='lock'&&!s.locked&&!s.estimate){
      const diff=s.spec[2]-s.weight
      s.feedback='试秤不扣次数。重量'+(diff>0?'少':'多')+Math.abs(diff)+'格，请向'+(diff>0?'右':'左')+'挪秤砣。'
      return
    }
    if(id==='lock'&&!s.locked || id==='submit'&&!s.passed){
      s.rejections=(s.rejections||0)+1
      if(s.rejections===3){
        s.returned=true
        s.feedback='本单三次核对有误，顾客退单。'+s.feedback+' 重试时先对准重量，再分别计算整元和分。'
      }else s.feedback+=' 还可核对 '+(3-s.rejections)+' 次。'
    }
  }
})()
// The customer waits while the learner checks the order. No automatic
// clock advances during a calculation, and the exercise budget is separate.
;(() => {
  const actions=rules.actions,apply=rules.apply
  rules.actions=s=>{
    const available=actions(s)
    return s.remaining===-1 && rules.status(s)==='playing'
      ? [...available,{id:'wait',label:'稍等',idle:true}]
      : available
  }
  rules.apply=(s,action)=>{
    if(action.id==='wait'){
      s.feedback='稍候…'
      return
    }
    apply(s,action)
  }
})()

// The scale stays adjustable. The price tray is open only while the current
// weight matches the order. Choose a sealed purse, then ask the customer to check it.
;(()=>{
 const moves=rules.actions,apply=rules.apply,tags=rules.tags
 function packs(s){
   const [,price,ticks]=s.spec
   const mills=price*ticks
   const cents=roundUnits(mills,10)
   const values=new Set([roundUnits(mills,1000)*100,roundUnits(mills,100)*10,cents])
   for(const offset of [1,-1,10,-10]){
     if(values.size===4)break
     values.add(cents+offset)
   }
   return [...values].sort((a,b)=>a-b)
 }
 function quotes(s){
   const [,price,ticks]=s.spec
   // Start at the lower end of a half-kilo price band. Use the order
   // itself, so no card position depends on the level or replay seed.
   const low=Math.floor(price*(ticks-ticks%5)/1000)
   const first=Math.max(1,low,roundUnits(price*ticks,1000)-3)
   return [first,first+1,first+2,first+3]
 }
 rules.actions=s=>{
   const options=moves(s)
   if(s.remaining!==-1||s.passed||s.returned)return options
   if(!s.locked&&s.weight!==s.spec[2])return options.filter(a=>a.type!=='estimate')
   if(!s.locked&&!s.estimate)return options.concat(quotes(s).map((n,i)=>({id:'bid'+i,label:'报 '+n+' 元',type:'estimate'})))
   if(s.sealed)return options.filter(a=>['submit','clear','hint','wait'].includes(a.id))
   if(!s.locked||s.paid)return options
   return options.concat(packs(s).map((n,i)=>({id:'pack'+i,label:'选袋 '+n+' 分',type:'pay'})))
 }
 rules.tags=(s,a)=>{
   if(s.remaining===-1&&a.id.startsWith('bid'))return tags({...s,estimate:quotes(s)[Number(a.id.slice(3))]},{id:'lock'})
   if(s.remaining===-1&&a.id.startsWith('pack'))return tags({...s,paid:packs(s)[Number(a.id.slice(4))]},{id:'submit'})
   return tags(s,a)
 }
 rules.apply=(s,a)=>{
   if(s.remaining===-1&&a.id.startsWith('bid')){
     s.estimate=quotes(s)[Number(a.id.slice(3))]
     return apply(s,{id:'lock'})
   }
   if(s.remaining===-1&&a.id.startsWith('pack')){
     s.paid=packs(s)[Number(a.id.slice(4))]
     s.sealed=true
     s.feedback='已选 '+s.paid+' 分。点顾客交付，或收回再配钱。'
     return
   }
   if(['clear','back','next','reset'].includes(a.id)){
     delete s.sealed
     delete s.refusal
   }
   apply(s,a)
   if(s.sealed&&a.id==='submit'&&!s.passed)s.refusal=s.feedback
 }
})()

function limit(s){return (s.skill==='weighing'?[5,3,3]:s.skill?[5,3,3]:[7,5,5])[s.level]}
function excluded(history,value,target){
  return history?.some(v=>Number(v)<target?value<=Number(v):value>=Number(v)) || false
}

// Keep typed answers. A card is an immediate submission, just as at the till.
// Each wrong submission uses one correction, including after a draft reset.
;(()=>{
  const originalReceipt=receipt, originalMove=practiceMove, tags=rules.tags, apply=rules.apply
  function cards(s){
    const station=stations.findIndex(([name])=>name===s.skill)
    return tray({...s,station})
  }
  const selected=(s,id)=>String(cards(s)[Number(id.slice(4))])
  receipt=s=>{
    const display=originalReceipt(s)
    if(!s.checked && s.typing){
      display.buttons.push(['switch','改用数值卡',!!s.entry])
    }else if(!s.checked){
      display.buttons=[]
      const target=amount({...s,station:stations.findIndex(([name])=>name===s.skill)})
      display.buttons.push(...cards(s).map((n,i)=>['pick'+i,String(n)+' '+practice[s.skill][2],excluded(s.tried,n,target)]))
      display.buttons.push(['switch','自己填数'])
      display.readout+='\n可自己填数，或点数值卡直接核对。'
    }
    return display
  }
  rules.tags=(s,a)=>s.skill && a.id.startsWith('pick')
    ? tags({...s,entry:selected(s,a.id)},{id:'submit'}) : tags(s,a)
  practiceMove=(s,id)=>{
    const card=id.startsWith('pick')
    if(card) s.entry=selected(s,id)
    if(id==='switch'){
      s.typing=!s.typing
      s.feedback=''
      return
    }
    if(id==='next'){delete s.tried;s.typing=false}
    originalMove(s,card?'submit':id)
    if(!s.checked && (card || id==='submit')){
      s.tried??=[]
      s.tried.push(s.entry)
      const target=amount({...s,station:stations.findIndex(([name])=>name===s.skill)})
      s.feedback=(+s.entry<target?'偏小。':'偏大。')+s.feedback.replace('退一位可改数。','重新选卡或自己填数。')
      s.entry=''
    }
  }
  // Confirmed quantities are final. Cancel a draft locally instead of
  // undoing correctly submitted stations. Keep each explanation onscreen.
  const actions=rules.actions
  rules.actions=s=>{
    const moves=actions(s)
    if(s.remaining<0)return moves
    return moves.filter(({id})=>{
      if(id==='back'||id==='reset')return false
      if(id==='hint' && s.skill)return s.feedback!==receipt(s).guide
      return true
    })
  }
  rules.apply=(s,a)=>{
    const check=s.remaining>0 && (a.id==='submit'||a.id.startsWith('pick'))
    const stage=s.station
    if(s.returnToKeys){
      if(a.id==='clear')a={id:'switch'}
      if(a.id!=='hint')delete s.returnToKeys
    }
    apply(s,a)
    if(!check || s.passed || (s.skill?s.checked:s.station!==stage))return
    if(s.typing){
      if(!s.skill)s.returnToKeys=true
      s.entry=''
      s.typing=false
      s.feedback=s.feedback.replace('可撤下或直接修改。','可重新填数或改用数值卡。')
    }
    s.errors=(s.errors||0)+1
    const left=limit(s)-s.errors
    if(!left){
      s.returned=true
      s.feedback='核对次数已用完，重试时先验算。'+s.feedback
    }else s.feedback+=' 还可错 '+(left-1)+' 次。'
  }
})()

})()
