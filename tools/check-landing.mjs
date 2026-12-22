// Does everything that is finished land in the city? Lays each baked model on a plan version at its true outline and
// looks for what is in the way. Houses, landmarks, shrines and latrines may not stand in the river, on a bridge or on a street.
//
//   node tools/check-landing.mjs plan/v3.4            problems only; exit 1 if there is one that isn't accepted
//   node tools/check-landing.mjs plan/v3.4 --all      the accepted ones and the notes in full too
//   node tools/check-landing.mjs plan/v3.4 --json     everything as data
//
// tools/landing-list.json      the finished landmarks (file, pieces) and the small monuments the game draws by itself.
//                              A row with the same id in the plan's landmarks.json or arches.json wins over the list; "gone": true drops one.
// tools/landing-accepted.json  known things that may stay, each with its reason and the size it may have (upTo).
// Exit codes: 0 clean, 1 something is wrong, 2 the check itself could not run.
import { readFileSync, existsSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

process.on('uncaughtException', (e) => { console.error('check-landing could not run:', e.message); process.exit(2) })
const here = fileURLToPath(new URL('.', import.meta.url)), root = resolve(here, '..')
const args = process.argv.slice(2), dir = args.find((a) => !a.startsWith('--')), flag = (f) => args.includes('--' + f)
if (!dir || !existsSync(join(resolve(dir), 'landmarks.json'))) { console.error('Usage: node tools/check-landing.mjs <plan folder>'); process.exit(2) }
const read = (f) => JSON.parse(readFileSync(f, 'utf8')), J = (f) => read(join(resolve(dir), f + '.json'))
const list = read(join(here, 'landing-list.json')), accepted = read(join(here, 'landing-accepted.json'))
const load = async (f) => (await import(pathToFileURL(join(root, 'gallery', f)))).default
const { unpack } = await import(pathToFileURL(join(root, 'gallery/mesh.js')))

const all = [...J('landmarks'), ...J('arches')], plots = J('plots'), roads = J('roads'), walls = J('retaining')
const shrines = J('shrines'), latrines = J('latrines'), ring = J('ring'), crossroads = J('crossroads'), fine = J('hills-fine'), hills = J('hills')
const byId = new Map(all.map((o) => [o.id, o]))

// ---- small tools ----
const K = 0.5, key = (x, z) => Math.round(x / K) * 100000 + Math.round(z / K)
const un = (k) => { const i = Math.round(k / 100000); return [i * K, (k - i * 100000) * K] }
const local = (o, x, z) => { const c = Math.cos(o.yaw || 0), s = Math.sin(o.yaw || 0), a = x - o.x, b = z - o.z; return [a * c - b * s, a * s + b * c] }
const outside = (o, x, z) => { const [u, v] = local(o, x, z); return Math.max(Math.abs(u) - o.w / 2, Math.abs(v) - o.d / 2) }
const toLine = (x, z, a, b) => { const p = b[0] - a[0], q = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * p + (z - a[1]) * q) / (p * p + q * q || 1))); return Math.hypot(x - a[0] - p * t, z - a[1] - q * t) }
const grid = (h, x, z) => {
  const u = (x - h.origin[0]) / h.step, v = (z - h.origin[1]) / h.step, i = Math.floor(u), j = Math.floor(v)
  if (i < 0 || j < 0 || i >= h.columns - 1 || j >= h.rows - 1) return null
  const a = (p, q) => h.heights[q * h.columns + p], s = u - i, t = v - j
  return (a(i, j) * (1 - s) + a(i + 1, j) * s) * (1 - t) + (a(i, j + 1) * (1 - s) + a(i + 1, j + 1) * s) * t
}
const ground = (x, z) => { for (const f of fine) { const v = grid(f, x, z); if (v != null) return v } return grid(hills, x, z) ?? 0 }
const pieces = (line, half) => line.flatMap((q) => q.pts.slice(1).map((b, i) => ({ id: q.id, half: half(q), a: q.pts[i], b })))
const lanes = pieces(roads, (r) => r.half), terraces = pieces(walls, (w) => (w.thick || 1) / 2)

