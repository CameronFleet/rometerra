// Every step of every quest: does it have a place for the pin and the arrow, and can he walk there from the step before? Nobody has "Go" (Cameron, 26 Dec 2026).
import test from 'node:test'
import assert from 'node:assert/strict'
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} }
globalThis.location ??= { hostname: 'localhost', search: '?map=' + (process.env.ROME_MAP || 2), href: 'http://localhost/' }
const { quests } = await import('../quests/index.js'), Q = await import('../src/quests/quests.js'), { placeOf } = await import('../src/quests/quests-view.js')
const { journey } = await import('../src/map/roads.js'), { distance, walkable } = await import('../src/city/world.js'), { regionOf } = await import('../src/map/regions.js')
const { on } = await import('../stories/switch.js'), { leg, worldOf } = await import('../src/ostia/barge.js')
const RUN = 9.5 // metres a second at a run (main.js cruise), not tired
const bad = [], walks = []
const metres = (a, b) => { const way = journey(a, b, 0.39); if (!way) return null; let at = a, m = 0; for (const p of way) (m += distance(at, p)), (at = p); return { m, end: distance(at, b) } }
const measure = (who, step, a, b, need = 3) => {
  if (worldOf(a) !== worldOf(b)) return
  if (distance(a, b) < 1.5) return
  const w = metres(a, b)
  if (!w) return bad.push(who + ' ' + step + ': no way from ' + [a.x | 0, a.z | 0] + ' to ' + [b.x | 0, b.z | 0])
  if (w.end > need) bad.push(who + ' ' + step + ': the way ends ' + w.end.toFixed(1) + ' m short')
  walks.push({ who, step, m: Math.round(w.m), s: Math.round(w.m / RUN), straight: Math.round(distance(a, b)) })
}
for (const q of Object.values(quests)) {
  let at = { x: 8, z: 8 }
  for (const [i, step] of q.steps.entries()) {
    const n = q.id + ' ' + i + ' ' + step.type, to = placeOf(step)
    if (!to) { if (!['card', 'choose', 'scene', 'reward', 'journal'].includes(step.type)) bad.push('no place: ' + n + ' ' + JSON.stringify(step).slice(0, 120)); continue }
    if (i) measure('old ' + q.id, i + ' ' + step.type, at, to); at = to
  }
}
for (const id of Object.keys(on)) {
  const m = await import('../stories/' + id + '/story.js'), st = m.story; let at = st.places[st.start.place]
  for (const a of st.actions) { const to = st.places[a.goal?.place]; if (!to) { bad.push('no place: ' + id + ' ' + a.id); continue } measure('new ' + id, a.id, at, to, (to.radius ?? 1.5) + 1.5); at = to }
}
test('every step has its place, and a way there', () => {
  walks.sort((a, b) => b.m - a.m)
  console.log(walks.length + ' walks; over 300 m: ' + walks.filter((w) => w.m > 300).length)
  for (const w of walks.filter((w) => w.m > 300)) console.log([w.who, w.step, w.m + ' m', w.s + ' s', 'straight ' + w.straight].join(' | '))
  assert.deepEqual(bad, [])
})
