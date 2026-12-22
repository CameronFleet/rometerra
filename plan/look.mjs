// Pictures of the planned city, or of today's plots drawn the same way.  heavy.sh node plan/look.mjs <outdir> [now] <name> <x,y,z> <x,y,z> <fov> [high] ...   or  <name> @<street key>:<how far along, 0 to 1>:<1 or -1, looking which way>
import { mkdirSync } from 'node:fs'
import { spawn } from 'node:child_process'
import * as K from './city.mjs'
import { openLocal } from '/Users/cameronfleet/tiro-browser-tests/local-browser.mjs'
const here = new URL('../', import.meta.url).pathname, [out, box, ...jobs] = process.argv.slice(2), [x0, z0, x1, z1] = box.split(',').map(Number)
mkdirSync(out, { recursive: true })
const step = 1, nx = Math.ceil((x1 - x0) / step) + 1, nz = Math.ceil((z1 - z0) / step) + 1, h = [], green = [], inside = (x, z, r = 0) => x > x0 + r && x < x1 - r && z > z0 + r && z < z1 - r
K.shops((p) => Math.abs(Math.round(p.x * 7 + p.z * 13)))
const plots = K.plots.filter((p) => inside(p.x, p.z, 8)), roads = [...K.lines, ...K.backLanes.map((l) => ({ half: l.half, at: l.pts }))].map((l) => ({ half: l.half, p: l.at.filter(([x, z]) => inside(x, z)) })).filter((l) => l.p.length > 1)
const near = new Map(); for (const p of plots) { const k = Math.round(p.x / 20) + ',' + Math.round(p.z / 20); near.set(k, 1) }
for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * step, z = z0 + j * step; h.push(Math.round((K.onHill(x, z) ? K.surface(x, z) : K.height(x, z)) * 10)); let n = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) n += near.get(Math.round(x / 20 + a * 0.6) + ',' + Math.round(z / 20 + b * 0.6)) || 0; green.push(n < 3 ? 1 : 0) }
const homes = plots.map((p) => { const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => K.height(...K.turn(p, [(a * p.w) / 2, (b * p.d) / 2]))), front = K.height(...K.turn(p, [0, p.d / 2 + 1])); return [+p.x.toFixed(2), +p.z.toFixed(2), +p.yaw.toFixed(4), ...(p.shop || K.PIECE[p.type]).slice(0, 2), +Math.min(...c).toFixed(2), +Math.max(front, (Math.min(...c) + Math.max(...c)) / 2).toFixed(2), p.w, p.d] })
const lands = K.nextLands.filter((l) => inside(l.x, l.z) && l.w > 8).map((l) => ({ x: l.x, z: l.z, w: l.w, d: l.d, yaw: l.yaw, h: l.kind === 'records' ? 22 : 0, temple: l.shape === 'temple' }))
// The ground's own colour on a hill: the hill's green everywhere but for yards, paths and level places by the doors.
const { recipes, drift } = await import('../gallery/plan/horti.js'), { hills: HILLS, pads: PADS } = await import('./slopes.mjs')
{ const yard = new Uint8Array(green.length), mark = (o, m) => { const R = Math.hypot(o.w, o.d) / 2 + m; for (let j = Math.max(0, Math.floor((o.z - R - z0) / step)); j <= Math.min(nz - 1, (o.z + R - z0) / step); j++) for (let i = Math.max(0, Math.floor((o.x - R - x0) / step)); i <= Math.min(nx - 1, (o.x + R - x0) / step); i++) if (K.clash(o, { x: x0 + i * step, z: z0 + j * step, w: 0.2, d: 0.2, yaw: 0 }, m)) yard[j * nx + i] = 1 }
  for (const p of plots) mark(p, 0.8); for (const p of PADS) if (p.use !== 'garden') mark(p, 0)
  const mix = (a, b, t) => [16, 8, 0].reduce((s, k) => s | (Math.round(((a >> k) & 255) * (1 - t) + ((b >> k) & 255) * t) << k), 0)
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * step, z = z0 + j * step, k = j * nx + i, n = K.hillBoxes.findIndex((b) => x > b[0] && x < b[2] && z > b[1] && z < b[3]); if (n < 0 || yard[k]) continue; const key = HILLS[n].hill.toLowerCase(); green[k] = mix(recipes[key].tone, recipes[key].under, drift(key, x, z, 7) * 0.8) } }
let seed = 3; const roll = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
// Jobs, first: a street job stands on the street with somebody walking ahead, so people know where to keep clear.
const shots = []
while (jobs.length) {
  const name = jobs.shift(), a = jobs.shift()
  if (a[0] === '@') {
    const [key, f, dir] = a.slice(1).split(':'), l = K.lines.find((q) => q.key === key).at, i = Math.round(+f * (l.length - 1)), to = l[Math.max(0, Math.min(l.length - 1, i + 7 * +dir))], u = [to[0] - l[i][0], to[1] - l[i][1]], n = Math.hypot(...u), P = (d, s = 0) => [l[i][0] + (u[0] / n) * d - (u[1] / n) * s, l[i][1] + (u[1] / n) * d + (u[0] / n) * s]
    shots.push({ name, from: [P(0)[0], 3.4, P(0)[1]], to: [P(26)[0], 2.6, P(26)[1]], fov: 58, hero: [...P(8.5, 0.9), Math.atan2(u[0], u[1])] })
  } else if (a[0] === '^') { // looking up a stair from its foot: ^<stair id>:<metres back>:<height>
    const [id, back, up] = a.slice(1).split(':'), q = K.climbs.find((c) => c.id === id || c.key === id), [p, r] = [q.pts[0], q.pts.at(-1)], L = Math.hypot(r[0] - p[0], r[1] - p[1]), u = [(r[0] - p[0]) / L, (r[1] - p[1]) / L], y = q.foot ?? q.at[0][1], f = [p[0] - u[0] * +back, p[1] - u[1] * +back]
    const hit = [...K.plots, ...K.nextLands].find((o) => K.clash(o, { x: f[0], z: f[1], w: 1.5, d: 1.5, yaw: 0 }, 0.3)); if (hit) console.log('camera for', id, 'stands in', hit.kind || hit.type)
    shots.push({ name, from: [f[0], y + +up, f[1]], to: [p[0] + u[0] * 14, y + 6.5, p[1] + u[1] * 14], fov: 60, high: false, abs: true, hero: [p[0] - u[0] * 1.5 + u[1] * 1.2, p[1] - u[1] * 1.5 - u[0] * 1.2, Math.atan2(u[0], u[1])] })
  } else { const to = jobs.shift(), fov = +jobs.shift(), high = jobs[0] === 'high' && !!jobs.shift(); shots.push({ name, from: a.split(',').map(Number), to: to.split(',').map(Number), fov, high }) }
}
const people = []; for (const r of roads) for (let i = 1; i < r.p.length; i++) if (roll() < 0.42) people.push([r.p[i][0] + (roll() - 0.5) * r.half * 1.5, r.p[i][1] + (roll() - 0.5) * r.half * 1.5, roll() * 6.3])
for (let i = people.length - 1; i >= 0; i--) if (shots.some((s) => !s.high && Math.hypot(people[i][0] - s.from[0], people[i][1] - s.from[2]) < 14)) people.splice(i, 1)
for (const s of shots) if (s.hero) people.push(s.hero)
// On the stairs: some landings empty, two talking, somebody on the side wall, somebody with a jar; on the flights now and then one going up or down at the side.
// [dresses, how many of ten landings have people, how often a jar]
const FOLK = { Capitoline: [[1, 1, 0, 5], 7, 0.1], Palatine: [[1, 1, 5, 3], 4, 0], Aventine: [[0, 2, 4, 0, 1], 7, 0.35], Quirinal: [[1, 4, 3, 2], 5, 0.2], Viminal: [[2, 4, 2, 0], 5, 0.3], Esquiline: [[0, 2, 0, 4], 7, 0.35], Caelian: [[2, 0, 4], 4, 0.3] }
let turn = 0
for (const c of K.climbs.filter((c) => c.made && inside(...c.pts[0]))) { const [a, b] = [c.pts[0], c.pts.at(-1)], L = c.at.at(-1)[0], u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], yaw = Math.atan2(u[0], u[1]), side = Math.atan2(-u[1], u[0]), [wear, busy, jars] = FOLK[c.hill] || FOLK.Aventine, w = c.half - 0.75
  const put = (s, e, y, r, what = 0) => people.push([a[0] + u[0] * s - u[1] * e, a[1] + u[1] * s + u[0] * e, r, y, what, wear[Math.floor(roll() * wear.length)]])
  for (let i = 1; i < c.at.length; i++) { const [p, q] = [c.at[i - 1], c.at[i]], d = q[0] - p[0], up = q[1] - p[1], e = roll() < 0.5 ? 1 : -1, s = (p[0] + q[0]) / 2
    if (up < 0.1) { if (d < 1.2 || roll() * 10 > busy) continue; const k = turn++ % 3 // side: facing across, towards +e
      if (k === 0) { put(s - 0.45, e * (w - 0.1), p[1], yaw + 0.5 * e); put(s + 0.5, e * (w - 0.7), p[1], yaw + Math.PI - 0.7 * e) } else if (k === 1) put(s, e * (c.half + 0.12), p[1] + 0.66, side + (e > 0 ? Math.PI : 0), 1); else put(s, e * w * 0.7, p[1], roll() < 0.6 ? yaw : yaw + Math.PI, roll() < jars * 2 ? 2 : 0) }
    else if (roll() < 0.42) { const f = 0.25 + roll() * 0.5; put(p[0] + d * f, e * w * (0.35 + roll() * 0.6), p[1] + up * f, roll() < 0.5 ? yaw : yaw + Math.PI, roll() < jars ? 2 : 0) } }
  for (const [s, e, r] of [[-3, 3.6, 0.4], [-4.2, -3.4, 2], [-3.6, -2.6, -1.4]]) people.push([a[0] + u[0] * s - u[1] * e, a[1] + u[1] * s + u[0] * e, r, undefined, 0, wear[Math.floor(roll() * wear.length)]]) }