const found = [], notes = []
const problem = (kind, id, what, size, at) => found.push({ kind, id, what, size: +(+size).toFixed(2), at: at?.map((n) => +n.toFixed(1)) })

// ---- the finished landmarks, as half-metre cells ----
const models = []
for (const m of list.models) {
  const o = byId.get(m.id)
  if (!o) { problem('no place in the plan', m.id, m.file, 1); continue }
  const data = await load('data/' + m.file + '.js'), base = o.floor ?? o.ground ?? ground(o.x, o.z)
  const solid = new Map(), over = new Set(), floor = new Set()
  // "from": where the model's own middle and turn lie, seen from its lot (the theatre and its portico are one model on two lots)
  const [fu, fv, turn] = m.from || [0, 0, 0], y0 = o.yaw || 0, mx = o.x + fu * Math.cos(y0) + fv * Math.sin(y0), mz = o.z - fu * Math.sin(y0) + fv * Math.cos(y0)
  const C = Math.cos(y0 + turn), S = Math.sin(y0 + turn)
  for (const n of m.pieces) {
    const q = data.pieces[n]?.near, set = m.set?.[n]
    if (!q) { problem('piece not in the baked file', m.id, n, 1); continue }
    const b = unpack(q), c = set && Math.cos(set.yaw), s = set && Math.sin(set.yaw)
    const at = (i) => {
      let u = b.pos[i * 4] * q.unit + q.mid[0], v = b.pos[i * 4 + 2] * q.unit + q.mid[2]
      if (set) [u, v] = [set.x + u * c + v * s, set.z + v * c - u * s]
      return [u, b.pos[i * 4 + 1] * q.unit + q.mid[1], v]
    }
    for (let i = 0; i < b.index.length; i += 3) {
      const [p, q1, r] = [at(b.index[i]), at(b.index[i + 1]), at(b.index[i + 2])], far = (a, d) => Math.hypot(a[0] - d[0], a[2] - d[2])
      // steep faces are sampled up their height as well, so that a low part of a tall wall is not missed
      const N = Math.min(400, Math.max(1, Math.ceil(Math.max(far(p, q1), far(p, r), far(q1, r)) / 0.45), Math.ceil((Math.max(p[1], q1[1], r[1]) - Math.min(p[1], q1[1], r[1])) / 1.5)))
      for (let a = 0; a <= N; a++) for (let d = 0; d <= N - a; d++) {
        const A = a / N, D = d / N, F = 1 - A - D, u = p[0] * F + q1[0] * A + r[0] * D, y = p[1] * F + q1[1] * A + r[1] * D, v = p[2] * F + q1[2] * A + r[2] * D
        const k = key(mx + u * C + v * S, mz - u * S + v * C)
        if (y < 0.35) floor.add(k); else if (y < 2.3) solid.set(k, Math.max(solid.get(k) || 0, y)); else over.add(k)
      }
    }
  }
  models.push({ ...m, o, base, lots: [m.id, ...(m.also || [])].map((i) => byId.get(i)).filter(Boolean), solid, over, floor })
}

