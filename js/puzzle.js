;(function () {
  'use strict'
  const WIDTH = 5
  const HEIGHT = 6
  const chapterSize = 12
  const chapters = [
    { name:'月光小窝', rule:'拖动猫咪，腾空黄色虚线框' },
    { name:'抱枕派对', rule:'绕开兔子抱枕，腾空黄框' },
    { name:'纸箱列车', rule:'纸箱沿箭头滑，腾空黄框' },
    { name:'天亮之前', rule:'绕开抱枕，按箭头滑动纸箱' }
  ]

  // 床铺和猫均以左上角为原点，依次为列、行、宽、高。par 按整段直线拖动计步。
  const pillow = (x,y) => [x,y,1,1,'rabbit','fixed']
  const box = (x,y,w,h,skin) => [x,y,w,h,skin,w>h?'x':'y']
  function level(name, par, [x, y, w, h], pieces) {
    const cats = pieces.map(([x, y, w, h, skin, axis]) => ({ x, y, w, h, skin, axis }))
    return { name, par, goal: { x, y, w, h }, cats }
  }

  const levels = [
    level('初来乍到', 2, [2, 0, 2, 4], [
      [0,0,2,2,'ginger'], [4,0,1,2,'gray'], [2,2,2,1,'calico'],
      [4,2,1,2,'brown'], [0,3,2,1,'white'], [2,3,1,2,'black'],
      [0,4,2,2,'siamese'], [3,4,2,2,'cream']
    ]),
    level('横着睡吧', 3, [1, 1, 4, 2], [
      [1,0,3,1,'calico'], [3,1,2,1,'ginger'], [0,0,1,3,'gray'],
      [1,3,3,1,'black'], [4,3,1,3,'brown'], [0,4,2,2,'cream'],
      [2,4,2,2,'white']
    ]),
    level('缩成一团', 4, [0, 2, 3, 2], [
      [0,0,3,1,'ginger'], [3,1,1,3,'brown'], [4,0,1,2,'cream'],
      [0,1,3,1,'gray'], [4,2,1,2,'white'], [2,3,1,3,'siamese'],
      [0,4,2,2,'calico'], [1,2,1,2,'black'], [4,4,1,2,'ginger']
    ]),
    level('往下挪挪', 5, [2, 2, 2, 4], [
      [0,0,2,2,'ginger'], [3,1,2,2,'white'], [4,3,1,3,'brown'],
      [0,2,2,2,'gray'], [2,0,1,3,'calico'], [0,4,2,2,'cream']
    ]),
    level('左右为喵', 6, [1, 0, 2, 3], [
      [0,0,1,3,'brown'], [1,0,1,2,'white'], [3,0,1,3,'ginger'],
      [2,1,1,2,'black'], [0,3,3,1,'calico'], [4,1,1,3,'gray'],
      [0,4,2,2,'siamese'], [3,4,2,2,'cream']
    ]),
    level('床脚一隅', 7, [2, 3, 3, 2], [
      [2,0,2,1,'gray'], [2,1,1,3,'calico'], [3,1,1,3,'brown'],
      [4,0,1,3,'white'], [0,0,2,2,'ginger'], [0,2,1,3,'black'],
      [1,2,1,3,'cream'], [1,5,3,1,'siamese']
    ]),
    level('一排猫条', 8, [1, 3, 4, 2], [
      [0,0,1,3,'ginger'], [1,2,1,3,'white'], [1,0,3,1,'black'],
      [1,1,3,1,'calico'], [2,2,3,1,'brown'], [0,3,1,3,'gray'],
      [2,5,3,1,'siamese'], [4,0,1,1,'cream']
    ]),
    level('靠边一点', 9, [0, 1, 2, 3], [
      [0,0,3,1,'ginger'], [3,1,2,2,'gray'], [0,3,1,2,'black'],
      [1,1,2,1,'brown'], [0,2,3,1,'white'], [2,3,3,1,'siamese'],
      [3,4,2,2,'calico'], [0,5,3,1,'cream']
    ]),
    level('借个空位', 10, [1, 4, 3, 2], [
      [1,0,2,2,'black'], [3,0,2,2,'ginger'], [4,3,1,3,'brown'],
      [1,2,3,1,'calico'], [0,4,1,2,'cream'], [0,0,1,3,'white'],
      [0,3,2,1,'siamese'], [3,3,1,3,'gray']
    ]),
    level('见缝插针', 11, [1, 1, 2, 3], [
      [2,0,3,1,'cream'], [3,1,2,2,'black'], [0,2,1,2,'white'],
      [3,3,2,2,'calico'], [2,3,1,3,'gray'], [0,0,2,2,'ginger'],
      [0,4,2,2,'brown']
    ]),
    level('最后一角', 12, [3, 2, 2, 3], [
      [2,0,3,1,'black'], [1,4,2,2,'gray'], [2,1,3,1,'calico'],
      [1,3,3,1,'ginger'], [2,2,2,1,'brown'], [0,3,1,3,'white'],
      [0,0,2,2,'cream'], [3,5,2,1,'siamese']
    ]),
    level('终于能睡', 15, [0, 0, 3, 2], [
      [2,2,2,2,'ginger'], [1,0,3,1,'white'], [4,3,1,3,'brown'],
      [4,0,1,3,'gray'], [0,2,2,2,'calico'], [0,0,1,2,'black'],
      [0,4,3,1,'siamese'], [1,5,2,1,'cream']
    ]),

    // 抱枕派对 · 13–24
    level('兔兔占座', 4, [0, 3, 2, 3], [
      pillow(1,2), [0,0,2,2,'ginger'], [2,1,2,2,'cream'],
      [4,0,1,3,'siamese'], [0,2,1,1,'black'], [2,3,1,3,'gray'],
      [3,3,1,3,'brown'], [4,3,1,3,'white'], [0,5,2,1,'calico']
    ]),
    level('枕边来客', 5, [2, 1, 3, 2], [
      pillow(2,3), [0,0,2,2,'ginger'], [2,0,3,1,'tuxedo'],
      [0,3,1,3,'calico'], [1,2,1,3,'black'], [3,1,2,1,'cream'],
      [3,4,2,2,'siamese'], [4,2,1,2,'peach'], [1,5,2,1,'white']
    ]),
    level('绕个小弯', 6, [3, 0, 2, 3], [
      pillow(2,2), [2,0,2,2,'ginger'], [4,0,1,2,'black'],
      [0,0,2,1,'white'], [0,1,2,2,'brown'], [2,3,2,1,'calico'],
      [4,3,1,3,'cream'], [1,4,2,2,'tuxedo'], [0,3,2,1,'siamese']
    ]),
    level('双兔守门', 7, [1, 0, 4, 2], [
      pillow(4,2), pillow(1,3), [1,0,1,3,'siamese'],
      [2,0,3,1,'gray'], [0,1,1,3,'peach'], [2,3,2,2,'ginger'],
      [4,4,1,2,'brown'], [0,4,1,2,'calico'], [1,5,3,1,'cream']
    ]),
    level('挤挤也行', 8, [0, 2, 4, 2], [
      pillow(3,1), [0,1,3,1,'siamese'], [1,0,2,1,'gray'],
      [2,3,3,1,'black'], [4,0,1,3,'tuxedo'], [0,2,1,2,'peach'],
      [2,4,2,2,'ginger'], [0,4,2,2,'calico']
    ]),
    level('夹心饼干', 9, [0, 2, 2, 4], [
      pillow(2,1), pillow(2,5), [2,0,3,1,'brown'],
      [3,1,2,2,'ginger'], [0,5,2,1,'siamese'], [0,0,2,2,'cream'],
      [2,2,1,3,'black'], [0,3,2,1,'peach'], [3,3,2,1,'white']
    ]),
    level('排排躺好', 10, [0, 2, 3, 2], [
      pillow(3,2), pillow(3,4), [2,1,1,2,'peach'],
      [0,0,2,2,'ginger'], [3,0,2,2,'cream'], [4,3,1,3,'calico'],
      [2,0,1,1,'black'], [0,3,3,1,'tuxedo'], [0,4,3,1,'gray'],
      [1,5,2,1,'white']
    ]),
    level('借过一下', 11, [0, 0, 2, 4], [
      pillow(2,2), [0,0,3,1,'calico'], [0,1,3,1,'tuxedo'],
      [3,0,2,2,'ginger'], [0,4,1,2,'black'], [1,4,2,1,'white'],
      [3,2,2,2,'peach'], [1,5,3,1,'siamese']
    ]),
    level('两头都堵', 12, [2, 2, 2, 3], [
      pillow(3,1), pillow(1,4), [0,0,1,3,'calico'],
      [1,0,2,2,'ginger'], [3,0,2,1,'tuxedo'], [4,1,1,3,'white'],
      [1,2,1,2,'cream'], [0,3,1,3,'black'], [3,3,1,2,'brown'],
      [1,5,3,1,'gray']
    ]),
    level('床尾落脚', 13, [1, 4, 3, 2], [
      pillow(2,3), [2,0,3,1,'cream'], [3,1,2,2,'ginger'],
      [0,1,1,3,'white'], [1,1,2,2,'tuxedo'], [3,3,2,2,'brown'],
      [3,5,1,1,'gray'], [0,4,1,2,'siamese'], [1,3,1,2,'black']
    ]),
    level('贴着床沿', 15, [0, 4, 4, 2], [
      pillow(3,3), pillow(4,4), [0,1,3,1,'gray'],
      [3,0,2,2,'ginger'], [0,4,1,2,'black'], [1,2,2,1,'siamese'],
      [0,3,3,1,'peach'], [4,2,1,2,'cream'], [2,5,3,1,'tuxedo'],
      [3,2,1,1,'calico']
    ]),
    level('枕头大战', 17, [3, 1, 2, 3], [
      pillow(2,4), pillow(2,2), [0,0,2,2,'ginger'],
      [2,0,3,1,'siamese'], [4,4,1,1,'peach'], [0,2,2,1,'tuxedo'],
      [2,3,3,1,'black'], [0,3,2,2,'gray'], [3,1,2,1,'calico'],
      [0,5,3,1,'brown']
    ]),

    // 纸箱列车 · 25–36
    level('纸箱出发', 4, [0, 4, 3, 2], [
      [0,2,1,3,'gray'], [1,0,1,3,'peach'], [4,0,1,2,'cream'],
      [2,0,2,2,'ginger'], [2,2,3,1,'calico'], [2,3,3,1,'tuxedo'],
      [3,4,2,2,'brown'], box(0,5,2,1,'siamese')
    ]),
    level('直上直下', 5, [2, 3, 2, 3], [
      [0,1,2,2,'ginger'], box(2,2,1,3,'brown'), [3,0,2,2,'cream'],
      [0,3,2,1,'black'], [3,2,2,1,'peach'], [0,4,2,2,'gray'],
      [4,3,1,3,'white'], [2,5,2,1,'siamese']
    ]),
    level('十字路口', 6, [0, 3, 3, 2], [
      [2,0,3,1,'black'], [3,1,2,2,'ginger'], [0,0,2,2,'brown'],
      box(2,2,1,2,'gray'), [3,3,2,2,'calico'], box(0,4,2,1,'white'),
      [0,5,3,1,'cream'], [3,5,2,1,'siamese']
    ]),
    level('拐角停车', 7, [0, 2, 2, 4], [
      [0,0,2,2,'ginger'], box(2,3,1,3,'tuxedo'), [2,0,1,3,'brown'],
      [4,1,1,3,'peach'], [0,2,2,2,'black'], [3,0,1,3,'white'],
      box(0,5,2,1,'siamese')
    ]),
    level('先让橘猫', 8, [2, 1, 2, 3], [
      [0,0,2,2,'cream'], [2,0,3,1,'peach'], box(4,3,1,3,'gray'),
      box(3,2,2,1,'ginger'), [2,1,2,1,'tuxedo'], [0,2,2,2,'brown'],
      [1,4,2,2,'black'], [3,4,1,2,'white']
    ]),
    level('谁先出站', 9, [1, 2, 3, 2], [
      [0,1,2,2,'ginger'], [0,0,3,1,'black'], [2,1,3,1,'white'],
      [0,3,1,3,'siamese'], [4,2,1,3,'cream'], box(2,4,2,1,'peach'),
      box(3,2,1,2,'gray'), [2,5,3,1,'tuxedo'], [1,5,1,1,'brown']
    ]),
    level('倒车入库', 11, [2, 1, 3, 2], [
      [2,0,3,1,'peach'], box(0,0,2,1,'black'), box(0,2,1,3,'white'),
      [1,1,1,3,'brown'], [2,2,3,1,'cream'], [2,3,3,1,'siamese'],
      [3,4,2,2,'ginger'], [0,5,3,1,'calico']
    ]),
    level('三节车厢', 12, [3, 2, 2, 4], [
      [0,0,3,1,'tuxedo'], [2,1,2,2,'ginger'], box(0,4,1,2,'white'),
      [0,1,2,2,'peach'], box(0,3,3,1,'calico'), box(1,4,2,1,'siamese'),
      [4,0,1,2,'black'], [3,3,2,1,'cream']
    ]),
    level('借道超车', 13, [0, 0, 2, 4], [
      [2,0,3,1,'gray'], box(2,3,1,3,'brown'), [3,5,2,1,'white'],
      [3,2,2,2,'ginger'], [2,1,1,2,'black'], [0,2,2,2,'calico'],
      box(3,4,2,1,'tuxedo'), [0,4,2,1,'siamese']
    ]),
    level('并排进站', 14, [1, 4, 4, 2], [
      [1,1,2,2,'ginger'], [3,0,1,3,'cream'], box(3,3,1,3,'tuxedo'),
      box(4,1,1,3,'white'), [1,0,2,1,'calico'], box(0,3,3,1,'peach'),
      [1,5,2,1,'brown'], [0,0,1,2,'siamese']
    ]),
    level('靠窗座位', 16, [0, 4, 4, 2], [
      [2,0,3,1,'brown'], [3,2,2,2,'ginger'], [0,3,2,2,'calico'],
      box(2,2,1,2,'black'), box(0,2,2,1,'white'), [0,5,3,1,'siamese'],
      [0,0,2,1,'peach'], [4,4,1,2,'tuxedo']
    ]),
    level('末班列车', 18, [1, 1, 2, 4], [
      box(0,0,1,2,'white'), box(1,0,2,1,'black'), box(3,0,2,1,'cream'),
      [1,1,1,3,'calico'], [4,1,1,3,'tuxedo'], [0,2,1,3,'siamese'],
      [2,3,2,2,'ginger'], [0,5,3,1,'brown']
    ]),

    // 天亮之前 · 37–48
    level('月亮下班', 9, [0, 2, 2, 4], [
      pillow(2,2), [0,3,2,2,'ginger'], [0,0,2,2,'siamese'],
      [2,0,1,2,'calico'], [3,0,2,2,'peach'], box(2,4,1,2,'black'),
      [3,3,1,2,'brown'], box(4,2,1,2,'white'), [4,4,1,1,'cream']
    ]),
    level('夜半敲门', 10, [0, 2, 3, 2], [
      pillow(1,4), [0,0,3,1,'white'], [4,0,1,3,'tuxedo'],
      [4,3,1,3,'siamese'], box(1,1,3,1,'peach'), [2,4,2,2,'ginger'],
      [0,2,1,2,'calico'], box(2,2,1,2,'gray'), [0,4,1,1,'brown'],
      [0,5,2,1,'black']
    ]),
    level('被窝迷宫', 11, [2, 3, 2, 3], [
      pillow(1,2), pillow(4,5), [0,0,2,2,'ginger'],
      box(2,0,1,3,'gray'), [3,0,2,2,'cream'], [0,3,1,3,'calico'],
      [2,5,2,1,'peach'], [1,3,1,2,'brown'], box(4,2,1,2,'tuxedo'),
      [3,4,2,1,'siamese']
    ]),
    level('一线晨光', 12, [0, 3, 4, 2], [
      pillow(4,1), [0,4,1,2,'tuxedo'], [0,0,2,2,'ginger'],
      box(3,0,1,3,'white'), [2,0,1,1,'gray'], box(0,2,3,1,'peach'),
      [4,2,1,3,'cream'], [1,4,2,1,'black'], [2,5,3,1,'brown']
    ]),
    level('挤进角落', 13, [3, 3, 2, 3], [
      pillow(0,5), [0,2,2,2,'ginger'], [0,0,2,2,'peach'],
      box(4,4,1,2,'tuxedo'), [3,0,2,2,'brown'], [2,0,1,3,'white'],
      [3,2,2,1,'cream'], box(2,4,2,1,'gray'), [0,4,2,1,'black']
    ]),
    level('早班车来', 14, [1, 4, 4, 2], [
      pillow(2,3), box(0,1,1,3,'black'), box(1,0,1,3,'white'),
      [2,0,2,2,'ginger'], [4,1,1,3,'brown'], box(2,2,2,1,'tuxedo'),
      [1,3,1,3,'peach'], [4,0,1,1,'siamese'], [3,5,2,1,'gray']
    ]),
    level('轻手轻脚', 15, [1, 1, 4, 2], [
      pillow(3,4), pillow(0,1), [0,0,3,1,'gray'],
      [3,0,2,1,'calico'], box(0,4,1,2,'tuxedo'), [1,1,3,1,'brown'],
      [4,3,1,3,'peach'], [1,4,2,2,'ginger'], box(2,2,1,2,'white'),
      [0,3,1,1,'black']
    ]),
    level('猫咪换岗', 16, [2, 1, 2, 4], [
      pillow(3,0), [1,0,2,2,'ginger'], [0,1,1,1,'tuxedo'],
      [4,2,1,3,'black'], box(0,2,1,3,'cream'), box(1,2,1,3,'white'),
      [2,2,1,2,'gray'], box(0,5,2,1,'siamese'), [2,5,3,1,'calico']
    ]),
    level('再睡五分', 18, [2, 0, 3, 2], [
      pillow(0,2), pillow(0,4), [0,0,2,2,'ginger'],
      box(1,4,1,2,'siamese'), [2,1,2,2,'brown'], box(4,2,1,3,'white'),
      [0,5,1,1,'tuxedo'], [0,3,3,1,'cream'], [2,5,3,1,'black'],
      [2,4,2,1,'calico']
    ]),
    level('闹钟响了', 20, [3, 2, 2, 3], [
      pillow(2,4), [2,0,2,2,'ginger'], [3,4,2,1,'cream'],
      box(4,2,1,2,'white'), [3,5,2,1,'black'], [0,0,2,2,'calico'],
      box(2,2,1,2,'siamese'), [0,2,2,2,'peach'], box(0,5,3,1,'brown')
    ]),
    level('最后一挪', 22, [0, 3, 3, 2], [
      pillow(1,2), [0,0,2,2,'ginger'], [3,0,2,1,'peach'],
      box(4,2,1,3,'black'), [3,1,2,1,'tuxedo'], [2,1,1,1,'siamese'],
      box(2,2,2,1,'calico'), [0,3,2,2,'cream'], box(0,5,3,1,'white'),
      [3,5,2,1,'gray']
    ]),
    level('全家晚安', 24, [2, 2, 3, 2], [
      pillow(2,5), pillow(0,5), box(0,0,2,1,'black'),
      [2,0,2,2,'ginger'], box(4,1,1,2,'brown'), [0,1,2,2,'cream'],
      [2,3,2,1,'peach'], box(0,4,3,1,'white'), [3,4,2,2,'calico'],
      [4,0,1,1,'tuxedo']
    ])
  ]

  // 5×6 棋盘正好装进 30 位。shape 只描述外形，左移 pos 位得到实际占格。
  function shape({ w, h }) {
    const row = (1 << w) - 1
    let bits = 0
    for (let y = 0; y < h; y++) bits |= row << (y * WIDTH)
    return bits
  }

  const pos = c => c.y * WIDTH + c.x
  const cells = c => shape(c) << pos(c)

  function solved(cats, goal) {
    const target = cells(goal)
    return !cats.some(cat => cells(cat) & target)
  }

  // 每次只试探紧邻的下一格，不能穿过另一只猫。
  function bounds({ w, h, axis }, p, mask, others) {
    const x = p % WIDTH, y = Math.floor(p / WIDTH)
    let minX = x, maxX = x, minY = y, maxY = y
    if (!axis || axis==='x') {
      while (minX > 0 && !(others & (mask << (y * WIDTH + minX - 1)))) minX--
      while (maxX < WIDTH - w && !(others & (mask << (y * WIDTH + maxX + 1)))) maxX++
    }
    if (!axis || axis==='y') {
      while (minY > 0 && !(others & (mask << ((minY - 1) * WIDTH + x)))) minY--
      while (maxY < HEIGHT - h && !(others & (mask << ((maxY + 1) * WIDTH + x)))) maxY++
    }
    return { minX, maxX, minY, maxY }
  }

  function range(cats, i) {
    const others = cats.reduce((bits, cat, j) => j === i ? bits : bits | cells(cat), 0)
    return bounds(cats[i], pos(cats[i]), shape(cats[i]), others)
  }

  // A* 的下界为挡住床位的猫数，每一步最多清除一只。
  // 因此估价只会持平或增加，可以按整数估价分桶，优先尝试同分的较深路径。
  function hint(cats, goal) {
    if (solved(cats, goal)) return null
    const target = cells(goal)
    const masks = cats.map(shape)
    const best = new Map()
    const queues = []

    function enqueue(positions, steps, first) {
      const key = String.fromCharCode(...positions)
      if (best.get(key) <= steps) return
      best.set(key, steps)
      let score = steps, occupied = 0
      for (let j = 0; j < positions.length; j++) {
        const bits = masks[j] << positions[j]
        if (bits & target) score++
        occupied |= bits
      }
      if (!queues[score]) queues[score] = []
      queues[score].push({ positions, occupied, first, key, steps })
    }

    enqueue(cats.map(pos), 0, null)
    for (let score = 1; score < queues.length; score++) {
      const queue = queues[score]
      while (queue && queue.length) {
        const { positions, occupied, first, key, steps } = queue.pop()
        if (!(occupied & target)) return first
        if (steps > best.get(key)) continue
        // 防止极端打乱的局面长时间占用小游戏主线程。
        if (best.size > 12000) return null
        for (let i = cats.length - 1; i >= 0; i--) {
          if (cats[i].axis==='fixed') continue
          const p = positions[i], x = p % WIDTH, y = Math.floor(p / WIDTH)
          const others = occupied ^ (masks[i] << p)
          const r = bounds(cats[i], p, masks[i], others)
          function move(nx, ny) {
            const next = positions.slice()
            next[i] = ny * WIDTH + nx
            enqueue(next, steps + 1, first || { i, x: nx, y: ny })
          }
          for (let nx = r.minX; nx <= r.maxX; nx++) if (nx !== x) move(nx, y)
          for (let ny = r.minY; ny <= r.maxY; ny++) if (ny !== y) move(x, ny)
        }
      }
    }
    return null
  }

  const api = { levels, chapters, chapterSize, range, solved, hint }
  if (typeof module !== 'undefined') module.exports = api
  else window.CatPuzzle = api
})()
