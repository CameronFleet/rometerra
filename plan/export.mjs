// The plan as plain JSON for the game's converter, checked before it is written.
//   node plan/export.mjs <folder> [x0,z0,x1,z1]     (a box for a sample; without it, the whole city)
// Metres in the new city; x east, z south; yaw as in the game's streetplan.js (toWorld); the front of anything is its +d/2 side.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { execSync } from 'node:child_process'
import { resolve } from 'node:path'
import * as C from './changes.js'
import * as K from './city.mjs'
import { sources } from './sources.js'
import { schedule } from './schedule.js'
const { near, turn, clash, height, groundAt } = K, out = resolve(process.argv[2]), box = process.argv[3]?.split(',').map(Number)
mkdirSync(out, { recursive: true })
const r2 = (n) => Math.round(n * 100) / 100, pt = (p) => p.map(r2), inside = (x, z, r = 0) => !box || (x > box[0] - r && x < box[2] + r && z > box[1] - r && z < box[3] + r)
const root = process.env.ROOT || '/Users/cameronfleet/rome-game', game = (await import(root + '/landmarks.js')).landmarks
const save = (name, d) => writeFileSync(`${out}/${name}.json`, JSON.stringify(d).replace(/},\{/g, '},\n{'))
const DIR = { n: [0, -1], ne: [Math.SQRT1_2, -Math.SQRT1_2], sw: [-Math.SQRT1_2, Math.SQRT1_2], se: [Math.SQRT1_2, Math.SQRT1_2], nw: [-Math.SQRT1_2, -Math.SQRT1_2] }, face = (v) => r2(Math.atan2(v[0], v[1]))
const problems = [], moved = []

// ---- Roads: real streets, the lanes between back ranges, and the ways up
const lines = [...K.lines.map((l) => ({ ...l, lane: false })), ...K.backLanes.map((l) => ({ ...l, lane: true }))]
const known = new Set(K.streets.map((s) => s.key))
const roads = lines.filter((l) => l.pts.some((p) => inside(...p, 30))).map((l) => ({ id: l.key, key: l.key, cls: l.cls, half: l.half, pts: l.pts.map(pt), y: l.pts.map((p) => r2(height(...p))), carts: !l.foot && !l.lane && l.cls !== 'lane', steps: [], new: !known.has(l.key), status: l.lane || !known.has(l.key) || K.bent.includes(l.key) || C.roads[l.key] ? 'open' : 'firm', note: C.roads[l.key]?.note || C.lanes[l.key]?.name || (l.lane ? 'between back ranges' : K.bent.includes(l.key) ? 'bent round a landmark' : 'today’s line x 1.25') }))
for (const [i, c] of K.climbs.filter((q) => !q.made).entries()) roads.push({ id: ['clivus-palatinus', 'steps-circus'][i], key: ['clivus-palatinus', 'steps-circus'][i], cls: 'lane', half: 2, pts: c.pts.map(pt), y: c.pts.map((p) => r2(height(...p))), carts: false, steps: c.kind === 'steps' ? [[0, c.pts.length - 1]] : [], new: true, status: 'open', note: c.name })
for (const q of K.climbs.filter((q) => q.made && inside(...q.pts[0], 60))) { const L = q.at.at(-1)[0], [a, b] = q.pts; roads.push({ id: q.id, key: q.id, cls: 'lane', half: q.half, pts: q.at.map(([s]) => pt([a[0] + ((b[0] - a[0]) * s) / L, a[1] + ((b[1] - a[1]) * s) / L])), y: q.at.map(([, y]) => r2(y)), foot: q.foot, top: q.top, carts: false, steps: [[0, q.at.length - 1]], count: q.steps, flights: q.flights, new: true, status: 'open', note: q.name }) }