// ---- what is under them and round them ----
for (const m of models) {
  let reach = 0
  for (const set of [m.solid.keys(), m.over, m.floor]) for (const k of set) { const [x, z] = un(k); reach = Math.max(reach, Math.hypot(x - m.o.x, z - m.o.z)) }
  const near = (q) => Math.hypot(q.x - m.o.x, q.z - m.o.z) < reach + 20, close = (l, pad) => l.filter((q) => toLine(m.o.x, m.o.z, q.a, q.b) < reach + pad)
  const boxes = [
    ...plots.filter(near).map((q) => ['house on it', q, q.id, 0.25]),
    ...[...shrines, ...latrines, ...ring].filter(near).map((q) => ['shrine, latrine or tomb on it', q, q.id, 0.25]),
    ...crossroads.filter(near).map((q) => ['crossroads thing on it', { ...q, w: 2, d: 2, yaw: 0 }, q.id, 0.25]),
    ...all.filter((q) => near(q) && !m.lots.includes(q)).map((q) => ['on another lot', q, q.id, 0.4]),
  ]
  const ways = close(lanes, 8), stone = close(terraces, 3), hit = {}
  const add = (kind, id, deep, x, z) => { const h = (hit[kind + '|' + id] ??= { n: 0, deep: 0 }); h.n++; if (deep > h.deep) { h.deep = deep; h.at = [x, z] } }
  for (const [set, part] of [[m.solid.keys(), 'solid'], [m.over, 'over'], [m.floor, 'floor']]) for (const k of set) {
    const [x, z] = un(k), past = Math.min(...m.lots.map((o) => outside(o, x, z)))
    if (past > (part === 'over' ? 1.25 : 0.5)) add('past its own lot', part === 'over' ? 'overhead' : 'on the ground', past, x, z)
    for (const [kind, q, id, least] of boxes) { const d = -outside(q, x, z); if (d > least) add(kind, id, d, x, z) }
    if (part === 'solid') for (const q of ways) { const d = q.half - toLine(x, z, q.a, q.b); if (d > 0.25) add('street under it', q.id, d, x, z) }
    if (part !== 'over') for (const q of stone) { const d = q.half - toLine(x, z, q.a, q.b); if (d > 0) add('plan wall through it', q.id, d, x, z) }
  }
  for (const [k, h] of Object.entries(hit)) if (h.n > 2) problem(k.split('|')[0], m.id, k.split('|')[1], h.deep, h.at)
  for (const q of models) if (q.id > m.id) { let n = 0, at; for (const k of m.solid.keys()) if (q.solid.has(k)) { n++; at ??= un(k) } if (n > 4) problem('two models in one place', m.id, q.id, n / 4, at) }
  const under = [...new Set([...m.solid.keys(), ...m.floor])].map((k) => [ground(...un(k)) - m.base, k]).sort((a, b) => a[0] - b[0])
  if (under.length) for (const [t, what] of [[0.02, 'too low'], [0.98, 'too high']]) { const [h, k] = under[Math.floor((under.length - 1) * t)]; if (Math.abs(h) > 0.5) problem('ground not level', m.id, what, Math.abs(h), un(k)) }
}

// ---- ways in: open in the model, and a walk from there to a street ----
const shut = new Set(), street = new Set()
for (const m of models) for (const [k, y] of m.solid) if (y > 1.25) shut.add(k)
for (const q of terraces) { const n = Math.ceil(Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]) * 3) || 1; for (let t = 0; t <= n; t++) shut.add(key(q.a[0] + ((q.b[0] - q.a[0]) * t) / n, q.a[1] + ((q.b[1] - q.a[1]) * t) / n)) }
for (const h of plots) for (let u = -h.w / 2 + 0.25; u < h.w / 2; u += 0.45) for (let v = -h.d / 2 + 0.25; v < h.d / 2; v += 0.45) { const c = Math.cos(h.yaw), s = Math.sin(h.yaw); shut.add(key(h.x + u * c + v * s, h.z - u * s + v * c)) }
for (const q of lanes) { const r = q.half - 0.3, [x0, x1] = [q.a[0], q.b[0]].sort((a, b) => a - b), [z0, z1] = [q.a[1], q.b[1]].sort((a, b) => a - b); for (let x = Math.floor(x0 - r); x <= x1 + r; x += K) for (let z = Math.floor(z0 - r); z <= z1 + r; z += K) if (toLine(x, z, q.a, q.b) < r) street.add(key(x, z)) }
for (const m of models) for (const lot of m.lots) {
  if (!lot.bays && !lot.entrances?.length) problem('no way in marked', m.id, lot.id, 1)
  ;(lot.entrances || []).forEach((e, i) => {
    const id = (lot === m.o ? '' : lot.id + ' ') + (e.id || 'door ' + (i + 1)), dx = Math.sin(e.facing), dz = Math.cos(e.facing)
    const spot = (out, side) => [e.at[0] + dx * out + dz * side, e.at[1] + dz * out - dx * side]
    let best = null
    for (let side = -2.5; side <= 2.5; side += 0.5) {
      let bad = 0
      for (let t = -3; t <= 2; t += 0.5) for (const s of [-0.25, 0.25]) if (shut.has(key(...spot(t, side + s)))) bad++
      if (!best || bad < best.bad || (bad === best.bad && Math.abs(side) < Math.abs(best.side))) best = { side, bad }
    }
    if (best.bad) problem('way in is shut', m.id, id, best.bad / 4, e.at)
    const q = [key(...spot(m.doorOut || 1.5, best.side))], seen = new Set(q)
    let reached = false
    for (let i = 0; i < q.length && i < 400000 && !reached; i++) {
      if (street.has(q[i])) reached = true
      const [x, z] = un(q[i])
      for (const [a, b] of [[K, 0], [-K, 0], [0, K], [0, -K]]) { const n = key(x + a, z + b); if (!seen.has(n) && !shut.has(n)) { seen.add(n); q.push(n) } }
    }
    if (!reached) problem('no walk to a street', m.id, id, 1, e.at)
  })
}

