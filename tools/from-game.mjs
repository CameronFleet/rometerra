// Takes buildings straight from the game's kits, as they are baked there, so the explorer shows exactly what the game will: one piece each, its colours worked in.
// node tools/from-game.mjs <all | id,id,...> baths=<game tree> bigbaths=<game tree> ...      A tree for every kit those ids come from. (words: tools/from-game-text.mjs)
process.env.ROME_MAP = '2'
import { writeFileSync } from 'node:fs'
import text from './from-game-text.mjs'
const [which, ...given] = process.argv.slice(2), dirs = given.map((q) => q.split('=')), P = dirs[0][1], root = new URL('../gallery/', import.meta.url).pathname
const { objects, walkable } = await import(P + '/world.js'), { elevation } = await import(P + '/geography.js')
const kits = {}
for (const [name, dir] of dirs) kits[name] = { table: await import(`${dir}/kit-${name}.js`), plan: (await import(`${dir}/kit-${name}-far.js`)).plan, near: (await import(`${dir}/kit-${name}-near.js`)).take().near }
const { cos, sin, max, min, abs, hypot, round, sqrt, PI: pi } = Math
const linear = (hex) => [16, 8, 0].map((k) => ((hex >> k) & 255) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
const read = {}
function piece(kit, k) { // town-mesh.js, read back
  if (read[k]) return read[k]
  const m = kit.near[k], { u } = kit.plan[k], [n, entries] = kit.plan[k].near, s = atob(m.data), at = [], paint = [], tag = new Uint8Array(n), index = []
  let o = 0
  for (let c = 0; c < 3; c++, o += 2 * n) for (let i = 0, v = 0; i < n; i++) { v = (v + (s.charCodeAt(o + i) | (s.charCodeAt(o + n + i) << 8))) & 65535; (at[i] ??= [])[c] = (v > 32767 ? v - 65536 : v) * u }
  for (let c = 0; c < 4; c++, o += n) for (let i = 0, v = 0; i < n; i++) (paint[i] ??= [])[c] = v = (v + s.charCodeAt(o + i)) & 255
  for (let i = 0, top = -1; i < entries; i++) { let back = 0, shift = 0, b; do { b = s.charCodeAt(o++); back |= (b & 127) << shift; shift += 7 } while (b & 128); const v = top + 1 - back; if (v > top) top = v; index.push(v) }
  const runs = typeof m.tag === 'number' ? [m.tag, n] : m.tag
  for (let i = 0, a = 0; i < runs.length; a += runs[i + 1], i += 2) tag.fill(runs[i], a, a + runs[i + 1])
  return (read[k] = { at, paint, tag, index, lamps: kit.plan[k].lamps || [] })
}
function pack(corners, index) { // tools/bake.mjs
  const lo = [0, 1, 2].map((k) => corners.reduce((a, c) => min(a, c[k]), 1e9)), hi = [0, 1, 2].map((k) => corners.reduce((a, c) => max(a, c[k]), -1e9))
  const mid = lo.map((v, k) => (v + hi[k]) / 2), unit = max(...lo.map((v, k) => (hi[k] - v) / 2)) / 32767, order = new Map(), kept = []
  const list = index.map((i) => { if (!order.has(i)) { order.set(i, kept.length); kept.push([0, 1, 2].map((k) => round((corners[i][k] - mid[k]) / unit)).concat(corners[i].slice(3))) } return order.get(i) })
  const bytes = [], n = kept.length
  for (let k = 0; k < 3; k++) { const d = kept.map((v, i) => (v[k] - (i ? kept[i - 1][k] : 0)) & 65535); for (const v of d) bytes.push(v & 255); for (const v of d) bytes.push(v >> 8) }
  for (let k = 3; k < 7; k++) for (const v of kept) bytes.push(v[k])
  let top = -1
  for (const i of list) { let back = top + 1 - i; if (i > top) top = i; for (; back > 127; back >>= 7) bytes.push((back & 127) | 128); bytes.push(back) }
  return { n, i: list.length, unit: +unit.toPrecision(9), mid: mid.map((v) => +v.toFixed(6)), low: lo.map((v) => +v.toFixed(3)), high: hi.map((v) => +v.toFixed(3)), tag: [0, n], data: Buffer.from(bytes).toString('base64') }
}
const free = (x, z) => [Math.floor(x), Math.ceil(x)].every((a) => [Math.floor(z), Math.ceil(z)].every((c) => walkable(a, c)))
const r2 = (v) => +v.toFixed(2)
for (const [id, q] of Object.entries(text)) {
  if (which !== 'all' && !which.split(',').includes(id)) continue
  const bath = q.game === 'baths', l = bath ? null : q.lot || objects.find((o) => o.kind === q.game)
  const kit = kits[q.kit]
  const whole = ['arenas', 'theatres', 'oneoffs', 'arches'].includes(q.kit) // put together from many things, each with its own spot
  const places = whole || kit === kits.porticoes ? kit.table.places([{ id: q.game, x: l.x, z: l.z, w: l.width, d: l.depth, yaw: l.yaw || 0 }]) : kit.table.places(l ? [{ id: q.game, x: l.x, z: l.z, yaw: l.yaw || 0 }] : []).filter((p) => p.id === q.game).slice(0, 1) // (a tomb can come both by its mark and from the plan)
  const o = bath ? { ...places[0], w: 26, d: 30 } : { x: l.x, z: l.z, yaw: l.yaw || 0, w: l.width, d: l.depth }
  const C0 = cos(o.yaw), N0 = sin(o.yaw), H0 = elevation(o.x, o.z), corners = [], index = [], lamps = [], spots = {}
  for (const p of places) for (const a of p.parts) {
    const m = piece(kit, a.k), c = cos(p.yaw || 0), n = sin(p.yaw || 0), X = p.x + (a.x || 0) * c + (a.z || 0) * n, Z = p.z - (a.x || 0) * n + (a.z || 0) * c, Y = elevation(p.x, p.z) + (p.y || 0) + (a.y || 0) - H0
    const u = (X - o.x) * C0 - (Z - o.z) * N0, v = (X - o.x) * N0 + (Z - o.z) * C0, turn = (p.yaw || 0) + (a.yaw || 0) - o.yaw, cc = cos(turn), nn = sin(turn), S = typeof a.s === 'object' ? a.s : [a.s ?? 1, a.s ?? 1, a.s ?? 1], sx = a.sx ?? S[0], sy = a.sy ?? S[1], sz = a.sz ?? S[2]
    if (a.lean || p.scale) throw Error(`${id} ${a.k}: leaning or scaled, not known here`)
    const put = ([x, y, z]) => [u + x * sx * cc + z * sz * nn, Y + y * sy, v - x * sx * nn + z * sz * cc]
    const tints = (a.colours || p.colours || [0xffffff, 0xffffff, 0xffffff]).map((h) => linear(h).map(sqrt)), first = corners.length
    m.at.forEach((s, i) => corners.push([...put(s), ...m.paint[i].slice(0, 3).map((w, k) => round(m.tag[i] ? w * tints[m.tag[i] - 1][k] : w)), m.paint[i][3]]))
    for (let i = 0; i < m.index.length; i += 3) index.push(first + m.index[i], first + m.index[i + (sx * sz < 0 ? 2 : 1)], first + m.index[i + (sx * sz < 0 ? 1 : 2)])
    for (const w of m.lamps) if (w[4]) lamps.push([...put(w).map(r2), w[3], w[4]])
    if (q.see?.[a.k] && !spots[a.k]) { const b = kit.plan[a.k].box; spots[a.k] = { mid: put([(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2]), turn, size: max(b[3] - b[0], b[4] - b[1]) } }
  }
  const near = pack(corners, index), h = near.high[1], { w, d } = o
  writeFileSync(root + `data/${id}.js`, '// Made by tools/from-game.mjs. Do not edit.\nexport default ' + JSON.stringify({ about: { id, kind: 'grand', name: q.name, sub: q.sub, notes: q.notes }, pieces: { outside: { near, lamps } } }) + '\n')
  const r = round(max(w, d) / 2 + 6), tower = h > w * 0.9 && whole, small = w < 6, front = tower ? w * 1.3 : small ? 11 : min(max(w * 0.7, 22), 44), up = tower ? h * 0.45 : small ? 0.8 : min(h * 0.4, 7), more = tower ? 2.9 : 1.7 // tower: an arch, as high as it is wide
  const plan = { ...(q.before && { before: id + '.jpg' }), r, outside: [{ piece: 'outside' }], people: [[-2.4, d / 2 + 4.5, 0.4], [3.1, d / 2 + 6, -2.6]],
    views: [
      { from: [0.42, 0.2, 1], aim: [0, up, d / 2 - 2], fit: front, wide: front * more }, { from: [0, 0.1, 1], aim: [0, up, d / 2], fit: min(front, 34), wide: min(front, 34) * more },
      { from: [0.9, 0.8, 1], aim: [0, tower ? up : 0, 0], fit: hypot(w, d) * (tower ? 1.4 : 0.85), wide: hypot(w, d) * (tower ? 2.9 : 1.3) }, { from: [-0.6, 0.3, -1], aim: [0, up, -d / 2 + 2], fit: front, wide: front * more },
      { from: [1, 0.2, 0.15], aim: [w / 2, up, 0], fit: tower ? w : small ? 8 : min(d * 0.8, 60), wide: tower ? w * 2.7 : small ? 14 : min(d * 1.3, 90) } ] }
  let head = '', floor = ''
  if (q.see) {
    const U = Math.ceil(w / 2), V = Math.ceil(d / 2), rows = [], is = (x, z) => free(o.x + x * C0 + z * N0, o.z - x * N0 + z * C0)
    for (let j = -V; j <= V; j++) rows.push(Array.from({ length: 2 * U + 1 }, (_, i) => +is(i - U, j)).join(''))
    const ok = (x, z) => rows[round(z) + V]?.[round(x) + U] === '1', views = []
    let near0 = null, far0 = null
    for (let z = V; z > -V; z--) for (const x of [0, 1, -1, 2, -2, 3, -3]) if (ok(x, z)) { near0 ??= [x, z]; if (z >= (q.far ?? -V)) far0 = [x, z] } // (far: where the ground inside ends)
    if (q.shut) views.push({ name: 'Before the arches', at: [5, V + 2], look: [-4, 3.4, V - 6], fov: 74 })
    else if (near0) views.push({ name: 'Coming in', at: near0, look: [0, 3, -d / 4], fov: 74 }, { name: 'From the far end', at: far0, look: [0, 3, d / 4], fov: 74 })
    for (const [k, given] of Object.entries(q.see)) {
      const { name, away, y } = typeof given === 'string' ? { name: given } : given // away: how far off he stands, y: how high he looks
      const s = spots[k]
      if (!s) { console.log(id, 'no piece', k); continue }
      let best = null
      for (const off of [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3, pi]) for (const far of [away ?? min(max(s.size * 1.1, 4), 9), 3.4, 2.6]) { const x = s.mid[0] + sin(s.turn + off) * far, z = s.mid[2] + cos(s.turn + off) * far; if (!best && ok(x, z)) best = [r2(x), r2(z)] }
      best ??= [r2(s.mid[0] + sin(s.turn) * 5), r2(s.mid[2] + cos(s.turn) * 5)]
      views.push({ name, at: best, look: [r2(s.mid[0]), r2(y ?? max(s.mid[1], 1.1)), r2(s.mid[2])], fov: 66 })
    }
    plan.inside = { r, put: [{ piece: 'outside' }], ground: true, views, people: plan.people, light: { day: { lamp: 0.06 }, dusk: { lamp: 1.2 }, night: { lamp: 1.3 } } }
    head = "import { open } from './open.js'\n"; floor = `plan.inside.floor = open(${JSON.stringify(rows)}, ${-U}, ${-V})\n`
    if (!near0) console.log(id, 'nowhere to stand inside')
  }
  writeFileSync(root + `plan/${id}.js`, `// Made by tools/from-game.mjs. Do not edit.\n${head}const plan = ${JSON.stringify(plan)}\n${floor}export default plan\n`)
  console.log(id.padEnd(20), index.length / 3, 'triangles', near.low.map(round).join(), near.high.map(round).join(), 'lamps', lamps.length, 'views inside', plan.inside?.views.length ?? 0, round(near.data.length / 1024) + ' KB')
}
