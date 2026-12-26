;(function () {
  'use strict'
  const ink = '#153f42', jade = '#42c3ac', gold = '#ffc85c', coral = '#ee755b', paper = '#fffdf2'
  const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('')
  const label = (x,y,s) => `<text x="${x}" y="${y}">${s}</text>`
  const box = (x,y,w,h,c=paper,r=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${ink}" stroke-width="2"/>`
  const dot = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${ink}" stroke-width="2"/>`
  const path = (d,c='none',stroke=ink,w=3) => `<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`
  const tap = (id,art) => `<g data-act="${id}">${art}</g>`
  const result = (ok,message) => ({ok,message})
  const fail = message => result(false,message)
  const win = message => result(true,message)
  const clamp = (v,min,max) => Math.max(min,Math.min(max,v))
  const num = n => +n.toFixed(3)
  function dial(key,name,n,max,min=0) {
    return [[key+'-down',name+' −',n<=min],[key+'-up',name+' ＋',n>=max]]
  }
  function adjust(id,key,n,max,min=0) {
    return clamp(n+(id===key+'-up'?1:id===key+'-down'?-1:0),min,max)
  }
  function grid(x,y,w,h,u,paint) {
    return repeat(w*h,i=>box(x+i%w*u,y+Math.floor(i/w)*u,u,u,paint(i%w,Math.floor(i/w))))
  }

  // 风筝骨架。固定底杆与左杆，按两圆交点定位杆头。
  register('17', function(level) {
    const [base,left,target,known,missing] = [
      [5,3,4,[53,90],37],[10,8,6,[37,90],53],[13,5,12,[23,90],67]
    ][level]
    let right=base-left, angle=[40,20,50][level]
    const fits=()=>left+right>base
    return {
      goal:`底杆 ${base} 厘米，左杆 ${left} 厘米。调右杆围成顶角为直角的骨架，再补${level===2?'左下角':'右下角'}。另两角为 ${known.join('°、')}°（角度取整）。`,
      hint:'两短杆拉直还得比底杆长。看顶角量角器，再用 180° 减去两个已知角。',
      view(){
        const scale=Math.min(340/base,170/left), origin=320-base*scale/2, end=640-origin
        const dx=(base*base+left*left-right*right)/(2*base)
        const x=origin+dx*scale, y=236-Math.sqrt(Math.max(0,left*left-dx*dx))*scale
        const apex=Math.round(Math.acos(clamp((left*left+right*right-base*base)/(2*left*right),-1,1))*180/Math.PI)
        const art=label(320,34,fits()?`量角器 · 顶角 ${apex}°`:'两杆拉成直线')+
          path(`M${end} 236 q65 12 47 46 t63 33`,'none',ink,4)+path(`M${end+32} 272l30 -12 -4 27Z`,coral)+
          path(`M${origin} 236 L${x} ${y} L${end} 236Z`,gold,ink,7)+
          path(`M${x} ${y} L${end} 236`,'none',coral,7)+
          dot(origin,236,8,jade)+dot(end,236,8,jade)+dot(x,y,9,paper)+
          label(80,168,'左 '+left)+label(555,168,'右 '+right)+label(320,275,'底 '+base)+label(320,319,'填入角度 '+angle+'°')
        return {art,readout:`右杆 ${right} 厘米，填写的角为 ${angle}°。`,
          buttons:[...dial('rod','右杆',right,base,base-left),...dial('deg','1°',angle,179,1),['ten','加 10°',angle>169],['back','减 10°',angle<=10]]}
      },
      act(id){
        right=adjust(id,'rod',right,base,base-left)
        angle=adjust(id,'deg',angle,179,1)
        if(id==='ten'&&angle<=169) angle+=10
        if(id==='back'&&angle>10) angle-=10
      },
      check(){
        if(!fits()) return fail(`${left}＋${right}＝${base}，两杆只能平铺，围不出三角形。`)
        if(right!==target) return fail(`骨架围起来了，但顶角还${right<target?'大于':'小于'}90°。`)
        const sum=known[0]+known[1]+angle
        return angle===missing?win(`两短杆之和大于底杆，${known.join('°＋')}°＋${angle}°＝180°。`):fail(`三个角合计 ${sum}°，比 180° ${sum>180?'多':'少'}了 ${Math.abs(sum-180)}°。`)
      }
    }
  })

  // 城市花圃。每一块拼片保留自己的颜色。
  register('18', function(level) {
    const [name,area,instruction]=[
      ['平行四边形',12,'底 4 格，高 3 格。把右端尖角移到左边。'],
      ['三角形',6,'底 4 格，高 3 格。拼上同样的一块，再只给原花圃订草。'],
      ['梯形和两块尖角',7,'梯形上底 2 格、下底 4 格、高 2 格。下方两块各占半格，拼合后估算总用地。']
    ][level]
    let joined=false, count=0
    const unit=level===2?'平方千米':'公顷'
    const amount=()=>level===2?count/100:count
    return {
      goal:`${name}花圃，每格边长 100 米。${instruction}拼好后按${unit}订草，每次增加 ${level===2?'0.01 平方千米':'1 公顷'}。`,
      hint:'沿垂线量高。1 格是 10000 平方米，合 1 公顷，100 公顷才是 1 平方千米。留意拼图有没有多放一份。',
      view(){
        const pieces=[
          path('M1 0H4V3H0Z',jade,ink,.05)+path(joined?'M0 0H1L0 3Z':'M4 0H5L4 3Z',gold,ink,.05),
          path('M0 0V3H4Z',jade,ink,.05)+(joined?path('M0 0H4V3Z',gold,ink,.05):''),
          path('M0 0H2V2H0Z',jade,ink,.05)+path('M2 0V2H3V1Z',jade,ink,.05)+
            path(joined?'M2 0H3V1Z':'M3 1V2H4Z',gold,ink,.05)+
            path(joined?'M0 2V3H1Z M0 2H1V3Z':'M0 2V3H1Z M2 2H3V3Z',coral,ink,.05)
        ][level]
        const art=label(320,36,joined?(level===1?'金色为复制件':'拼合后的花圃'):name)+
          tap('join',`<g transform="translate(95 58) scale(67)">${pieces}<g opacity=".32">${repeat(7,i=>path('M'+i+' 0v3','none',ink,.025))}${repeat(4,i=>path('M0 '+i+'h6','none',ink,.025))}</g></g>`)+
          path('M530 58v201m-9 -201h18m-18 201h18')+label(578,170,'3 格')+
          label(320,310,`订草单 · ${amount()} ${unit}`)
        return {art,readout:`每格 100 米 × 100 米，已订 ${amount()} ${unit}。`,
          buttons:[['join',joined?'拆回原图':['移尖角','复制拼合','切拼尖角'][level]],...dial('grass',level===2?'0.01 平方千米':'1 公顷',count,18)]}
      },
      act(id){if(id==='join') joined=!joined; count=adjust(id,'grass',count,18)},
      check(){
        if(!joined) return fail('先把尖角或复制件拼到位，再按整格核对。')
        if(level===1&&count===12) return fail('铺满整块长方形会连复制件也算进去。原花圃只占一半。')
        if(count!==area) return fail(`订购量相当于 ${count} 格，${count<area?'还不够':'有多余'}。${level===2?'两块半格合计一格，别重复算。':'数垂直的行数，再看每行有几格。'}`)
        return win(['移走再补回，面积仍是 4 × 3＝12 公顷。','两份拼成 12 格，原来的一份占 6 公顷。','梯形占 6 格，尖角合计 1 格，7 公顷＝0.07 平方千米。'][level])
      }
    }
  })

  register('19', function(level) {
    const radius=[1,3,4][level], arc=[90,120,210][level]
    let r=2, trim=0, floor=0, sector=0
    const measure=n=>num(3.14*n)
    return {
      goal:`用圆规画直径 ${2*radius} 米的舞台。围边和地毯都刚好用完，划出 ${arc}° 灯区。圆周率取 3.14，每段围边长 3.14 米，每包地毯铺 3.14 平方米。`,
      hint:'用直径的一半开圆规。围边段数看直径，地毯包数看半径的平方。每转一格是整圈的十二分之一。',
      view(){
        const R=r*25, a=sector*Math.PI/6
        const disc=dot(184,169,R,paper)+dot(184,169,Math.min(R,25*Math.sqrt(floor)),jade)
        const beam=sector?path(`M184 169V${169-R}A${R} ${R} 0 ${sector>6?1:0} 1 ${184+R*Math.sin(a)} ${169-R*Math.cos(a)}Z`,gold):''
        const art=disc+tap('sector',beam+repeat(12,i=>`<g transform="rotate(${30*i} 184 169)">${path('M184 '+(169-R)+'v9')}</g>`))+
          `<circle cx="184" cy="169" r="${R+6}" fill="none" stroke="${coral}" stroke-width="9" pathLength="100" stroke-dasharray="${Math.min(100,50*trim/r)} 100"/>`+
          path('M184 169h'+R)+dot(184,169,5,ink)+
          box(358,29,262,282,paper,24)+label(489,77,'圆规 '+r+' 米')+label(489,136,'围边 '+measure(trim)+' 米')+
          label(489,195,'地毯 '+measure(floor)+' 平方米')+label(489,259,'灯区 '+sector*30+'°')
        return {art,readout:`围边 ${trim} 段，地毯 ${floor} 包，灯区占全圆的 ${sector}/12。超量部分留在场外。`,
          buttons:[...dial('r','半径',r,5,1),...dial('rim','围边',trim,12),...dial('mat','地毯',floor,20),['rim4','围边加 4 段',trim>8],['mat5','地毯加 5 包',floor>15],['sector','灯区转 30°'],['quarter','灯区转 90°']]}
      },
      act(id){
        r=adjust(id,'r',r,5,1); trim=adjust(id,'rim',trim,12); floor=adjust(id,'mat',floor,20)
        if(id==='rim4'&&trim<=8)trim+=4
        if(id==='mat5'&&floor<=15)floor+=5
        if(id==='quarter')sector=(sector+3)%12
        if(id==='sector') sector=(sector+1)%12
      },
      check(){
        if(r!==radius) return fail(`现在直径为 ${2*r} 米。圆规量的是半径。`)
        if(trim!==2*r) return fail(`围边${trim>2*r?'太长':'不够长'}，一圈长 3.14 × 直径。`)
        if(floor!==r*r) return fail(`地毯${floor>r*r?'有剩余':'没铺满'}，面积用 3.14 × 半径 × 半径，单位是平方米。`)
        if(sector*30!==arc) return fail(`灯区现在是 ${sector*30}°，每格占 360° 的十二分之一。`)
        return win(`围边长 ${measure(trim)} 米，铺地面积 ${measure(floor)} 平方米，${sector} 格正好转过 ${arc}°。`)
      }
    }
  })

  register('20', function(level) {
    const [w,d,h]=[[2,2,2],[4,2,3],[5,3,2]][level]
    const names=['前','右','后','左','底','盖'], sizes=[w*h,d*h,w*h,d*h,w*d,w*d]
    const exposed=names.map((_,i)=>!(level===0&&i===4||level>=1&&i===5||level===2&&i===2))
    const paperArea=()=>sizes.reduce((s,v,i)=>s+(marked[i]?v:0),0)
    let flat=false, below=level===2, marked=names.map(()=>true)
    return {
      goal:`长、宽、高分别为 ${w}、${d}、${h} 厘米。展开纸样，${['只给外侧四周和盖贴纸，底不贴','标出无盖盒的开口，给其余面贴纸','先把盖片移到折回不重叠的位置，再做无盖盒，后面靠墙也不贴纸'][level]}。点面切换，金色贴纸，白色不贴。`,
      hint:'前、右、后、左围成一圈。底和盖要分居这一排的两侧。用纸量只加金色面的面积。',
      view(){
        const u=Math.min(32,260/(2*d+h)), x=320-(w+d)*u,y=164-h*u/2
        const faces=[[0,0,w,h],[w,0,d,h],[w+d,0,w,h],[2*w+d,0,d,h],[0,h,w,d],[w+d,below?h:-d,w,d]]
        const art=flat?faces.map(([a,b,c,e],i)=>tap('face'+i,box(x+a*u,y+b*u,c*u,e*u,marked[i]?gold:paper)+label(x+(a+c/2)*u,y+(b+e/2)*u+8,names[i]))).join('')+
          label(320,325,below?'盖和底在同侧':'盖和底在两侧'):
          tap('open',box(160,110,w*50,h*50,gold)+path(`M160 110l${d*36} ${-d*24}h${w*50}l${-d*36} ${d*24}Z`,paper)+
            path(`M${160+w*50} 110l${d*36} ${-d*24}v${h*50}l${-d*36} ${d*24}Z`,jade)+label(160+w*25,118+h*25,'前')+label(320,316,'点纸盒展开'))
        return {art,readout:flat?`金色共 ${paperArea()} 平方厘米。未贴纸的面有${names.filter((_,i)=>!marked[i]).join('、')||'零个'}。`:'纸样还未展开。',
          buttons:flat?[...names.map((s,i)=>['face'+i,(marked[i]?'揭下':'贴上')+s+'面']),['flip','盖片换侧']]:[['open','展开纸样']]}
      },
      act(id){
        if(id==='open') flat=true
        if(flat&&id==='flip') below=!below
        if(flat&&/^face[0-5]$/.test(id)) marked[+id[4]]=!marked[+id[4]]
      },
      check(){
        if(!flat) return fail('展开后先找四个侧面。')
        if(below) return fail('盖和底折回会叠在一起。先把盖片移到另一侧。')
        const i=marked.findIndex((m,j)=>m!==exposed[j])
        if(i>=0) return fail(`${names[i]}面${marked[i]?'多算':'漏算'}了 ${sizes[i]} 平方厘米。${i===5&&level?'无盖处是开口。':''}`)
        return win(`折回无重叠，用纸面积为 ${sizes.filter((_,i)=>marked[i]).join('＋')}＝${paperArea()} 平方厘米。`)
      }
    }
  })

  register('22', function(level){
    const [start,volume]=[[600,200],[1000,350],[1400,500]][level]
    let water=0, depth=0, estimate=0
    return {
      goal:`把 2 升水分装到量筒和水壶，量筒先装 ${start/1000} 升。再把石块完全浸入，登记石块体积（登记每步 50 毫升）。`,
      hint:'1 升是 1000 毫升。石块入水前先记水量。只浸一半时，排开的水也只对应一半石块。',
      view(){
        const reading=water+volume*depth/2, y=297-reading*.1, h=volume*.2
        const art=box(227,97,150,200,paper)+box(227,y,150,297-y,'#83d7ee')+
          repeat(21,i=>path(`M227 ${297-i*10}h${i%5?12:28}`,'none',ink,2))+
          repeat(5,i=>label(172,305-i*50,i*500))+
          box(278,y-h*(1-depth/2),75,h,'#b19887',3)+
          path(`M265 ${y}H415`,'none',coral,4)+
          box(450,124,140,166,paper,18)+box(458,282-(2000-water)*.073,124,(2000-water)*.073,'#83d7ee',10)+
          path('M590 153q75 32 0 90')+label(520,99,'水壶')+label(520,223,num((2000-water)/1000)+' 升')+
          label(142,42,'量筒 · 毫升')+label(500,42,['悬起','浸入一半','完全浸入'][depth])+label(320,333,'登记 '+estimate*50+' 毫升')
        const locked=depth!==0
        return {art,readout:`入水前 ${water} 毫升，当前刻度 ${reading} 毫升。已登记 ${estimate*50} 毫升。`,
          buttons:[['pour','倒入 200 毫升',locked||water>=1400],['return','倒回 200 毫升',locked||!water],['lower','下放半块',water<600||depth===2],['lift','提起石块',!depth],...dial('record','登记',estimate,40)]}
      },
      act(id){
        if(!depth) water=clamp(water+(id==='pour'?200:id==='return'?-200:0),0,1400)
        if(id==='lower'&&water>=600) depth=Math.min(2,depth+1)
        if(id==='lift') depth=0
        estimate=adjust(id,'record',estimate,40)
      },
      check(){
        if(water!==start) return fail(`初始水量是 ${water/1000} 升。先提起石块，按 1 升＝1000 毫升分装。`)
        if(depth<2) return fail(depth?'只有半块在水下，此时的刻度差不是整块体积。':'还没有浸入石块。')
        if(estimate*50===start+volume) return fail('最后的读数还包括原来的水，要减去初始水量。')
        if(estimate*50!==volume) return fail(`登记值${estimate*50>volume?'偏大':'偏小'}。从 ${start} 数到 ${start+volume}，每 100 毫升相当于两次登记增量。`)
        return win(`${start+volume}－${start}＝${volume} 毫升，石块体积是 ${volume} 立方厘米。`)
      }
    }
  })

  register('23', function(level){
    const [r,H,h]=[[1,4,4],[2,6,3],[3,8,6]][level]
    let open=false, strips=0, scoops=0
    const ellipse=(x,y,R,c)=>`<ellipse cx="${x}" cy="${y}" rx="${R}" ry="12" fill="${c}" stroke="${ink}" stroke-width="3"/>`
    return {
      goal:`圆柱和圆锥底面半径都是 ${r} 厘米，柱高 ${H} 厘米，锥高 ${h} 厘米。展开圆柱侧面，用等高、每条宽 3.14 厘米的纸围一圈，再用整锥沙装满圆柱，不能溢出。圆周率取 3.14。`,
      hint:'展开长方形的宽等于底面周长。同底时，一满锥倒入柱中，沙面上升锥高的三分之一，不一定是柱高的三分之一。',
      view(){
        const R=r*19, top=208-18*H, sand=208-18*Math.min(H,scoops*h/3)
        const art=label(155,32,`圆锥 · 高 ${h}`)+label(457,32,`圆柱 · 高 ${H}`)+
          tap('pour',path(`M${155-R} ${208-h*18}H${155+R}L155 208Z`,gold)+ellipse(155,208-h*18,R,'#e7a346'))+
          box(457-R,top,R*2,H*18,paper)+ellipse(457,208,R,paper)+
          (scoops?ellipse(457,208,R,gold)+box(457-R,sand,2*R,208-sand,gold)+ellipse(457,sand,R,'#e7a346'):'')+
          ellipse(457,top,R,'none')+path('M257 146h75m-15 -14 15 14 -15 14')+
          (open?repeat(strips,i=>box(80+i*60,252,60,H*9,jade))+path(`M80 241h${2*r*60}m0 -8v16M80 233v16`)+label(555,289,'侧面纸'):tap('open',box(172,252,296,66,paper,22)+label(320,294,'展开圆柱侧面')))
        return {art,readout:`侧纸宽 ${num(strips*3.14)} 厘米，已倒 ${scoops} 锥。${scoops*h>H*3?'沙已溢出。':'沙面高度 '+(scoops*h%3?scoops*h+'/3':scoops*h/3)+' 厘米。'}`,
          buttons:[...(open?dial('wrap','纸条',strips,7):[['open','展开侧面']]),['pour','倒入一满锥',scoops*h>3*H],['empty','倒空圆柱',!scoops]]}
      },
      act(id){
        if(id==='open') open=true
        if(open) strips=adjust(id,'wrap',strips,7)
        if(id==='pour'&&scoops*h<=3*H) scoops++
        if(id==='empty') scoops=0
      },
      check(){
        if(!open||strips!==2*r) return fail(`侧纸${strips<2*r?'还不够宽':'会重叠'}。展开宽度是 3.14 × 底面直径，不是底面积。`)
        if(scoops*h>3*H) return fail('已经溢出，倒空重试。每锥让沙面升高锥高的三分之一。')
        if(scoops*h<3*H) return fail(scoops===3?'三锥只能装到锥高，柱子更高。':`还没满。每锥相当于同底、高 ${h}/3 厘米的圆柱。`)
        return win(`一圈宽 ${num(strips*3.14)} 厘米，${scoops} × ${h} ÷ 3＝${H} 厘米，沙面刚到柱口。`)
      }
    }
  })

  // 照片只约束投影，不绑定某一种积木答案。数组由后排往前排读。
  register('24', function(level){
    const [n,top,front,side]=[
      [2,'1011',[2,1],[1,2]],
      [2,'1111',[2,3],[3,2]],
      [3,'011110101',[3,2,3],[3,2,3]]
    ][level]
    const stack=Array(n*n).fill(0)
    const names=stack.map((_,i)=>['后','中','前'][Math.floor(i/n)*2/(n-1)]+['左','中','右'][i%n*2/(n-1)])
    const heights=sideways=>Array.from({length:n},(_,k)=>Math.max(...stack.filter((_,i)=>sideways?Math.floor(i/n)===n-1-k:i%n===k)))
    function projection(x,target,actual){
      return grid(x,76,n,3,36,(a,b)=>target[a]>=3-b?gold:paper)+grid(x,207,n,3,36,(a,b)=>actual[a]>=3-b?jade:paper)
    }
    return {
      goal:'照三张金色照片搭积木。左图金框是俯视有积木的位置，数字是实搭层数。逐格点按加一块，3 层再点清空。让实搭俯视和两张绿色投影都吻合。',
      hint:'正面从左往右看每列最高层；右面从前往后看每排最高层。矮块可能完全被挡住，俯视有标记的地方仍要搭。',
      view(){
        const f=heights(false),s=heights(true),u=210/n
        const art=label(149,38,'俯视 · 后')+stack.map((v,i)=>{
          const x=44+i%n*u,y=60+Math.floor(i/n)*u
          return tap('cell'+i,box(x,y,u,u,top[i]==='1'?gold:paper)+box(x+8,y+8,u-16,u-16,v?jade:paper,9)+label(x+u/2,y+u/2+9,v))
        }).join('')+label(149,310,'前 ↑')+label(378,44,'正面')+label(543,44,'右面')+
          projection(378-18*n,front,f)+projection(543-18*n,side,s)
        return {art,readout:`已搭 ${stack.reduce((a,b)=>a+b)} 块。正面从左到右 ${f.join('、')} 层，右面从前到后 ${s.join('、')} 层。`,buttons:stack.map((v,i)=>['cell'+i,names[i]+(v===3?'清空':'＋1')])}
      },
      act(id){const k=stack.findIndex((_,i)=>id==='cell'+i); if(k>=0) stack[k]=(stack[k]+1)%4},
      check(){
        const i=stack.findIndex((v,k)=>Boolean(v)!==(top[k]==='1'))
        if(i>=0) return fail(`${names[i]}格${stack[i]?'多放了积木':'不能空着，可能有被挡住的积木'}。先比俯视图。`)
        for(const right of [false,true]){
          const target=right?side:front, actual=heights(right), k=actual.findIndex((v,j)=>v!==target[j])
          if(k>=0) return fail(`${right?'右面从前数':'正面从左数'}第 ${k+1} 列最高 ${actual[k]} 层，照片是 ${target[k]} 层。看最高处，不把层数相加。`)
        }
        return win('俯视占格一致，正面和右面每列的最高层也相同。被遮住的积木不一定能从侧面数清。')
      }
    }
  })

  register('25', function(level){
    const [x0,y0,scale,legs]=[[1,2,500,[['东',15]]],[2,1,1000,[['北',30],['东',20]]],[5,4,2000,[['西',60],['南',40],['东',20]]]][level]
    const dirs=['东','北','西','南'], keys=['east','north','west','south']
    let x=0,y=0,drawing=false,steps=[],metres=0
    const px=i=>60+50*i, py=i=>292-50*i
    const next=d=>[x+[1,0,-1,0][d],y+[0,1,0,-1][d]]
    const outside=([a,b])=>a<0||a>6||b<0||b>5
    const survey=legs.map(([d,m])=>`向${d} ${m} 米`)
    return {
      goal:`把旗子移到校门（${x0}，${y0}），插旗后沿实测路线${survey.join('，再')}。图上每格 1 厘米，比例尺 1∶${scale}。按段画出原路，不绕行。`,
      hint:'数对先横后纵，上北右东。把比例尺右边的厘米数除以 100，算出每格代表的米数，再量每段要走几格。',
      view(){
        const art=grid(60,42,6,5,50,()=>paper)
        const route=steps.map(([a,b])=>`L${px(a)} ${py(b)}`).join(' ')
        const map=art+
          repeat(7,i=>label(px(i),326,i))+repeat(6,i=>label(28,py(i)+8,i))+
          (route?path(`M${px(x0)} ${py(y0)} ${route}`,'none',coral,8):'')+
          (drawing?dot(px(x0),py(y0),10,gold):'')+dot(px(x),py(y),9,jade)+
          path(`M${px(x)} ${py(y)}v-35l29 10 -29 10Z`,coral)+label(531,48,'北 ↑')+
          survey.map((s,i)=>label(530,110+i*46,s)).join('')+label(530,267,'已画 '+steps.length+' 格')+label(530,310,metres+' 米')
        return {art:map,readout:`当前位置（${x}，${y}）。${drawing?'图上 '+steps.length+' 厘米，实地 '+metres+' 米。':'先定位，插旗前不计路程。'}`,
          buttons:[...keys.map((k,d)=>[k,'向'+dirs[d],outside(next(d))||steps.length>=20]),drawing?['undo','退一格',!steps.length]:['flag','插旗起测']]}
      },
      act(id){
        if(id==='flag'&&!drawing){
          if(x!==x0||y!==y0) return `校门横坐标是 ${x0}，纵坐标是 ${y0}，当前还没对准。`
          drawing=true
        }
        if(id==='undo'&&steps.length){steps.pop();[x,y]=steps.at(-1)||[x0,y0]}
        const d=keys.indexOf(id)
        if(d>=0&&!outside(next(d))&&steps.length<20){[x,y]=next(d);if(drawing) steps.push([x,y,d])}
        metres=steps.length*scale/100
      },
      check(){
        if(!drawing) return fail('还没在校门插旗。先横后纵，不能把两个坐标颠倒。')
        let i=0
        for(const [dir,m] of legs){
          for(let j=0;j<m*100/scale;j++,i++){
            if(!steps[i]||dirs[steps[i][2]]!==dir) return fail(`第 ${i+1} 格要向${dir}。每格代表 ${scale/100} 米，已画错的线段可以退回。`)
          }
        }
        return steps.length===i?win(`路线各段方向正确，图上 ${i} 厘米对应实地 ${metres} 米。`):fail(`走过头了，末尾多画了 ${steps.length-i} 格。`)
      }
    }
  })

  register('26', function(level){
    // 以红钉为局部原点，屏幕坐标顺时针转四分之一圈。
    const points=[[0,0],[2,0],[2,-1],[1,-1],[1,-2],[0,-1]]
    const [tx,ty,turns,mirror]=[[5,4,0,false],[3,3,1,false],[8,4,3,true]][level]
    let x=2,y=5,t=0,flipped=false
    function shape(a,b,k,f){
      return points.map(([i,j])=>{
        if(f) i=-i
        for(let q=0;q<k;q++) [i,j]=[-j,i]
        return [i+a,j+b]
      })
    }
    const target=shape(tx,ty,turns,mirror)
    const inside=coords=>coords.every(([a,b])=>a>=0&&a<=12&&b>=0&&b<=8)
    const draw=(coords,color,stroke)=>path('M'+coords.map(([a,b])=>`${104+a*36} ${26+b*36}`).join('L')+'Z',color,stroke,4)
    const moves=()=>[
      ['left','左移',x-1,y,t,flipped],['right','右移',x+1,y,t,flipped],['up','上移',x,y-1,t,flipped],['down','下移',x,y+1,t,flipped],
      ...(level?[['rotate','绕钉顺转 90°',x,y,(t+1)%4,flipped]]:[]),
      ...(level===2?[['reflect','沿竖轴翻折',12-x,y,(4-t)%4,!flipped]]:[])
    ]
    return {
      goal:'把青色剪纸完全覆盖到金色轮廓上，红钉要对准金圈。每次移动一格。'+['只用平移。','还要绕红钉顺时针旋转。','还要沿中间竖线翻折并绕钉旋转。'][level],
      hint:'先比缺口朝向。平移不改朝向，旋转时红钉不动，沿竖轴翻折时钉到轴的格数不变，左右交换。',
      view(){
        const art=grid(104,26,12,8,36,()=>paper)+(level===2?path('M320 10V330','none',coral,5):'')+
          draw(target,gold,'#af6100')+`<g opacity=".72">${draw(shape(x,y,t,flipped),jade,ink)}</g>`+
          dot(104+tx*36,26+ty*36,14,gold)+dot(104+x*36,26+y*36,8,coral)+label(51,168,'左')+label(588,168,'右')
        return {art,readout:`红钉从左往右 ${x} 格，从上往下 ${y} 格。${flipped?'纸背朝上。':'纸面朝上。'}`,
          buttons:moves().map(([id,name,...state])=>[id,name,!inside(shape(...state))])}
      },
      act(id){
        const move=moves().find(m=>m[0]===id)
        if(move&&inside(shape(...move.slice(2)))) [x,y,t,flipped]=move.slice(2)
      },
      check(){
        if(flipped!==mirror) return fail('缺口左右次序还相反，光靠转动无法翻到背面。沿竖轴翻折看看。')
        if(t!==turns) return fail('缺口方向不对。绕红钉旋转时，红钉应留在原来的格点。')
        if(x!==tx||y!==ty) return fail(`朝向正确，钉和圈还相差横向 ${Math.abs(x-tx)} 格、纵向 ${Math.abs(y-ty)} 格。`)
        return win(['每个顶点都移动了同样的方向和距离。','绕固定红钉转动，顶点到钉的距离不变。','翻折后对应点到竖轴等距，再配合绕钉转动和平移，轮廓完全吻合。'][level])
      }
    }
  })
})()
