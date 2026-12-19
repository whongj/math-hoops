(function () {
  'use strict';
  const ink = '#153f42', teal = '#128477', orange = '#eb8542', blue = '#3978b9', paper = '#fffdf4';
  const repeat = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('');
  const box = (x,y,w,h,c,r=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const dot = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const line = (x,y,u,v,c=ink,w=3) => `<path d="M${x} ${y} L${u} ${v}" stroke="${c}" stroke-width="${w}"/>`;
  const label = (x,y,s,size=24) => `<text x="${x}" y="${y}" font-size="${size}">${s}</text>`;
  const pass = message => ({ok:true,message});
  const fail = message => ({ok:false,message});
  const pair = (key,title,n,min,max,unit='1') => [
    [key+'-down',title+' −'+unit,n<=min], [key+'-up',title+' +'+unit,n>=max]
  ];
  function step(id,key,n,min,max) {
    if (id===key+'-down' && n>min) return n-1;
    if (id===key+'-up' && n<max) return n+1;
    return n;
  }

  register('11', function(level) {
    // Both lanes use the same clock. Freeze at the scheduled station time.
    const [start,v,time,station,maxSpeed] = [[20,-2,4,12,5],[8,2,4,16,6],[8,2,6,20,5]][level];
    let speed=2, wait=0, ran=false;
    const x = n => 52+17*n;
    function train(pos,y,c,dir) {
      return `<g transform="translate(${x(pos)} ${y}) scale(${dir} 1)">
        <path d="M-32 0V-35Q-32 -45 -20 -45H9Q20 -45 32 -14V0Z" fill="${c}"/>
        <path d="M3 -37H12L22 -17H3Z" fill="white"/>`+
        box(-24,-36,18,19,paper,3)+dot(-18,2,8,ink)+dot(18,2,8,ink)+`</g>`;
    }
    return {
      goal:`甲从0千米处向右开，乙从${start}千米处立即向${v<0?'左':'右'}开，每分钟2千米。调甲的速度和延时，让两车同时到达${station}千米站，试跑验证。`,
      hint:`乙到站用时等于路程除以速度。${v<0?'相向时两车每分钟合计缩短多少距离？':'同向时先算甲出发时的间距，再用两车的速度差追赶。'}`,
      view() {
        const a=ran?(time-wait)*speed:0, b=ran?station:start;
        const art=box(x(station)-21,55,42,211,'#ffdb86',8)+label(x(station),39,station+' 千米站')+
          [134,236].map(y=>line(28,y,612,y,ink,8)+repeat(16,i=>line(x(i*2),y-6,x(i*2),y+6))).join('')+
          train(a,121,orange,1)+train(b,223,blue,Math.sign(v))+
          repeat(6,i=>label(x(i*6),298,i*6));
        return {art,readout:`甲（橙）每分钟${speed}千米，延时${wait}分钟。${ran?'第'+time+'分钟':'出发前'}，甲在${a}千米，乙在${b}千米。`,
          buttons:[...pair('speed','甲速',speed,1,maxSpeed),...pair('wait','延时',wait,0,time-1),['run','试跑到乙进站']]};
      },
      act(id) {
        speed=step(id,'speed',speed,1,maxSpeed);
        wait=step(id,'wait',wait,0,time-1);
        ran=id==='run';
      },
      check() {
        if (!ran) return fail('试跑一次，看看乙到站时甲在哪里。');
        const d=(time-wait)*speed-station;
        if (d) return fail(`乙到站时甲已行驶${time-wait}分钟，${d>0?'越过站台':'距站台还差'}${Math.abs(d)}千米。`);
        return pass(`甲出发时间距${start+wait*v}千米，两车每分钟缩短${speed}${v<0?'＋':'−'}2＝${speed-v}千米，${time-wait}分钟后在站台碰面。`);
      }
    };
  });

  register('12', function(level) {
    const [a,b,delay]=[[6,6,0],[6,12,0],[8,12,3]][level];
    let hours=1, joined=false;
    function strip(y,left,right) {
      return box(80,y,480,46,paper,6)+box(80,y,20*left,46,teal)+box(560-20*right,y,20*right,46,orange)+
        repeat(25,i=>line(80+i*20,y,80+i*20,y+46,ink,i%6?1:3));
    }
    return {
      goal:`墙分成24格。甲单独刷完需${a}小时，乙需${b}小时。甲开工，乙${delay?'晚'+delay+'小时':'同时'}加入。排入乙队，预测从开工到刚好刷完的时长。`,
      hint:'先用24除以各队单独所需时间。扣掉甲独自刷的格数后，剩下的墙每小时能刷几格？',
      view() {
        const left=hours*24/a, right=joined?Math.max(0,hours-delay)*24/b:0;
        const art=label(320,39,joined?'两队合作每小时刷墙能力':'甲队每小时刷墙能力')+strip(57,24/a,joined?24/b:0)+
          label(320,156,`第 ${hours} 小时末 · 合计 ${left+right} 格`)+strip(179,Math.min(left,24),Math.min(right,Math.max(0,24-left)))+
          repeat(2,i=>box(87+290*i,260,61,28,i?orange:teal,8)+line(118+290*i,288,118+290*i,320)+label(233+290*i,289,(i?'乙 ':'甲 ')+(i?right:left)+' 格'));
        return {art,readout:`甲施工${hours}小时，乙${joined?'施工'+Math.max(hours-delay,0)+'小时':'还未排班'}。墙面最多显示24格。`,
          buttons:[['join',joined?'撤下乙队':'排入乙队'],...pair('time','预测',hours,1,a+b,'1小时')]};
      },
      act(id) { if (id==='join') joined=!joined; hours=step(id,'time',hours,1,a+b); },
      check() {
        if (!joined) return fail('还缺乙队的进度。两队同时施工时，每小时的工作量要合起来。');
        const d=hours*24/a+Math.max(0,hours-delay)*24/b-24;
        return d?fail(`按这份排班${d>0?'多安排了':'还剩'}${Math.abs(d)}格，单独完工的时长不能直接相加。`):
          pass(`甲独自刷${delay*24/a}格，合作时每小时刷${24/a}＋${24/b}格，合计正好24格。`);
      }
    };
  });

  register('14', function(level) {
    const [w,h,targets]=[[2,1,[4,6]],[2,3,[4,6]],[3,2,[6,9,12]]][level];
    let width=w,height=h;
    const marks=new Map();
    const x=n=>57+23*n,y=n=>282-23*n;
    return {
      goal:`原海报宽${w}、高${h}。保持形状，分别把宽为${targets.join('、')}的海报标在图上。横轴是宽，纵轴是高，同宽再标可覆盖。`,
      hint:'宽变为原来的几倍，高也要变为原来的几倍。检查各点和原点是否共线。',
      view() {
        const art=repeat(13,i=>line(x(i),y(0),x(i),y(10),'#accdc7',2))+
          repeat(11,i=>line(x(0),y(i),x(12),y(i),'#accdc7',2))+
          line(x(0),y(0),x(12),y(0))+line(x(0),y(0),x(0),y(10))+
          repeat(7,i=>label(x(2*i),314,2*i))+repeat(5,i=>label(29,y(2*i+2)+8,2*i+2))+
          line(x(0),y(0),x(Math.min(12,10*w/h)),y(Math.min(10,12*h/w)),teal)+dot(x(w),y(h),6,ink)+
          [...marks].map(([u,v])=>dot(x(u),y(v),9,blue)).join('')+
          `<circle cx="${x(width)}" cy="${y(height)}" r="13" fill="none" stroke="${orange}" stroke-width="5"/>`+
          label(485,41,'海报预览')+box(485-10*width,169-10*height,20*width,20*height,ink)+
          box(489-10*width,173-10*height,20*width-8,20*height-8,paper)+
          `<g transform="translate(485 169) scale(${width/10} ${height/10})">`+
          dot(30,-32,30,orange)+`<path d="M-60 60L-16 -37L20 18L42 -4L60 60Z" fill="${teal}"/></g>`+
          label(485,311,`宽 ${width} × 高 ${height}`);
        return {art,readout:'蓝点记录（宽，高）'+([...marks].map(([u,v])=>`（${u}，${v}）`).join('')||'暂无')+'。橙圈是当前位置。',
          buttons:[...pair('w','宽',width,1,12),...pair('h','高',height,1,10),['pin','标点',!targets.includes(width)]]};
      },
      act(id) {
        width=step(id,'w',width,1,12); height=step(id,'h',height,1,10);
        if (id==='pin' && targets.includes(width)) marks.set(width,height);
      },
      check() {
        for (const u of targets) {
          if (!marks.has(u)) return fail(`还没有标出宽为${u}的海报。`);
          if (marks.get(u)*w!==u*h) return fail(`宽放大到${u/w}倍，高从${h}变成${marks.get(u)}，倍数不同。调整高度后重新标点。`);
        }
        return pass(`每张海报的高与宽之比都是${h}∶${w}，这些点和原点在一条直线上。`);
      }
    };
  });

  register('15', function(level) {
    const [juice,water,total,pct]=[[2,4,8,50],[3,5,12,25],[3,5,15,40]][level];
    let j=juice,w=water;
    function beaker(cx,n,fraction) {
      const top=272-14*n;
      return box(cx-90,48,180,232,paper,12)+box(cx-82,top,164,n*14,'#8dd7e8')+
        box(cx-82,272-14*fraction,164,14*fraction,orange)+
        repeat(16,i=>line(cx-82,272-14*i,cx-(i%5?70:54),272-14*i,ink,2))+
        `<path d="M${cx-90} 48v222q0 10 10 10h160q10 0 10 -10V48" stroke="${ink}" stroke-width="5" fill="none"/>`;
    }
    return {
      goal:`原配方浓度${pct}%。现有原汁${juice}勺和水${water}勺。补到${total}勺并恢复原浓度，只能撤回自己加的量。`,
      hint:'把目标总勺数乘原配方百分数，得到需要的原汁勺数。余下的才是水。',
      view() {
        const n=j+w;
        return {art:label(165,33,'原配方 '+pct+'%')+label(475,33,'调配杯 '+n+' 勺')+
          beaker(165,total,total*pct/100)+beaker(475,n,j)+
          label(165,318,'橙色 · 原汁')+label(475,318,'蓝色 · 水'),
          readout:`原汁${j}勺，水${w}勺，原汁占总量${j}/${n}。图中分层显示用量。`,
          buttons:[...pair('juice','原汁',j,juice,total-w,'1勺'),...pair('water','水',w,water,total-j,'1勺')]};
      },
      act(id) { j=step(id,'juice',j,juice,total-w); w=step(id,'water',w,water,total-j); },
      check() {
        if (j+w!==total) return fail(`还差${total-j-w}勺。算浓度时，分母要包括原汁和水。`);
        if (100*j!==pct*total) return fail(`${j}/${total}${100*j>pct*total?'高于':'低于'}${pct}%，撤回部分${100*j>pct*total?'原汁换水':'水换原汁'}。`);
        return pass(`原汁占${j}/${total}＝${pct}%，水有${w}勺，两项都符合原配方。`);
      }
    };
  });

  register('16', function(level) {
    // Prices in jiao, bills start with exactly one flat fee.
    const [kg,a,b]=[[3,[1,60,20],[1,90,10]],[5,[1,55,25],[2,80,20]],[6,[3,95,15],[2,80,20]]][level];
    let weighed=false, counts=[0,0], order=-1;
    const money=n=>(n/10).toFixed(1);
    const fee=(r,i)=>r[1]+r[2]*counts[i];
    const rate=r=>`首${r[0]}千克${money(r[1])}元，续重每千克${money(r[2])}元`;
    return {
      goal:`称重，给两家账单补齐续重，再寄给便宜的一家。甲${rate(a)}。乙${rate(b)}。`,
      hint:'两张账单都已收首重费。各自用总重减去首重，只对剩下的千克数加收续重费。',
      view() {
        const art=box(44,122,151,15,ink,6)+box(54,138,131,72,teal,12)+
          box(65,151,109,44,paper,6)+label(119,181,weighed?kg+' kg':'待称')+
          box(63,41,113,81,'#d19653',5)+box(108,41,23,81,'#f4d29c')+box(73,86,36,23,paper)+
          [a,b].map((r,i)=>{
            const y=23+145*i;
            return box(216,y,401,132,order===i?'#ffe1a1':paper,15)+
              label(416,y+36,`${'甲乙'[i]} · ${money(r[1])} ＋ ${counts[i]} × ${money(r[2])} 元`)+
              repeat(r[0]+counts[i],k=>box(230+k*29,y+59,25,46,k<r[0]?teal:orange,6))+
              label(550,y+91,money(fee(r,i))+'元');
          }).join('')+label(119,265,'绿 · 首重')+label(119,306,'橙 · 续重');
        return {art,readout:weighed?`包裹${kg}千克。甲计${counts[0]+a[0]}千克，乙计${counts[1]+b[0]}千克。${order<0?'待选承运方':'已选'+'甲乙'[order]}。`:'请先把包裹称重，每格代表1千克。',
          buttons:weighed?[...pair('a','甲续重',counts[0],0,kg,'1千克'),...pair('b','乙续重',counts[1],0,kg,'1千克'),['send-a','选甲'],['send-b','选乙']]:[['weigh','称包裹']]};
      },
      act(id) {
        if (id==='weigh') weighed=true;
        if (!weighed) return;
        counts=[step(id,'a',counts[0],0,kg),step(id,'b',counts[1],0,kg)];
        order=id==='send-a'?0:id==='send-b'?1:-1;
      },
      check() {
        if (!weighed) return fail('先称包裹，才能确定续重。');
        for (const [i,r] of [a,b].entries()) {
          if (counts[i]+r[0]!==kg) return fail(`${'甲乙'[i]}首重已含${r[0]}千克，现又算了${counts[i]}千克，合计与秤上不符。`);
        }
        const diff=fee(a,0)-fee(b,1);
        if (order<0) return fail('两张账单都已算好，比较总价再选承运方。');
        if (order!==(diff<0?0:1)) return fail('这家总价更高。要把首重费和续重费合起来比。');
        return pass(`甲${money(fee(a,0))}元，乙${money(fee(b,1))}元，这次节省${money(Math.abs(diff))}元。`);
      }
    };
  });

  register('27', function(level) {
    const data=[[2,6,4],[4,6,2,12],[10,20,10,30,30]][level];
    const scale=[1,2,5][level], trend=level>0;
    let n=0, chart='', avg=0, end=1;
    const x=i=>122+i*(430/(data.length-1)), y=v=>264-34*v/scale;
    const sum=data.reduce((a,b)=>a+b);
    return {
      goal:`采集从8时起连续${data.length}个整点的进站人数。按要求${trend?'连起各时点展示变化，并标出人数增加最多的一段':'用独立直条比较各时点人数'}，再调出平均线。`,
      hint:'看纵轴每格代表几人。平均线的高度等于总人数除以采集次数。相邻两次的人数差能说明变化。',
      view() {
        const art=label(320,34,`每格 ${scale} 人 · 平均线 ${avg*scale} 人`)+
          repeat(7,i=>label(34,y(i*scale)+8,i*scale)+line(68,y(i*scale),605,y(i*scale),'#b3d3ce',2))+
          repeat(data.length,i=>label(x(i),311,(8+i)+'时'))+
          repeat(n,i=>{
            const h=y(data[i]);
            if (chart==='bar') return box(x(i)-27,h,54,264-h,teal,5);
            return (chart==='line' && i?line(x(i-1),y(data[i-1]),x(i),h,i===end?orange:teal,7):'')+dot(x(i),h,10,ink);
          })+`<path d="M68 ${y(avg*scale)}H605" stroke="${blue}" stroke-width="4" stroke-dasharray="12 7"/>`;
        return {art,readout:`已采${n}/${data.length}次。${data.slice(0,n).join('、')||'暂无数据'}${n?'人':''}。${chart==='line'&&n>end?'橙段 '+(7+end)+'至'+(8+end)+'时':chart==='bar'?'条形图':chart==='line'?'折线图，标记段数据未齐':'待选图形'}`,
          buttons:[['scan','采集下一时点',n===data.length],['bar','条形图'],['line','折线图'],...pair('avg','平均线',avg,0,6,scale+'人'),
            ...(trend&&chart==='line'?[['next','轮换标记段']]:[])]};
      },
      act(id) {
        if (id==='scan' && n<data.length) n++;
        if (id==='bar'||id==='line') chart=id;
        if (id==='next') end=end%(data.length-1)+1;
        avg=step(id,'avg',avg,0,6);
      },
      check() {
        if (n<data.length) return fail(`还缺${data.length-n}次记录，先把时点采齐。`);
        if (chart!==(trend?'line':'bar')) return fail(trend?'要连起相邻时点，观察哪一段上升最多。':'要用独立直条的高度展示各时点人数。');
        if (avg*scale*n!==sum) return fail(`平均线推回的总数是${avg*scale}×${n}＝${avg*scale*n}人，记录合计${sum}人。`);
        const delta=data[end]-data[end-1];
        if (trend && data.some((v,i)=>i && v-data[i-1]>delta)) return fail(`标记段变化为${delta}人，还有上升更多的时段。`);
        return pass(`平均每次${sum}÷${n}＝${avg*scale}人。`+(trend?`最大增加量为${delta}人。`:'条形高度对应各次人数。'));
      }
    };
  });

  register('28', function(level) {
    const [litres,shares,target]=[[100,[50,30,20],25],[200,[40,40,20],60],[400,[30,50,20],110]][level];
    const names=['洗浴','厨房','浇花'], colors=[blue,orange,teal], rates=[50,25,50];
    let surveyed=false;
    const on=[false,false,false];
    const saved=i=>on[i]?litres*shares[i]*rates[i]/10000:0;
    const total=()=>saved(0)+saved(1)+saved(2);
    function point(percent) {
      const t=percent*Math.PI/50;
      return `${161+119*Math.sin(t)} ${161-119*Math.cos(t)}`;
    }
    return {
      goal:`查水表，读上周用水扇形图。打开节水装置，让本周恰好节省${target}升。每台只减少对应项目原用量的一部分，可随时关掉。`,
      hint:'三个扇形共占100%。用上周总量乘各项占比，再乘该装置的节水率，最后合计节省的升数。',
      view() {
        let start=0;
        const art=repeat(3,i=>{
          const end=start+shares[i];
          const sector=`<path d="M161 161 L${point(start)} A119 119 0 0 1 ${point(end)}Z" fill="${colors[i]}" stroke="${paper}" stroke-width="4"/>`;
          start=end;
          const y=25+i*97;
          return sector+box(304,y,314,87,on[i]?'#ffe3a3':paper,14)+dot(332,y+26,12,colors[i])+
            label(471,y+34,`${names[i]}占 ${shares[i]}%`)+label(460,y+69,`节水 ${rates[i]}% · ${on[i]?'已开':'已关'}`,22);
        })+label(161,320,'上周 '+(surveyed?litres+' 升':'？升'));
        return {art,readout:surveyed?`本周预计用水${litres-total()}升。已开启：${names.filter((_,i)=>on[i]).join('、')||'无'}。`:'只有占比，还不知道一周用了多少升。',
          buttons:surveyed?names.map((name,i)=>['tap-'+i,(on[i]?'关':'开')+name+'装置']):[['meter','查上周水表记录']]};
      },
      act(id) {
        if (id==='meter') surveyed=true;
        if (surveyed) names.forEach((_,i)=>{if (id==='tap-'+i) on[i]=!on[i];});
      },
      check() {
        if (!surveyed) return fail('先查总升数，扇形图只告诉你各项占多少。');
        const diff=total()-target;
        if (diff) return fail(`现节省${total()}升，比目标${diff>0?'多':'少'}${Math.abs(diff)}升。每项的节水率要乘这一项的用量，不是全周总量。`);
        return pass(`洗浴、厨房和浇花分别省了${saved(0)}、${saved(1)}、${saved(2)}升。${litres}－${total()}＝${litres-total()}升。`);
      }
    };
  });

  register('29', function(level) {
    // One character per recorded throw.
    const reels=[['11011','10110'],['1110011011','11011'],['1101101011','11101','1101111111']][level];
    const names=['小禾','阿乐','冬冬'];
    const hits=s=>s.split('1').length-1;
    const score=i=>hits(reels[i])/reels[i].length;
    let seen=0, recording=false;
    const tally=reels.map(s=>s.length), order=[];
    return {
      goal:'逐人回放套圈记录，计分器起初把每次投掷都算作套中。扣掉未中次数并登记，再按命中率从高到低安排领奖台。',
      hint:'内圈表示套中，偏开的圈表示未中。用每人的命中数除以自己的总投掷数，不能只比命中数。',
      view() {
        const art=label(320,34,'庙会回放 · 每个木桩代表一次投掷')+reels.map((s,i)=>{
          const y=89+77*i;
          return box(16,y-36,608,70,paper,16)+label(66,y+8,names[i])+
            (i<seen || (i===seen && recording)?repeat(s.length,k=>{
              const x=132+42*k, ok=s[k]==='1';
              return dot(x,y,8,ink)+`<circle cx="${x}" cy="${y+(ok?0:18)}" r="${ok?15:9}" fill="none" stroke="${ok?teal:orange}" stroke-width="5"/>`;
            })+label(578,y+8,tally[i]+'/'+s.length,21):label(320,y+8,'待回放'));
        }).join('')+label(320,321,'排名：'+(order.map(i=>names[i]).join(' → ')||'等待入场'));
        if (recording) return {art,readout:`${names[seen]}投${reels[seen].length}次，暂记中${tally[seen]}次。偏开的橙圈没有套中。`,
          buttons:[...pair('hit','命中',tally[seen],0,reels[seen].length),['record','登记本轮']]};
        return {art,readout:seen?reels.slice(0,seen).map((s,i)=>`${names[i]}投${s.length}次中${tally[i]}次`).join('；'):'回放后统计套中的圈和所有投出的圈。',
          buttons:seen<reels.length?[['play','回放'+names[seen]+'的投掷']]:[...reels.map((_,i)=>['rank-'+i,names[i]+'上台',order.includes(i)]),['undo','撤回末位',!order.length]]};
      },
      act(id) {
        if (seen<reels.length) {
          if (id==='play') recording=true;
          if (!recording) return;
          tally[seen]=step(id,'hit',tally[seen],0,reels[seen].length);
          if (id==='record') {
            if (tally[seen]!==hits(reels[seen])) return '命中数与回放不符。数一数圈住木桩的绿圈。';
            recording=false; seen++;
          }
          return;
        }
        if (id==='undo') order.pop();
        reels.forEach((_,i)=>{if (id==='rank-'+i && !order.includes(i)) order.push(i);});
      },
      check() {
        if (recording) return fail('数清绿圈后登记本轮。偏开的橙圈也要计入总投掷次数。');
        if (seen<reels.length) return fail('还有人的记录没看完，先统计每人的投掷次数和命中次数。');
        if (order.length<seen) return fail('让每位选手都登台，最准确的排在最前面。');
        const result=i=>`${names[i]}${hits(reels[i])}÷${reels[i].length}＝${Math.round(score(i)*100)}%`;
        for (let k=1;k<seen;k++) {
          const a=order[k-1], b=order[k];
          if (score(a)<score(b)) return fail(`${result(a)}，${result(b)}。后者命中率更高，应该排在前面。`);
        }
        return pass(order.map(result).join('，')+'。比较的是每次投掷套中的比例。');
      }
    };
  });

  register('31', function(level) {
    const [count,initial,rule]=[[6,2,'让红球比蓝球多2个'],[8,6,'让两种颜色的机会相同'],[12,7,'让蓝球个数是红球的2倍']][level];
    let red=initial, prediction='';
    const draws=[];
    const options=[['red','红球更可能'],['blue','蓝球更可能'],['equal','一样可能']];
    const actual=()=>red*2===count?'equal':red*2>count?'red':'blue';
    const fits=()=>[red-(count-red)===2,red*2===count,count-red===2*red][level];
    function ball(x,y,isRed) {
      return dot(x,y,21,isRed?'#ce424c':blue)+dot(x-7,y-7,5,paper);
    }
    return {
      goal:`袋里共${count}个球，${rule}。预测哪种颜色更容易摸到，再做两轮各5次实验。每次放回摇匀，每个球机会相同。`,
      hint:'先数袋里的两色球。球多的颜色更容易出现，但短短几次的结果不一定符合预测。改配色或预测后要重新实验。',
      view() {
        const art=`<path d="M45 48Q165 72 285 48L313 247Q323 293 276 293H54Q7 293 17 247Z" fill="#f6d59a"/>`+
          line(37,55,293,55,ink,7)+repeat(count,i=>ball(79+57*(i%4),111+62*Math.floor(i/4),i<red))+
          label(165,327,`红 ${red} · 蓝 ${count-red}`)+label(478,46,'摸球记录')+
          repeat(10,i=>{
            const x=366+55*(i%5),y=111+105*Math.floor(i/5);
            return i<draws.length?ball(x,y,draws[i]):dot(x,y,21,paper);
          })+label(478,298,options.find(([key])=>prediction===key)?.[1]||'等待预测');
        const r=draws.filter(Boolean).length;
        return {art,readout:`摸了${draws.length}次，红球${r}次，蓝球${draws.length-r}次。改色或改预测会清空记录。`,
          buttons:[['to-red','蓝换红',red===count],['to-blue','红换蓝',!red],...options.map(([key,title])=>[key,title,key===prediction]),['draw','放回摸5次',!prediction||draws.length===10]]};
      },
      act(id) {
        if (id==='draw') {
          if (prediction && draws.length<10) for (let i=0;i<5;i++) draws.push(Math.floor(Math.random()*count)<red);
          return;
        }
        const before=red;
        if (id==='to-red' && red<count) red++;
        if (id==='to-blue' && red>0) red--;
        if (before!==red) {draws.length=0; prediction='';}
        if (options.some(([key])=>key===id) && prediction!==id) {prediction=id; draws.length=0;}
      },
      check() {
        if (!fits()) return fail(`袋中有红球${red}个、蓝球${count-red}个。先${rule}。`);
        if (!prediction || draws.length<10) return fail('先作预测，再完成两轮放回摸球实验。');
        if (prediction!==actual()) return fail('每个球的机会相同，要看袋中两色的数量关系，不要按一次实验的输赢判断。');
        return pass(`袋中红球${red}个、蓝球${count-red}个，所以${options.find(([key])=>key===actual())[1]}。放回后配色不变，十次实验的次数比可能与球数比不同。`);
      }
    };
  });
})();