// ---- small monuments standing in houses ----
for (const mark of list.marks) {
  const o = { ...mark, ...byId.get(mark.id) }, n = 24, by = new Set()
  if (o.gone) continue
  let of = 0, covered = 0
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const u = ((i + 0.5) / n - 0.5) * o.w, v = ((j + 0.5) / n - 0.5) * o.d
    if (mark.piers && Math.abs(u) < o.w * 0.243) continue // the opening of a gate
    of++
    const c = Math.cos(o.yaw), s = Math.sin(o.yaw), x = o.x + u * c + v * s, z = o.z - u * s + v * c
    const house = plots.find((q) => Math.abs(q.x - x) < 12 && Math.abs(q.z - z) < 12 && outside(q, x, z) < -0.3)
    if (house) { covered++; by.add(house.id) }
  }
  if (covered / of > 0.03) problem('small monument in houses', mark.id, `${mark.name} (${[...by].join(', ')})`, covered / of, [o.x, o.z])
}

// ---- lots on lots, and houses on lots ----
all.forEach((a, i) => {
  if (a.gone) return
  const r = Math.hypot(a.w, a.d) / 2, on = (b, least) => { let n = 0, at; for (let x = a.x - r; x < a.x + r; x += K) for (let z = a.z - r; z < a.z + r; z += K) if (outside(a, x, z) < -least && outside(b, x, z) < -least) { n++; at ??= [x, z] } return [n / 4, at] }
  const near = (b) => Math.hypot(a.x - b.x, a.z - b.z) < r + Math.hypot(b.w, b.d) / 2
  for (const b of all.slice(i + 1)) if (!b.gone && near(b)) { const [n, at] = on(b, 0.3); if (n > 1) problem('two lots overlap', a.id, b.id, n, at) }
  for (const b of plots) if (near(b)) { const [n, at] = on(b, 0.3); if (n > 1) problem('house on a lot', a.id, b.id, n, at) }
})