const D = { ground: { nx, nz, step, x0, z0, h, green }, roads, plots: homes, lands, people, walls: [...K.retaining.map((w) => ({ ...w, wall: 1 })), ...K.faces].filter((w) => inside(...w.pts[0])), stairs: K.climbs.filter((c) => c.made && inside(...c.pts[0])).map((c) => ({ pts: c.pts, at: c.at, half: c.half })), green: [...K.greenery, ...K.gardens, ...K.steepGround].map((g) => ({ kind: g.kind, poly: g.poly, holes: g.holes || [] })), river: K.water.river.filter(([x, z]) => inside(x, z, -200)) }
{ process.env.BOX ||= box; const W = await import('./dress.mjs'); W.plant(); const near = (q) => inside(q.x, q.z, -5); D.kit = W.tidy([...W.walls, ...W.ways, ...W.joiners, ...W.hung, ...W.washing, ...W.single, ...W.plants].filter(near)).map((q) => [q.kit, q.piece, q.x, q.y, q.z, q.yaw, ...q.scale, ...(q.tint === undefined ? [] : [q.tint])])
  for (const f of W.feet) if (inside(...f.from) && inside(...f.to)) D.roads.push({ half: f.half, p: Array.from({ length: 13 }, (_, i) => [0, 1].map((k) => f.from[k] + ((f.to[k] - f.from[k]) * i) / 12)) })
  for (const s of K.shrines) for (const q of s.put || []) if (near(q)) D.kit.push([q.kit, q.piece, q.x, q.y, q.z, q.yaw, 1, 1, 1, ...(q.tints ? [q.tints.join(',')] : [])]) }
