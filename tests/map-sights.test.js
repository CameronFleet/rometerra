// Sights on or off: the pins of everything else stay as they are, and no sight's name lies on one.
import { test } from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { ground, buildings, rest, shows, boxesAt, CLOSEST } = await import('../src/map/atlas-names.js')
const { arrange } = await import('../src/map/atlas-view.js')
const { ladder, rungs } = await import('../src/map/map-ladder.js')
const { catalogue, fitScale, cityBox, mapExtras } = await import('../src/map/map.js')
const { questPins } = await import('../src/quests/quest-places.js')
const { fresh } = await import('../src/game/game.js')
const { places } = await import('../src/game/registry.js')

const measure = (text, size, q = {}) => text.length * size * 0.63 + (q.kind === 'hill' ? 1.1 : q.kind === 'river' ? 2.4 : 0) * text.length + 3
const p = { x: 4, z: 6 }, gate = { id: 'gate-pin', type: 'landmark', name: 'A gate elsewhere', sub: 'Test', x: 60, z: 120 }
const list = catalogue({ state: fresh(), goal: 'flavia', p, extras: [...mapExtras, ...questPins.map((q) => ({ ...q, sites: undefined })), gate] })
const base = [...ground(), ...buildings(list), ...rest(list)]
const zooms = Array.from({ length: 60 }, (_, i) => 0.13 * Math.pow(CLOSEST / 0.13, i / 59))
const screen = (w, h) => ({ x: (cityBox[0] + cityBox[1]) / 2, z: (cityBox[2] + cityBox[3]) / 2, k: fitScale(w, h, cityBox), w, h, boards: [{ x: 12, y: 12, w: 90, h: 48 }, { x: w - 60, y: 12, w: 48, h: 48 }, { x: 12, y: h - 62, w: 188, h: 48 }, { x: w - 62, y: h - 174, w: 50, h: 146 }] })
// The map with these kinds on, and the sights on or not.
const settled = (kinds, sights, whole) => {
  const st = ladder()
  st.toggle('trade'), st.all()
  for (const id of [...kinds, ...(sights ? ['landmark'] : [])]) st.toggle(id)
  return arrange({ list, on: st.showing(), solo: st.solo, p, base, measure, whole })
}
const pins = (items) => items.filter((q) => q.block && q.e)
const some = rungs.map((q) => q.id).filter((id) => id !== 'landmark')

for (const [name, whole] of [['phone', screen(393, 659)], ['laptop', screen(1440, 900)]]) {
  test(name + ': with the sights on every other pin is where it was, at every zoom', () => {
    for (const kinds of [some, some.filter((id) => id !== 'trade'), ...some.map((id) => [id]), ['quest', 'errand']]) {
      const off = pins(settled(kinds, false, whole)), on = pins(settled(kinds, true, whole))
      for (const k of zooms) {
        const at = (l) => l.filter((q) => shows(q, k)).map((q) => q.e.key).sort()
        assert.deepEqual(at(on), at(off), kinds + ' at ' + k.toFixed(2))
        assert.ok(at(on).includes('extra:gate-pin') && at(on).includes('goal'), kinds + ' at ' + k.toFixed(2))
      }
      if (`${kinds}` !== 'training') assert.ok(on.filter((q) => shows(q, whole.k)).length > 2, kinds + ' show from far off')
    }
  })
  test(name + ': no name lies on a pin', () => {
    const items = settled(some, true, whole)
    for (const k of zooms) {
      const on = items.filter((q) => shows(q, k)), marks = pins(on).flatMap((q) => boxesAt(q, p, k).map((b) => ({ ...b, q })))
      for (const q of on) if (q.text) for (const a of boxesAt(q, p, k)) for (const b of marks) if (b.q !== q.own) assert.ok(Math.abs(a.x - b.x) >= (a.w + b.w) / 2 || Math.abs(a.y - b.y) >= (a.h + b.h) / 2, q.text + ' at ' + k.toFixed(2))
    }
  })
}
test('the sights still have their names: far off, and nearly all of them close by', () => {
  const whole = screen(393, 659), items = settled(some.filter((id) => id !== 'trade'), true, whole), at = (k) => items.filter((q) => q.o && shows(q, k)).length
  assert.ok(at(whole.k) >= 2 && at(1) > 40 && at(3) > 90, [whole.k, 1, 3].map(at).join())
})
test('the way home has its pin and its name on the map without a tap, wherever he stands near it, and nobody else gets either', () => {
  const home = { id: 'home', type: 'landmark', near: true, sub: 'The way home', name: 'Back to the Threejsverse', x: -68, z: -163 }
  const desk = places['eros-desk'], all = [...mapExtras, ...questPins.map((q) => ({ ...q, sites: undefined })), { id: 'm2:eros-desk', type: 'quest', name: desk.name, x: desk.x, z: desk.z }] // (pinned by ink2-view.js)
  assert.ok(Math.hypot(desk.x + 76, desk.z + 176) < 3) // (a lesser pin right behind the gate, from close by: the name has to stay for all that)
  const of = (extras, him, every) => {
    const st = ladder(), l = catalogue({ state: fresh(), p: him, extras })
    if (every) st.all()
    return arrange({ list: l, on: st.showing(), solo: st.solo, p: him, base: [...ground(), ...buildings(l), ...rest(l)], measure, whole: screen(393, 659) })
  }
  // He has just come through the gate, or stands near it, or far off.
  for (const every of [false, true]) for (const [x, z] of [[-69, -160], [-72, -152], [-75, -140], [-60, -150], [-85, -155], [-60, -70], [4, 6]]) {
    const items = of([...all, home], { x, z }, every), pin = items.find((q) => q.id === 'pin:extra:home'), name = items.find((q) => q.id === 'name:extra:home')
    assert.equal(name.kind, 'home')
    for (const k of [0.6, 0.8, 1, 1.3, 1.7, 2.2, 2.8, 3.5, 4.5, 6]) for (const q of [pin, name]) assert.ok(shows(q, k), q.id + ' at ' + k + ', he at ' + x + ',' + z + ': from ' + name.lo)
    const p = name.spot.parts[0]
    assert.ok(p.y + p.h / 2 <= -26) // (above his coin)
  }
  assert.ok(!of(all, p).some((q) => q.kind === 'home'))
})