// ---- nothing in the river, on a bridge or on a street ----
// river.json in the plan folder, or plan/river-and-walls.json for versions older than that file. half: from the river's middle to the water's edge; deck: half the width of a bridge.
const waterFile = join(resolve(dir), 'river.json'), W = read(existsSync(waterFile) ? waterFile : join(root, 'plan/river-and-walls.json')), HALF = W.half ?? 26, DECK = W.deck ?? 5.5, ISLE = W.isle ?? 45
const inRiver = (x, z) => Math.hypot(x - W.island[0], z - W.island[1]) > ISLE && W.river.slice(1).some((b, i) => toLine(x, z, W.river[i], b) < HALF)
const onDeck = (x, z) => W.decks.some((b) => { const a = x - b.x, c = z - b.z; return Math.abs(a * b.dx + c * b.dz) < b.length / 2 && Math.abs(c * b.dx - a * b.dz) < DECK })
const laneCells = new Map(); for (const l of lanes) { const r = l.half + 10; for (let i = Math.floor((Math.min(l.a[0], l.b[0]) - r) / 20); i <= Math.floor((Math.max(l.a[0], l.b[0]) + r) / 20); i++) for (let j = Math.floor((Math.min(l.a[1], l.b[1]) - r) / 20); j <= Math.floor((Math.max(l.a[1], l.b[1]) + r) / 20); j++) { const k = i + ',' + j; laneCells.has(k) ? laneCells.get(k).push(l) : laneCells.set(k, [l]) } }
const modelled = new Set(list.models.map((m) => m.id))
for (const [sort, rows] of [['house', plots], ['landmark', all.filter((o) => !o.gone && o.w)], ['shrine', shrines], ['latrine', latrines]]) for (const [n, q0] of rows.entries()) {
  const q = { ...q0, w: q0.w ?? 1.6, d: q0.d ?? 1.6 }, name = q.id ?? `${sort} ${n + 1}`, C = Math.cos(q.yaw || 0), S = Math.sin(q.yaw || 0), step = Math.max(0.5, Math.min(q.w, q.d) / 24), cell = step * step
  let wet = 0, deck = 0, at; const on = new Map()
  for (let u = -q.w / 2 + step / 2; u < q.w / 2; u += step) for (let v = -q.d / 2 + step / 2; v < q.d / 2; v += step) {
    const x = q.x + u * C + v * S, z = q.z - u * S + v * C
    if (onDeck(x, z)) { deck += cell; at ??= [x, z] } else if (inRiver(x, z)) { wet += cell; at ??= [x, z] }
    if (!q.open && q.kind !== 'arch' && !modelled.has(q.id)) { const seen = new Set(); for (const l of laneCells.get(Math.floor(x / 20) + ',' + Math.floor(z / 20)) || []) if (!seen.has(l.id) && toLine(x, z, l.a, l.b) < l.half - 0.3) { seen.add(l.id); const o = on.get(l.id) ?? { m: 0, at: [x, z] }; o.m += cell; on.set(l.id, o) } }
  }
  if (wet > 1) problem('stands in the river', name, sort, wet, at)
  if (deck > 1) problem('stands on a bridge', name, sort, deck, at)
  for (const [id, o] of on) if (o.m > 1) problem('stands on a street', name, id, o.m, o.at)
}

// ---- no named street ends in nothing ----
// Lanes are left out. An end is good at another street, on paving, at a landmark, a city gate, a bridge, a flight of steps, the edge of the map, or where the plan says openEnd.
const approaches = J('approaches'), edge = J('meta').bounds
const inside = (p, x, z) => { let c = false; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) c = !c }); return c }
for (const r of roads) if (r.cls !== 'lane' && !r.steps?.length) for (const [which, e] of [['first', r.pts[0]], ['last', r.pts.at(-1)]]) {
  const [x, z] = e
  if (r.openEnd?.includes(which) || lanes.some((l) => l.id !== r.id && toLine(x, z, l.a, l.b) < l.half + r.half + 0.3)) continue
  if (approaches.some((a) => a.paved && inside(a.poly, x, z)) || all.some((o) => o.w && outside(o, x, z) < r.half + 1.5)) continue
  if (W.gates.some((g) => Math.hypot(x - g[0], z - g[1]) < 8) || W.decks.some((b) => Math.abs(Math.hypot(x - b.x, z - b.z) - b.length / 2) < 8)) continue
  if (Math.min(x - edge.x[0], edge.x[1] - x, z - edge.z[0], edge.z[1] - z) < 40) continue
  problem('named street ends in nothing', r.id, which, 1, e)
}