// ---- Landmarks
// Height to the top: the model's, else the schedule's, else a rough one by kind so a stand-in block looks right.
const ROUGH = { hall: 13, court: 8, theatre: 20, circus: 14, stadium: 14, baths: 18, precinct: 12, round: 12, ellipse: 16, gardens: 4, pantheon: 34, oldforum: 12, column: 25, ulpia: 25, trajan: 12, caesar: 14, augustus: 23, nerva: 14, peace: 12, twin: 22 }
const tall = (o, g) => { const s = schedule[o.kind]?.next?.height; return g ? { h: r2(g.h * (o.kind === 'records' ? 1 / 0.7 : 1)), hBasis: 'model' } : s ? { h: r2(s), hBasis: 'schedule' } : { h: r2(ROUGH[o.shape] ? Math.min(ROUGH[o.shape], Math.max(4, Math.min(o.w, o.d) * 0.6)) : Math.max(5, o.w * 0.75)), hBasis: 'rough' } }
const MADE = { portunus: 'exists', hercules: 'exists', records: 'exists' }, wallsOf = (o) => [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5], [-0.5, -0.5]].map(([u, v]) => pt(turn(o, [u * o.w, v * o.d])))
const landmarks = K.nextLands.filter((o) => inside(o.x, o.z)).map((o) => {
  const at = (p) => turn(o, [p[0] * o.w, p[1] * o.d]), F = C.forums[o.kind], g = game.find((q) => q.id === o.kind), S = sources[o.kind]
  const row = { id: o.kind, name: o.name, x: r2(o.x), z: r2(o.z), yaw: r2(o.yaw * 100) / 100, w: r2(o.w), d: r2(o.d), ...tall(o, g), floor: r2(o.ground ?? height(o.x, o.z)), entrances: F ? F.doors.map((d) => ({ at: pt(at(d.at)), facing: face(DIR[d.facing]), wide: d.wide, basis: d.basis, ...(d.to ? { to: d.to } : {}), ...(d.note ? { note: d.note } : {}) })) : o.kind === 'neptune' ? [{ at: pt(turn(o, [-o.w / 2, 0])), facing: r2(o.yaw - Math.PI / 2), basis: 'guess' }] : o.kind === 'theatre' ? [{ at: pt(turn(o, [0, -o.d / 2])), facing: r2(o.yaw - Math.PI), basis: 'guess' }] : [{ at: pt(turn(o, [0, o.d / 2])), facing: r2(o.yaw), basis: 'guess' }], walkin: null, model: MADE[o.kind] || 'block', status: ['palatine', 'hadrian'].includes(o.kind) || o.shape === 'house' ? 'open' : 'firm', source: S?.links || [], sourcesOpened: !!S?.links?.length, note: o.why || (S?.note ?? 'today’s size x 1.25'), ...(o.kind === 'circus' ? { spina: [210, 16] } : {}) }
  if (o.shape === 'house') row.way = schedule[o.kind]?.lane?.pts || null // proposed path to the door; steep, needs steps
  if (F) Object.assign(row, { parts: F.parts.map((p) => { const u = (p.u[0] + p.u[1]) / 2, v = (p.v[0] + p.v[1]) / 2, [x, z] = at([u, v]); let w = (p.u[1] - p.u[0]) * o.w, d = (p.v[1] - p.v[0]) * o.d, yaw = o.yaw; if (p.facing) { yaw = Math.atan2(...DIR[p.facing]); if (['ne', 'sw'].includes(p.facing)) [w, d] = [d, w] } return { id: `${o.kind}-${p.id}`, name: p.name, x: r2(x), z: r2(z), yaw: r2(yaw), w: r2(w), d: r2(d), h: null, floor: r2(row.floor + (p.floor || 0)), status: 'open' } }), walls: [wallsOf(o)], ways: { foot: F.foot.map((l) => l.map((p) => pt(at(p)))), carts: [] } })
  return row
})

