import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { wayfinder, helper, mayHelp, pushed, overHead, CLOSE } from '../src/map/way.js'
import { step as stickStep } from '../src/ui/desktop.js'
const PLAN = process.env.ROME_MAP !== '1'
const go = (p, q, m) => { const d = Math.hypot(q.x - p.x, q.z - p.z); return d <= m ? { ...q } : { x: p.x + ((q.x - p.x) * m) / d, z: p.z + ((q.z - p.z) * m) / d } }
test('round a wall the arrow leads to its end first, then to the place', () => {
  // A wall between him and the place; the way goes round its west end.
  let asked = 0
  const w = wayfinder(() => (asked++, [{ x: -40, z: 0 }, { x: -40, z: 40 }, { x: 0, z: 40 }]), (x, z) => z !== 20 || x < -38), goal = { x: 0, z: 40 }
  let p = { x: 0, z: 0 }, now = 0, turned = 0
  for (let i = 0; i < 400 && Math.hypot(p.x - goal.x, p.z - goal.z) > 3; i++) {
    const to = w.aim(p, goal, (now += 100))
    if (to) turned++
    if (i === 0) assert.ok(to && to.x <= -4 && Math.abs(to.z) < 1, 'west along the wall first')
    p = go(p, to || goal, 0.9)
  }
  assert.ok(Math.hypot(p.x, p.z - 40) <= 3, 'he arrives by following it: ' + JSON.stringify(p))
  assert.ok(turned > 20); assert.ok(asked <= 12, 'the way is not worked out all the time: ' + asked)
})
test('a straight way needs no detour; near the place, and without a way, the place itself is shown', () => {
  const w = wayfinder((a, b) => [b], () => true), goal = { x: 100, z: 0 }
  const a = w.aim({ x: 0, z: 0 }, goal, 0)
  assert.ok(a.x > 0 && a.z === 0)
  assert.equal(wayfinder(() => [{ x: 0, z: 50 }, { x: 5, z: 0 }], () => true).aim({ x: 0, z: 0 }, { x: 5, z: 0 }, 0), null)
  assert.equal(wayfinder(() => null).aim({ x: 0, z: 0 }, goal, 0), null)
})
for (const stride of [0.7, 1.5, 3]) test('the real city: following the arrow alone leads to every place of every story, looking up every ' + stride + ' metres', async () => {
  globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} }
  globalThis.location ??= { hostname: 'localhost', search: '?map=' + (process.env.ROME_MAP || 2), href: 'http://localhost/' }
  const { water, near, onBridge } = await import('../src/map/geography.js'), { journey } = await import('../src/map/roads.js'), { walkable } = await import('../src/city/world.js'), { on } = await import('../stories/switch.js'), { worldOf } = await import('../src/ostia/barge.js')
  const lost = []
  let walks = 0, tries = 0
  const places = []
  for (const id of Object.keys(on)) {
    const { story } = await import('../stories/' + id + '/story.js')
    let a = story.places[story.start.place]
    for (const step of story.actions) {
      const b = story.places[step.goal.place]
      if (b === a || worldOf(a) !== worldOf(b)) { a = b; continue }
      const help = helper((p, q) => journey(p, q, 0.39), walkable, (x, z) => near(water, x, z, 17) && !onBridge(x, z))
      const w = wayfinder((p, q) => journey(p, q, 0.39), walkable), all = Math.hypot(a.x - b.x, a.z - b.z)
      let p = { x: a.x, z: a.z }, now = 0
      walks++
      // (He sees the arrow a moment late, and runs a good step before he looks again.)
      let seen = b, stood = p
      for (let i = 0; i < 4000 && Math.hypot(p.x - b.x, p.z - b.z) > (b.radius ?? 1.5) + 0.3; i++) {
        const q = seen
        seen = w.aim(p, b, (now += 150)) || b
        // (Two seconds in one place are counted. Nobody helps him out here.)
        if (i % 14 === 13) { if (Math.hypot(p.x - stood.x, p.z - stood.z) < 4 && Math.hypot(p.x - b.x, p.z - b.z) > 5) tries++, places.push(id + ' ' + step.id + ' at ' + Math.round(p.x) + ',' + Math.round(p.z)); stood = p }
        const h = Math.atan2(q.x - p.x, q.z - p.z)
        // (The same step as the stick's: against a wall he slides along it. Close by he goes slowly.)
        // (And he doesn't hit the direction: up to twenty degrees off, now left, now right.)
        const off = [0.35, -0.2, 0.1, -0.35, 0.25][i % 5]
        const push = { x: Math.sin(h + off), z: Math.cos(h + off) }, go = Math.hypot(p.x - b.x, p.z - b.z) < 5 ? 0.6 : stride
        for (let k = 0; k < go; k += 0.3) {
          const m = Math.min(0.3, go - k), to = w.aim(p, b, now)
          p = { ...p, ...(help(p, push, m, to, to && w.join(p)) || stickStep(p, push, m, walkable)) }
        }
      }
      const left = Math.hypot(p.x - b.x, p.z - b.z)
      if (left > (b.radius ?? 1.5) + 0.3) lost.push(id + ' ' + step.id + ': ' + Math.round(left) + ' of ' + Math.round(all) + ' m left at ' + Math.round(p.x) + ',' + Math.round(p.z))
      a = b
    }
  }
  console.log(walks + ' walks by the arrow alone, ' + tries + ' times held up by a wall ' + places.join('; '))
  assert.deepEqual(lost, [])
  assert.ok(tries < 4, 'held up too often: ' + tries)
})

