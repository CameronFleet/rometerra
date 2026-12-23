// The Palatine of 49 BC by itself: a plan with only the hill's eight villas and their streets taken over from plan v3.5
// (and, at the end, the turned Baths of Diocletian out of v3.5.9).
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
// The outer edge of the cross street: the plan's three walls run on the very edge of its footway, so the ground of the street's
// bed stuck out through their faces in teeth, and beside the cliff they end at stood a gap. One wall, a pace further out, from
// the cliff round the corner, as high as the ground on either side of it.
{
  const walls = JSON.parse(readFileSync(join(out, 'retaining.json'), 'utf8')), rocks = JSON.parse(readFileSync(join(out, 'rock.json'), 'utf8')), fine = JSON.parse(readFileSync(join(out, 'hills-fine.json'), 'utf8')).find((f) => f.hill === 'Palatine')
  const ground = (x, z) => fine.heights[Math.round((z - fine.origin[1]) / fine.step) * fine.columns + Math.round((x - fine.origin[0]) / fine.step)]
  const cliff = rocks.find((q) => q.id === 'rock-palatine-38'), corners = [[170.3, 232.2], [173.4, 223.7], [173.4, 215.2], [145.4, 199.1]], pts = [], foot = [], top = []
  if (Math.hypot(cliff.pts.at(-1)[0] - 166.5, cliff.pts.at(-1)[1] - 230) > 1) throw new Error('the cliff beside the cross street has moved')
  cliff.pts[cliff.pts.length - 1] = corners[0]
  for (let i = 1; i < corners.length; i++) {
    const [[a, b], [c, d]] = [corners[i - 1], corners[i]], l = Math.hypot(c - a, d - b), u = (c - a) / l, v = (d - b) / l, n = Math.round(l / 4)
    for (let k = i > 1 ? 1 : 0; k <= n; k++) {
      const s = (l * k) / n, t = Math.max(1, Math.min(l - 1, s)), x = a + u * s, z = b + v * s, low = ground(a + u * t - v * 1.5, b + v * t + u * 1.5), high = Math.max(...[3, 4.5].map((m) => ground(a + u * t + v * m, b + v * t - u * m)))
      if (high - low < 0.5) break // (further on there is no step to hold)
      pts.push([+x.toFixed(2), +z.toFixed(2)]), foot.push(+(low - 0.2).toFixed(2)), top.push(+high.toFixed(2))
    }
  }
  const old = walls.filter((w) => /^wall-palatine-villa-1[345]$/.test(w.id))
  save('retaining', [...walls.filter((w) => !old.includes(w)), { ...old[0], pts, foot, top, features: [] }])
  save('rock', rocks)
}
// Between Cicero's slope and Clodia's front a gully ran in from the cliff, a metre or two wide and 14 m deep, right up to the
// lawn before her house. The cliff goes straight across its mouth, and behind it the ground is level.
{
  const rocks = JSON.parse(readFileSync(join(out, 'rock.json'), 'utf8')), cliff = rocks.find((q) => q.id === 'rock-palatine-45')
  if (Math.hypot(cliff.pts.at(-1)[0] - 147.1, cliff.pts.at(-1)[1] - 151.3) > 1) throw new Error('the cliff beside Clodia has moved')
  cliff.pts[cliff.pts.length - 1] = [149.2, 147.6]
  const other = rocks.find((q) => q.id === 'rock-palatine-44') // (Cicero's, which ran into the same gully)
  if (Math.hypot(other.pts[0][0] - 147.8, other.pts[0][1] - 149.8) > 1) throw new Error('the cliff beside Cicero has moved')
  other.pts[0] = [143, 147]
  save('rock', [...rocks, { ...cliff, id: 'rock-palatine-45-b', pts: [[149.2, 147.6], [143, 147]], foot: [10.6, 10.6], top: [24.1, 24.1], features: [] }])
  for (const f of ['hills', 'hills-fine']) {
    const all = JSON.parse(readFileSync(join(out, f + '.json'), 'utf8'))
    for (const g of [all].flat()) for (let j = 0; j < g.rows; j++) for (let i = 0; i < g.columns; i++) {
      const x = g.origin[0] + i * g.step, z = g.origin[1] + j * g.step
      if (x >= 139 && x <= 150 && z >= 148.4 && z <= 155 && g.heights[j * g.columns + i] < 24.1) g.heights[j * g.columns + i] = 24.1
    }
    save(f, all)
  }
}
// The Baths of Diocletian turned to their real front, north-east: that one lot out of plan v3.5.9, with its five ways, the paving
// round it, the two streets that give way to it and the ground (level round the lot, even ramps under the ways).
{
  const part = read('v3.5.9', 'changes').diocletian, get = (f) => JSON.parse(readFileSync(join(out, f + '.json'), 'utf8')), { x, z } = part.lot
  const lots = get('landmarks'), lot = lots.find((q) => q.id === 'diocletian'), late = by(read('v3.5.9', 'landmarks')).get('diocletian')
  if (lot.x !== x || lot.z !== z || Math.abs(lot.yaw - part.was.yaw) > 0.001) throw new Error('the Baths of Diocletian lie elsewhere in the base')
  for (const k of ['yaw', 'w', 'd', 'h', 'floor', 'entrances']) lot[k] = late[k]
  save('landmarks', lots)
  const roads = get('roads')
  for (const { id, half, pts, y, was } of part.streets_changed) {
    const r = roads.find((q) => q.id === id)
    if (!same(r?.pts, was)) throw new Error(id + ' runs otherwise in the base')
    Object.assign(r, { half, pts, y })
  }
  roads.push(...part.ways_new)
  save('roads', roads)
  save('approaches', [...get('approaches').filter((q) => !/^diocletian/.test(q.id)), ...part.paving])
  let n = 0
  for (const f of ['hills', 'hills-fine']) {
    const mine = get(f), was = [read('v3.5.8', f)].flat(), now = [read('v3.5.9', f)].flat()
    for (const [k, g] of [mine].flat().entries()) now[k].heights.forEach((h, i) => {
      if (h === was[k].heights[i] || Math.max(Math.abs(g.origin[0] + (i % g.columns) * g.step - x), Math.abs(g.origin[1] + Math.floor(i / g.columns) * g.step - z)) > 175) return
      if (Math.abs(g.heights[i] - was[k].heights[i]) > 0.3) throw new Error('the ground by the Baths of Diocletian is another in the base, ' + f + ' ' + i)
      g.heights[i] = h
      n++
    })
    // The Vicus Longus passes the south-east wall with its footway against it, and the hill it lay on was 1.2 m higher than the
    // floor: a bank he could walk on to, but not down. The hill comes down to the wall there, 1 in 10.
    const c = Math.cos(part.lot.yaw), s = Math.sin(part.lot.yaw)
    for (const g of [mine].flat()) g.heights.forEach((h, i) => {
      const a = g.origin[0] + (i % g.columns) * g.step - x, b = g.origin[1] + Math.floor(i / g.columns) * g.step - z, u = -(a * c - b * s) - part.lot.w / 2, v = a * s + b * c
      if (u < 0 || u > 30 || v < -140 || v > 10) return
      const top = part.lot.floor + 0.1 * Math.hypot(u, Math.max(0, v + 20, -110 - v))
      if (h > top) g.heights[i] = +top.toFixed(2)
    })
    save(f, mine)
  }
  done.roads.new.push(...part.ways_new.map((q) => q.id))
  done.roads.changed.push(...part.streets_changed.map((q) => q.id))
  done.landmarks.changed.push('diocletian')
  done.diocletian = n
}
// The three temples at the vegetable market face the market, and Janus and Hope have changed places: plan v3.5.11, those lots only.
{
  const part = read('v3.5.11', 'changes').holitorium, lots = JSON.parse(readFileSync(join(out, 'landmarks.json'), 'utf8')), late = by(read('v3.5.11', 'landmarks'))
  for (const { id } of part.lots) {
    const lot = lots.find((q) => q.id === id), was = part.was[id]
    if (lot.x !== was.x || lot.z !== was.z || Math.abs(lot.yaw - was.yaw) > 0.001) throw new Error(id + ' lies elsewhere in the base')
    for (const k of ['x', 'z', 'yaw', 'w', 'd', 'h', 'floor', 'entrances']) lot[k] = late.get(id)[k]
    done.landmarks.changed.push(id)
  }
  save('landmarks', lots)
}
// The Temple of Apollo Medicus beside the Theatre of Marcellus: plan v3.5.10, that lot only, with its forecourt, the walls that hold
// the Capitol's slope behind it, level ground under both, and the house that stood there gone.
{
  const part = read('v3.5.10', 'changes').apollo, get = (f) => JSON.parse(readFileSync(join(out, f + '.json'), 'utf8')), late = (f) => by(read('v3.5.10', f)), { x, z } = part.lot
  const lots = get('landmarks')
  if (lots.some((q) => q.id === 'apollo')) throw new Error('apollo is in the base already')
  save('landmarks', [...lots, late('landmarks').get('apollo')])
  save('approaches', [...get('approaches'), ...part.paving])
  save('retaining', [...get('retaining'), ...part.walls_new])
  const plots = get('plots')
  for (const id of part.houses.removed) if (!plots.some((q) => q.id === id)) throw new Error(id + ' is not in the base')
  // (The last house of the list takes its number: a house's looks go by it, and so all the others keep theirs.)
  for (const id of part.houses.removed) { const i = plots.findIndex((q) => q.id === id), last = plots.pop(); if (i < plots.length) plots[i] = last }
  save('plots', plots)
  const steep = by(read('v3.5.9', 'planting')).get('steep-1')
  save('planting', get('planting').map((q) => { if (q.id !== 'steep-1') return q; if (!same(q.poly, steep.poly) || !same(q.holes, steep.holes)) throw new Error('steep-1 is another in the base'); return late('planting').get('steep-1') }))
  let n = 0
  for (const f of ['hills', 'hills-fine']) {
    const mine = get(f), was = [read('v3.5.9', f)].flat(), now = [read('v3.5.10', f)].flat()
    for (const [k, g] of [mine].flat().entries()) now[k].heights.forEach((h, i) => {
      if (h === was[k].heights[i] || Math.hypot(g.origin[0] + (i % g.columns) * g.step - x, g.origin[1] + Math.floor(i / g.columns) * g.step - z) > 24) return
      if (Math.abs(g.heights[i] - was[k].heights[i]) > 0.3) throw new Error('the ground by Apollo is another in the base, ' + f + ' ' + i)
      g.heights[i] = h
      n++
    })
    save(f, mine)
  }
  done.landmarks.new.push('apollo')
  done.apollo = n
}
// The four-way arch of Janus on a square lot, its lane straight through the middle; the house behind it goes (plan v3.5.12). Only
// when asked for (--janus): the old arch does not fit that lot.
if (process.argv.includes('--janus')) {
  const part = read('v3.5.12', 'changes').arch_of_janus, get = (f) => JSON.parse(readFileSync(join(out, f + '.json'), 'utf8'))
  const lots = get('landmarks'), lot = lots.find((q) => q.id === 'mark48'), roads = get('roads'), plots = get('plots')
  if (lot.x !== part.was.x || lot.z !== part.was.z) throw new Error('the arch of Janus stands elsewhere in the base')
  for (const k of ['x', 'z', 'yaw', 'w', 'd', 'h', 'floor', 'opening', 'over']) lot[k] = part.lot[k]
  save('landmarks', lots)
  for (const { id, half, pts, y, was } of part.streets_changed) {
    const r = roads.find((q) => q.id === id)
    if (!same(r?.pts, was)) throw new Error(id + ' runs otherwise in the base')
    Object.assign(r, { half, pts, y })
  }
  save('roads', roads)
  for (const { id, touches } of part.houses.changed) plots.find((q) => q.id === id).touches = touches
  for (const id of part.houses.removed) if (!plots.some((q) => q.id === id)) throw new Error(id + ' is not in the base')
  save('plots', plots.filter((q) => !part.houses.removed.includes(q.id)))
  done.landmarks.changed.push('mark48')
}
const meta = read(base, 'meta')
save('meta', { ...meta, version: meta.version + '-palatine' })
save('changes', { version: meta.version + '-palatine', since: base, what: ['The Palatine of v3.5: eight villas along a hilltop street; the palace is gone', 'The Baths of Diocletian of v3.5.9, turned to the north-east', 'The three temples at the vegetable market of v3.5.11'], ...done })
for (const [f, n] of Object.entries(done)) console.log(f, typeof n === 'number' ? n + ' heights' : Object.entries(n).filter(([, l]) => l.length).map(([k, l]) => k + ' ' + l.join(' ')).join(' | '))
console.log('written to', basename(out))
