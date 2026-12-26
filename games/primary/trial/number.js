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

  register('01', function(level){
    const [veg,price,target] = [['番茄',320,12],['甜橙',450,17],['青苹果',575,26]][level]
    let weight=10, estimate=0, locked=false, paid=0
    const bill = () => Math.round(weight*price/10)
    return {
      goal:`买 ${target/10} 千克${veg}，每千克 ${cash(price)} 元。先称重，按总价四舍五入到整元估价，记下后按实际总价付款到分（半分进一分）。`,
      hint:'拖动秤砣，或点左右两侧挪一格，每格 0.1 千克。重量乘单价，估价看角位，结账再看分的下一位。',
      drag(x){
        if(!locked)weight=Math.max(0,Math.min(30,Math.round((x-50)/18)))
      },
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
          buttons:locked?[['big','付 5 元',paid>9500],['yuan','付 1 元',paid>9900],['jiao','付 1 角',paid>9990],['fen','付 1 分',paid>=10000],['clear','收回钱款'],['back','重新估价']]:
            [['left','左移一格',weight===0],['right','右移一格',weight===30],['jump','右移十格',weight>20],['more','估价加 5 元',estimate>95],['up','估价加 1 元',estimate>=100],['down','估价减 1 元',!estimate],['lock','记下估价']]}
      },
      act(id){
        if(locked){
          if(id==='back') {locked=false; paid=0}
          else if(id==='clear') paid=0
          else {
            const amount=({big:500,yuan:100,jiao:10,fen:1})[id]
            if(paid+amount<=10000) paid+=amount
          }
          return
        }
        if(id==='left' && weight) weight--
        if(id==='right' && weight<30) weight++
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
        if(estimate!==Math.round(weight*price/1000)) return no(`估价偏${error>0?'高':'低'}，重新估价时看总价的角位。`)
        if(paid!==bill()) return no(`${paid===estimate*100?'估价不能直接付款。':''}实付${paid>bill()?'多':'少'}了 ${cash(Math.abs(paid-bill()))} 元。`)
        return yes(`成交！${weight/10} × ${cash(price)} = ${weight*price/1000}，应付 ${cash(paid)} 元，估价与实付相差 ${cash(Math.abs(error))} 元。`)
      }
    }
  })

  register('02', function(level){
    const cards=[[1,2,9],[15,17,20],[25,30,51,53]][level]
    const bins=['奇数','偶数','质数','合数','非质非合','2 的倍数','3 的倍数','5 的倍数']
    const tags=cards.map(()=>new Set())
    let k=0
    return {
      goal:`给 ${cards.join('、')} 逐张分筐。每张选奇偶、质合类别各一筐，再选齐它属于的倍数筐。再点可撤回，换卡保留选择。`,
      hint:'末位判断偶数和 5 的倍数，数字和判断 3 的倍数。再数正因数，恰好两个才是质数。',
      view(){
        const n=cards[k]
        const art=box(18,16,604,78,ink)+draw(cards.length,i=>tap('card'+i,
          box(40+i*144,29,128,52,k===i?gold:paper)+label(104+i*144,65,cards[i],30)))+
          draw(8,i=>{
            const x=18+i%4*153,y=110+Math.floor(i/4)*108,on=tags[k].has(i)
            return tap('bin'+i,box(x+6,y+12,126,78,on?gold:'#c7e4da')+box(x,y,138,12,teal)+
              label(x+69,y+46,bins[i],22)+label(x+69,y+77,on?n:'—',24))
          })
        return {art,readout:`${n} 号已入筐：${[...tags[k]].map(i=>bins[i]).join('、')||'无'}`,
          buttons:[...bins.map((s,i)=>['bin'+i,(tags[k].has(i)?'撤出':'放入')+s]),...cards.map((n,i)=>['card'+i,n+' 号',i===k])]}
      },
      act(id){
        const i=Number(id.slice(id.startsWith('card')?4:3))
        if(id.startsWith('card') && cards[i]) k=i
        if(id.startsWith('bin') && bins[i]){
          const set=tags[k]
          if(set.has(i)) set.delete(i)
          else {
            if(i<5) for(const j of (i<2?[0,1]:[2,3,4])) set.delete(j)
            set.add(i)
          }
        }
      },
      check(){
        for(const [i,n] of cards.entries()){
          const factors=Array.from({length:n},(_,j)=>j+1).filter(j=>n%j===0)
          if(!tags[i].has(n%2?0:1)) return no(`${n} 号的奇偶筐不对或漏选了，看末位 ${n%10}。`)
          if(!tags[i].has(n===1?4:factors.length===2?2:3)) return no(`${n} 有 ${factors.length} 个正因数（${factors.join('、')}），请重看质合分类。`)
          for(const [j,d] of [2,3,5].entries()) if(tags[i].has(j+5)!==(n%d===0))
            return no(`${n} 号${n%d?'误入':'漏了'} ${d} 的倍数筐。${d===3?'检查数字和。':'检查末位。'}`)
        }
        return yes('分筐正确！奇数也可能有两个以上正因数，同一个号码可以是多个数的倍数。')
      }
    }
  })

  register('04', function(level){
    const [red,blue]=[[2,3],[4,6],[6,8]][level]
    let a=1,b=1,t=0
    return {
      goal:`红灯每 ${red} 秒、蓝灯每 ${blue} 秒闪一次。调好两串灯，从第 0 秒齐亮起，把金线移到下一次齐亮的时刻。`,
      hint:'从较长的间隔开始，沿那串灯逐个看，找另一串也亮的第一列。',
      view(){
        const start=Math.max(0,t-8)
        const art=box(10,10,620,320,'#153453',22)+
          label(320,52,`灯会时钟   ${t} 秒`,30,gold)+line(139+28*(t-start),76,139+28*(t-start),270,gold,5)+
          [a,b].map((period,j)=>{
            const y=122+104*j,c=j?'#60ddff':'#ff7968'
            return label(72,y+8,period+' 秒',24,c)+line(125,y-22,603,y-22,'#aac3cc',2)+
              draw(17,i=>{
                const x=139+28*i,on=(start+i)%period===0
                return line(x,y-22,x,y-9,paper,2)+box(x-11,y-14,22,30,on?c:'#49657a',10)+(on?line(x,y+16,x,y+25,c,3):'')
              })
          }).join('')+draw(9,i=>label(139+56*i,305,start+2*i,21,paper))
        return {art,readout:`第 ${t} 秒，红灯${t%a?'暗':'亮'}，蓝灯${t%b?'暗':'亮'}。每列 1 秒。`,
          buttons:[['red','红灯间隔 +1（到 9 循环）'],['blue','蓝灯间隔 +1（到 9 循环）'],['tick','走 1 秒',t===99],['skip','走一个蓝灯周期',t+b>99],['prev','退 1 秒',!t],['zero','回到 0 秒']]}
      },
      act(id){
        if(id==='red') a=turn(a,9,1)
        if(id==='blue') b=turn(b,9,1)
        if(id==='tick'&&t<99) t++
        if(id==='skip'&&t+b<=99) t+=b
        if(id==='prev' && t) t--
        if(id==='zero') t=0
      },
      check(){
        if(a!==red||b!==blue) return no(`${a!==red?'红':'蓝'}灯间隔与要求不同，先调好灯串。`)
        if(!t) return no('第 0 秒是起点，要找下一次。')
        if(t%a||t%b) return no(`第 ${t} 秒，${t%a?'红':'蓝'}灯还差 ${t%a?a-t%a:b-t%b} 秒才亮。`)
        if(t!==lcm(a,b)) return no('两灯都亮了，但前面还有齐亮的列。两个间隔的乘积未必最早。')
        return yes(`${t} 是 ${a} 和 ${b} 的最小公倍数，红灯经过 ${t/a} 个周期，蓝灯经过 ${t/b} 个周期。`)
      }
    }
  })

  function pie(x,y,r,n,count){
    if(n===1) return dot(x,y,r,count?gold:paper)
    const point=i=>[x+r*Math.sin(i*2*Math.PI/n),y-r*Math.cos(i*2*Math.PI/n)].join(' ')
    return draw(n,i=>`<path d="M${x} ${y} L${point(i)} A${r} ${r} 0 0 1 ${point(i+1)} Z" fill="${i<count?gold:paper}" stroke="${ink}" stroke-width="2"/>`)
  }
  register('05', function(level){
    const [cakes,people]=[[1,2],[3,4],[3,5]][level]
    let cuts=1,plates=Array(people).fill(0),num=0,den=1,decimal=0
    const left=()=>cakes*cuts-plates.reduce((a,b)=>a+b,0)
    return {
      goal:`${cakes} 张同样大的饼平分给 ${people} 人。调每张等分数，点盘子分饼（每盘最多一张），再用分数和小数标出每人分到几张。`,
      hint:'先试每张都按人数切。每人拿到的块数作分子，每张的等分数作分母。用分子除以分母核对小数。',
      view(){
        const art=box(15,12,610,120,'#f5dfbe')+
          draw(cakes,i=>pie(92+125*i,72,50,cuts,Math.max(0,left()-i*cuts)))+
          label(513,63,`每张 ${cuts} 块`)+label(513,102,`还剩 ${left()} 块`)+
          draw(people,i=>{
            const x=(i+0.5)*640/people
            return tap('plate'+i,dot(x,196,55,teal)+pie(x,196,46,cuts,plates[i])+label(x,278,`${i+1} 盘·${plates[i]} 块`,21))
          })+box(30,290,580,45,ink)+label(320,322,`每人标牌    ${num}/${den} 张     ${cash(decimal)} 张`,26,paper)
        return {art,readout:`余 ${left()} 块，各盘 ${plates.join('、')} 块。分数 ${num}/${den}，小数 ${cash(decimal)}。`,
          buttons:[['cut','多切一等份并收回（到 8 循环）'],['collect','收回所有饼'],...plates.map((p,i)=>['plate'+i,`${i+1} 盘加一块`,!left()||p===cuts]),['num','分子 +1',num>=12],['den','分母 +1',den>=12],['ten','小数 +0.1',decimal>90],['five','小数 +0.05',decimal>95],['erase','擦掉标牌']]}
      },
      act(id){
        if(id==='cut') cuts=turn(cuts,8,1)
        if(id==='collect'||id==='cut') plates.fill(0)
        const i=Number(id.slice(5))
        if(id.startsWith('plate') && left() && plates[i]<cuts) plates[i]++
        if(id==='num'&&num<12) num++
        if(id==='den'&&den<12) den++
        if(id==='ten'&&decimal<=90) decimal+=10
        if(id==='five'&&decimal<=95) decimal+=5
        if(id==='erase'){ num=decimal=0; den=1 }
      },
      check(){
        if(cuts*cakes%people) return no(`共 ${cuts*cakes} 块，平均分会余 ${cuts*cakes%people} 块，换一种切法。`)
        if(left()) return no(`还剩 ${left()} 块没分。盘子放错可先收回。`)
        if(plates.some(p=>p!==plates[0])) return no('盘里块数不同，收回后轮流每盘放一块。')
        if(num*people!==den*cakes) return no(`每盘 ${plates[0]} 块，每张 ${cuts} 块。用饼数除以人数，检查分数方向。`)
        if(decimal*people!==100*cakes) return no(`${num}/${den} 和 ${cash(decimal)} 不相等，试用分子除以分母。`)
        return yes(`${cakes} ÷ ${people} = ${num}/${den} = ${cash(decimal)}，两块标牌表示同一份量。`)
      }
    }
  })

  register('06', function(level){
    const [a,b,c,d]=[[1,2,1,4],[1,3,1,6],[1,4,1,6]][level]
    let grid=2,extra=0,num=0,den=1
    const unit=lcm(b,d), first=a*unit/b,second=c*unit/d
    const ratio=()=>extra/grid
    return {
      goal:`一米长廊已铺绿带 ${a}/${b} 米和橙带 ${c}/${d} 米。把整米尺调成两条带都能对齐的格数，补黄带到一米，用最简分数标黄带米数。`,
      hint:'找两个分母的公倍数作格数。总格数减去两条带各占的格数，再把剩余格数与总格数同时约小。',
      view(){
        const art=draw(8,i=>box(25+i*76,12,58,70,'#b3dcd1',26)+box(34+i*76,24,40,58,paper,20))+
          label(157,118,`绿带 ${a}/${b} 米`)+label(459,118,`橙带 ${c}/${d} 米`)+
          box(32,140,576,65,paper,0)+box(32,140,576*a/b,65,teal,0)+box(32+576*a/b,140,576*c/d,65,coral,0)+
          box(32+576*(first+second)/unit,140,576*ratio(),65,gold,0)+
          draw(grid+1,i=>line(32+576*i/grid,132,32+576*i/grid,220,ink,3))+
          label(48,252,'0')+label(320,252,`整米分 ${grid} 格`)+label(584,252,'1 米')+
          box(94,272,452,54,gold)+label(320,308,`黄带 ${extra} 格    标牌 ${num}/${den} 米`,26)
        return {art,readout:`每格 1/${grid} 米，黄带 ${extra}/${grid} 米，标牌 ${num}/${den} 米。`,
          buttons:[['grid','尺子多一格（到 12 循环，重铺黄带）'],['add','接一格',!fits()],['sub','拆一格',!extra],['copy','照格数写标牌'],['half','标牌上下除以 2'],['third','标牌上下除以 3']]}
      },
      act(id){
        if(id==='grid'){grid=turn(grid,12,2);extra=0}
        if(id==='add'&&fits()) extra++
        if(id==='sub'&&extra) extra--
        if(id==='copy'){num=extra;den=grid}
        if(id==='half'||id==='third'){
          const div=id==='half'?2:3
          if(num%div||den%div) return `分子和分母必须都能被 ${div} 整除。`
          num/=div;den/=div
        }
      },
      check(){
        if(grid%b||grid%d) return no(`${grid} 格尺上，${grid%b?'绿':'橙'}带长度不是整格。先通分，不能把分母直接相加。`)
        const gap=grid-(first+second)*grid/unit-extra
        if(gap) return no(`还有 ${gap} 格空白，每格是 1/${grid} 米。`)
        if(num*grid!==extra*den) return no('长度已合适，标牌与黄带不等，照格数重写。')
        if(gcd(num,den)>1) return no(`${num} 和 ${den} 还有公因数，标牌需要约分。`)
        return yes(`1 − ${a}/${b} − ${c}/${d} = ${extra}/${grid} = ${num}/${den} 米，三段正好铺满。`)
      }
    }
    function fits(){ return (extra+1)*unit<=(unit-first-second)*grid }
  })

  register('07', function(level){
    const [parts,walked,total]=[[4,1,12],[5,2,20],[8,5,24]][level]
    const done=total*walked/parts,rest=total-done
    const known=[`全程 ${total}`,`已走 ${done}`,`还剩 ${rest}`][level]
    let start=1,end=parts,flag=0,km=0
    return {
      goal:`${known} 千米，已走全程的 ${walked}/${parts}。把金框圈到单位“1”，将补给旗移到已走的位置，再标出${level?'全程':'剩余'}千米数。相邻路桩等距。`,
      hint:['全程是单位“1”。把全程乘剩下的分率。','已走量除以它占全程的分率，得到全程。','先算剩下的是全程的几分之几，再用剩余距离除以这个分率。'][level],
      view(){
        const x=i=>60+i*520/parts
        const art=dot(536,57,32,gold)+'<path d="M0 135 L130 24 225 118 333 40 480 132 552 84 640 140V230H0Z" fill="#9ed0bd"/>'+
          box(160,15,320,48,paper)+label(320,48,known+' 千米')+
          box(x(start)-19,150,x(end)-x(start)+38,74,gold,24)+box(x(start)-12,157,x(end)-x(start)+24,60,paper,20)+
          line(60,187,580,187,'#91afa9',12)+line(60,187,x(flag),187,teal,12)+
          draw(parts+1,i=>dot(x(i),187,10,ink)+dot(x(i),187,5,paper))+
          line(x(flag),174,x(flag),93)+box(x(flag),93,45,30,coral,4)+
          label(60,256,'起点')+label(580,256,'终点')+label(320,256,`金框 ${end-start} 段`)+
          box(135,275,370,55,ink)+label(320,312,`${level?'全程':'剩余'}   ${km} 千米`,28,paper)
        return {art,readout:`金框从第 ${start} 格末到第 ${end} 格末（0 为起点），旗子走了 ${flag}/${parts}，标注 ${km} 千米。`,
          buttons:[['left','左框向左',!start],['right','左框向右',start+1>=end],['shrink','右框向左',start+1>=end],['grow','右框向右',end===parts],['flag','旗前进一格（循环）'],['five','加 5 千米',km>95],['one','加 1 千米',km>=100],['less','减 1 千米',!km]]}
      },
      act(id){
        if(id==='left'&&start) start--
        if(id==='right'&&start+1<end) start++
        if(id==='shrink'&&start+1<end) end--
        if(id==='grow'&&end<parts) end++
        if(id==='flag') flag=turn(flag,parts)
        if(id==='one'&&km<100) km++
        if(id==='five'&&km<=95) km+=5
        if(id==='less'&&km) km--
      },
      check(){
        if(start||end!==parts) return no('已走和剩余都属于全程，金框要包含起点到终点的每一段。')
        if(flag!==walked) return no(`旗子走了 ${flag} 段，分子告诉你应走几段。`)
        if(km!==(level?total:rest)) return no(`${known} 千米对应 ${[parts,walked,parts-walked][level]} 段。先求一段，再看要算几段。`)
        return yes([`${total} × ${parts-walked}/${parts} = ${rest} 千米，还要走这么远。`,`${done} ÷ (${walked}/${parts}) = ${total} 千米，得到全程。`,`剩下 ${parts-walked}/${parts}，全程是 ${rest} ÷ (${parts-walked}/${parts}) = ${total} 千米。`][level])
      }
    }
  })

  register('08', function(level){
    const [base,step,temps]=[[-5,1,[-2,3]],[-7,1,[-5,0,4]],[-12,2,[6,-8,-2]]][level]
    const names=['山顶','河谷','林场'], colors=[coral,teal,'#6562ad']
    const value=i=>base+i*step, x=i=>112+40*i
    const signed=t=>(t>0?'+':'')+t+'℃'
    const pins=temps.map(()=>null)
    let current=-1,zero=null
    return {
      goal:`最左刻度 ${signed(base)}，向右每格升 ${step}℃。先标 0℃，再选地点移标记（从零点出发）：${temps.map((t,i)=>names[i]+signed(t)).join('，')}。`,
      hint:'从最左端算出到零点的格数。以零点为准，零下向左、零上向右，温差除以每格度数。',
      view(){
        const select=[['origin','零点'],...temps.map((_,i)=>['city'+i,names[i]])]
        const art=box(14,10,612,320,paper)+dot(43,47,17,gold)+
          label(112,48,signed(base),22)+label(345,48,`向右每格升 ${step}℃`)+label(592,48,signed(value(12)),22)+
          (zero===null?'':line(x(zero),88,x(zero),306,gold,10))+
          draw(13,i=>line(x(i),113,x(i),304,'#c9e5dd',2)+line(x(i),104,x(i),128))+
          line(112,116,600,116)+
          (zero===null?'':label(x(zero),92,'0℃',22))+
          temps.map((_,i)=>{
            const y=161+i*62
            const tab=box(21,y-22,70,44,current===i?gold:'#c9e5dd')+label(56,y+8,names[i],22)
            return (zero===null||current===i?tab:tap('city'+i,tab))+
              (pins[i]===null?'':dot(x(pins[i]),y,17,colors[i])+dot(x(pins[i]),y,6,paper))
          }).join('')
        return {art,readout:`正在标${select[current+1][1]}。零点${zero===null?'未放，从最左端出发':`在左端向右 ${zero} 格`}；`+pins.map((p,i)=>names[i]+(p===null?'未放':signed(value(p)))).join('，'),
          buttons:[...select.map(([id,title],i)=>[id,'选'+title,current===i-1||i>0&&zero===null]),
            ['west','向左一格',(current<0?zero:pins[current])===0],['east','向右一格',(current<0?zero:pins[current])===12],
            ['home',current<0?'放到最左端':'放到零点']]}
      },
      act(id){
        if(id==='origin') current=-1
        if(id.startsWith('city')&&zero!==null) current=Number(id.slice(4))
        if(id==='home'||id==='west'||id==='east'){
          const old=current<0?zero:pins[current]
          const i=id==='home'?(current<0?0:zero):Math.max(0,Math.min(12,(old??zero??0)+(id==='west'?-1:1)))
          if(current<0) zero=i
          else pins[current]=i
        }
      },
      check(){
        if(zero===null||value(zero)!==0) return no(`从 ${signed(base)} 开始，每格加 ${step}℃，先把零点对准。`)
        for(const [i,t] of temps.entries()){
          if(pins[i]===null) return no(`还没标${names[i]}。`)
          const v=value(pins[i])
          if(v!==t) return no(`${names[i]}标成了 ${signed(v)}，应${t===0?'与零点对齐':`在零点${t<0?'左':'右'}侧，离零点 ${Math.abs(t)}℃`}。`)
        }
        return yes(`零点在左端向右 ${zero} 格。零下用负数表示，零上用正数表示，0℃ 不正也不负。`)
      }
    }
  })

  register('09', function(level){
    // 左箱、左砝码、右箱、右砝码；砝码以千克计。
    const initial=[[1,2,0,6],[2,3,0,13],[4,2,1,11]][level]
    const mass=(initial[3]-initial[1])/(initial[0]-initial[2])
    let load=initial.slice()
    const history=[]
    const diff=()=>mass*(load[0]-load[2])+load[1]-load[3]
    const describe=(a,b)=>[a?`${a} 箱`:'',b?`${b} 千克`:''].filter(Boolean).join(' ＋ ')||'空盘'
    return {
      goal:`同样的箱子一样重。左盘 ${describe(...initial)}，右盘 ${describe(...initial.slice(2))}，起初平衡。保持每步平衡，把左盘化到只剩一箱，右盘只留砝码。每枚砝码 1 千克。`,
      hint:'两边有箱就各搬走一箱；有砝码就各拿掉同样多的砝码。最后把两盘货物同时平均分组，各留一组。',
      view(){
        const tilt=Math.sign(diff())*22
        const art='<path d="M260 304 L320 110 380 304Z" fill="#6cafa2"/>'+box(245,310,150,20,ink)+
          line(165,112+tilt,475,112-tilt,ink,10)+dot(320,112,18,gold)+
          label(320,46,tilt?(tilt>0?'左盘重':'右盘重'):'两盘平衡',30)+
          [0,1].map(j=>{
            const x=165+j*310,y=236+(j?-tilt:tilt),a=load[j*2],b=load[j*2+1]
            return line(x,y-124,x-120,y,teal)+line(x,y-124,x+120,y,teal)+
              box(x-129,y,258,13,ink)+draw(a,i=>{
                const u=x-78+40*(i%2),v=y-40-40*Math.floor(i/2)
                return box(u,v,38,38,gold,4)+line(u+5,v+5,u+32,v+32,'#aa6829',3)+line(u+32,v+5,u+5,v+32,'#aa6829',3)
              })+draw(b,i=>box(x+8+i%3*25,y-14-Math.floor(i/3)*15,23,13,coral,3))+
              label(x,y+46,describe(a,b),22)
          }).join('')
        return {art,readout:`左盘：${describe(...load)}；右盘：${describe(...load.slice(2))}。${tilt?'上一步失衡，请撤销。':'平衡。'}`,
          buttons:[['boxes','两盘各搬走一箱',!load[0]||!load[2]],['both','两盘各减 1 千克',!load[1]||!load[3]],['left','只减左盘 1 千克',!load[1]],['right','只减右盘 1 千克',!load[3]],['half','两盘各留一半'],['third','两盘各留三分之一'],['undo','撤销上一步',!history.length]]}
      },
      act(id){
        if(id==='undo'){if(history.length) load=history.pop(); return}
        if(diff()) return '这一步只改了一边。先撤销，恢复平衡。'
        const remove={boxes:[1,0,1,0],both:[0,1,0,1],left:[0,1,0,0],right:[0,0,0,1]}[id]
        const divisor=id==='half'?2:id==='third'?3:1
        if(!remove&&divisor===1) return
        if(load.some(n=>n%divisor)) return `箱子和砝码不能拆开，两边各类货物都要能分成 ${divisor} 组。`
        const next=load.map((n,i)=>remove?n-remove[i]:n/divisor)
        if(next.some(n=>n<0)) return
        history.push(load); load=next
        if(diff()) return '天平歪了！单侧减重改变了相等关系。'
      },
      check(){
        if(diff()) return no('一边减了砝码，另一边没减，撤销后试试同时操作。')
        if(load[2]) return no('两盘都有相同的箱子，可以各搬走一箱。')
        if(load[1]) return no(`左盘还混着 ${load[1]} 千克砝码，两盘要减去相同的量。`)
        if(load[0]!==1) return no(`左盘还有 ${load[0]} 箱，右盘的砝码也要平分成同样多组。`)
        return yes(`一箱可换 ${load[3]} 千克砝码。代回原天平，两边都是 ${initial[0]*mass+initial[1]} 千克。`)
      }
    }
  })

  register('10', function(level){
    const [side,end,target]=[[1,1,3],[2,1,4],[2,2,5]][level]
    let n=1,rate=0,fixed=0
    const seats=k=>2*side*k+2*end
    return {
      goal:`每桌两条长边各坐 ${side} 人，两条短边各坐 ${end} 人。沿短边拼成一排，接缝不坐人。拼到 ${target} 桌，并用 n 表示任意正整数桌数，搭出总座位公式。`,
      hint:'先拼两桌，看接缝处消失了几个座位。每桌两条长边的座位随 n 增加，两端的座位只算一次。',
      view(){
        const w=480/n
        const chair=(x,y,c)=>dot(x,y,17,ink)+dot(x,y,13,c)
        const art=label(320,42,`${n} 桌实坐 ${seats(n)} 人`,28)+draw(n,i=>{
          const x=80+w*i
          return box(x+2,103,w-4,94,'#ce915a',6)+box(x+8,109,w-16,82,'#ffe1aa',6)+
            dot(x+w/2,150,21,paper)+dot(x+w/2,150,13,'#c7e4da')+
            draw(side,j=>chair(x+w*(j+0.5)/side,79,teal)+chair(x+w*(j+0.5)/side,221,teal))
        })+draw(end,j=>chair(53,103+94*(j+0.5)/end,gold)+chair(587,103+94*(j+0.5)/end,gold))+
          box(22,254,596,72,ink)+label(320,300,`我的公式   ${rate} × n ＋ ${fixed}    算出 ${rate*n+fixed} 人`,25,paper)
        return {art,readout:`${n} 桌有 ${n-1} 道接缝，实坐 ${seats(n)} 人。公式：${rate} × n ＋ ${fixed}。`,
          buttons:[['join','拼一桌',n===5],['split','撤一桌',n===1],['rate','每桌项加 1',rate===8],['less','每桌项减 1',!rate],['fixed','固定项加 1',fixed===8],['minus','固定项减 1',!fixed]]}
      },
      act(id){
        if(id==='join'&&n<5) n++
        if(id==='split'&&n>1) n--
        if(id==='rate'&&rate<8) rate++
        if(id==='less'&&rate) rate--
        if(id==='fixed'&&fixed<8) fixed++
        if(id==='minus'&&fixed) fixed--
      },
      check(){
        if(n!==target) return no(`还要${n<target?'拼上':'撤下'} ${Math.abs(target-n)} 桌。观察接缝两边的座位。`)
        if(rate*n+fixed!==seats(n)) return no(`公式算出 ${rate*n+fixed} 人，实际 ${seats(n)} 人。接缝不留座，两端别漏掉。`)
        if(rate!==2*side) return no(`只对了这一排。换成一桌，公式算出 ${rate+fixed} 人，实际 ${seats(1)} 人。试试区分每桌新增和固定座位。`)
        return yes(`每加一桌多 ${rate} 席，两端共 ${fixed} 席，所以 ${rate} × n ＋ ${fixed} 对任意正整数桌数都成立。`)
      }
    }
  })
})()

