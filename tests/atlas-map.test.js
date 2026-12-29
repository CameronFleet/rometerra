// The bigger city's map: its names, over every zoom and wherever he looks.
import { test } from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { ground, buildings, rest, layout, shows, boxesAt, standing, built, lines, levelOf, GREATEST, CLOSEST, PICTURE, pictureUntil, reachOf, cardLine, nameOf } = await import('../src/map/atlas-names.js')
const { catalogue, fitScale } = await import('../src/map/map.js')
const { cityBox } = await import('../src/map/map.js').then((m) => (m.cityBox ? m : import('../src/map/extent.js')))
const { greats } = await import('../src/landmarks/great.js')
const { route, sites, walkable } = await import('../src/city/world.js')
const { fresh } = await import('../src/game/game.js')
const { SEVEN, HILLS } = await import('../src/map/atlas-text.js')

// Cinzel's letters, a little wider than they are.
const measure = (text, size, q = {}) => text.length * size * 0.74 + (q.kind === 'hill' ? 1.1 : q.kind === 'river' ? 2.4 : 0) * text.length + 3
const real = (text, size, q = {}) => text.length * size * 0.63 + (q.kind === 'hill' ? 1.1 : q.kind === 'river' ? 2.4 : 0) * text.length + 3 // (about what they are)
const list = catalogue({ state: fresh(), goal: 'flavia' })
const all = () => [...ground(), ...buildings(list), ...rest(list)].map((q) => ({ ...q }))
const zooms = Array.from({ length: 110 }, (_, i) => 0.13 * Math.pow(CLOSEST / 0.13, i / 109))
const forum = { x: 0, z: 0 }
// The whole city on a phone, with Find and the close button at the top, the filters and the whole-city button at the bottom.
const phone = (w = 393, h = 659) => ({ x: (cityBox[0] + cityBox[1]) / 2, z: (cityBox[2] + cityBox[3]) / 2, k: fitScale(w, h, cityBox), w, h, boards: [{ x: 12, y: 12, w: 90, h: 48 }, { x: w - 60, y: 12, w: 48, h: 48 }, { x: 12, y: h - 62, w: 188, h: 48 }, { x: w - 62, y: h - 174, w: 50, h: 146 }] })
const pictures = () => buildings(list).filter((q) => q.great).map((q) => ({ id: 'picture:' + q.id, kind: 'picture', x: q.x, z: q.z + reachOf(q.o)[1], block: { x: 0, y: -PICTURE * 0.42, w: PICTURE, h: PICTURE * 0.78 }, min: 0, max: pictureUntil(q.o), fixed: true, pri: 2 }))
const boat = () => { const q = rest(list).find((q) => q.kind === 'barge'); return { id: 'boat', kind: 'boat', x: q.x, z: q.z, block: { x: 0, y: -4, w: 32, h: 30 }, min: 0, fixed: true, pri: 1 } }
const me = (p) => ({ id: 'me', kind: 'me', x: p.x, z: p.z, block: { x: 0, y: 0, w: 52, h: 52 }, min: 0, fixed: true, pri: 0 })

test('no two names ever touch, at any zoom, anywhere in the city, wherever he stands', () => {
  for (const p of [forum, { x: -60, z: -110 }, { x: 345, z: 210 }, { x: -430, z: -500 }, { x: 900, z: -300 }]) {
    const items = layout([...all(), ...pictures(), boat(), me(p)], measure)
    for (const k of zooms) {
      // Every box that shows anywhere at this zoom: so any view is covered, not some views.
      const boxes = items.filter((q) => shows(q, k)).flatMap((q) => boxesAt(q, forum, k).map((b) => ({ ...b, q })))
      const cells = new Map(), size = 120
      for (const b of boxes) for (let i = Math.floor((b.x - b.w / 2) / size); i <= Math.floor((b.x + b.w / 2) / size); i++) for (let j = Math.floor((b.y - b.h / 2) / size); j <= Math.floor((b.y + b.h / 2) / size); j++) {
        const key = i * 100003 + j, cell = cells.get(key) || cells.set(key, []).get(key)
        for (const o of cell) if (o.q !== b.q && !(o.q.block && b.q.block)) assert.ok(Math.abs(o.x - b.x) >= (o.w + b.w) / 2 || Math.abs(o.y - b.y) >= (o.h + b.h) / 2, `${b.q.text} on ${o.q.text || o.q.kind} at ${k.toFixed(3)}`)
        cell.push(b)
      }
    }
  }
})

