(() => {
  'use strict'
  const ink = '#153f42', mint = '#85d9ba', gold = '#ffd17b', paper = '#fffaf0', coral = '#ffac96'
  const list = (n, fn) => Array.from({ length: n }, (_, i) => fn(i))
  const draw = (n, fn) => list(n, fn).join('')
  const text = (x,y,label,size=24) => `<text x="${x}" y="${y}" style="font-size:${size}px">${label}</text>`
  const box = (x,y,w,h,c=paper,r=9) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${ink}" stroke-width="2"/>`
  const dot = (x,y,r,c=paper) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${ink}" stroke-width="2"/>`
  const path = (d,c='none',stroke=ink,width=3) => `<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`
  const tap = (id,art) => `<g data-act="${id}">${art}</g>`
  const sum = a => a.reduce((x,y) => x+y,0)
  const pass = message => ({ok:true,message})
  const fail = message => ({ok:false,message})
  const adjust = (v,id,name,max,min=0) => Math.min(max,Math.max(min,v+(id===name+'up'?1:id===name+'down'?-1:0)))
  const pair = (name,label,v,max,min=0) => [[name+'down',label+' −1',v<=min],[name+'up',label+' +1',v>=max]]

  function animal(rabbit) {
    const face = rabbit ? dot(-10,-24,8)+dot(10,-24,8) : dot(-7,-19,7,coral)+dot(5,-20,8,coral)
    return face+dot(0,0,21,rabbit?paper:gold)+dot(-8,-3,2,ink)+dot(8,-3,2,ink)+
      path('M-5 4 H5 L0 10 Z',coral)+draw(rabbit?4:2,i=>dot((i-(rabbit?1.5:0.5))*10,23,4,gold))
  }
  register('32', level => {
    const [n,target] = [[6,16],[9,30],[12,34]][level]
    let pen = []
    const legs = () => 2*n+2*sum(pen)
    return {
      goal:`鸡有2条腿，兔有4条腿。先用同一种动物站满${n}个位置，再逐只换班，凑齐${target}条腿。`,
      hint:'全摆鸡时，每换成一只兔就多2条腿。全摆兔时反过来，位置数始终不变。',
      view(){
        const art = box(12,60,616,266,'#cbe7af',22)+text(320,39,`牧场名册 · ${pen.length} / ${n} 只`)+
          draw(n,i=>{
            const cols=Math.ceil(n/2), x=320+(i%cols-(cols-1)/2)*600/cols, y=128+Math.floor(i/cols)*126
            return `<g transform="translate(${x} ${y})">`+box(-42,-48,84,96,'#fff4ce')+
              (pen.length?tap('p'+i,animal(pen[i])+text(0,44,i+1,17)):text(0,8,i+1))+'</g>'
          })
        return {art,readout:pen.length?`鸡 ${n-sum(pen)} 只，兔 ${sum(pen)} 只，共 ${legs()} 条腿。`:'牧场空着，先选一种动物填满。',
          buttons:pen.length?pen.map((r,i)=>['p'+i,`${i+1}号${r?'兔换鸡':'鸡换兔'}`]):[['hens','全摆鸡'],['rabbits','全摆兔']]}
      },
      act(id){
        if(!pen.length && ['hens','rabbits'].includes(id)) pen=Array(n).fill(Number(id==='rabbits'))
        else if(/^p\d+$/.test(id) && +id.slice(1)<pen.length){
          const i=+id.slice(1); pen[i]=1-pen[i]
          return `总数仍是${n}只，腿数${pen[i]?'增加':'减少'}2条。`
        }
      },
      check(){
        if(!pen.length) return fail('还没摆动物，先填满牧场。')
        const d=target-legs()
        return d?fail(`腿数${d>0?'还少':'多了'}${Math.abs(d)}条。试着把${d>0?'鸡换成兔':'兔换成鸡'}。`):pass(`${n-sum(pen)}×2＋${sum(pen)}×4＝${target}条腿，每次只替换，不增减只数。`)
      }
    }
  })

  register('33', level => {
    const [total,diff,times] = [[16,4,0],[20,0,4],[0,12,3]][level]
    let unit=2, strips=1, tail=0
    const rule = [ '共16本，乙比甲多4本', '共20本，乙是甲的4倍', '乙比甲多12本，乙是甲的3倍' ][level]
    return {
      goal:`${rule}。甲队用一条整纸条。给乙队拼${level?'整条（不能用零头）':'一条和额外小格（每格1本）'}，调每条长度使两队符合条件。`,
      hint: ['从总量中去掉多出的零头，两队剩下的相等。','甲算1份，乙有几份？把总数分成这些相等的份。','两队左端对齐，乙去掉与甲同长的一条，多出的几条才是差量？'][level],
      view(){
        const b=unit*strips+tail, w=Math.min(46,486/b)
        function strip(x,y,count,c){
          return box(x,y,count*w,62,c,5)+draw(count-1,i=>path(`M${x+(i+1)*w} ${y+3}v56`,'none',ink,1))
        }
        const art=text(320,38,rule)+text(54,119,'甲队')+text(54,222,'乙队')+strip(110,80,unit,mint)+
          draw(strips,i=>strip(110+i*unit*w,183,unit,i%2?gold:mint))+(tail?strip(110+strips*unit*w,183,tail,coral):'')+
          path(`M${110+unit*w} 148v30`)+text(320,302,`合计 ${unit+b} 本　相差 ${b-unit} 本`)
        return {art,readout:`每整条 ${unit} 本。甲 ${unit} 本，乙 ${strips} 条${level?'':'另加 '+tail+' 本'}，共 ${b} 本。`,
          buttons:[...pair('u','每条本数',unit,8,1),...(level?pair('s','乙整条',strips,5,1):pair('t','乙零头',tail,7))]}
      },
      act(id){ unit=adjust(unit,id,'u',8,1); if(level) strips=adjust(strips,id,'s',5,1); else tail=adjust(tail,id,'t',7) },
      check(){
        if(times && strips!==times) return fail(`甲是1条，乙现在是${strips}条。倍数要数乙的全部整条，不只是多出的条数。`)
        if(!level && tail!==diff) return fail(`两条等长，只有零头造成差距。现在差${tail}本，不是${diff}本。`)
        const parts=level===2?strips-1:strips+1, books=total?total-tail:diff
        if(unit*parts!==books) return fail(`${level===2?'相差':'去掉零头后共'}${parts}份，现在是${unit*parts}本，应是${books}本。调整每条长度。`)
        return pass(`${books}÷${parts}＝${unit}本一份，所以甲${unit}本，乙${unit*strips+tail}本。`)
      }
    }
  })

  register('34', level => {
    // Signed balances: positive means waiting spectators, negative means vacant seats.
    const [a,b,left,right]=[[3,4,2,-2],[4,6,5,-5],[3,6,8,-10]][level]
    const status=d=>d>0?`剩${d}人`:d<0?`空${-d}座`:'刚满'
    let rows=2, people=6, mode=0
    const per=()=>mode?b:a
    return {
      goal:`同一批观众，同样多的排。每排${a}座时${status(left)}，每排${b}座时${status(right)}。调整排数和人数，切换排法核对两份记录。`,
      hint:`从有人没座到有座没人，中间跨过刚好坐满。把两段合起来，再看每排增加了${b-a}座。`,
      view(){
        const seats=per(), d=people-rows*seats
        const art=box(43,12,554,43,ink)+`<text x="320" y="42" style="fill:white">银幕 · 每排 ${seats} 座</text>`+
          draw(rows,r=>text(104,86+31*r,`${r+1}排`,20)+draw(seats,c=>{
            const x=320+(c-(seats-1)/2)*57,y=79+31*r
            return box(x-21,y-11,42,24,r*seats+c<people?mint:paper,6)+(r*seats+c<people?dot(x,y,7,ink):'')
          }))+text(320,324,`${rows*seats} 个座位 · ${status(d)}`)
        return {art,readout:`${rows}排，观众${people}人。每排${a}座：${status(people-a*rows)}；每排${b}座：${status(people-b*rows)}。`,
          buttons:[['swap',`换每排${mode?a:b}座`],...pair('r','排数',rows,8,1),['fill','按当前座位坐满'],...pair('n','观众',people,48),['plus','观众 +5',people>43]]}
      },
      act(id){
        rows=adjust(rows,id,'r',8,1); people=adjust(people,id,'n',48)
        if(id==='fill') people=rows*per()
        if(id==='plus' && people<=43) people+=5
        if(id==='swap'){ mode=1-mode; return `人数不变，座位${mode?'增加':'减少'}${rows*(b-a)}个。` }
      },
      check(){
        if((b-a)*rows!==left-right) return fail(`换排法只改变座位数。现在相差${rows*(b-a)}座，要补上${left}人的座位后还空${-right}座。`)
        if(people-rows*a!==left) return fail(`排数合适。每排${a}座时现在${status(people-a*rows)}，记录是${status(left)}，再调人数。`)
        return pass(`两种排法差${left}＋${-right}＝${left-right}座，每排差${b-a}座，正好${rows}排；${people}人两边都符合。`)
      }
    }
  })

  register('35', level => {
    const [length,gap]=[[30,6],[48,8],[56,7]][level], ring=level===2
    let step=4, start=level===1, end=level===1, extra=ring
    const stops=()=>Math.ceil(length/step)-1
    const count=()=>stops()+(ring?1+Number(extra):Number(start)+Number(end))
    return {
      goal:`${ring?'环湖一圈':'湖边直道'}长${length}米，从起点量，每隔${gap}米一盏。${['两端都装灯。','只在内部装灯，两端都留空。','起点装一盏，绕回时不能重复。'][level]}调间距和端点，再把灯具备齐。`,
      hint:'先用全长除以间距数路段。内部的灯比路段少一盏，再看需要补几个端点，环路首尾是同一个点。',
      view(){
        function point(f){ return ring?[320+252*Math.sin(2*Math.PI*f),167-109*Math.cos(2*Math.PI*f)]:[50+540*f,183] }
        function lamp(f,on=true){
          const [x,y]=point(f), h=f>0.96 && f<1 ? -24 : 24
          return on?path(`M${x} ${y}v${-h}`)+dot(x,y-h,11,gold)+dot(x,y,4,ink):dot(x,y,7,paper)
        }
        const art=(ring?'<ellipse cx="320" cy="167" rx="252" ry="109" fill="#a5dcea" stroke="#a78358" stroke-width="13"/>'+text(320,148,'起终点在正上方')+text(320,190,`环湖 ${length} 米`):
          box(21,35,598,111,'#a5dcea',40)+text(320,99,`湖岸 ${length} 米`)+path('M50 183H590','none','#a78358',14)+text(54,233,'起点')+text(586,233,'终点'))+
          draw(stops(),i=>lamp((i+1)*step/length))+lamp(0,start||ring)+(ring?(extra?dot(345,34,11,coral):''):lamp(1,end))+
          text(320,324,`间距 ${step} 米 · 备灯 ${count()} 盏`)
        return {art,readout:`量出 ${Math.floor(length/step)} 个完整间隔，还余 ${length%step} 米。${ring?(extra?'回到起点又加了一盏。':'起点只记一次。'):`起点${start?'有':'无'}灯，终点${end?'有':'无'}灯。`}`,
          buttons:[...pair('g','间距',step,10,4),...(ring?[['extra',extra?'撤掉重复灯':'终点再加灯']]:[['start',start?'撤起点灯':'装起点灯'],['end',end?'撤终点灯':'装终点灯']])]}
      },
      act(id){ step=adjust(step,id,'g',10,4); if(ring){ if(id==='extra') extra=!extra } else { if(id==='start') start=!start; if(id==='end') end=!end } },
      check(){
        if(step!==gap) return fail(`现在每${step}米量一次，要求是每${gap}米。${length%step?'最后还剩不足一段的路。':''}`)
        if(ring && extra) return fail('绕一圈回到第一盏灯，不能把这个点再算一次。')
        if(!ring && (start!==(level===0)||end!==(level===0))) return fail(`内部${stops()}盏已齐。${level?'两个端点都要留空。':'起点和终点都要有灯。'}`)
        return pass(`${length}÷${gap}＝${length/gap}段，${['两端都装，多1盏','两端都不装，少1盏','首尾重合，灯数等于段数'][level]}，共${count()}盏。`)
      }
    }
  })

  register('36', level => {
    const [a,b]=[[[12,18,23],[18,25,31]],[[21,12,34,43],[34,13,21,42]],[[16,61,25,52,36],[63,52,26,61,36]]][level]
    const marked=new Set(), ids=[...new Set([...a,...b])].sort((x,y)=>x-y)
    const common=i=>a.includes(i)&&b.includes(i)
    return {
      goal:'合并棋社与画社两张匿名表，统计至少报名一项的人数。点编号标出所有共同成员，每标一个就从合计里扣一次。再点取消。',
      hint:'按棋社名单逐个到画社找相同编号。两边都有的人原来算了两次，只该减一次。',
      view(){
        function row(y,label,arr){ return text(75,y+9,label)+arr.map((v,i)=>tap('m'+v,box(144+i*94,y-30,78,60,marked.has(v)?gold:paper)+text(183+i*94,y+9,v,29))).join('') }
        const art=box(12,13,616,190,'#b7e1dc',20)+row(65,'棋社',a)+row(149,'画社',b)+text(320,250,`已标共同编号：${[...marked].join('、')||'无'}`,21)+text(320,305,`${a.length} ＋ ${b.length} − ${marked.size} ＝ ${a.length+b.length-marked.size} 人`,30)
        return {art,readout:`共 ${a.length+b.length} 条记录，按标记合并后为 ${a.length+b.length-marked.size} 人。`,buttons:ids.map(i=>['m'+i,(marked.has(i)?'取消 ':'标记 ')+i])}
      },
      act(id){ const i=+id.slice(1); if(id==='m'+i && ids.includes(i)){ if(marked.has(i)) marked.delete(i); else marked.add(i) } },
      check(){
        const wrong=[...marked].find(i=>!common(i))
        if(wrong) return fail(`${wrong}只在${a.includes(wrong)?'棋社':'画社'}出现，扣掉就漏算了这个人。`)
        const missing=ids.filter(i=>common(i)&&!marked.has(i)).length
        return missing?fail(`还有${missing}个编号在两表都出现了，合并人数仍偏大。`):pass(`${marked.size}位共同成员各扣一次，剩下${ids.length}人，每人恰好算一次。`)
      }
    }
  })

  register('37', level => {
    const [n,k]=[[3,2],[4,3],[5,4]][level], nests=Array(n).fill(0)
    let next=false
    return {
      goal:`有${n}个鸽巢。最少来几只鸽子才能保证某巢至少有${k}只？先摆出尽量多却没有一巢达到${k}只的排法，再让下一只飞来，停在巢外检验。`,
      hint:`要推迟出现第${k}只，每个巢最多放${k-1}只。若还有空位，就还不能说下一只必然让某巢达到要求。`,
      view(){
        function bird(x,y){return dot(x,y,15,paper)+path(`M${x+12} ${y-4}l11 5 -11 5Z`,gold)+dot(x+5,y-4,2,ink)}
        const art=text(246,43,`巢内 ${sum(nests)} 只 · 待落 ${Number(next)} 只`)+(next?bird(489,34):'')+
          draw(n,i=>{
            const x=320+(i-(n-1)/2)*122
            return tap('nest'+i,box(x-53,72,106,245,nests[i]>=k?coral:'#c4e7ed',22)+
              draw(nests[i],j=>bird(x,212-j*38))+path(`M${x-45} 231h90q-8 35 -45 35t-45 -35Z`,'#c88e53')+text(x,301,`${i+1}巢·${nests[i]}只`,19))
          })
        return {art,readout:`各巢：${nests.join('、')} 只。连待落的共 ${sum(nests)+Number(next)} 只。每巢点到 ${k} 只后再点清空。`,buttons:[...nests.map((v,i)=>['nest'+i,`${i+1}巢${v===k?'清空':' +1'}`]),['fly',next?'让它飞走':'再飞来一只']]}
      },
      act(id){ if(id==='fly') next=!next; if(/^nest\d$/.test(id)){const i=+id.slice(4); if(i<n) nests[i]=(nests[i]+1)%(k+1)} },
      check(){
        if(nests.some(v=>v>=k)) return fail(`你摆出了某巢有${k}只的可能，但还没有证明一定如此。先让每巢都少于${k}只。`)
        const free=nests.findIndex(v=>v<k-1)
        if(free>=0) return fail(`下一只可以落在${free+1}号巢，那里也只有${nests[free]+1}只，尚不能保证。`)
        if(!next) return fail(`巢内${sum(nests)}只仍能避开目标。再飞来一只试试看。`)
        return pass(`${n}×${k-1}＝${sum(nests)}只还可以分散，第${sum(nests)+1}只无论落在哪个巢，都会使该巢达到${k}只。`)
      }
    }
  })

  register('38', level => {
    const main=['米饭','拉面','花卷'].slice(0,level?3:2), sides=['青菜','豆腐','玉米','萝卜'].slice(0,level===2?4:3)
    const banned=[[],['11'],['02','11','23']][level], orders=[]
    let row=0
    const name=id=>main[id[0]]+'配'+sides[id[1]]
    const all=main.flatMap((_,i)=>sides.map((_,j)=>`${i}${j}`))
    return {
      goal:`每套选一种主食和一种小菜。按主食逐行配齐，不重不漏，交换点餐顺序仍算同一套。${banned.length?'停售：'+banned.map(name).join('、')+'。':'所有搭配都有货。'}`,
      hint:'轮到一种主食时，沿这一行依次配小菜，跳过停售格。每个允许格应恰好有一张订单。',
      view(){
        const art=sides.map((s,j)=>text(193+j*119,40,s)).join('')+main.map((m,i)=>{
          const y=101+i*89
          const tag=box(10,y-35,113,69,row===i?gold:paper)+text(66,y+9,m)
          return (row===i?tag:tap('row'+i,tag))+
            sides.map((_,j)=>{
              const id=`${i}${j}`, x=193+j*119, n=orders.filter(v=>v===id).length
              return tap(row===i?'dish'+id:'row'+i,box(x-52,y-35,104,69,banned.includes(id)||n>1?coral:n?mint:paper)+text(x,y+8,(banned.includes(id)?'停 ':'')+n+'单',22))
            }).join('')
        }).join('')
        return {art,readout:`正在给${main[row]}配菜，已记 ${orders.length} 单，最近一单：${orders.length?name(orders[orders.length-1]):'无'}。`,
          buttons:[...main.map((m,i)=>['row'+i,'换'+m,i===row]),...sides.map((s,j)=>['dish'+row+j,'配'+s]),['undo','撤末单',!orders.length]]}
      },
      act(id){
        if(id==='undo') orders.pop()
        else if(/^row[0-2]$/.test(id) && +id[3]<main.length) row=+id[3]
        else if(id.startsWith('dish') && all.includes(id.slice(4))){
          const key=id.slice(4); row=+key[0]
          if(orders.filter(v=>v===key).length>=2) return '该格已有两单，请先撤掉重复单。'
          orders.push(key)
          return `记下${name(key)}。`
        }
      },
      check(){
        const bad=orders.find(id=>banned.includes(id)), repeat=orders.find((id,i)=>orders.indexOf(id)!==i)
        if(bad) return fail(`${name(bad)}已经停售，撤到这单再继续。`)
        if(repeat) return fail(`${name(repeat)}登记了两次，点餐先后不同仍算同一种。`)
        const missing=all.find(id=>!banned.includes(id)&&!orders.includes(id))
        return missing?fail(`${main[missing[0]]}这一行还有允许搭配的小菜没有记单。`):pass(`${main.length}行各有${sides.length}种可能，去掉${banned.length}种停售搭配，正好${orders.length}种。`)
      }
    }
  })

  register('39', level => {
    const n=[8,11,18][level]
    let small=0, large=0
    // For each affordable large-boat count, use the full remainder for small boats.
    function frontier(budget){
      return list(Math.max(0,Math.min(6,Math.floor(budget/9)+1)),i=>({big:i,little:Math.min(5,Math.floor((budget-9*i)/6))}))
        .map(v=>({...v,seats:v.big*7+v.little*4}))
    }
    const cost=()=>6*small+9*large, seats=()=>4*small+7*large
    return {
      goal:`一次接走${n}人，允许空座。小船4座6元，大船7座9元，各最多5艘。下方每列是一种大船艘数和余钱能租的小船数。调船使费用最低，再看少花1元时能否坐下。`,
      hint:'先保证座位够。要排除所有更便宜的方案，按大船艘数分类，用剩余的钱尽量租小船，比较最多座位。',
      view(){
        function fleet(y,k,cap,c){
          return text(61,y+12,`${cap}座`)+draw(5,i=>{
            const x=113+i*103
            return i>=k?path(`M${x} ${y+20}h82`,'none','#71b3b9',4):
              path(`M${x} ${y}h87l-16 23h-56Z`,c)+draw(cap,j=>dot(x+8+j*11,y-9,5,gold))
          })
        }
        const cases=frontier(cost()-1), best=Math.max(0,...cases.map(v=>v.seats))
        const art=box(8,8,624,147,'#b8e6ee',22)+fleet(47,small,4,mint)+fleet(112,large,7,coral)+
          (cost()?text(320,192,`少花1元 · ${cost()-1}元最多坐${best}人`)+draw(cases.length,i=>{
            const x=320+(i-(cases.length-1)/2)*96
            return box(x-31,212,62,109,cases[i].seats===best?gold:paper)+text(x,241,`大${i}`,20)+text(x,273,`小${cases[i].little}`,20)+text(x,307,`${cases[i].seats}座`,19)
          }):text(320,244,'调船后，对比更低预算的载客上限'))
        return {art,readout:`小船 ${small} 艘，大船 ${large} 艘。${seats()} 座，${cost()} 元，${seats()<n?'还差'+(n-seats())+'座':'空'+(seats()-n)+'座'}。`,buttons:[...pair('s','小船',small,5),...pair('b','大船',large,5)]}
      },
      act(id){ small=adjust(small,id,'s',5); large=adjust(large,id,'b',5) },
      check(){
        if(seats()<n) return fail(`还有${n-seats()}人没有座位。先满足载客量，再省钱。`)
        const best=Math.max(...frontier(cost()-1).map(v=>v.seats))
        if(best>=n) return fail(`虽然坐得下，但${cost()-1}元以内最多有${best}座。看下方各列，试试更便宜的组合。`)
        return pass(`花${cost()}元有${seats()}座。按大船数量逐列比较，少花1元最多只有${best}座，不够${n}人，不能再省。`)
      }
    }
  })
})()