// ---- Plots
const TRADE = { bakery: ['PANIS'], store: ['OLEVM'], taberna: ['CAUPONA'], rooms: ['CAUPONA'], vine: ['CAUPONA'], insula: ['PISCES', 'HERBAE', 'INSVLA'], domus: ['DOMVS'], garden: ['DOMVS'], old: ['DOMVS'], fuller: ['INSVLA'] }
const here = K.plots.filter((p) => inside(p.x, p.z)), side = (p, u, v) => { const q = { x: turn(p, [u, v])[0], z: turn(p, [u, v])[1], w: 0.5, d: 0.5, yaw: p.yaw }; return K.plots.find((o) => o !== p && Math.abs(o.x - p.x) < 20 && Math.abs(o.z - p.z) < 20 && clash(o, q, 0)) }
// A plot that has not moved since the version before (PLOTS=<its plots.json>) keeps its number; the rest get new ones.
const before = JSON.parse(readFileSync(process.env.PLOTS || new URL('./v2/plots.json', import.meta.url))), old = new Map(before.map((p) => [`${Math.round(p.x)},${Math.round(p.z)},${p.model}`, p])); let fresh = Math.max(...before.map((p) => +p.id.slice(1)))
const id = new Map(K.plots.map((p) => { const q = old.get(`${Math.round(p.x)},${Math.round(p.z)},${K.PIECE[p.type].join('/')}`), same = q && Math.hypot(q.x - p.x, q.z - p.z) < 0.3 && Math.abs(q.yaw - p.yaw) < 0.03; if (same) old.delete(`${Math.round(p.x)},${Math.round(p.z)},${q.model}`); return [p, same ? q.id : 'p' + String(++fresh).padStart(4, '0')] })), group = new Map()
const joined = new Map(here.map((p) => [p, { left: side(p, -p.w / 2 - 0.35, 0), right: side(p, p.w / 2 + 0.35, 0), back: side(p, 0, -p.d / 2 - 0.35) }]))
for (const p of here) if (!group.has(p)) { const todo = [p]; for (const q of todo) { if (group.has(q)) continue; group.set(q, 'g' + id.get(p).slice(1)); for (const s of ['left', 'right']) { const o = joined.get(q)?.[s]; if (o && o.row === q.row && joined.has(o)) todo.push(o) } } }
const lucius = K.W.sites.murrius, near2 = (x, z) => here.reduce((b, p) => (Math.hypot(p.x - x, p.z - z) < Math.hypot(b.x - x, b.z - z) ? p : b), here[0])
const aquila = here.find((p) => p.fixed === 'aquila') || (console.log('AQUILA HAS NO HOUSE'), null), own = near2(lucius.x * C.SCALE, lucius.z * C.SCALE)
const plots = here.map((p, i) => { const j = joined.get(p), T = TRADE[p.type] || ['INSVLA'], [mod, piece] = K.PIECE[p.type]; return { id: id.get(p), x: r2(p.x), z: r2(p.z), w: p.w, d: p.d, yaw: Math.round(p.yaw * 1e4) / 1e4, trade: p === aquila ? 'DOMVS' : T[i % T.length], model: `${mod}/${piece}`, ...(p.type === 'plain' ? { wanted: 'plain row, no shop' } : {}), group: group.get(p), touches: ['left', 'right', 'back'].filter((s) => j[s]), y: r2(height(p.x, p.z)), cut: !!p.bench, street: p.on, front: p.rank === 0 ? 'street' : 'lane', ...(p === aquila ? { keep: 'Aquila’s house' } : p === own ? { keep: 'Lucius’s block' } : {}), status: 'open' } })