// The help round a corner. A house stands from x -5 to 5 and z 5 to 9; the place is behind it, and the way goes round its east end.
const house = (x, z) => !(x >= -5 && x <= 5 && z >= 5 && z <= 9), way = () => [{ x: 6, z: 4 }, { x: 6, z: 10 }, { x: 0, z: 14 }]
const at = { x: 3, z: 4 }, arrow = { x: 6, z: 4 }, join = { x: 6, z: 10 }, norm = (x, z) => ({ x: x / Math.hypot(x, z), z: z / Math.hypot(x, z) })
const set = (wet) => { let asked = 0 ; const help = helper(() => (asked++, way()), house, wet) ; return { help, asked: () => asked } }
test('help: pushing into the wall where the arrow points, he is taken along it and round it', () => {
  const { help } = set(), push = norm(1, 0.8)
  const q = help(at, push, 0.5, arrow, join)
  assert.ok(q.x > at.x && Math.abs(q.z - at.z) < 0.01, JSON.stringify(q))
})
test('help: never with the stick let go, and nothing is left over from before', () => {
  const { help } = set()
  assert.ok(help(at, norm(1, 0.8), 0.5, arrow, join))
  assert.equal(help(at, null, 0.5, arrow, join), null)
  assert.equal(help(at, norm(-1, 0), 0.5, arrow, join), null, 'the short way from before is forgotten')
})
test('help: never where nothing stands before him', () => {
  const { help, asked } = set()
  assert.equal(help(at, norm(1, 0), 0.5, arrow, join), null)
  assert.equal(help({ x: 3, z: -10 }, norm(0.5, 1), 0.5, arrow, join), null)
  assert.equal(asked(), 0, 'no way is even looked for')
})
test('help: only when he pushes more or less where the arrow points', () => {
  const { help } = set()
  assert.equal(help(at, norm(-0.4, 1), 0.5, arrow, join), null)
  assert.equal(help(at, norm(0.3, 1), 0.5, arrow, join), null)
})
test('help: never against his push, whichever way he pushes, also when he changes his mind on the way', () => {
  let taken = 0
  for (let a = 0; a < 360; a += 5) for (let b = 0; b < 360; b += 5) {
    const { help } = set()
    let p = { ...at }
    for (const t of [a, a, b, b, b]) {
      const push = { x: Math.sin((t * Math.PI) / 180), z: Math.cos((t * Math.PI) / 180) }, q = help(p, push, 0.4, arrow, join)
      if (!q) continue
      taken++
      assert.ok((q.x - p.x) * push.x + (q.z - p.z) * push.z > -1e-9, 'push ' + t + ' and taken ' + JSON.stringify([p, q]))
      p = q
    }
  }
  assert.ok(taken > 100)
})
test('help: never at the water’s edge', () => {
  const { help } = set(() => true)
  assert.equal(help(at, norm(1, 0.8), 0.5, arrow, join), null)
})
test('help: never on the real river’s bank, pushing at the water', async () => {
  const { water, near, onBridge } = await import('../src/map/geography.js'), { walkable } = await import('../src/city/world.js')
  const wet = (x, z) => near(water, x, z, 17) && !onBridge(x, z)
  let banks = 0
  for (let x = -420; x < -100; x += 3) for (let z = -200; z < 300; z += 3) {
    if (!walkable(x, z)) continue
    for (const push of [{ x: 1, z: 0 }, { x: -1, z: 0 }, { x: 0, z: 1 }, { x: 0, z: -1 }]) {
      if (walkable(x + push.x, z + push.z) || !wet(x + push.x, z + push.z)) continue
      banks++
      const help = helper(() => [{ x: x + push.z * 3, z: z + push.x * 3 }], walkable, wet)
      assert.equal(help({ x, z }, push, 0.5, { x: x + push.x * 9, z: z + push.z * 9 }, { x: x + push.x * 9, z: z + push.z * 9 }), null)
    }
  }
  assert.ok(banks > 5, 'places on the bank tried: ' + banks)
})
for (const [what, words] of Object.entries({ fight: ['inFight()', 'patrol.target', 'duel.active()'], race: ['courseGate()', 'race.active()'], game: ['legion', 'sand', 'balnea', 'questArena'], hands: ['lend.active()', 'work', 'stories?.presentation'], bath: ['s.bath.inside'], away: ['crossing', 'about.riding'] }))
  test('help: never in this: ' + what, () => {
    assert.equal(mayHelp({}), true)
    assert.equal(mayHelp({ [what]: true }), false)
    const main = readFileSync(new URL('../main.js', import.meta.url), 'utf8'), call = main.slice(main.indexOf('const helped = mayHelp({'), main.indexOf('const goal = helped'))
    const part = call.slice(call.indexOf(what + ':'))
    for (const w of words) assert.ok(part.includes(w), what + ' looks at ' + w)
  })

