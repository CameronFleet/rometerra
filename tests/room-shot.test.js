// A story's talk under a roof: whoever speaks is seen, with Lucius beside him (room-shot.js), and Lucius never stops inside anybody.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { solids, hides } from '../src/graphics/boom.js'
import { poser, judge, inside, roomShot, wayTo, along, thingBoxes, turnedAway, ROOM } from '../src/buildings/room-shot.js'
import { great } from '../src/landmarks/great.js'
import { cameraBoxes } from '../src/landmarks/landmark-view.js'
import { walkable, sites } from '../src/city/world.js'
import { on } from '../stories/switch.js'
import { playable } from '../stories/old.js'

const PLAN = !!great['house-clodia'], specs = PLAN ? await playable(on) : []
const spec = specs.find((q) => q.id === 'breakfast'), script = spec?.street
const at = (q, ...a) => (typeof q === 'function' ? q(...a) : q)
const flags = [{ knot: 'dining', offer: 'private', rexes: 'out', letter: 'aloud' }, { knot: 'hall', offer: 'table', rexes: 'seat', letter: 'private' }]
// Every talk of his in Clodia's house: whom he goes to, where he may stop, who stands there.
function* talks() {
  const o = great['house-clodia']
  for (const beat of script.beats) for (const f of flags) {
    if (!beat.say || !beat.who) continue
    const n = spec.actions.find((a) => a.id === beat.steps[0]).at, cast = []
    for (const [key, q] of Object.entries(script.people)) { const c = q.city ? sites[q.city] : at(q.stays, n, f); if (c?.x != null) cast.push({ key, name: q.name, x: c.x, z: c.z, y: o.base + 0.33 }) }
    const goal = cast.find((q) => q.key === beat.who)
    if (Math.hypot(goal.x - o.x, goal.z - o.z) > 26) continue
    const stops = Array.from({ length: 16 }, (_, i) => ({ x: goal.x + Math.sin((i * Math.PI) / 8) * 2.1, z: goal.z + Math.cos((i * Math.PI) / 8) * 2.1, y: goal.y })).filter((q) => walkable(Math.round(q.x), Math.round(q.z)))
    yield { beat, f, n, cast, stops, o, rows: at(beat.say, f, { s: {} }) }
  }
}
test('A Place at Breakfast: Lucius stops at least 0.9 m from everybody', { skip: !PLAN }, () => {
  let n = 0
  for (const { beat, cast, stops } of talks()) for (const q of stops) for (const c of cast) n++, assert.ok(Math.hypot(q.x - c.x, q.z - c.z) >= 0.9, beat.steps[0] + ': ' + c.key)
  assert.ok(n > 1000)
})
for (const [name, W, H, free] of [['phone', 390, 844, { x: 0, y: 211, w: 390, h: 349 }], ['laptop', 1280, 800, { x: 0, y: 96, w: 1280, h: 400 }]])
  test('A Place at Breakfast on a ' + name + ': a place for every speaker, wherever he stops, and a second look only where one place cannot show both', { skip: !PLAN }, () => {
    const o = great['house-clodia'], walls = solids(cameraBoxes(o, o), () => 0), leaves = solids(cameraBoxes({ ...o, boxes: o.plan.leaves }, o), () => 0), blockers = solids([])
    const lens = new T.PerspectiveCamera(68, W / H, 0.1, 400), view = poser(lens, free, W, H)
    let talked = 0, looks = 0
    for (const { beat, cast, stops, rows } of talks()) for (const p of stops) {
      const hero = { ...p, hero: true }, all = [hero, ...cast], see = judge({ o, walls, leaves, blockers, all }), said = [...new Set(rows.map((r) => r[0]))].filter((q) => q !== 'Lucius').map((q) => cast.find((c) => c.name === q))
      let now = null
      talked++
      for (const who of said) {
        if (now && inside(view.at(see.face(who))) && see.turned(now.eye, who) <= ROOM.turned && see.seen(now.eye, who)) continue
        const it = roomShot({ people: [hero, who, ...said.filter((q) => q !== who)], from: now?.eye || { x: p.x + 4, y: p.y + 4, z: p.z + 4 }, view, see })
        let r
        do r = it.next()
        while (!r.done)
        assert.ok(r.value, beat.steps[0] + ': nowhere to see ' + who.key + ' from')
        now = r.value
        looks++
        view.pose(now.eye, now.aim)
        const q = view.at(see.face(who))
        assert.ok(inside(q) && q.px * 0.55 >= 26 && inside(view.at(see.face(hero))), beat.steps[0] + ': ' + who.key + ' and Lucius in the picture')
        assert.ok(see.turned(now.eye, who) <= ROOM.turned, beat.steps[0] + ': ' + who.key + ' is not seen from behind')
        for (const c of all) if (c !== who) assert.ok(!hides(now.eye, see.face(who), c))
      }
    }
    assert.ok(talked > 100 && looks < talked * 1.5, looks + ' looks in ' + talked + ' talks')
  })
