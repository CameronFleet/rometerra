// The race grounds and small arenas (kit-arenas.js): all stand, once, on their own lots; nothing solid hangs over ground where people
// walk, below head height; and the kit keeps to its budget.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : /create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k in t ? t[k] : () => {}), set: (t, k, v) => ((t[k] = v), true) })
globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {}, width: 1, height: 1 }), body: { classList: { contains: () => false } }, fonts: { load: async () => {}, add() {} } }
const T = await import('three')
const { city } = await import('../art.js')
const { objects, walkable } = await import('../src/city/world.js')
const { elevation } = await import('../src/map/geography.js')
const { plan } = await import('../models/kit-arenas-far.js')
const { takes, places, people, seats, grounds, OFF } = await import('../src/buildings/kit-arenas.js')
const { bench } = await import('../tools/street/kit/parts.js')
const { default: models } = await import('../tools/street/models/kit-arenas.js')
const { publicFiles } = await import('../files.js')
const { gzipSync } = await import('node:zlib')
const { readFileSync } = await import('node:fs')
const IDS = ['stadium', 'northcircus', 'hadriancircus', 'taurus', 'nerocircus', 'ludus', 'castrense'].filter((id) => !OFF.includes(id))
const scene = new T.Scene(), out = city(scene)
scene.updateMatrixWorld(true)
const of = (id) => out.picks.filter((m) => m.name === id).map((m) => m.userData.kit)
const lot = (id) => objects.find((q) => q.kind === id)
const all = Object.fromEntries(IDS.map((id) => { const { x, z, width: w, depth: d, yaw } = lot(id); return [id, places([{ id, x, z, w, d, yaw }])] })) // (with what nobody taps)
test('all stand, can be tapped and can fade, and no old drawing is left', () => {
  for (const id of IDS) {
    assert.ok(takes({ id }), id)
    const taps = all[id].filter((q) => q.boxes?.length).length // (small ones are 4 or 5 parts)
    assert.ok(taps > 3 && of(id).length === taps && of(id).every(Boolean), `${id}: ${of(id).length} of ${taps}`)
    assert.ok(!out.cut.some((o) => o.k === id), id + ': the old drawing still fades')
    assert.ok(out.cut.terraces.some((o) => o.kit && o.k.startsWith(id)), id + ': it cannot fade')
  }
  for (const id of ['circus', 'colosseum']) assert.ok(!takes({ id }), id)
})
// Every corner of every part in the lot's own metres: [across, up, along].
const memo = {}
const drawn = (k) => (memo[k] ??= (() => { const b = bench(T, 7, true); b.level = 2; models.pieces[k].draw(b); return b.pos })())
function* triangles(id) {
  const o = lot(id), c = Math.cos(o.yaw || 0), s = Math.sin(o.yaw || 0)
  for (const q of all[id]) for (const p of q.parts) {
    const pos = drawn(p.k), y = q.yaw + (p.yaw || 0), C = Math.cos(y), S = Math.sin(y), qc = Math.cos(q.yaw), qs = Math.sin(q.yaw), x0 = q.x + (p.x || 0) * qc + (p.z || 0) * qs, z0 = q.z - (p.x || 0) * qs + (p.z || 0) * qc
    for (let i = 0; i < pos.length; i += 9) yield { k: p.k, at: [0, 3, 6].map((j) => { const a = pos[i + j] * (p.sx ?? 1), h = pos[i + j + 1] + (p.y || 0), e = pos[i + j + 2], X = x0 + a * C + e * S, Z = z0 - a * S + e * C; return { X, Z, y: h, u: (X - o.x) * c - (Z - o.z) * s, v: (X - o.x) * s + (Z - o.z) * c } }) }
  }
}
test('each stays on its lot, but for the eaves', () => {
  for (const id of IDS) {
    const o = lot(id)
    for (const t of triangles(id)) for (const p of t.at) assert.ok(Math.abs(p.u) <= o.width / 2 + 1.2 && Math.abs(p.v) <= o.depth / 2 + 1.2, `${id} ${t.k}: ${p.u.toFixed(1)}, ${p.v.toFixed(1)}`)
  }
})
// (Open ground: all four cells of the metre grid round the spot. The lots are turned, so a wall's skin shares a cell with the street.)
const open = (x, z) => [Math.floor(x), Math.ceil(x)].every((a) => [Math.floor(z), Math.ceil(z)].every((c) => walkable(a, c)))
test('nothing solid stands or hangs where people walk, from the shin (0.40 m) to 2.4 m', () => {
  for (const id of IDS) {
    const bad = new Map()
    for (const { k, at } of triangles(id)) {
      const n = Math.min(60, Math.ceil(Math.max(...[0, 1, 2].map((i) => { const a = at[i], b = at[(i + 1) % 3]; return Math.hypot(a.X - b.X, a.y - b.y, a.Z - b.Z) })) / 0.35))
      if (Math.max(...at.map((p) => p.y)) < 0.4 || Math.min(...at.map((p) => p.y)) > 2.4) continue
      for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) {
        const w = [i / n, j / n, 1 - (i + j) / n], q = (f) => w.reduce((s, e, m) => s + e * at[m][f], 0), y = q('y')
        if (y < 0.4 || y > 2.4) continue
        const x = q('X'), z = q('Z')
        if (open(x, z)) bad.set(`${k} ${q('u').toFixed(0)},${q('v').toFixed(0)}`, y.toFixed(1))
      }
    }
    if (process.env.ALL) { console.log(id, bad.size, [...bad].map((q) => q.join(' ')).join('; ').slice(0, 1500)); continue }
    assert.equal(bad.size, 0, `${id}: ${[...bad].slice(0, 24).join('; ')} (${bad.size})`)
  }
})
test('level with the ground of its lot', () => {
  for (const id of IDS) for (const q of all[id]) assert.ok(Math.abs(elevation(q.x, q.z) + (q.y || 0) - elevation(lot(id).x, lot(id).z)) < 0.2, `${q.id}: ${elevation(q.x, q.z)}`)
})
test('triangles: near at most 13,500 for a whole building, 3,500 in the middle and 320 far off', () => {
  for (const id of IDS) {
    const sum = (v) => all[id].reduce((a, q) => a + q.parts.reduce((s, p) => s + plan[p.k][v][1] / 3, 0), 0)
    assert.ok(sum('near') <= 13500 && sum('mid') <= 3500 && sum('far') <= 320, `${id}: ${['near', 'mid', 'far'].map(sum)}`)
  }
})
test('the kit is light, and the page may fetch it', () => {
  const size = (q) => gzipSync(readFileSync(new URL(`../models/kit-arenas-${q}.js`, import.meta.url))).length
  assert.ok(size('far') < 40960 && size('far') + size('near') < 1e6, `${size('far')}, ${size('near')}`)
  for (const q of ['', '-far', '-near']) assert.ok(publicFiles.has(`kit-arenas${q}.js`), q)
})
test('the places for people: each once, on its lot, and who does something together names the others', () => {
  const ids = new Set(people.map((p) => p.id))
  assert.equal(ids.size, people.length)
  for (const p of people.filter((q) => IDS.includes(q.building))) {
    const o = lot(p.building)
    for (const [x, z] of [[p.x, p.z], ...(p.path || [])]) assert.ok(Math.abs(x) < o.width / 2 && Math.abs(z) < o.depth / 2, p.id)
    for (const q of p.with || []) assert.ok(q !== p.id && people.find((r) => r.id === q)?.with?.includes(p.id), p.id + ' with ' + q)
    if (/^(ball|dice|wrestle|argue|massage)$/.test(p.does)) assert.ok(p.with?.length, p.id)
  }
})
test('rows of seats: on the lot, one above the other', () => {
  for (const id of IDS) {
    const rows = seats(id), o = lot(id)
    assert.ok(rows.length > 2, id)
    for (const [i, r] of rows.entries()) {
      assert.ok(!i || r.y > rows[i - 1].y || (id === 'ludus' && r.y === rows[i - 1].y), id) // (there a low row stops at the covered ways)
      for (const [x, z] of r.line) assert.ok(Math.abs(x) < o.width / 2 && Math.abs(z) < o.depth / 2, `${id}: ${x}, ${z}`)
    }
  }
})
test('races and bouts: the sand is open where they say, and the watching places can be stood on', () => {
  for (const [id, g] of Object.entries(grounds)) {
    if (OFF.includes(id)) continue
    const o = lot(id), c = Math.cos(o.yaw || 0), s = Math.sin(o.yaw || 0), free = (x, z) => walkable(Math.round(o.x + x * c + z * s), Math.round(o.z - x * s + z * c))
    const inside = (list, x, z) => list.some(([a, b, w, d]) => Math.abs(x - a) < w / 2 + 0.8 && Math.abs(z - b) < d / 2 + 0.8)
    for (const [x, z] of g.watch) assert.ok(free(x, z), `${id}: watching at ${x}, ${z}`)
    const [mx, mz] = g.middle, [hx, hz] = g.half, bar = g.barrier ? [[g.barrier.x, g.barrier.z, g.barrier.w, g.barrier.d]] : []
    for (let x = -hx + 0.8; x < hx; x += 1.5) for (let z = -hz + 0.8; z < hz; z += 1.5) {
      if (g.kind === 'bout' && Math.hypot(x / (hx - 0.5), z / (hz - 0.5)) > 1) continue
      const bend = g.bend && mz + z < g.bend.z && Math.hypot(x, mz + z - g.bend.z) > g.bend.r - 0.8
      if (bend || inside([...g.solid, ...bar], mx + x, mz + z)) continue
      assert.ok(free(mx + x, mz + z), `${id}: closed at ${mx + x}, ${mz + z}`)
    }
  }
})