test('a name shows over one stretch of zoom and keeps its one place in the city', () => {
  for (const q of layout(all(), measure)) {
    if (!(q.lo < q.hi)) continue
    const on = zooms.map((k) => shows(q, k)), first = on.indexOf(true), last = on.lastIndexOf(true)
    if (first >= 0) assert.ok(on.slice(first, last + 1).every(Boolean), q.text)
    const [a] = boxesAt(q, forum, 1), [b] = boxesAt(q, forum, 2)
    assert.ok(Math.abs(b.x - a.x - q.spot.x) < 1e-6 && Math.abs(b.y - a.y - q.spot.z) < 1e-6, q.text)
  }
})

test('from far off: the seven hills, the river, the forums as one name and the greatest places; more as he zooms in', () => {
  const items = layout([...all(), ...pictures(), boat(), me(forum)], real, { whole: phone() }), at = (k) => new Set(items.filter((q) => q.text && shows(q, k)).map((q) => q.text))
  const far = at(0.14), middle = at(0.95)
  for (const name of [...SEVEN.map((h) => HILLS[h][0]), 'Tiber', 'Forum Romanum', 'Colosseum', 'Pantheon', 'Barge to Ostia', 'Trajan’s Column']) assert.ok(far.has(name), name + ' from far off')
  assert.ok(GREATEST.filter((id) => far.has(nameOf(id, ''))).length >= 6)
  assert.ok(far.size <= 22 && middle.size > 60, far.size + ' then ' + middle.size)
  const away = layout([...all(), ...pictures(), boat(), me({ x: 345, z: 210 })], real, { whole: phone() }) // (when he stands among them there is no room for it)
  assert.ok([0.17, 0.2, 0.25, 0.3].some((k) => away.some((q) => q.text === 'The Forums' && shows(q, k))), 'the Forums as one name, a little nearer')
  assert.ok(!middle.has('The Forums') && ['Forum of Caesar', 'Forum of Augustus', 'Forum of Nerva', 'Temple of Peace'].every((t) => middle.has(t)))
  assert.deepEqual([0.14, 0.9, 3].map(levelOf), [0, 1, 2])
  // Everything that has a name shows it by the closest zoom.
  for (const q of items) if (!q.far) if (q.o || ['hill', 'gate', 'bridge', 'barge'].includes(q.kind)) assert.ok(q.lo <= CLOSEST, q.text + ' never shows')
})

test('what stands is named by itself, and what does not stand yet is not', () => {
  const named = new Set(buildings(list).map((q) => q.id)), models = new Set(greats.flatMap((o) => [o.id, ...(o.takes || [])]))
  for (const o of built) {
    if (o.style === 'precinct' && !models.has(o.kind)) assert.ok(!named.has(o.kind) && !standing(o), o.kind + ' is only a plot')
    else if (o.kind !== 'aventine') assert.ok(named.has(o.kind), o.kind + ' has no name')
  }
  assert.equal(nameOf('columncourt', 'Trajan’s Column and libraries'), 'Trajan’s Column')
  assert.equal(nameOf('new-temple', 'Temple of Somebody · New'), 'Temple of Somebody')
})

test('every name that can be tapped has its card, and leads to open ground he can reach', () => {
  const bad = []
  for (const q of all()) {
    if (q.kind === 'shop' && q.e.n.x % 7 > 1) continue // (one shop in a few)
    if (q.o || ['hill', 'river', 'street', 'romanum'].includes(q.kind)) assert.ok(cardLine(q.e).length > 8 && cardLine(q.e).length < 170, q.text + ': ' + cardLine(q.e))
    const to = q.e.act === 'waypoint' || q.kind === 'barge' ? { x: q.e.x, z: q.e.z } : q.e.n
    const way = route(forum, to), end = way?.at(-1)
    if (!end || !walkable(end.x, end.z)) bad.push(q.text)
    else if (Math.hypot(end.x - q.e.x, end.z - q.e.z) > Math.max(70, Math.hypot(q.w || 0, q.d || 0) + 45)) bad.push(q.text + ' ends ' + Math.round(Math.hypot(end.x - q.e.x, end.z - q.e.z)) + ' m off')
  }
  assert.deepEqual(bad, [])
  assert.ok(Object.keys(sites).length)
})

test('a long name takes two or three lines', () => {
  assert.deepEqual(lines('Pantheon'), ['Pantheon'])
  assert.ok(lines('Amphitheatre of Statilius Taurus').length >= 2)
  assert.equal(lines('Temple of Venus and Roma').join(' '), 'Temple of Venus and Roma')
})

