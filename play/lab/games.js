// 每个任务独立生成。paint 只读草稿，check 只在交卷后运行。
const FieldLab = (() => {
  const games = []
  const range = n => Array.from({length:n},(_,i)=>i)
  const sum = xs => xs.reduce((s,x)=>s+x,0)
  const field = (name,max,min=0,step=1,format=String) => ({name,max,min,step,format})
  const choice = (name,labels) => field(name,labels.length-1,0,1,i=>labels[i])
  const grid = (w,h,cell) => `<div class="grid" style="--w:${w}">${range(w*h).map(i=>cell(i%w,Math.floor(i/w),i)).join('')}</div>`
  const tile = (v,on=false) => `<span class="${on?'on':''}">${v}</span>`
  const panel = (s,sub='') => `<div class="sign">${s}</div>${sub?`<p>${sub}</p>`:''}`
  const bar = (n,d,label) => `<div class="bar"><i style="width:${Math.min(100,100*n/d)}%"></i><b>${label}</b></div>`
  const box = (w,h,inside=()=>false) => grid(w,h,(x,y)=>tile('',inside(x,y)))
  const task = (goal,fields,paint,check,clue,extra={}) => ({goal,fields,paint,check,clue,...extra})
  const add = (grade,title,icon,topic,make,kind='专项') => games.push({grade,title,icon,topic,make,kind,count:kind==='专项'?6:kind==='综合'?2:3})
  const project = (...args) => add(...args,'综合')
  const expedition = (...args) => add(...args,'奥赛')
  const eq = (n,t) => n===t || (n<t?'偏少，再加一点':'偏多，试着减少')
  const money = n => (n/10).toFixed(1)
  // START:课内
  add(1,'数字小镇','🏡','门牌与邮包',i=>{
    const t=NumberPost.town[i]
    return task(t.goal+' 每张备选卡只用一次。',t.board.filter(n=>n===null).map((_,j)=>choice(`空位 ${j+1}`,t.cards)),p=>{
      let j=0
      return grid(3,1,(x)=>tile(`🏠<br>${t.labels?.[x]||''} ${t.board[x]??t.cards[p[j++]]}`,t.board[x]===null))
    },p=>{
      const out=NumberPost.judge(t,p.map(n=>t.cards[n]))
      return {'邮包':!out?'同一张卡只能用一次':out.ok||out.text}
    },t.hints[1],{hints:t.hints})
  })
  add(1,'小小商店','🍎','付款和找零',i=>{
    const price=[3,6,7,9,12,14][i],pay=i<2?price:i<4?10:20
    return task(`水果 ${price} 元。用代币付 ${pay} 元，再找回零钱。`,[field('5 元币',4),field('1 元币',10),field('找回几元',10)],
      ([a,b,c])=>panel('⑤'.repeat(a)+'①'.repeat(b)||'空钱包',`找零盒　${c} 元`),
      ([a,b,c])=>({'付的钱':eq(5*a+b,pay),'按实付找零':5*a+b<price?'还没付够':eq(c,5*a+b-price)}),'每枚 ⑤ 能换五枚 ①。把找回的钱和价签合在一起看。')
  })
  add(1,'机器人邮差','🤖','方向与走格',i=>{
    const w=4,n=1+Math.floor(i/2),target=n+4*(1+i%2),rock=1+i%3
    return task('从左上角出发，只能向右或向下。避开石头送到信箱。',[],p=>{
      const trail=[0]; for(const d of p)trail.push(trail.at(-1)+d)
      return grid(w,4,(_,__,k)=>tile((k===trail.at(-1)?'🤖':'')+(k===rock?'🪨':k===target?'📮':''),trail.includes(k)))
    },p=>{
      let k=0,clear=true
      for(const d of p){k+=d;if(k===rock)clear=false}
      return {'路线':clear||'路过了石头','终点':k===target||'还没停在信箱'}
    },'先找出石头在哪一行。上下两行之间在哪里可以换路？',{moves:[['向右 →',1],['向下 ↓',4]],allowed:(p,d)=>p.filter(x=>x===d).length<3})
  })
  add(1,'图形拼图屋','🧩','镜像拼补',i=>{
    const marks=[[0],[1,3],[0,2,5],[1,2,3],[0,1,3,5],[0,2,3,4,5]][i]
    return task('中间是折痕。点右边的格子，让两边对折后重合。',[],p=>grid(4,3,(x,y)=>{
      const k=y*2+(x<2?x:3-x)
      return x<2?tile(marks.includes(k)?'◆':'',marks.includes(k)):`<button data-toggle="${k}" aria-label="右侧第${y+1}行第${x-1}格" aria-pressed="${p.includes(k)}">${p.includes(k)?'◆':'·'}</button>`
    }),p=>({'数量':eq(p.length,marks.length),'位置':p.every(x=>marks.includes(x))||'有格子离折痕的距离不对'}),'先找贴着折痕的格子。折过去时，高度不会变。',{toggle:true})
  })
  add(2,'分组工厂','⚙️','乘除与余数',i=>{
    const n=[8,12,14,19,26,35][i],d=[2,3,4,5,6,8][i]
    return task(`${n} 个零件，每盒 ${d} 个。装尽量多的满盒，剩下的留在桌上。`,[field('满盒',8),field('散件',9)],
      ([a,b])=>grid(4,2,(_,__,k)=>tile(k<a?'📦'+d:'·',k<a))+panel('●'.repeat(b)||'无散件'),
      ([a,b])=>({'总量':eq(a*d+b,n),'装满':b<d||'散件还能再装一盒'}),'一整盒能换多少散件？')
  })
  add(2,'小小测量站','📏','量具与换算',i=>{
    const [from,to,tool,base]=[['米','厘米','尺',100],['时','分','钟',60],['千克','克','秤',1000]][i%3]
    const whole=i<3?1:2,part=[20,10,500,30,40,300][i],step=base===1000?100:10
    return task(`选量具，标出 ${whole} ${from} ${part} ${to}。`,[choice('量具',['钟','秤','尺']),field(to,base*3,0,step)],
      ([a,b])=>panel(['🕒','⚖️','📏'][a])+bar(b,3*base,b+' '+to)+panel(`全长 3 大格，每格 ${base} ${to}`),
      ([a,b])=>({'工具':['钟','秤','尺'][a]===tool||'量的是什么？','刻度':eq(b,whole*base+part)}),'每满一大格就换一个大单位。')
  })
  add(2,'规律灯会','🏮','循环与定位',i=>{
    const seq=[[0,1],[1,0,0],[0,0,2],[0,2,1,0],[2,2,1,0],[1,0,2,0,1]][i],n=[5,8,10,15,21,29][i],lights=['🌙','⭐','☀️']
    const lamp=name=>field(name,2,-1,1,k=>lights[k]??'未点亮')
    return task(`照这一组反复亮灯。从第 1 盏算,点亮第 ${n}、${n+1} 盏。`,[lamp(`第 ${n} 盏`),lamp(`第 ${n+1} 盏`)],
      p=>panel(seq.map(x=>lights[x]).join(' ')+' ⟳')+panel(p.map(x=>lights[x]??'⬜').join(' ')),
      p=>Object.fromEntries(p.map((x,j)=>[`第 ${n+j} 盏`,x===seq[(n+j-1)%seq.length]||'核对它在一组里的位置'])),'把完整的一组圈起来，整组跳着数。')
  })
  add(3,'围栏设计师','🌳','周长和面积',i=>{
    const a=i+2,b=3+i%3
    return task(`围成长方形，四边共 ${2*(a+b)} 米，里面有 ${a*b} 平方米。每格边长 1 米。`,[field('横向',8,1),field('纵向',8,1)],
      ([x,y])=>box(x,y,()=>true),([x,y])=>({'围栏':eq(2*(x+y),2*(a+b)),'草地':eq(x*y,a*b)}),'绕一圈数边，铺草地数格。交换长宽会怎样？')
  })
  add(3,'账本侦探','🔍','估算与核账',i=>{
    const n=3+i,p=[8,12,17,23,31,46][i],fee=i*2
    return task(`${n} 本书，每本 ${p} 元，另付运费 ${fee} 元。先把单价四舍五入到整十估算（含运费），再修好发票。`,[field('估价（元）',450),field('实付（元）',450)],
      ([a,b])=>bar(a,450,'估价 '+a)+bar(b,450,'发票 '+b),([a,b])=>({'估价':eq(a,Math.round(p/10)*10*n+fee),'发票':eq(b,p*n+fee)}),'运费整单只付一次，估算时也别漏。')
  })
  add(3,'分数厨房','🥣','等值分数',i=>{
    const a=[1,1,2,3,3,5][i],b=[2,3,3,4,5,6][i],n=b*2
    return task(`装满 ${n} 勺。果汁占 ${a}/${b}，其余加水。`,[field('果汁',n),field('清水',n)],
      ([x,y])=>grid(b,2,(_,__,k)=>tile(k<x?'🍊':k<x+y?'💧':'',k<x))+panel(`已放 ${x+y} 勺`),
      ([x,y])=>({'总量':eq(x+y,n),'配方':x+y>0&&x*b===(x+y)*a||'按实际总量检查果汁占比'}),'先把全部勺子平均分成和分母一样多的组。')
  })
  add(3,'数据小记者','📊','分类与平均数',i=>{
    const a=i+1,b=7-i
    return task('把全部选票记入条形图，再算两队平均票数。', [field('月亮队',8),field('太阳队',8),field('平均',8)],
      ([x,y,m])=>panel(range(a+b).map(k=>(k*3)%8<a?'🌙':'☀️').join(''))+bar(x,8,'月亮 '+x)+bar(y,8,'太阳 '+y)+bar(m,8,'平均 '+m),
      ([x,y,m])=>({'月亮':eq(x,a),'太阳':eq(y,b),'按图求平均':eq(2*m,x+y)}),'把较高条形里多出的票移一些给另一队，直到一样高。')
  })
  add(4,'大数运输局','🚚','位值与整批调度',i=>{
    const big=2+i,small=8-i,load=big*10000+small*1000
    return task(`运完 ${load} 千克。大车装一万千克，小车装一千千克。满载且车次最少。`,[field('大车',9),field('小车',90)],
      ([x,y])=>bar(x*10000,90000,`🚛 × ${x}`)+bar(y*1000,90000,`🚐 × ${y}`),
      ([x,y])=>({'运量':eq(x*10000+y*1000,load),'最少车次':y<10||'小车还可以整批换成大车'}),'把千克数按数位拆开，看看几辆小车抵一辆大车。')
  })
  add(4,'小数实验室','🧪','小数与测量',i=>{
    const a=5+i,b=[7,9,12,14,18,26][i]
    return task(`把 ${money(a)} 升和 ${money(b)} 升合在一起。把两种单位的标尺调到合计水位。`,[field('升',50,0,1,money),field('毫升',5000,0,100)],
      ([x,y])=>bar(x,50,money(x)+' L')+bar(y,5000,y+' mL'),([x,y])=>({'合计':eq(x,a+b),'对应换算':eq(y,x*100)}),'一升等于 1000 毫升。图上两条刻度一样长吗？')
  })
  function dial(a,b) {
    const ray = (d,color) => `<path d="M120 105h90" transform="rotate(${-d} 120 105)" stroke="${color}" stroke-width="5" stroke-linecap="round"/>`
    return `<svg viewBox="0 0 240 120" width="255" role="img" aria-label="两条射线"><path d="M20 105a100 100 0 0 1 200 0Z" fill="#fff8db"/>${ray(a,'#085b68')}${ray(b,'#d45635')}</svg>`
  }
  add(4,'角度测绘所','📐','直角与补角',i=>{
    const a=10*(i+1),goal=i%2?180:90
    return task(`蓝杆从右方起转了 ${a}°。调红杆，使两杆夹角${goal===90?'是直角':'是蓝杆转角的补角'}。`,[field('红杆转角',180,0,5)],
      ([x])=>dial(a,x),([x])=>({'夹角':eq(Math.abs(a-x),goal===90?90:180-a)}),'两杆夹角看转角之差。补角合起来是平角。')
  })
  add(4,'空间仓库','📦','转向与层数',i=>{
    const w=3+i,h=2+i%3,z=2+i%2
    const per=r=>Math.floor(w/(r?1:2))*Math.floor(h/(r?2:1))
    return task(`仓库底面 ${w}×${h} 格，高 ${z} 层。每箱 2×1×1，全部同向平放。选能装最多的朝向，填满整层并预报总箱数。`,[choice('箱子',['横放','竖放']),field('层数',z),field('预报',80)],
      ([r,l])=>grid(w,h,(x,y)=>tile(r?(y<h-h%2?(y%2?'▲':'▼'):''):(x<w-w%2?(x%2?'◀':'▶'):''),l>0&&(r?y<h-h%2:x<w-w%2)))+panel(`俯视模板 · 两箭头一箱 · 已叠 ${l} 层`),
      ([r,l,n])=>({'朝向':per(r)>=per(1-r)||'另一朝向能多装','高度':eq(l,z),'按实装核对':eq(n,per(r)*l)}),'看哪条边能两格一组排完，再数有几层。')
  })
  add(4,'未知数工厂','⚖️','等量替换',i=>{
    const n=2+i%3,x=3+i,c=2*i+1,total=n*x+c
    return task(`每个箱子一样重。${n} 箱再加 ${c} 千克，共 ${total} 千克。试装平衡，再给两箱贴总重标签。`,[field('每箱千克',12),field('两箱千克',24)],
      ([a,b])=>panel('📦'.repeat(n)+` ＋ ${c}`)+bar(n*a+c,60,'试装盘')+bar(total,60,`标准盘 ${total}`)+panel(`双箱标签 ${b}`),
      ([a,b])=>({'平衡':eq(n*a+c,total),'按试装贴标':eq(b,2*a)}),'先把不在箱子里的重量移开。')
  })

  project(1,'校园寻宝','🗺️','位置、步数与时间',i=>{
    const x=i?1:3,y=i?3:2,n=i?2:1
    return task(`${i?'找校旗':'找宝箱'}：从左上角向右 ${x} 格，再向下 ${y} 格。每步 ${n} 分钟。标出终点和沿原路往返的时间。`,[field('往右',3),field('往下',3),field('往返分钟',20)],
      ([a,b])=>grid(4,4,(x,y)=>tile(x===a&&y===b?'🚩':'',y===0&&x<=a||x===a&&y<=b)),
      ([a,b,t])=>({'位置':a===x&&b===y||'核对行和列','按所走路线计时':eq(t,2*(a+b)*n)}),'')
  })
  project(2,'班级市集','🎪','分装与定价',i=>{
    const n=i?29:17,d=i?6:4,u=i?5:3
    return task(`${n} ${i?'颗糖':'张贴纸'}，每袋装 ${d} 个，尽量多装满袋。每袋卖 ${u} 元，散件不卖。交出装袋数、剩余和全售收入。`,[field('袋数',8),field('散件',10),field('收入',40)],
      ([a,b])=>panel('🛍️'.repeat(a)||'空摊位',`散件 ${b}`),([a,b,c])=>({'用量':eq(d*a+b,n),'满袋数':b<d||'散件还可分袋','按袋计价':eq(c,a*u)}),'')
  })
  project(3,'校园改造师','🌿','面积与预算',i=>{
    const w=i?7:6,h=i?4:5,u=i?3:2,budget=i?56:42
    return task(`${i?'展厅':'操场'} ${w}×${h} 米。沿 ${w} 米的边留一条贯通的 1 米宽通道。余下面积铺满。甲每平方米 ${u} 元，乙 ${u+1} 元，预算 ${budget} 元。选择最便宜的材料，能否开工？`,[field('铺地平方米',30),choice('材料',['甲','乙']),field('报价',120),choice('决定',['开工','超支'])],
      ([a])=>grid(w,h,(x,y,k)=>tile(y===0?'·':'',k>=w&&k<w+a)),([a,r,c,d])=>({'面积':eq(a,w*(h-1)),'按面积报价':eq(c,a*(u+r)),'按报价决策':d===Number(c>budget)||'再查预算','最省材料':r===0||'请先选最省的材料'}),'')
  })
  project(4,'小小发明家','🛠️','容量、成本与选型',i=>{
    const n=i?15:10,u=i?4:3,boxes=i?[[3,2,2,10],[4,2,2,18]]:[[2,3,2,15],[3,3,1,8]]
    return task(`做 ${n} 个${i?'灯组':'探头'}，每个占一格，成本 ${u} 元。只买一只箱，选装得下的最便宜方案，报容量和总成本（含箱）。`,[choice('外箱',['甲','乙']),field('容量',25),field('成本',100)],
      ([r])=>boxes.map(([a,b,c,d],j)=>panel(`${r===j?'▶ ':''}${'甲乙'[j]}　${a}×${b}×${c} 格 · ${d} 元`)).join(''),
      ([r,v,c])=>{const [a,b,h,d]=boxes[r];return {'容量':eq(v,a*b*h),'装入':a*b*h>=n||'箱子放不下','按选箱计价':eq(c,n*u+d)}},'')
  })
  // END:课内
  return {games,range,sum,field,choice,grid,tile,panel,bar,task,expedition,eq}
})()