test('the way there: straight, round the pair, over their heads, and a cut only where a wall stands', () => {
  const c = { x: 0, y: 1.5, z: 0 }, a = { x: 0, y: 1.8, z: 5 }, b = { x: 0, y: 1.8, z: -5 }, see = (list, all) => judge({ o: { id: 'x' }, walls: solids(list, () => 0), blockers: solids([]), all }).open
  assert.deepEqual(wayTo(see([], []), a, b, c), { round: null, up: 0 })
  assert.deepEqual(wayTo(see([], [{ x: 0, y: 0, z: 0 }]), a, b, c), { round: c, up: 0 }, 'never through a head')
  const ring = Array.from({ length: 24 }, (_, i) => ({ x: Math.sin(i) * 5, y: 0, z: Math.cos(i) * 5 })).filter((q) => Math.abs(q.z) < 4)
  assert.ok(wayTo(see([], [{ x: 0, y: 0, z: 0 }, ...ring]), a, b, c).up > 0, 'over them')
  assert.equal(wayTo(see([{ x: 0, z: 0, w: 30, d: 0.4, h: 8 }], []), a, b, c), null, 'nor through a wall')
  assert.deepEqual(wayTo(see([], [{ x: 0, y: -2, z: 0 }]), a, b, c), { round: null, up: 0 }, 'over somebody down the steps')
  const half = along(a, b, c, 0.5, {})
  assert.ok(Math.abs(Math.hypot(half.x, half.z) - 5) < 1e-9)
  assert.deepEqual(along(a, b, null, 0.5, {}), { x: 0, y: 1.8, z: 0 })
})
test('turned away: one rule indoors and out', () => {
  const q = { x: 0, z: 0 }, hero = { x: 0, z: 2 }
  assert.ok(turnedAway({ x: 0, z: 5 }, q, hero) < 1e-9 && Math.abs(turnedAway({ x: 5, z: 0 }, q, hero) - Math.PI / 2) < 1e-9 && turnedAway({ x: 0, z: -5 }, q, hero) > 3.1)
  assert.equal(turnedAway({ x: 0, z: -5 }, q, { x: 0, z: 9 }), 0, 'far off he does not turn to Lucius')
  assert.ok(turnedAway({ x: 0, z: -5 }, { ...q, yaw: 0 }, { x: 0, z: 9 }) > 3.1)
  assert.match(readFileSync(new URL('../view.js', import.meta.url), 'utf8'), /faceSeen\(probeLens, duo\.eye, spot, p, duo\.at\) && turnedAway\(/)
})
test('the tables and curtains of a story are known where they stand', () => {
  const g = new T.Group(), m = new T.Mesh(new T.BoxGeometry(2, 1, 0.4)), low = new T.Mesh(new T.BoxGeometry(1, 0.2, 1))
  m.position.set(1, 1, 0)
  g.add(m, low)
  g.position.set(10, 5, 20)
  g.rotation.y = Math.PI / 2
  const [b, more] = thingBoxes([g])
  assert.equal(more, undefined, 'what lies on the floor hides no face')
  assert.ok(Math.abs(b.x - 10) < 1e-6 && Math.abs(b.z - 19) < 1e-6 && Math.abs(b.h - 1.5) < 1e-6 && b.base === 5)
  const p = new T.Vector3(1, 1, 0).applyMatrix4(g.matrixWorld)
  assert.ok(Math.abs(p.x - b.x) < 1e-6 && Math.abs(p.z - b.z) < 1e-6)
})
test('view.js: the search has two milliseconds of a frame, and only a new speaker who cannot be seen moves the lens', () => {
  const view = readFileSync(new URL('../view.js', import.meta.url), 'utf8')
  assert.match(view, /performance\.now\(\) - t0 < 2\)/)
  assert.match(view, /see\.turned\(lens\.pos, speaker\) <= ROOM\.turned && see\.seen\(lens\.pos, speaker\)\) return void \(parlour\.ask = null\)/)
  assert.ok(ROOM.turns * ROOM.ups.length <= 96)
})