// ---- street types: named, baked, and no bigger than their lots ----
const types = new Map(), use = (model, q) => { const t = types.get(model) ?? { n: 0, w: 1e9, d: 1e9 }; t.n++; t.w = Math.min(t.w, q.w); t.d = Math.min(t.d, q.d); types.set(model, t) }
const waiting = new Map()
for (const q of plots) { if (q.wanted) waiting.set(q.wanted, (waiting.get(q.wanted) || 0) + 1); if (q.model) use(q.model, q); else problem('house without a type', q.id, q.trade || '', 1, [q.x, q.z]) }
for (const q of latrines) use('forica/' + q.piece, q)
for (const q of shrines) use('aedes/' + q.piece, q)
for (const [what, n] of waiting) problem('planned type with no name', 'plots.json', what + ': ' + n + ' plots', n)
for (const [id, t] of types) {
  const [kit, piece] = id.split('/'), file = join(root, 'gallery/data', kit + '.js'), q = existsSync(file) && (await load('data/' + kit + '.js')).pieces[piece]?.near
  if (!q) { problem('type not baked', id, t.n + ' plots', t.n); continue }
  const b = unpack(q); let wide = -9, deep = -9
  for (let i = 0; i < q.n; i++) { const y = b.pos[i * 4 + 1] * q.unit + q.mid[1]; if (y < 0.35 || y > 2.3) continue; wide = Math.max(wide, Math.abs(b.pos[i * 4] * q.unit + q.mid[0]) - t.w / 2); deep = Math.max(deep, Math.abs(b.pos[i * 4 + 2] * q.unit + q.mid[2]) - t.d / 2) }
  for (const [side, by] of [['sideways', wide], ['front or back', deep]]) if (by > 0.2) problem('type bigger than its lot', id, side, by)
}

// ---- finished pieces nobody has given a plot: a choice, not a fault ----
const named = new Set(types.keys()), walk = (o) => { if (o && typeof o === 'object') { if (o.kit && o.piece) named.add(o.kit + '/' + o.piece); Object.values(o).forEach(walk) } }
walk(J('dressing')); walk(shrines); walk(crossroads)
for (const kit of list.streetKits) { const left = Object.keys((await load('data/' + kit + '.js')).pieces).filter((p) => !named.has(kit + '/' + p) && !/sitters|sunlight|people|crowd/.test(p)); if (left.length) notes.push(kit + ': ' + left.join(', ')) }

// ---- the result ----
const reason = (p) => accepted.find((a) => a.kind === p.kind && a.id === p.id && (a.what === p.what) && p.size <= a.upTo)
const wrong = found.filter((p) => !reason(p)), fineToo = found.filter(reason)
const stale = accepted.filter((a) => !found.some((p) => p.kind === a.kind && p.id === a.id && p.what === a.what))
if (flag('json')) console.log(JSON.stringify({ plan: dir, wrong, accepted: fineToo.map((p) => ({ ...p, why: reason(p).why })), notes, stale }, null, 1))
else {
  const unit = { 'small monument in houses': (s) => Math.round(s * 100) + '%', 'two models in one place': (s) => s + ' sq m', 'two lots overlap': (s) => s + ' sq m', 'house on a lot': (s) => s + ' sq m', 'stands in the river': (s) => s + ' sq m', 'stands on a bridge': (s) => s + ' sq m', 'stands on a street': (s) => s + ' sq m' }, plain = /^(way in|no walk|no way|no place|piece not|planned|type not|house without)/
  const kinds = [...new Set(wrong.map((p) => p.kind))]
  for (const k of kinds) {
    const rows = wrong.filter((p) => p.kind === k).sort((a, b) => b.size - a.size)
    console.log(`\n${k} (${rows.length})`)
    for (const p of rows) console.log('  ' + p.id.padEnd(18) + String(p.what).padEnd(54) + ' ' + (plain.test(k) ? '' : (unit[k]?.(p.size) ?? p.size + ' m')).padEnd(12) + (p.at ? 'near ' + p.at.join(', ') : ''))
  }
  if (flag('all')) { console.log('\naccepted'); for (const p of fineToo) console.log('  ' + p.kind + ': ' + p.id + ', ' + p.what + '. ' + reason(p).why) ; for (const a of stale) console.log('  no longer needed: ' + a.kind + ', ' + a.id + ', ' + a.what) }
  if (notes.length) console.log('\nfinished, but on no plot (a note, not a fault)' + (flag('all') ? '\n  ' + notes.join('\n  ') : ': ' + notes.map((n) => n.split(':')[0] + ' ' + n.split(',').length).join(', ')))
  console.log(`\n${dir}: ${wrong.length ? wrong.length + ' wrong' : 'clean'}, ${fineToo.length} accepted, ${models.length} landmarks and ${types.size} street types checked`)
}
process.exitCode = wrong.length ? 1 : 0