// The fine line from a name that stands aside, back to its place: points on the screen, at zoom k.
const lineAt = (q, k) => (q.spot?.lead ? q.spot.trace.map((p) => ({ x: (q.spot.x - forum.x) * k + p.x, y: (q.spot.z - forum.z) * k + p.y })) : [])
test('no name stands on another name’s line', () => {
  for (const p of [forum, { x: -41, z: -60 }, { x: 345, z: 210 }]) {
    const items = layout([...all(), ...pictures(), boat(), me(p)], real, { whole: phone() }).filter((q) => q.text)
    for (const k of zooms.filter((k) => k > phone().k)) {
      const on = items.filter((q) => shows(q, k)), led = on.filter((q) => q.spot.lead)
      for (const a of led) for (const t of lineAt(a, k)) for (const b of on) if (b !== a) for (const o of boxesAt(b, forum, k)) assert.ok(Math.abs(o.x - t.x) >= o.w / 2 || Math.abs(o.y - t.y) >= o.h / 2, `${b.text} on the line of ${a.text} at ${k.toFixed(3)}`)
    }
  }
})

test('over the whole city a name is by its own place or not there, wherever he is and wherever the quest leads', () => {
  const whole = phone(), lost = [], wrong = []
  let views = 0
  for (const p of [forum, { x: 400, z: 640 }, { x: 330, z: -190 }, { x: -300, z: -250 }, { x: -200, z: 500 }]) for (const g of [{ x: -5, z: -12 }, { x: 344, z: 127 }, { x: -250, z: 150 }, { x: -480, z: -420 }]) {
    const away = Math.hypot(g.x - p.x, g.z - p.z), goal = { id: 'goal', kind: 'mark', x: g.x, z: g.z, block: away < 250 ? { x: 10, y: -46, w: 58, h: 100 } : { x: 0, y: -24, w: 40, h: 56 }, min: 0, fixed: true, pri: 0.5 }
    const label = { id: 'name:goal', kind: 'goal', text: 'Flavia', short: '', x: g.x, z: g.z, w: 0, d: 0, pin: 40, own: goal, min: 0.2, pri: 2.5, size: 13 }
    const items = layout([...all(), ...pictures(), boat(), me(p), goal, label], real, { whole })
    views++
    assert.ok(items.every((q) => q.spot && q.lo >= 0), 'everything has its place')
    for (const q of items) if (q.far && shows(q, whole.k)) {
      const [b] = boxesAt(q, q, whole.k), off = Math.hypot(Math.max(0, Math.abs(b.x) - b.w / 2), Math.max(0, Math.abs(b.y) - b.h / 2))
      if (off > 90 || (off > 30 && !q.spot.lead)) wrong.push(q.text + ' ' + Math.round(off) + ' pixels off')
    }
    const far = new Set(items.filter((q) => q.text && shows(q, whole.k) && boxesAt(q, whole, whole.k).every((b) => Math.abs(b.x) + b.w / 2 < whole.w / 2 - 7 && Math.abs(b.y) + b.h / 2 < whole.h / 2 - 7)).map((q) => q.text))
    for (const name of [...SEVEN.map((h) => HILLS[h][0]), 'Forum Romanum', 'Tiber', 'Barge to Ostia', 'Pantheon', 'Trajan’s Column', 'Colosseum']) if (!far.has(name)) lost.push(`${name} with him at ${p.x},${p.z} and the goal at ${g.x},${g.z}`)
  }
  assert.deepEqual(wrong, [])
  // (Round him and the flag there is not always room for every one: rather none than one in the wrong place.)
  assert.ok(lost.length <= views * 1.5, lost.length + ' in ' + views + ' views: ' + lost.join('; '))
  for (const name of ['Tiber', 'Barge to Ostia', 'Colosseum', 'Pantheon', 'Palatine', 'Viminal', 'Caelian']) assert.ok(lost.filter((t) => t.startsWith(name)).length <= 2, name)
})

test('a building that leaves the city takes its name and its line with it', () => {
  for (const id of ['aurea', 'palatine', 'northquirinal']) {
    const i = built.findIndex((o) => o.kind === id)
    if (i < 0) continue // (gone already)
    const text = buildings(list).find((q) => q.id === id).text, [o] = built.splice(i, 1)
    assert.ok(!buildings(list).some((q) => q.id === id || q.text === text), id)
    built.splice(i, 0, o)
  }
})

test('the small things in the streets are named in the closest view, arches first, each with its card', () => {
  const got = layout(all(), real).filter((q) => q.id.startsWith('shrine:')), shown = got.filter((q) => q.lo <= CLOSEST)
  assert.ok(got.length > 60 && shown.length > got.length * 0.8, shown.length + ' of ' + got.length)
  for (const q of got) {
    assert.ok(q.lo >= 2.4 && cardLine(q.e).length > 8 && /^locate /.test(q.e.act), q.text)
    assert.equal(q.pri === 79, /Arcus|Porta |Septizodium/.test(q.text), q.text)
  }
  assert.ok(shown.some((q) => q.text === 'Arcus Tiberii') && !got.some((q) => ['Subura', 'Forum Romanum', 'Velabrum'].includes(q.text)))
})