test('the arrow at the edge agrees with the stick, however the camera is turned', async () => {
  const { stickHeading } = await import('../src/player/movement.js')
  for (let yaw = -3; yaw <= 3; yaw += 0.5) for (let a = 0; a < 6.2; a += 0.4) {
    const [x, y] = pushed({ x: 10, z: 20 }, { x: 10 + Math.sin(a) * 9, z: 20 + Math.cos(a) * 9 }, yaw)
    const l = Math.hypot(x, y / 0.56), dir = stickHeading({ x: x / l, y: y / 0.56 / l, magnitude: 1 }, yaw)
    assert.ok(Math.abs(dir.x - Math.sin(a)) < 1e-6 && Math.abs(dir.z - Math.cos(a)) < 1e-6, yaw + ' ' + a + ' ' + JSON.stringify(dir))
  }
})
test('Ostia, at the sacks on the quay: with the corner less than a step away the arrow still points to it, not through the sacks', async () => {
  const { journey } = await import('../src/map/roads.js'), { walkable } = await import('../src/city/world.js')
  if (walkable(2309, -107) || !walkable(2308, -106)) return // (the old map has no such quay)
  const goal = { x: 2326, z: -107 } // The Weight of Water, `load`: the barge landing
  for (const [x, z] of [[2308, -107.05], [2308, -107.1], [2308.17, -107.13], [2308.04, -106.81], [2308.29, -107.02]]) {
    const q = wayfinder((a, b) => journey(a, b, 0.5), walkable).aim({ x, z }, goal, 0)
    assert.ok(q && q.z > z && q.x < 2309, 'out by the south side first: ' + JSON.stringify(q))
  }
  // Pushing exactly as it points, seen a tenth of a second late, he is past them in a few seconds from anywhere in the corner.
  for (let x = 2305; x <= 2308.4; x += 0.4) for (let z = -108.4; z <= -105; z += 0.4) {
    const w = wayfinder((a, b) => journey(a, b, 0.5), walkable), help = helper((a, b) => journey(a, b, 0.5), walkable)
    let p = { x, z }, seen = []
    for (let i = 0; i < 480 && p.x < 2312; i++) {
      const to = w.aim(p, goal, (i * 1000) / 60), q = to || goal, l = Math.hypot(q.x - p.x, q.z - p.z)
      seen.push({ x: (q.x - p.x) / l, z: (q.z - p.z) / l })
      const dir = seen[Math.max(0, i - 6)]
      p = help(p, dir, 9.5 / 60, to, to && w.join(p)) || stickStep(p, dir, 9.5 / 60, walkable) || p
    }
    assert.ok(p.x >= 2312, 'stuck at the sacks from ' + x.toFixed(1) + ', ' + z.toFixed(1))
  }
})

