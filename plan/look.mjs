// Pictures of the planned city, or of today's plots drawn the same way.  heavy.sh node plan/look.mjs <outdir> [now] <name> <x,y,z> <x,y,z> <fov> [high] ...   or  <name> @<street key>:<how far along, 0 to 1>:<1 or -1, looking which way>
import { mkdirSync } from 'node:fs'
import { spawn } from 'node:child_process'
import * as K from './city.mjs'
import { openLocal } from '/Users/cameronfleet/tiro-browser-tests/local-browser.mjs'
const here = new URL('../', import.meta.url).pathname, [out, box, ...jobs] = process.argv.slice(2), [x0, z0, x1, z1] = box.split(',').map(Number)
mkdirSync(out, { recursive: true })
const step = 1, nx = Math.ceil((x1 - x0) / step) + 1, nz = Math.ceil((z1 - z0) / step) + 1, h = [], green = [], inside = (x, z, r = 0) => x > x0 + r && x < x1 - r && z > z0 + r && z < z1 - r
const plots = K.plots.filter((p) => inside(p.x, p.z, 8)), roads = [...K.lines, ...K.backLanes.map((l) => ({ half: l.half, at: l.pts }))].map((l) => ({ half: l.half, p: l.at.filter(([x, z]) => inside(x, z)) })).filter((l) => l.p.length > 1)
const near = new Map(); for (const p of plots) { const k = Math.round(p.x / 20) + ',' + Math.round(p.z / 20); near.set(k, 1) }
for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * step, z = z0 + j * step; h.push(Math.round((K.onHill(x, z) ? K.surface(x, z) : K.height(x, z)) * 10)); let n = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) n += near.get(Math.round(x / 20 + a * 0.6) + ',' + Math.round(z / 20 + b * 0.6)) || 0; green.push(n < 3 ? 1 : 0) }
const homes = plots.map((p) => { const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => K.height(...K.turn(p, [(a * p.w) / 2, (b * p.d) / 2]))), front = K.height(...K.turn(p, [0, p.d / 2 + 1])); return [+p.x.toFixed(2), +p.z.toFixed(2), +p.yaw.toFixed(4), ...K.PIECE[p.type], +Math.min(...c).toFixed(2), +Math.max(front, (Math.min(...c) + Math.max(...c)) / 2).toFixed(2), p.w, p.d] })
const lands = K.nextLands.filter((l) => inside(l.x, l.z) && l.w > 8).map((l) => ({ x: l.x, z: l.z, w: l.w, d: l.d, yaw: l.yaw, h: l.kind === 'records' ? 22 : 0, temple: l.shape === 'temple' }))
let seed = 3; const roll = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
// Jobs, first: a street job stands on the street with somebody walking ahead, so people know where to keep clear.
const shots = []
while (jobs.length) {
  const name = jobs.shift(), a = jobs.shift()
  if (a[0] === '@') {
    const [key, f, dir] = a.slice(1).split(':'), l = K.lines.find((q) => q.key === key).at, i = Math.round(+f * (l.length - 1)), to = l[Math.max(0, Math.min(l.length - 1, i + 7 * +dir))], u = [to[0] - l[i][0], to[1] - l[i][1]], n = Math.hypot(...u), P = (d, s = 0) => [l[i][0] + (u[0] / n) * d - (u[1] / n) * s, l[i][1] + (u[1] / n) * d + (u[0] / n) * s]
    shots.push({ name, from: [P(0)[0], 3.4, P(0)[1]], to: [P(26)[0], 2.6, P(26)[1]], fov: 58, hero: [...P(8.5, 0.9), Math.atan2(u[0], u[1])] })
  } else { const to = jobs.shift(), fov = +jobs.shift(), high = jobs[0] === 'high' && !!jobs.shift(); shots.push({ name, from: a.split(',').map(Number), to: to.split(',').map(Number), fov, high }) }
}
const people = []; for (const r of roads) for (let i = 1; i < r.p.length; i++) if (roll() < 0.42) people.push([r.p[i][0] + (roll() - 0.5) * r.half * 1.5, r.p[i][1] + (roll() - 0.5) * r.half * 1.5, roll() * 6.3])
for (let i = people.length - 1; i >= 0; i--) if (shots.some((s) => !s.high && Math.hypot(people[i][0] - s.from[0], people[i][1] - s.from[2]) < 14)) people.splice(i, 1)
for (const s of shots) if (s.hero) people.push(s.hero)
const D = { ground: { nx, nz, step, x0, z0, h, green }, roads, plots: homes, lands, people, walls: [...K.retaining.map((w) => ({ ...w, wall: 1 })), ...K.faces].filter((w) => inside(...w.pts[0])), stairs: K.climbs.filter((c) => c.made && inside(...c.pts[0])).map((c) => ({ pts: c.pts, at: c.at, half: c.half })), green: [...K.greenery, ...K.gardens, ...K.steepGround].map((g) => ({ kind: g.kind, poly: g.poly, holes: g.holes || [] })), river: K.water.river.filter(([x, z]) => inside(x, z, -200)) }
const srv = spawn('node', [here + 'tools/serve.mjs', here]), url = await new Promise((ok) => srv.stdout.once('data', (d) => ok(String(d).trim())))
let bad = 0
try {
  const { page, close } = await openLocal({ browser: 'webkit', size: 'iphone' })
  await page.setViewportSize({ width: 393, height: 659 })
  page.on('pageerror', (e) => (bad++, console.log('PAGE ERROR', e.message))); page.on('console', (m) => m.type() === 'error' && !/stylesheet because its hash/.test(m.text()) && (bad++, console.log(m.text().slice(0, 300))))
  await page.route('**/plan/view/data.js', (r) => r.fulfill({ contentType: 'text/javascript', body: 'export default ' + JSON.stringify(D) }))
  await page.goto(url + 'plan/view/index.html'); await page.waitForFunction(() => window.ready, null, { timeout: 90000 })
  for (const { name, from, to, fov, high } of shots) {
    const r = await page.evaluate(([f, t, v, high]) => window.look(f, t, v, { high }), [from, to, fov, high])
    console.log(name, JSON.stringify(r)); await page.waitForTimeout(300); await page.evaluate(() => { const d = document.getElementById('note') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'note' })); d.textContent = 'Preview from the plan. Walls, rock, stairs and temples are plain stand-ins.'; d.style.cssText = 'position:fixed;left:0;right:0;bottom:0;padding:9px 14px;background:rgba(43,30,26,.82);color:#fff4dc;font:600 13px/1.35 Avenir Next,Helvetica,sans-serif' }); await page.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 90 })
  }
  await close()
} finally { srv.kill() }
console.log('errors', bad); process.exit(bad ? 1 : 0)
