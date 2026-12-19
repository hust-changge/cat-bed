'use strict'

// Run standalone with: node tests/wechat.test.js
const { levels, chapters, chapterSize, hint, range } = require('../js/puzzle')
const check = (ok, msg) => { if (!ok) throw new Error(msg) }
const events = {}, storage = {}, labels = new Set()
storage.catbed_progress_v1 = {index:11,best:[2,3,5],sound:false}
const noop = () => {}
const gradient = () => ({ addColorStop: noop })
function createCanvas() {
  const ctx = { createLinearGradient: gradient, createRadialGradient: gradient,
    fillText: text => labels.add(text) }
  for (const name of ('save restore translate rotate scale drawImage clip beginPath closePath ' +
    'moveTo lineTo quadraticCurveTo bezierCurveTo arcTo arc stroke fill fillRect strokeText').split(' ')) {
    ctx[name] = noop
  }
  return { getContext: () => ctx }
}

// An embedded preview can start at zero size, then fill the phone screen.
let pending
const embedded = require('../js/gameplay')({
  canvas:createCanvas(), layer:createCanvas, frame:fn => { pending=fn },
  size:() => ({w:0,h:0,top:0,bottom:0}), load:noop, save:noop, play:noop
})
const firstFrame = pending
pending = null
firstFrame()
check(pending && !labels.size, 'Wait for layout without stopping the animation loop')
embedded.resize({w:390,h:780,top:0,bottom:0,ratio:3})
check(labels.has('0 步'), 'Draw after the embedded preview receives its actual size')
labels.clear()

let frame
global.requestAnimationFrame = fn => { frame = fn }
global.wx = {
  createCanvas,
  getWindowInfo: () => ({ windowWidth: 390, windowHeight: 844, pixelRatio: 3,
    safeArea: { top: 47, bottom: 810 } }),
  getMenuButtonBoundingClientRect: () => ({ bottom: 87 }),
  getStorageSync: key => storage[key],
  setStorageSync: (key, data) => { storage[key] = JSON.parse(JSON.stringify(data)) }
}
for (const name of ['TouchStart', 'TouchMove', 'TouchEnd', 'TouchCancel', 'Hide', 'Show']) {
  wx['on' + name] = fn => { events[name] = fn }
}
require('../game')

// Logical viewport: 390×720 below the capsule, centered 384×720 design surface.
function touch(type, x, y) {
  const point = { identifier: 7, clientX: 3 + x * 0.96, clientY: 90 + y * 0.96 }
  labels.clear()
  events['Touch' + type]({ changedTouches: [point], touches: type === 'End' ? [] : [point] })
}
function tap(x, y) { touch('Start', x, y); touch('End', x, y) }
function choose(index) {
  tap(100,156)
  const page=Math.floor(index/chapterSize)
  tap(84+page*78,208)
  check(labels.has('第 '+(page+1)+' 章 · '+chapters[page].name), 'Chapter switch')
  tap(82+(index%4)*78,305+Math.floor(index%chapterSize/4)*81)
  check(storage.catbed_progress_v1.index===index, 'Selected wrong puzzle '+index)
}
function drag(c, to, finish = true) {
  const x = 25 + (c.x + c.w / 2) * 70, y = 185 + (c.y + c.h / 2) * 70
  touch('Start', x, y)
  const endX = x + (to.x - c.x) * 70, endY = y + (to.y - c.y) * 70
  touch('Move', endX, endY)
  if (finish) touch('End', endX, endY)
}

check(labels.has('第 12 关'),'Resume a twelve-level save')
tap(100,156)
check(labels.has('已完成 3 / 48 关') && labels.has('最优 2 关'),'Retain old records')
touch('Start',300,392);touch('Move',85,394);touch('End',85,394)
check(labels.has('第 2 章 · 抱枕派对'),'Swipe to next chapter')
tap(343,154)
check(labels.has('第 12 关'),'Closing selection keeps current board')
choose(12)
check(storage.catbed_progress_v1.best[2]===5 && !storage.catbed_progress_v1.sound,'Settings survived')
const cushion = levels[12].cats.find(c=>c.axis==='fixed')
drag(cushion,{x:cushion.x,y:cushion.y+1})
check(labels.has('0 步')&&labels.has('兔子抱枕固定在床上啦'),'Cannot drag the pillow')
for(const index of [24,25]){
  choose(index)
  const cats=levels[index].cats
  const box=cats.find(c=>c.axis)
  const to={x:box.x+(box.axis==='y'?1:0),y:box.y+(box.axis==='x'?-1:0)}
  drag(box,to)
  check(labels.has('0 步'),'Cannot move a box against its arrow')
}
choose(25)
const before=levels[25].cats, vertical=before.findIndex(c=>c.axis==='y')
const box=before[vertical], top=range(before,vertical).minY
check(top<box.y,'Expected a free vertical lane')
drag(box,{x:box.x,y:top})
check(labels.has('1 步'),'Drag along the box arrow')
tap(100,156);tap(318,208);tap(343,154)
check(labels.has('1 步') && labels.has('第 26 关'),'Looking at another chapter should not restart')
tap(73,697)
check(labels.has('0 步'),'Undo a box move')
choose(0)
const first = levels[0], move = hint(first.cats, first.goal)
drag(first.cats[move.i], move, false)
events.Hide()
frame()
events.Show()
drag(first.cats[move.i], move)
check(labels.has('1 步'), 'Resume after interrupted drag')
tap(73, 697)
check(labels.has('0 步'), 'Undo should restore the starting position')

levels.forEach(({ goal, cats, par, name }, index) => {
  const board = cats.map(c => ({ ...c }))
  tap(327, 697)
  for (let step = 0; step < par; step++) {
    const { i, x, y } = hint(board, goal)
    drag(board[i], { x, y })
    Object.assign(board[i], { x, y })
  }
  const record = storage.catbed_progress_v1
  check(record && record.index === index && record.best[index] === par, name + ' progress')
  if((index+1)%chapterSize===0 && index<levels.length-1)
    check(labels.has('下一章 · '+chapters[(index+1)/chapterSize].name),name+' chapter boundary')
  tap(271, 697)
  if (index + 1 < levels.length) {
    check(storage.catbed_progress_v1.index === index + 1 && labels.has('0 步'), name + ' next')
  } else check(labels.has('已完成 48 / 48 关') && labels.has('最优 48 关'), 'Missing final records')
})
console.log('微信入口模拟测试通过，旧存档、跨章、抱枕、纸箱、撤回、48 关触控通关和星星记录均正常')
