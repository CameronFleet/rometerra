// How alive each district is in the game today, from the game's own data.   node plan/score.mjs [file.json]
// Things that count: people with something to say, usable shops, jobs, crafts and things to gather, quest places, foes, landmarks.
import { writeFileSync } from 'node:fs'
import * as K from './city.mjs'
const { W, G, V, inPoly, area } = K, root = process.env.ROOT || '/Users/cameronfleet/rome-game'
const reg = await import(root + '/registry.js'); await import(root + '/quest-places.js')
const Cl = (await import(root + '/clearings.js')).clearings
const river = (x, z) => { let d = 1e9; for (let i = 1; i < G.river.length; i++) { const [a, b] = [G.river[i - 1], G.river[i]], n = 6; for (let t = 0; t <= n; t++) d = Math.min(d, Math.hypot(a[0] + ((b[0] - a[0]) * t) / n - x, a[1] + ((b[1] - a[1]) * t) / n - z)) } return d }
const of = (x, z) => G.regionAt(x, z)?.num
const rows = Object.fromEntries(G.regions.map((r) => [r.num, { num: r.num, name: r.name, ha: 0, houses: 0, shops: 0, landmarks: 0, people: 0, work: 0, quests: 0, foes: 0 }]))
for (let x = -1100; x < 1300; x += 6) for (let z = -1130; z < 1056; z += 6) { const r = rows[of(x, z)]; if (r && river(x, z) > 18) r.ha += 0.0036 }
const add = (k, x, z) => { const r = rows[of(x, z)]; if (r) r[k]++ }
for (const h of K.houses) { add('houses', h.x, h.z); if (h.shop?.item || h.shop?.name === 'Tavern') add('shops', h.x, h.z) }
for (const l of K.lands) add('landmarks', l.x, l.z)
const points = []
for (const s of Object.values(W.sites)) if (s.type !== 'land') { add(['talk', 'voice'].includes(s.type) ? 'people' : 'work', s.x, s.z); points.push([s.x, s.z]) }
for (const p of Object.values(reg.places)) { add('quests', p.x, p.z); points.push([p.x, p.z]) }
for (const t of W.turf) { add('foes', t.x, t.z); points.push([t.x, t.z]) }
for (const h of K.houses) if (h.shop?.item || h.shop?.name === 'Tavern') points.push([h.x, h.z, 14])
// Longest stretch of street with nothing of the above within 20 m (passers-by not counted: the crowd is the same everywhere)
for (const r of Object.values(rows)) r.empty = 0
for (const s of K.streets) { let run = 0, last = null, from = null; const flush = () => { if (last && rows[from]) rows[from].empty = Math.max(rows[from].empty, run); run = 0 }
  for (let i = 1; i < s.pts.length; i++) { const [a, b] = [s.pts[i - 1], s.pts[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4); for (let t = 0; t < n; t++) { const x = a[0] + ((b[0] - a[0]) * t) / n, z = a[1] + ((b[1] - a[1]) * t) / n, q = of(x, z); if (q !== from) { flush(); from = q } last = [x, z]; if (points.some(([u, v, w = 0]) => Math.hypot(u - x, v - z) < 20 + w)) flush(); else run += 4 } } flush() }
const list = Object.values(rows).map((r) => ({ ...r, perHa: r.houses / r.ha, life: (r.people * 3 + r.work * 2 + r.quests * 2 + r.foes * 0.5 + r.shops) / r.ha }))
const top = (k) => Math.max(...list.map((r) => r[k]))
for (const r of list) r.score = Math.round(100 * (0.35 * Math.min(1, r.perHa / 12) + 0.45 * Math.min(1, r.life / 4) + 0.2 * (1 - Math.min(1, r.empty / 400))))
list.sort((a, b) => a.score - b.score)
export const scores = list
export const planned = (() => { const n = {}; for (const p of K.plots) if (p.q) n[p.q] = (n[p.q] || 0) + 1; return n })()
if (process.argv[1].endsWith('score.mjs')) {
  for (const r of list) console.log(String(r.score).padStart(3), r.num.padEnd(5), r.name.padEnd(18), `${r.ha.toFixed(0)} ha, houses ${r.houses} (${r.perHa.toFixed(1)}/ha), shops ${r.shops}, people ${r.people}, work ${r.work}, quest places ${r.quests}, foes ${r.foes}, landmarks ${r.landmarks}, emptiest walk ${r.empty} m | planned ${planned[r.num]} (${(planned[r.num] / r.ha / 1.5625).toFixed(1)}/ha)`)
  if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(list))
}
