// One hill of a trial plan set into the plan the rest of the city is built on, for trying the hill in the game:
//   node tools/new-city/blend.mjs <the city's plan> <the trial's> x0 x1 z0 z1 <out folder>
// Inside the box everything is the trial's, outside it the city's; a street cut at the edge is joined to its nearest end.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
const [base, trial, ...rest] = process.argv.slice(2), [x0, x1, z0, z1] = rest.slice(0, 4).map(Number), out = rest[4]
if (!out) throw new Error('blend.mjs <plan> <trial> x0 x1 z0 z1 <out folder>')
const load = (dir) => (f, or) => { try { return JSON.parse(readFileSync(dir + '/' + f + '.json', 'utf8')) } catch (e) { if (or !== undefined) return or; throw e } }
const A = load(base), B = load(trial)
const inside = (x, z) => x >= x0 && x <= x1 && z >= z0 && z <= z1
const save = (f, d) => writeFileSync(out + '/' + f + '.json', JSON.stringify(d))
mkdirSync(out, { recursive: true })
// The runs of a street in the box, or out of it, cut at its edge.
function runs(road, wanted) {
  const list = []
  let run = null
  for (let i = 1; i < road.pts.length; i++) {
    const [a, b] = road.pts[i - 1], [c, d] = road.pts[i], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / 0.5))
    const at = (t) => ({ p: [+(a + (c - a) * t).toFixed(2), +(b + (d - b) * t).toFixed(2)], y: road.y[i - 1] + (road.y[i] - road.y[i - 1]) * t })
    for (let k = 0; k < n; k++) {
      const s = at(k / n), e = at((k + 1) / n), m = at((k + 0.5) / n).p
      if (inside(...m) !== wanted) { run = null; continue }
      if (!run) list.push((run = { pts: [s.p], y: [s.y], cut: [i > 1 || k > 0, false] }))
      if (k === n - 1) run.pts.push(e.p), run.y.push(e.y)
      else if (k + 1 < n && inside(...at((k + 1.5) / n).p) !== wanted) run.pts.push(e.p), run.y.push(e.y), (run.cut[1] = true)
    }
  }
  return list.filter((r) => r.pts.length > 1)
}
const pieces = [
  ...A('roads').flatMap((r) => runs(r, false).map((q) => ({ ...r, ...q, own: false }))),
  ...B('roads').flatMap((r) => runs(r, true).map((q) => ({ ...r, ...q, steps: r.steps?.length && q.pts.length === r.pts.length ? r.steps : [], own: true }))),
]
const ends = (own) => pieces.filter((r) => r.own === own).flatMap((r) => [0, 1].filter((e) => r.cut[e]).map((e) => ({ r, e, p: r.pts.at(e ? -1 : 0) })))
let loose = 0
for (const o of ends(false)) {
  const near = ends(true).map((t) => ({ t, d: Math.hypot(t.p[0] - o.p[0], t.p[1] - o.p[1]) + (t.r.id === o.r.id ? -10 : 0) })).sort((a, b) => a.d - b.d)[0]
  if (!near || near.d > 25) { loose++; continue }
  if (Math.hypot(near.t.p[0] - o.p[0], near.t.p[1] - o.p[1]) < 0.1) continue
  const y = near.t.r.y.at(near.t.e ? -1 : 0)
  if (o.e) o.r.pts.push(near.t.p), o.r.y.push(y)
  else o.r.pts.unshift(near.t.p), o.r.y.unshift(y)
}
const met = new Map()
save('roads', pieces.map(({ cut, ...r }) => { const n = met.get(r.id) || 0; met.set(r.id, n + 1); return n ? { ...r, id: r.id + '~' + n, key: (r.key || r.id) + '~' + n } : r }))
const pick = (f, or) => [...A(f, or).filter((o) => !inside(o.x, o.z)), ...B(f, or).filter((o) => inside(o.x, o.z))]
const landmarks = pick('landmarks'), ids = new Set()
save('landmarks', landmarks.filter((o) => !ids.has(o.id) && ids.add(o.id)).concat(A('landmarks').filter((o) => !ids.has(o.id))))
// Houses at the edge that would stand on one another's ground: the trial's stay.
const own = B('plots').filter((o) => inside(o.x, o.z)).map((o) => ({ ...o, id: 't' + o.id, group: 't' + o.group }))
save('plots', [...own, ...A('plots').filter((o) => !inside(o.x, o.z) && !(o.x > x0 - 30 && o.x < x1 + 30 && o.z > z0 - 30 && o.z < z1 + 30 && own.some((q) => Math.hypot(q.x - o.x, q.z - o.z) < (Math.hypot(q.w, q.d) + Math.hypot(o.w, o.d)) / 2 - 1)))])
save('places', pick('places'))
for (const f of ['forums', 'walls', 'water', 'ring', 'crossroads']) save(f, A(f, []))
for (const f of ['retaining', 'rock', 'planting']) save(f, B(f, []).filter((o) => (o.pts || o.poly).every(([x, z]) => inside(x, z))))
save('meta', { ...A('meta'), version: A('meta').version + ' with ' + B('meta').version })
const a = A('hills'), b = B('hills')
if (a.columns !== b.columns || a.step !== b.step) throw new Error('the two plans’ height grids differ')
save('hills', { ...a, heights: a.heights.map((h, i) => {
  const x = a.origin[0] + (i % a.columns) * a.step, z = a.origin[1] + Math.floor(i / a.columns) * a.step
  const off = Math.max(x0 - x, x - x1, z0 - z, z - z1), t = Math.max(0, Math.min(1, 1 - off / 24))
  return Math.round((h + (b.heights[i] - h) * t) * 100) / 100
}) })
console.log('blended into', out, '; street ends left loose at the edge', loose)
