// 每张卡只能用一次。null 是待填位置；题面、线索和判据都在这里。
const NumberPost = (() => {
  const sum = row => row.reduce((a,b) => a+b, 0)
  const inc = row => row.every((n,i) => !i || n > row[i-1])
  const task = (title, goal, board, cards, hints, check, labels) =>
    ({title, goal, board, cards, hints, check, labels})
  const result = (ok, text) => ({ok, text})

  function steps(title, goal, board, cards, growth = 0) {
    const hints = growth
      ? ['先看前两盏之间跳了几步。', '把每一跳的步数写在两盏灯中间。', `从第二跳起，每一跳都比上一跳多 ${growth} 步吗？`]
      : ['看看数字是变大还是变小。', '在数字之间画出每一跳，数一数跳了几格。', '检查选的步长能不能落在每个已知数上。']
    return task(title, goal, board, cards, hints, row => {
      const gaps = row.slice(1).map((x,i) => x-row[i])
      const valid = gaps.every((d,i) => d === gaps[0]+i*growth)
      return result(valid, `每次变化：${gaps.map(d => d > 0 ? '+'+d : d).join('、')}。` +
        (valid ? '每一步都合拍！' : growth ? `步长没有逐次多 ${growth}。` : '步子还不一样大。'))
    })
  }
  function sorted(title, cards, total, odd = false) {
    const goal = (odd ? '选 3 个单数，' : '') + '从小到大排' + (total ? `，合起来是 ${total}。` : '。')
    return task(title, goal, [null,null,null], cards,
      [odd ? '哪些卡能两两配对又剩一个？' : '比一比手里的卡。', '先选三张，把最小的放左边。',
        total ? '换一张卡后，大小和总数还都对吗？' : '从左到右，每个数都变大了吗？'], row => {
        const tests = [inc(row) ? '顺序对了' : '还没从小到大排']
        if (total) tests.push('总数是 '+sum(row))
        if (odd) tests.push(row.every(n => n%2) ? '都是单数' : '混入了双数')
        return result(inc(row) && (!total || sum(row) === total) && (!odd || row.every(n => n%2)), tests.join('，')+'。')
      })
  }
  function repeat(size, board, cards) {
    return task('灯光接力', `每 ${size} 盏一组，照第一组的顺序重复。`, board, cards,
      ['第一组从哪儿开始，到哪儿结束？', '用手指轮流指两组里相同的位置。', '第二组的开头和第一组一样吗？'], row => {
        const i = row.findIndex((v,i) => v !== row[i%size])
        return result(i < 0, i < 0 ? `每组都照着 ${row.slice(0,size).join('、')} 的顺序。` : `第 ${i+1} 盏和上一组同位置的灯不一样。`)
      })
  }
  function mirror(board, cards) {
    return task('镜子里的灯', '从左读和从右读，顺序要一样。', board, cards,
      ['从两头开始看。', '把这排灯想成一张从中间对折的纸。', '折起来会碰到一起的数相同吗？'], row => {
        const i = row.findIndex((v,i) => v !== row[row.length-1-i])
        return result(i < 0, i < 0 ? `两头读都是 ${row.join('、')}。` : `从两头数，第 ${i+1} 盏还不一样。`)
      })
  }
  function extreme(title, goal, size, cards, eligible, better, hints) {
    // 用所有可组成的数作比较，不能把“可行”直接判成“最优”。
    function build(prefix, rest) {
      if (prefix.length === size) return [Number(prefix)]
      return rest.flatMap(n => !prefix && !n ? [] : build(prefix+n, rest.filter(m => m !== n)))
    }
    const options = build('', cards).filter(eligible)
    return task(title, goal, Array(size).fill(null), cards, hints, row => {
      if (!row[0]) return result(false, '第一位是 0，位数不够。')
      const n = Number(row.join(''))
      if (!eligible(n)) return result(false, `${n} 还不符合题目限制。`)
      const ok = !options.some(other => better(other, n))
      return result(ok, `${n} 符合限制，` + (ok ? '也找不到更合适的了！' : '但还有更合适的数。'))
    }, ['百位','十位','个位'].slice(-size))
  }

  const town = [
    steps('补上门牌', '从左到右，每间房的号码多 1。', [4,null,6], [7,3,5]),
    sorted('给小屋排号', [8,2,6]),
    task('凑齐十封信', '三家合起来要有 10 封信。', [4,null,null], [1,3,5,2,4],
      ['第一家已经有信了。', '用十根手指，先收起第一家那几根。', '剩下的两家可以有不一样多的信。'],
      r => result(sum(r) === 10, `${r.join(' + ')} = ${sum(r)}。` + (sum(r) === 10 ? '刚好装满邮包！' : '还没凑成 10。'))),
    task('合送一车', '前两家的信合起来，和第三家一样多。', [null,null,11], [9,6,2,5,7],
      ['看看第三家有几封。', '先选一家，再看还差多少。', '前两家合起来，多了还是少了？'],
      ([a,b,c]) => result(a+b === c, `前两家有 ${a+b} 封，第三家有 ${c} 封。`)),
    task('送完还剩几封', '把 13 封分成送出和剩下两份。', [13,null,null], [5,8,2,9,4],
      ['三块牌子分别表示什么？', '从总数里划掉送出的那一份。', '把剩下的和送出的合回去试试。'],
      ([a,b,c]) => result(a-b === c, `送出 ${b} 封后还剩 ${a-b} 封。你摆了 ${c} 封。`), ['原有','送出','剩下']),
    sorted('最后一班邮车', [9,4,3,7,6], 18)
  ]
  const olympiad = [
    [steps('一跳一跳', '从左到右，每次多一样的数。', [1,3,null,7,null], [9,4,5,8]),
      repeat(2, [2,5,null,null,2], [5,3,1,2]),
      task('两边来点灯', '两头加起来，正好是中间的数。', [null,6,null], [2,4,1,3,5],
        ['哪两盏灯在两头？', '选好一头，另一头要补多少？', '加起来时别把中间也算进去。'],
        ([a,b,c]) => result(a+c === b, `两头加起来是 ${a+c}，中间是 ${b}。`)),
      steps('往回走', '从左到右，每次少一样的数。', [9,null,5,null,1], [8,3,7,6]),
      mirror([null,2,6,null,4], [2,3,4,5]),
      steps('越跳越远', '第一跳多 1，以后每一跳比上一跳多 1 步。', [1,2,null,7,null], [10,4,11,3], 1)],
    [steps('云梯', '每次多一样的数。补好两盏灯。', [null,13,16,null,22], [12,19,20,10]),
      mirror([9,null,8,3,null], [6,9,3,8]),
      sorted('单数巡游', [9,4,3,5,1,7], 15, true),
      extreme('刚过大门', '拼出比 40 大的最小两位数。', 2, [2,0,4,8], n => n>40, (a,b) => a<b,
        ['比 40 大，能不能等于 40？', '尽量让十位小一点。', '保持十位不动，还能换更小的个位吗？']),
      repeat(3, [4,2,6,null,null], [6,4,3,2]),
      task('小队集合', '中间是左边的 2 倍，右边是左边的 3 倍。', [null,null,null], [6,4,8,2,3],
        ['哪盏灯最少？', '把左边当成一小组。', '中间两组、右边三组，都有卡可用吗？'],
        ([a,b,c]) => result(b === 2*a && c === 3*a, `以 ${a} 为一组，中间${b===2*a?'正好':'不是'}两组，右边${c===3*a?'正好':'不是'}三组。`))],
    [steps('隔盏寻光', '五盏灯从左到右，每次多一样的数。', [null,22,null,36,null], [43,28,15,29,21]),
      extreme('偶数星球', '用三张卡拼出最大的三位偶数。', 3, [4,9,0,7,2], n => n%2===0, (a,b) => a>b,
        ['哪一位决定它是不是偶数？', '先保证最后能留一个偶数。', '从百位起看看能否换成更大的数字。']),
      task('双翼灯阵', '左边两盏的和、右边两盏的和，都等于中间。', [null,null,9,null,null], [2,4,5,7,6],
        ['中心线两侧各有几盏？', '给每盏灯找一位能凑够数的伙伴。', '用掉的一对会不会挡住另一对？'],
        ([a,b,c,d,e]) => result(a+b===c && d+e===c, `左边合计 ${a+b}，右边合计 ${d+e}，目标各是 ${c}。`)),
      steps('星光加速', '第一跳多 3，以后每一跳比上一跳多 2 步。', [2,5,null,null,26], [12,17,19,10], 2)],
    [task('远处的灯', '从 6 开始，每盏比前一盏多 4。', [6,null,null], [46,82,42,86,80],
      ['盏数和跳数一样吗？', '先画出前 3 盏，数它们之间的空隙。', '从第 10 盏走到第 20 盏，跳了几次？'],
      ([a,b,c]) => result(b-a===9*4 && c-b===10*4, `两段分别增加了 ${b-a} 和 ${c-b}，应走 9 跳和 10 跳。`), ['第 1 盏','第 10 盏','第 20 盏']),
      extreme('五的队伍', '拼出小于 500、且是 5 的倍数的最大三位数。', 3, [0,5,3,8,4], n => n<500 && n%5===0, (a,b) => a>b,
        ['百位有什么限制？', '先留下能放在个位的卡。', '有不止一种结尾时，哪种让前两位更大？']),
      task('向前传光', '从第三盏起，每盏都等于前两盏的和。', [null,4,null,11,null], [7,15,3,18,6],
        ['哪一段已经知道了两个数？', '从已知的和与其中一盏，找另一盏。', '从左到右检查每三个相邻的数。'], r => {
          const i = r.findIndex((n,i) => i>=2 && n!==r[i-2]+r[i-1])
          return result(i<0, i<0 ? '三个相邻小组都能把光传下去！' : `第 ${i+1} 盏和前两盏的和不相等。`)
        }),
      task('倒读的暗号', '两位数的数字和是 11。交换两位后，数变大 27。', [null,null], [3,4,6,7,8],
        ['交换后变大，原来哪一位更大？', '把和为 11 的搭配依次列出来。', '注意比较的是两位数，不是两张卡。'],
        ([a,b]) => result(a+b===11 && 9*(b-a)===27, `两位相加是 ${a+b}，倒读后${b>a?'增大':'减小'}了 ${9*Math.abs(b-a)}。`), ['十位','个位'])]
  ]
  function judge(t, picks) {
    const open = t.board.filter(n => n === null).length
    if (picks.length !== open || new Set(picks).size !== open || picks.some(n => !t.cards.includes(n))) return null
    let i = 0
    return t.check(t.board.map(n => n ?? picks[i++]))
  }
  return {town, olympiad, judge}
})()
if (typeof module !== 'undefined') module.exports = NumberPost
