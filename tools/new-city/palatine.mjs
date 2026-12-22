// The Palatine of 49 BC by itself: a plan with only the hill's eight villas and their streets taken over from plan v3.5.
//   node tools/new-city/palatine.mjs <plans' folder> <base, e.g. v3.4.2> <new folder>       then convert.mjs <new folder>
// v3.5 is v3.4.1 plus the villas and nothing else, so what differs between those two is the patch. It is laid on the base only
// where the base is still what v3.4.1 was: anything else stops here. Two lane ends come from v3.5.6, which joined them.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, copyFileSync } from 'node:fs'
import { join, basename } from 'node:path'
const [plans, base, out] = process.argv.slice(2)
if (!out) throw new Error('node tools/new-city/palatine.mjs <plans’ folder> <base> <new folder>')
const read = (v, f) => JSON.parse(readFileSync(join(plans, v, f + '.json'), 'utf8')), same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const by = (l) => new Map(l.map((q) => [q.id, q]))
mkdirSync(out, { recursive: true })
for (const f of readdirSync(join(plans, base))) if (f.endsWith('.json')) copyFileSync(join(plans, base, f), join(out, f))
const save = (f, data) => writeFileSync(join(out, f + '.json'), JSON.stringify(data))
const done = {}
for (const f of ['landmarks', 'roads', 'retaining', 'rock', 'planting', 'approaches', 'places']) {
  const A = by(read('v3.4.1', f)), B = by(read('v3.5', f)), late = f === 'roads' ? by(read('v3.5.6', f)) : null
  let list = read(base, f)
  const now = by(list), n = { new: [], gone: [], changed: [] }
  for (const [id, b] of B) {
    const a = A.get(id), c = now.get(id)
    if (a && same(a, b)) continue
    if (!a) { if (c) throw new Error(f + ' ' + id + ' is in the base already'); list.push(b); n.new.push(id); continue }
    if (!c) throw new Error(f + ' ' + id + ' is not in the base')
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!same(a[k], b[k])) {
      // (A name's note or source may differ; a place or a size may not.)
      if (['x', 'z', 'yaw', 'w', 'd', 'floor', 'pts', 'y', 'poly'].includes(k) && !same(c[k], a[k])) throw new Error(f + ' ' + id + ' ' + k + ': the base has ' + JSON.stringify(c[k]))
      if (b[k] === undefined) delete c[k]
      else c[k] = b[k]
    }
    n.changed.push(id)
  }
  for (const id of A.keys()) if (!B.has(id)) { if (now.has(id)) n.gone.push(id); list = list.filter((q) => q.id !== id) }
  if (late) for (const id of ['clodia-lane', 'quintus-door']) { list = list.map((q) => (q.id === id ? late.get(id) : q)); n.changed.push(id) }
  save(f, list)
  done[f] = n
}
// (hills-fine is a list of patches.) Before v3.3.3 the palace still had its cut in the hill: that goes with the palace.
for (const f of ['hills', 'hills-fine']) {
  const [a, b, c, cut, filled] = ['v3.4.1', 'v3.5', base, 'v3.3.2', 'v3.3.3'].map((v) => read(v, f)), flat = (q) => (Array.isArray(q) ? q : [q])
  let n = 0
  flat(b).forEach((B, k) => {
    const [A, C, P, Q] = [a, c, cut, filled].map((q) => flat(q)[k])
    if ([A, C, P, Q].some((q) => q?.heights.length !== B.heights.length || !same(q.origin, B.origin))) throw new Error(f + ' ' + k + ' is another patch in one of the plans')
    B.heights.forEach((h, i) => {
      const palace = C.heights[i] === P.heights[i] && P.heights[i] !== Q.heights[i]
      if (h === A.heights[i] && !palace) return
      if (C.heights[i] !== A.heights[i] && !palace) throw new Error(f + ' ' + k + ' ' + i + ': the base has other ground there')
      C.heights[i] = h
      n++
    })
  })
  save(f, c)
  done[f] = n
}
// With the palace gone the Clivus Scauri would begin at nothing. The way round the end house and the stair down to the Circus
// come from v3.5.6; the lane is laid on the ground as it is (there its bed stands 1.2 m over the street it leaves), and the
// stair's foot is joined to the lane beside it, as this base has no street behind the Circus yet.
{
  const late = by(read('v3.5.6', 'roads')), list = JSON.parse(readFileSync(join(out, 'roads.json'), 'utf8')), H = read(base, 'hills')
  const ground = ([x, z]) => H.heights[Math.round((z - H.origin[1]) / H.step) * H.columns + Math.round((x - H.origin[0]) / H.step)]
  const foot = late.get('clivus-scauri-foot'), stair = late.get('steps-clivus-scauri'), street = list.find((r) => r.id === 'clivus-scauri'), lane = list.find((r) => r.id === 'lane-clivus-scauri-1a1-308-1')
  const raw = foot.pts.map(ground), last = raw.length - 1
  raw[0] = street.y[0]
  foot.y = raw.map((_, i) => { const k = Math.min(3, i, last - i), l = raw.slice(i - k, i + k + 1); return +(l.reduce((a, b) => a + b, 0) / l.length).toFixed(2) })
  list.push(foot, stair, { ...foot, id: 'clivus-scauri-stair-foot', key: 'clivus-scauri-stair-foot', pts: [stair.pts[0], [140.6, 392.6], lane.pts[0]], y: [stair.y[0], +((stair.y[0] + lane.y[0]) / 2).toFixed(2), lane.y[0]], note: 'from the foot of the stair to the lane beside it' })
  save('roads', list)
  done.roads.new.push('clivus-scauri-foot', 'steps-clivus-scauri', 'clivus-scauri-stair-foot')
}
const meta = read(base, 'meta')
save('meta', { ...meta, version: meta.version + '-palatine' })
save('changes', { version: meta.version + '-palatine', since: base, what: ['The Palatine of v3.5: eight villas along a hilltop street; the palace is gone'], ...done })
for (const [f, n] of Object.entries(done)) console.log(f, typeof n === 'number' ? n + ' heights' : Object.entries(n).filter(([, l]) => l.length).map(([k, l]) => k + ' ' + l.join(' ')).join(' | '))
console.log('written to', basename(out))