const srv = spawn('node', [here + 'tools/serve.mjs', here]), url = await new Promise((ok) => srv.stdout.once('data', (d) => ok(String(d).trim())))
let bad = 0
try {
  const { page, close } = await openLocal({ browser: 'webkit', size: 'iphone' })
  await page.setViewportSize({ width: 393, height: 659 })
  page.on('pageerror', (e) => (bad++, console.log('PAGE ERROR', e.message))); page.on('console', (m) => m.type() === 'error' && !/stylesheet because its hash/.test(m.text()) && (bad++, console.log(m.text().slice(0, 300))))
  await page.route('**/plan/view/data.js', (r) => r.fulfill({ contentType: 'text/javascript', body: 'export default ' + JSON.stringify(D) }))
  await page.goto(url + 'plan/view/index.html'); await page.waitForFunction(() => window.ready, null, { timeout: 90000 })
  for (const { name, from, to, fov, high, abs } of shots) {
    const r = await page.evaluate(([f, t, v, high, abs]) => window.look(f, t, v, { high, abs }), [from, to, fov, high, abs])
    console.log(name, JSON.stringify(r)); await page.waitForTimeout(300); await page.evaluate(() => { const d = document.getElementById('note') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'note' })); d.textContent = 'Preview from the plan. Great houses and temples are stand-ins; people on the stairs come later.'; d.style.cssText = 'position:fixed;left:0;right:0;bottom:0;padding:9px 14px;background:rgba(43,30,26,.82);color:#fff4dc;font:600 13px/1.35 Avenir Next,Helvetica,sans-serif' }); await page.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 90 })
  }
  await close()
} finally { srv.kill() }
console.log('errors', bad); process.exit(bad ? 1 : 0)
