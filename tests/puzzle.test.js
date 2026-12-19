'use strict'

// Run with: node tests/puzzle.test.js
const { levels, chapters, chapterSize, range, solved, hint } = require('../js/puzzle.js')

function check(ok, message) {
  if (!ok) throw new Error(message)
}

// Independent rectangle tests and breadth-first search verify the bitboard and A*.
const inside = c => [c.x, c.y, c.w, c.h].every(Number.isInteger) &&
  c.x >= 0 && c.y >= 0 && c.w > 0 && c.h > 0 && c.x + c.w <= 5 && c.y + c.h <= 6
const overlaps = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w &&
  a.y < b.y + b.h && b.y < a.y + a.h

function moves(cats) {
  const list = []
  cats.forEach((c, i) => {
    const r = range(cats, i)
    for (const [dx, dy, edge] of [[1,0,'maxX'], [-1,0,'minX'], [0,1,'maxY'], [0,-1,'minY']]) {
      if (c.axis && c.axis !== (dx ? 'x' : 'y')) {
        check(r[edge] === (dx ? c.x : c.y), 'Illegal movement on a restricted axis')
        continue
      }
      const n = { ...c }
      for (;;) {
        n.x += dx
        n.y += dy
        if (!inside(n) || cats.some((other, j) => i !== j && overlaps(n, other))) break
        list.push({ i, x: n.x, y: n.y })
      }
      check(r[edge] === (dx ? n.x - dx : n.y - dy), 'Incorrect travel limit ' + edge)
    }
  })
  return list
}

function apply(cats, { i, x, y }) {
  const copy = cats.slice()
  copy[i] = { ...copy[i], x, y }
  return copy
}

const layout = cats => String.fromCharCode(...cats.map(c => c.x + 5 * c.y))
let verifiedPositions=0
function shortest(level, exhaustive) {
  const start = {cats:level.cats,depth:0,edges:[]}
  const queue = [start], goals=[]
  const visited = new Map([[layout(level.cats),start]])
  for (const current of queue) {
    const {cats,depth}=current
    const clear = !cats.some(c => overlaps(c, level.goal))
    check(clear === solved(cats, level.goal), 'Wrong win condition')
    if (clear) {
      if(!exhaustive)return depth
      current.distance=0
      goals.push(current)
    }
    for (const move of moves(cats)) {
      const next=apply(cats,move), key=layout(next)
      if(!visited.has(key)){
        const node={cats:next,depth:depth+1,edges:[]}
        visited.set(key,node)
        queue.push(node)
      }
      if(exhaustive)current.edges.push(visited.get(key))
    }
  }
  if(!goals.length)return Infinity
  // All moves are reversible. Breadth-first search from every winning layout
  // gives an independent exact distance to the nearest win for every position.
  for(const from of goals)for(const to of from.edges) {
    if(to.distance!==undefined)continue
    to.distance=from.distance+1
    goals.push(to)
  }
  for(const pos of queue){
    const next=hint(pos.cats, level.goal)
    const dest=next && visited.get(layout(apply(pos.cats,next)))
    check(pos.distance===0 ? next===null :
      dest && pos.edges.includes(dest) && dest.distance===pos.distance-1,
      level.name+' non-optimal hint at '+JSON.stringify(pos.cats))
  }
  verifiedPositions+=queue.length
  return start.distance
}

function followHints(cats, goal, limit) {
  for (let steps = 0; steps <= limit; steps++) {
    const next = hint(cats, goal)
    if (solved(cats, goal)) {
      check(next === null, 'A solved puzzle should have no hint')
      return steps
    }
    check(next && moves(cats).some(m => m.i === next.i && m.x === next.x && m.y === next.y),
      'Missing or illegal hint')
    cats = apply(cats, next)
  }
  throw new Error('Hints did not finish the puzzle in time')
}

const original = JSON.stringify(levels)
check(levels.length === 48 && chapters.length*chapterSize===levels.length, 'Incomplete chapters')
check(new Set(levels.map(l=>l.name)).size === levels.length, 'Duplicate level names')
// Compare geometry without coat colors or left/right and top/bottom reflections.
function fingerprint(level) {
  return [0,1,2,3].map(flip=>{
    const encode=c=>[flip&1 ? 5-c.x-c.w : c.x,flip&2 ? 6-c.y-c.h : c.y,c.w,c.h,c.axis||'-'].join('')
    return encode(level.goal)+':'+level.cats.map(encode).sort().join(',')
  }).sort()[0]
}
check(new Set(levels.map(fingerprint)).size === levels.length, 'Repeated or mirrored board')
for (const [index,level] of levels.entries()) {
  const { name, cats, goal, par } = level
  const chapter = Math.floor(index/chapterSize)
  const pillows = cats.filter(c=>c.axis==='fixed')
  const boxes = cats.filter(c=>c.axis && c.axis!=='fixed')
  check(Boolean(pillows.length) === (chapter===1 || chapter===3), name + ' pillow rules')
  check(Boolean(boxes.length) === (chapter>=2), name + ' box rules')
  check(pillows.every(c=>c.skin==='rabbit' && !overlaps(c,goal)), name + ' misplaced pillow')
  check(boxes.every(c=>c.axis===(c.w>c.h?'x':'y') && c.w!==c.h), name + ' wrong arrow')
  if(index%chapterSize) check(par>levels[index-1].par, name + ' chapter progression')
  check(inside(goal) && cats.every(inside), name + ' is out of bounds')
  check(!cats.some((a, i) => cats.slice(i + 1).some(b => overlaps(a, b))), name + ' overlaps')
  check(shortest(level, chapter>0 && process.argv.includes('--full')) === par, name + ' has incorrect par')
  check(followHints(cats, goal, par) === par, name + ' has non-optimal hints')
  // Move off the initial solution path and ask for fresh hints.
  const choices = moves(cats)
  followHints(apply(cats, choices[choices.length - 1]), goal, par + 1)
  console.log((index+1) + ' ' + name + ' ✓ ' + par + ' 步')
}
check(original === JSON.stringify(levels), 'Game logic mutated the level definitions')
if(verifiedPositions)console.log('新关卡已穷举验证 '+verifiedPositions+' 个布局的提示和最短距离')