// ---- Checks
const bad = (what, n, list = []) => { problems.push({ check: what, failed: n, examples: list.slice(0, 12) }); console.log((n ? 'FAILED ' : 'ok     ') + what + (n ? `: ${n}, such as ${list.slice(0, 8).join('; ')}` : '')) }
{
  const L = []; for (const [i, p] of here.entries()) for (const q of here.slice(i + 1)) if (Math.abs(p.x - q.x) < 20 && Math.abs(p.z - q.z) < 20 && clash(p, q, -0.12)) L.push(id.get(p) + ' and ' + id.get(q)); bad('no plot overlaps another', L.length, L)
  const M = []; for (const p of here) for (const o of K.nextLands) if (clash(p, o, 0)) M.push(id.get(p) + ' and ' + o.kind); bad('no plot overlaps a landmark', M.length, M)
  const R = []; for (const p of here) for (const l of lines) if (l.pts.some((q, i) => i && near(p.x, p.z, l.pts[i - 1], q)[0] < 12 + l.half) && [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1], [0, -1], [1, 0], [-1, 0]].some(([a, b]) => { const [x, z] = turn(p, [(a * p.w) / 2, (b * p.d) / 2]); return l.pts.some((q, i) => i && near(x, z, l.pts[i - 1], q)[0] < l.half) })) R.push(id.get(p) + ' and ' + l.key); bad('no plot stands on a road', R.length, R)
  const N = here.filter((p) => !p.on).map((p) => id.get(p)); bad('every front opens on a street or lane within 6 m', N.length, N)
  const S = []; for (const p of here) if (K.drop(p) > 2.6) S.push(id.get(p) + ' ' + K.drop(p).toFixed(1)); bad('no more than 2.6 m of drop across a plot', S.length, S)
  const G = []; for (const l of K.lines.filter((q) => q.at.some((p) => inside(...p)))) { let w = 0, long = 0; for (let i = 0; i + 2 < l.at.length; i++) { const a = l.at[i], b = l.at[i + 2], g = Math.abs(height(...b) - height(...a)) / Math.hypot(b[0] - a[0], b[1] - a[1]); w = Math.max(w, g); if (g > 0.12) long += 4 } if (w > (l.cls === 'lane' ? 0.2 : 0.17)) G.push(`${l.key} ${(w * 100).toFixed(0)}%`) } bad('streets within 17% (lanes 20%)', G.length, G)
  // Walk out from the Forum over everything that is not a building, a metre at a time.
  const b = box || [-1700, -1400, 1700, 1310], nx = b[2] - b[0] + 1, nz = b[3] - b[1] + 1, block = new Uint8Array(nx * nz)
  const fill = (o) => { const R = Math.hypot(o.w, o.d) / 2, c = Math.cos(o.yaw), s = Math.sin(o.yaw); for (let z = Math.max(b[1], Math.floor(o.z - R)); z <= Math.min(b[3], o.z + R); z++) for (let x = Math.max(b[0], Math.floor(o.x - R)); x <= Math.min(b[2], o.x + R); x++) { const u = x - o.x, v = z - o.z; if (Math.abs(u * c - v * s) <= o.w / 2 + 0.4 && Math.abs(u * s + v * c) <= o.d / 2 + 0.4) block[(Math.round(z) - b[1]) * nx + Math.round(x) - b[0]] = 1 } }
  for (const p of K.plots) if (inside(p.x, p.z, 20)) fill(p); for (const o of K.nextLands) if (inside(o.x, o.z, 200)) fill(o)
  // Steep ground can only be climbed by a street or steps.
  const steep = (x, z, X, Z) => Math.abs(height(X, Z) - height(x, z)) > 0.75
  const way = new Uint8Array(nx * nz); for (const l of [...lines, ...K.climbs.map((c) => ({ pts: c.pts, half: 2.5 })), ...landmarks.flatMap((o) => (o.ways?.foot || []).map((p) => ({ pts: p, half: 1.5 })))]) for (let i = 1; i < l.pts.length; i++) { const [p, q] = [l.pts[i - 1], l.pts[i]], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1])); for (let t = 0; t <= n; t++) for (let u = -2; u <= 2; u++) for (let v = -2; v <= 2; v++) if (Math.hypot(u, v) <= Math.min(2.2, l.half)) { const x = Math.round(p[0] + ((q[0] - p[0]) * t) / n + u), z = Math.round(p[1] + ((q[1] - p[1]) * t) / n + v); if (x >= b[0] && x <= b[2] && z >= b[1] && z <= b[3]) way[(z - b[1]) * nx + x - b[0]] = 1 } }
  for (const o of landmarks) for (const l of o.ways?.foot || []) for (let i = 1; i < l.length; i++) { const [p, q] = [l[i - 1], l[i]], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * 2); for (let t = 0; t <= n; t++) for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) { const x = Math.round(p[0] + ((q[0] - p[0]) * t) / n) + u, z = Math.round(p[1] + ((q[1] - p[1]) * t) / n) + v; if (x >= b[0] && x <= b[2] && z >= b[1] && z <= b[3]) block[(z - b[1]) * nx + x - b[0]] = 0 } }
  const seen = new Uint8Array(nx * nz), todo = [[0, 4]]; seen[(4 - b[1]) * nx - b[0]] = 1
  while (todo.length) { const [x, z] = todo.pop(); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + u, Z = z + v; if (X < b[0] || X > b[2] || Z < b[1] || Z > b[3]) continue; const k = (Z - b[1]) * nx + X - b[0]; if (seen[k] || block[k] || (steep(x, z, X, Z) && !(way[k] && way[(z - b[1]) * nx + x - b[0]]))) continue; seen[k] = 1; todo.push([X, Z]) } }
  const reach = (x, z) => { for (let u = -2; u <= 2; u++) for (let v = -2; v <= 2; v++) { const X = Math.round(x + u), Z = Math.round(z + v); if (X >= b[0] && X <= b[2] && Z >= b[1] && Z <= b[3] && seen[(Z - b[1]) * nx + X - b[0]]) return true } return false }
  const U = here.filter((p) => inside(p.x, p.z, -14) && !reach(...turn(p, [0, p.d / 2 + 2]))).map((p) => `${id.get(p)} (${p.x.toFixed(0)}, ${p.z.toFixed(0)})`); bad('every house door can be walked to from the Forum', U.length, U)
  // Spots that a plain x 1.25 would put inside a landmark, though they stand clear of it today: moved to the nearest open ground.
  for (const [kind, name, x, z] of K.spots) {
    const X = x * C.SCALE, Z = z * C.SCALE, solid = (o, a, b, m = 0) => { const c = Math.cos(o.yaw), s = Math.sin(o.yaw), u = a - o.x, v = b - o.z; return Math.abs(u * c - v * s) < o.w / 2 + m && Math.abs(u * s + v * c) < o.d / 2 + m }
    if (!inside(X, Z)) continue
    const into = K.nextLands.find((o) => solid(o, X, Z, 1)), was = K.lands.find((o) => solid(o, x, z)); if (!into || was) continue
    let best = null; for (let r = 2; r < 60 && !best; r += 1) for (let a = 0; a < 32; a++) { const p = X + r * Math.cos(a / 5.09), q = Z + r * Math.sin(a / 5.09); if (reach(p, q) && !K.nextLands.some((o) => solid(o, p, q, 2)) && !K.plots.some((o) => Math.abs(o.x - p) < 16 && solid(o, p, q, 2))) { best = [p, q]; break } }
    moved.push({ id: String(name), kind, x: best ? r2(best[0]) : null, z: best ? r2(best[1]) : null, plain: [r2(X), r2(Z)], status: 'open', note: `x 1.25 lands in ${into.kind}` })
  }
  const D = []; for (const o of landmarks) for (const e of o.entrances) if (inside(...e.at, -6) && !reach(e.at[0] + Math.sin(e.facing) * 2.5, e.at[1] + Math.cos(e.facing) * 2.5)) D.push(`${o.id} (${e.at})`); bad('every landmark entrance can be walked to from the Forum', D.length, D)
}
{ // The ways up must climb evenly and touch no building or street on the way.
  const L = []; for (const c of K.climbs) { let last = -1; const P = []; for (let i = 1; i < c.pts.length; i++) { const [p, q] = [c.pts[i - 1], c.pts[i]], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2); for (let t = 0; t < n; t++) P.push([p[0] + ((q[0] - p[0]) * t) / n, p[1] + ((q[1] - p[1]) * t) / n]) } for (const [x, z] of P) { const y = height(x, z); if (y < last - 0.6) { L.push(`${c.name} dips to ${y.toFixed(1)} at ${x.toFixed(0)}, ${z.toFixed(0)}`); break } last = Math.max(last, y); const o = K.nextLands.find((o) => clash(o, { x, z, w: 3, d: 3, yaw: 0 }, 0)); if (o) { L.push(`${c.name} meets ${o.kind}`); break } } } bad('the ways up climb evenly and are clear', L.length, L) }
{ // Streets keep off the city wall (the game's is 8 m deep), except to pass through it; and no two run side by side.
  const cross = (a, b, c, d) => { const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b) }
  const W = K.water.walls.flatMap((l) => l.slice(1).map((p, i) => [l[i], p])), L = [], P = [], big = K.lines.filter((l) => !l.foot)
  for (const l of big) { let run = 0, at; for (let i = 1; i < l.at.length; i++) { const [a, b] = [l.at[i - 1], l.at[i]], n = Math.hypot(b[0] - a[0], b[1] - a[1]); if (W.some(([p, q]) => near(...b, p, q)[0] < l.half + 5) ) (run += n), (at = b) } const through = l.at.slice(1).filter((b, i) => W.some(([p, q]) => cross(l.at[i], b, p, q))).length; if (run > 26 * Math.max(through, 0.6) + 20) L.push(`${l.key} ${run.toFixed(0)} m near ${at.map(Math.round)}`) }
  bad('no street runs along the city wall', L.length, L)
  for (const [i, l] of big.entries()) for (const m of big.slice(i + 1)) { let run = 0, at; for (let j = 1; j < l.at.length; j++) { const [a, b] = [l.at[j - 1], l.at[j]], n = Math.hypot(b[0] - a[0], b[1] - a[1]); if (m.pts.some((q, k) => { if (!k) return false; const p = m.pts[k - 1], N = Math.hypot(q[0] - p[0], q[1] - p[1]); return near(...b, p, q)[0] < 22 && Math.abs(((b[0] - a[0]) * (q[0] - p[0]) + (b[1] - a[1]) * (q[1] - p[1])) / n / N) > 0.85 })) (run += n), (at = b) } if (run > 80) P.push(`${l.key} / ${m.key} ${run.toFixed(0)} m near ${at.map(Math.round)}`) }
  bad('no two streets run side by side', P.length, P)
}
// ---- Files
const step = 3, x0 = box ? box[0] - 30 : -1731, z0 = box ? box[1] - 30 : -1419, x1 = box ? box[2] + 30 : 1719, z1 = box ? box[3] + 30 : 1326, cols = Math.floor((x1 - x0) / step) + 1, rows = Math.floor((z1 - z0) / step) + 1, h = []
for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) h.push(r2(groundAt(x0 + i * step, z0 + j * step)))
save('meta', { version: out.split('/').at(-1), sample: !!box, box: box || null, scale: C.SCALE, about: [0, 0], bounds: { x: [-1733, 1718], z: [-1418, 1325] }, date: new Date().toISOString().slice(0, 10), game: execSync(`git -C ${root} rev-parse --short HEAD`).toString().trim(), plan: execSync('git rev-parse --short HEAD', { cwd: new URL('.', import.meta.url).pathname }).toString().trim(), front: '+d/2', heightsAre: 'before levelling under buildings, with the streets already cut in', highest: r2(K.field.reduce((a, b) => Math.max(a, b), 0)), counts: { roads: roads.length, landmarks: landmarks.length, plots: plots.length }, checks: problems })
save('forums', { axes: 'x = (a + b) / sqrt 2, z = (b - a) / sqrt 2', thick: 1, shared: C.sharedWalls.map((q) => ({ ...q, line: [q.from, q.to].map(({ a, b }) => pt([(a + b) * Math.SQRT1_2, (b - a) * Math.SQRT1_2])) })) })
save('hills', { origin: [x0, z0], step, columns: cols, rows, order: 'rows from north to south, each from west to east', status: 'open', heights: h })
save('roads', roads); save('retaining', K.retaining.map((w, i) => ({ id: `wall-${w.hill.toLowerCase()}-${i + 1}`, pts: w.pts.map(pt), foot: w.pts.map(() => w.foot), top: w.pts.map(() => w.top), thick: 1, level: w.level }))); save('rock', K.faces.map((w, i) => ({ id: `rock-${w.hill.toLowerCase()}-${i + 1}`, pts: w.pts.map(pt), foot: w.foot, top: w.top }))); save('planting', K.greenery.map((g) => ({ id: g.id, kind: g.kind, poly: g.poly.map(pt), closed: true }))); save('landmarks', landmarks); save('ring', K.ring.filter((o) => inside(o.x, o.z)).map((o, i) => ({ id: 'r' + String(i + 1).padStart(4, '0'), kind: o.kind, look: o.look || null, x: r2(o.x), z: r2(o.z), w: o.w, d: o.d, yaw: Math.round(o.yaw * 1e4) / 1e4, y: r2(height(o.x, o.z)), road: o.road }))); save('lots', C.lots); save('crossroads', K.crossroads.map((o) => ({ id: o.id, thing: o.thing, x: r2(o.x), z: r2(o.z), street: o.street }))); save('plots', plots)
const at = (n) => ({ x: r2(n[0]), z: r2(n[1]) })
save('places', moved); console.log('spots moved off landmarks', moved.length, moved.filter((m) => m.kind !== 'clearing').map((m) => m.id + ' (' + m.note.slice(16) + ')').join(', ')); save('water', { note: 'a plain x 1.25, no exceptions' }); save('walls', { note: 'a plain x 1.25, no exceptions' })
console.log('written', out, 'roads', roads.length, 'landmarks', landmarks.length, 'plots', plots.length, 'heights', cols + ' x ' + rows)
