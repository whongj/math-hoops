// 第四张是独立作答，不沿用实验控件，不预填、不自动判断证明。
const transfer = [
  ['邮票排成一行。左起三张依次是小船、花、小鸟，随后一直照这个顺序贴。有一张小鸟被撕掉了。它可能是第 8 张还是第 9 张？','被撕掉的序号'],
  ['12 个座位排一行。每相邻两张椅子中间放一盆花。花盆比椅子少几个？如果围成一圈呢？','直排少几个','围圈少几个'],
  ['剧场售出 14 张票。成人票 8 元，儿童票 5 元，共收 91 元。两种票各多少张？','成人','儿童'],
  ['给连续 8 张方桌铺一条长桌布。每张桌子四边原本各挂一面小旗，拼接处的两面都撤下。排成一条直线要留多少面？','旗数'],
  ['两位巡检员第一次到岗分别在第 3 天和第 7 天，此后分别每 8 天和 12 天来一次。第 1 到 60 天，写出全部共同到岗日。','全部日期'],
  ['社团有 5 个不同活动日，每人只选一天。至少几个人报名才能保证某天有 4 人？举一个少一人却不能保证的安排。','最少人数','反例（五天各几人）'],
  ['一排 8 枚硬币，开始全部正面向上，每次只能翻相邻两枚。能否只让第 3 枚反面向上？能否只让两端反面向上？请分别解释或演示。','只翻第 3 枚','只翻两端'],
  ['矩形花园里，一条直路作为 x 轴。水源 A(1,2)，苗圃 B(9,4)，水管必须经路上一点再到 B。在哪儿接管最短？说明为什么没有更短的路。','接点横坐标','最短长度'],
  ['门票定价 12 元卖 30 张，每涨 1 元少卖 2 张，每张成本 4 元。允许不涨价或整元涨价，且至少卖 20 张，哪些价格使利润最大？写出全部方案。','票价','最大利润']
]
;(() => {
  const {expedition:add,range,grid,tile,panel,bar,field,choice,task,eq,sum}=FieldLab
  add(1,'彩虹织机','🧶','O03 · 周期',i=>{
    const colors=['🟠','🔷','💚'],loop=[[0,1],[1,1,2],[0,2,1,2]][i],n=[7,11,18][i]
    return task(`按样带反复织。从第 1 格起，第 ${n} 格和下一格用什么？`,[choice('第一处',colors),choice('下一格',colors)],
      p=>panel(loop.map(x=>colors[x]).join(' ')+' ⟳')+panel(`… ${p.map(x=>colors[x]).join(' ')}`),
      p=>({'第一处':p[0]===loop[(n-1)%loop.length]||'看看一组从哪里开始','下一格':p[1]===loop[n%loop.length]||'到组尾就回到开头'}),'把样带一组一组接起来。')
  })
  add(2,'灯绳工坊','🎏','O12 · 点与段',i=>{
    const n=[4,6,9][i],ring=i===1
    return task(`挂 ${n} 盏灯，${ring?'围成一圈':'排成一行'}，相邻灯之间各接一段绳。用完灯，预测段数。`,[field('灯数',10),field('绳段',12)],
      ([a])=>panel(range(a).map(()=>'🏮').join('—')+(ring&&a?' ↩':'')),
      ([a,b])=>({'灯数':eq(a,n),'按摆法接绳':eq(b,Math.max(0,a-Number(!ring)))}),'只加一盏末尾的灯，会多几段？首尾相接呢？')
  })
  add(3,'车轮修理厂','🛞','O13 · 假设替换',i=>{
    const n=6+2*i,x=[2,5,7][i],goal=2*n+2*x
    return task(`车有 ${n} 辆，车轮共 ${goal} 个。点一辆车，把两轮车换成四轮车或换回来。`,[],
      p=>grid(4,Math.ceil(n/4),(_,__,k)=>k<n?`<button data-toggle="${k}" aria-pressed="${p.includes(k)}" aria-label="第 ${k+1} 辆">${p.includes(k)?'🚙':'🚲'}</button>`:'')+(i<2?panel(`已用 ${2*n+2*p.length} 个轮`):''),
      p=>({'车轮':eq(2*n+2*p.length,goal)}),'每换一辆，增加的是四个轮子还是两种车的差？',{toggle:true})
  })
  add(4,'蜂巢连廊','⬡','O17 · 公共边',i=>{
    const n=[2,4,7][i]
    return task(`把 ${n} 个六边形沿直线拼起，相邻两块共一边。只给外露边装灯，每边一盏。`,[field('六边形',8,1),field('灯数',48)],
      ([a])=>`<svg viewBox="0 0 352 60" width="100%">${range(a).map(k=>`<path transform="translate(${2+43*k} 4)" d="M0 13L21.5 0L43 13V39L21.5 52L0 39Z" fill="#f8c75b" stroke="#364955"/>`).join('')}</svg>`,
      ([a,b])=>({'蜂房':eq(a,n),'外边':eq(b,4*a+2)}),'每拼一块，新六边形和旧队尾各藏起了几条边？')
  })
  add(5,'双轨信号站','🚦','O25 · 错峰周期',i=>{
    const [a,b,u,v]=[[3,4,0,0],[4,6,1,3],[6,9,1,4]][i]
    const hit=(t,x,y)=>t>=x&&(t-x)%y===0
    return task(`上轨 ${u} 秒起每 ${a} 秒亮，下轨 ${v} 秒起每 ${b} 秒亮。把指针放到 0 秒之后第一次齐亮处，再预测下一次。`,[field('指针（秒）',24,1),field('下次（秒）',48,1)],
      ([t])=>panel(`上 ${hit(t,u,a)?'🟢亮':'⚪灭'}　下 ${hit(t,v,b)?'🟢亮':'⚪灭'}`)+bar(t,24,`第 ${t} 秒`),
      ([x,y])=>{const times=range(49).filter(t=>t&&hit(t,u,a)&&hit(t,v,b));return {'首次':eq(x,times[0]),'下次':eq(y,times[1])}},'不要只看两个周期的乘积。先把各自的起点标在时间线上。')
  })
  add(6,'守巢挑战','🪺','O32 · 最坏情况',i=>{
    const n=i+2,k=i+2
    return task(`${n} 个巢，尽可能多放蛋，但每巢都不到 ${k} 枚。再报出无论怎样放都必有一巢达到 ${k} 枚的最小总数。`,[...range(n).map(j=>field(`${j+1} 号巢`,5)),field('必达总数',20)],
      p=>p.slice(0,n).map((a,j)=>bar(a,5,`${j+1} 号　`+'🥚'.repeat(a))).join('')+panel('共 '+sum(p.slice(0,n))+' 枚'),
      p=>({'反例构造':p.slice(0,n).every(a=>a===k-1)||'有巢达到了限制，或还可以再放','保证数':eq(p[n],n*(k-1)+1)}),'先扮演不想让任何一巢达标的对手。')
  })
  add(7,'翻面电站','🔋','O36 · 可达性',i=>{
    const n=5+i,target=[[0,2],[1,4],[0,2,6]][i]
    const lights=p=>range(n).filter(j=>p.filter(d=>d===j||d===j-1).length%2)
    return task(`从全灭出发，只亮第 ${target.map(x=>x+1).join('、')} 盏。每次按一个开关翻转相邻两盏。能做到就摆出，否则判断无解。`,[choice('交付',['用当前灯阵','无解'])],
      ([a],moves)=>panel(range(n).map(j=>lights(moves).includes(j)?'🟡':'⚫').join(' '),`亮灯数 ${lights(moves).length}`),
      ([a],moves)=>({'灯阵判断':(a?target.length%2===1:String(lights(moves))===String(target))||'比较目标和实际亮灯数的奇偶，再试一条路线'}),'一次操作会使亮灯数变化多少？列出双亮、双灭和一亮一灭。',{moves:range(n-1).map(j=>[`${j+1} ↔ ${j+2}`,j]),allowed:()=>true})
  })
  add(8,'河堤接力','🪞','O38 · 最短路径',i=>{
    const [a,b]=[[2,2],[2,4],[4,2]][i],h=x=>Math.hypot(x,a)+Math.hypot(9-x,b)
    return task(`从 A(0,${a}) 经水平堤岸的一点到 B(9,${b})。沿堤移接力棒，找最短路。镜面开关可看 A 的倒影。`,[field('接力点横坐标',18,0,1,n=>String(n/2)),choice('镜面',['关','开'])],
      ([v,r])=>`<svg viewBox="-1 -5 11 10" width="260"><path d="M0 0H9" stroke="#1b868c" stroke-width=".12"/><path d="M0 -${a}L${v/2} 0 9 -${b}" fill="none" stroke="#c44726" stroke-width=".12"/><g font-size=".7"><text x="-.2" y="${-a-.2}">A</text><text x="8.7" y="${-b-.2}">B</text></g>${r?`<path d="M0 ${a}L${v/2} 0" stroke="#952db4" stroke-width=".12"/>`:''}</svg>`+panel(`路长约 ${h(v/2).toFixed(2)}`),
      ([v])=>({'路线':v*(a+b)===18*a||'折线路程还可以缩短'}),'试着把一段路翻到岸的另一侧。什么时候两段接成直线？')
  })
  add(9,'屋顶花圃','🌱','O43 · 离散最值',i=>{
    const n=[20,22,26][i],m=Math.floor((n-1)/2)
    return task(`借墙围矩形，三边总长 ${n} 米，整米。移动两侧围栏找最大面积，把所有最优的侧边长度分别标出来。只有一个就填两次。`,[field('试摆侧边',m,1),field('最短最优侧边',m,1),field('最长最优侧边',m,1)],
      ([x])=>`<svg width="300" viewBox="0 0 28 15"><path d="M1 1H27" stroke="#553c30" stroke-width=".6"/><path d="M1 1v${x}h${n-2*x}V1" fill="#83cb98" stroke="#215f48" stroke-width=".3"/></svg>`+panel(`${x} × ${n-2*x} = ${x*(n-2*x)} 平方米`),
      ([x,a,b])=>{const s=range(m).map(j=>(j+1)*(n-2*j-2)),best=Math.max(...s);return {'试摆':s[x-1]===best||'还可更大','全部最优解':a===s.indexOf(best)+1&&b===s.lastIndexOf(best)+1||'核对并列情况'}},'连续图像的最高点不一定落在整米位置。')
  })
})()