test('A Place at Breakfast, `fold`: near Eros the arrow still leads round the wall, and the marker hangs over him once he can walk straight there', async () => {
  const { journey } = await import('../src/map/roads.js'), { walkable, nearest } = await import('../src/city/world.js'), { script } = await import('../stories/breakfast/street.js')
  if (!PLAN) return // (the story is played in the bigger city)
  const goal = { x: script.start.x, z: script.start.z, radius: 1.7 }
  // He pushes where he is shown to go, a tenth of a second late; on a wide screen Eros is on the picture from CLOSE metres on.
  const walk = (from, over) => {
    const go = (a, b) => journey(a, b, 0.39), w = wayfinder(go, walkable), help = helper(go, walkable), seen = []
    let p = from, turns = 0, was = null
    for (let i = 0; i < 1500; i++) {
      const d = Math.hypot(p.x - goal.x, p.z - goal.z), now = (i * 1000) / 60, to = w.aim(p, goal, now)
      if (d < goal.radius + 1.5) return { there: true, turns, on: was }
      const on = over(goal, d, () => !!to && !w.last(p), now), q = on ? goal : to || goal, l = Math.hypot(q.x - p.x, q.z - p.z)
      if (was !== null && on !== was) turns++
      was = on
      seen.push({ x: (q.x - p.x) / l, z: (q.z - p.z) / l })
      const dir = seen[Math.max(0, i - 6)]
      p = help(p, dir, 9.5 / 60, to, to && w.join(p)) || stickStep(p, dir, 9.5 / 60, walkable) || p
    }
    return { there: false, p, turns }
  }
  let stuck = 0
  for (const [x, z] of [[-60, -140], [-70, -150], [-55, -150], [-80, -150], [-65, -160]]) {
    const from = nearest({ x, z })
    if (!walk(from, (_, d) => d < CLOSE).there) stuck++
    const r = walk(from, overHead())
    assert.ok(r.there && r.on, x + ',' + z + ': he arrives, and it hangs over him by then ' + JSON.stringify(r))
    assert.ok(r.turns <= 2, 'and does not flicker: ' + r.turns)
  }
  assert.ok(stuck > 0, 'over the head from ' + CLOSE + ' metres on, wall or no wall, he got stuck here')
})
test('the marker over the head: always beside them, a moment’s patience at a corner, and no question asked far off', () => {
  const on = overHead(), goal = { radius: 1.7 }
  let asked = 0
  const wall = (is) => () => (asked++, is)
  assert.equal(on(goal, 30, wall(true), 0), false)
  assert.equal(asked, 0)
  assert.equal(on(goal, 12, wall(true), 10), false)
  assert.equal(on(goal, 12, wall(false), 20), false)
  assert.equal(on(goal, 12, wall(true), 100), false)
  assert.equal(on(goal, 12, wall(false), 200), false, 'the moment starts again')
  assert.equal(on(goal, 12, wall(false), 520), true)
  assert.equal(on(goal, 12, wall(true), 530), true)
  assert.equal(on(goal, 12, wall(true), 900), false)
  assert.equal(on(goal, 4.9, wall(true), 910), true, 'behind a counter')
  assert.equal(on(goal, 5.8, wall(true), 920), true, 'a step back changes nothing')
  assert.equal(on({ radius: 6 }, 7.4, wall(true), 930), true, 'wherever he can talk to them')
  assert.equal(on({ radius: 1.7 }, 12, wall(false), 940), true, 'a new goal: at once')
})
test('somebody he cannot walk up to: straight to where the way ends is near enough', () => {
  // He stands on a roof: x 8 to 12. The way ends before it.
  const w = wayfinder(() => [{ x: 7, z: 0 }], (x) => x < 8), goal = { x: 10, z: 0 }
  assert.ok(w.aim({ x: 0, z: 0 }, goal, 0))
  assert.equal(w.last({ x: 0, z: 0 }), true)
})
