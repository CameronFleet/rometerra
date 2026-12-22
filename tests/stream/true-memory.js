// What a player's page really holds: the game with no inspector (bare.js), standing still and after each crossing of a
// sprint. Prints page, graphics and each process's own lifetime peak, in MB. Run it through heavy.sh.
//   GAME=/folder/of/the/game (default: this one)  QUERY='&stream=1'  LEGS=6  PACE=34  ROUTE='[[-90,-430],[0,12],[360,330]]'
//   CHECK=1 only runs the known check first: a bare page that fetches and drops files (about 59 MB, 439 with Playwright)
process.env.BARE = '1'
if (process.env.CHECK) await import('./inspector.js') // (ends the run)
const { execFileSync } = await import('node:child_process'), { appendFileSync } = await import('node:fs')
const { open, wait, done, frames, reset } = await import('./lib.js')
const { GAME, QUERY = '', LEGS = '6', PACE = '34', OUT } = process.env
const ROUTE = JSON.parse(process.env.ROUTE || '[[-90,-430],[-20,-200],[0,12],[150,-60],[330,60],[360,330]]')
const g = await open({ extra: QUERY, at: { x: ROUTE[0][0], z: ROUTE[0][1] } }), { page } = g
const busy = () => execFileSync('sysctl', ['-n', 'vm.loadavg'], { encoding: 'utf8' }).trim()
const peak = () => g.own.map(({ kind, pid }) => kind + ' ' + (execFileSync('footprint', ['-p', String(pid)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).match(/phys_footprint_peak: *(.*)/) || [])[1]).join(', ')
const out = { game: GAME || 'stream', query: QUERY, when: new Date().toISOString(), loaded: g.loaded, load: busy(), rows: [] }
const say = async (name, f) => {
  await wait(+(process.env.QUIET || 7) * 1000) // (no way to ask for a collection here: a quiet spell instead)
  const r = await g.read()
  out.rows.push({ name, ...r.mem, buffers: r.gl.buffers, bufferMB: r.gl.bufferMB, vaos: r.vaos, arrays: r.arrays, frames: f, stream: r.stream })
  console.log(name.padEnd(14), 'page', r.mem.page, ' gpu', r.mem.gpu, ' arrays', r.arrays, ' buffers', r.gl.buffers, r.gl.bufferMB, 'MB  vertex-array objects', r.vaos, f ? ' frames ' + JSON.stringify(f) : '', g.errors.slice(0, 2).join(' | '))
}
console.log(out.game, QUERY, 'loaded', g.loaded, 'ms, machine load', out.load)
await page.evaluate(() => window.__stream?.done)
await say('standing still')
const total = await page.evaluate(async (stops) => {
  const { route, nearest, walkable } = await import('/world.js'), { smooth } = await import('/movement.js'), pts = []
  for (let i = 0; i + 1 < stops.length; i++) {
    const a = nearest({ x: stops[i][0], z: stops[i][1] }), b = nearest({ x: stops[i + 1][0], z: stops[i + 1][1] })
    pts.push({ x: a.x, z: a.z }, ...smooth(a, route(a, b), walkable))
  }
  let s = 0
  window.__line = pts.map((q, i) => ((s += i ? Math.hypot(q.x - pts[i - 1].x, q.z - pts[i - 1].z) : 0), { x: q.x, z: q.z, s }))
  return s
}, ROUTE)
for (let leg = 0; leg < +LEGS; leg++) {
  await reset(page)
  await page.evaluate(([back, pace]) => new Promise((ok) => {
    const line = __line, total = line.at(-1).s, t0 = performance.now()
    let yaw = null
    const step = () => {
      const s = Math.min(total, ((performance.now() - t0) / 1000) * pace), at = back ? total - s : s
      const i = Math.max(1, line.findIndex((q) => q.s >= at)), b = line[i], a = line[i - 1], k = (at - a.s) / (b.s - a.s || 1)
      __t.p.x = a.x + (b.x - a.x) * k
      __t.p.z = a.z + (b.z - a.z) * k
      const want = Math.atan2(a.x - b.x, a.z - b.z) + (back ? Math.PI : 0)
      yaw = yaw === null ? want : yaw + Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw)) * 0.05
      __cam(yaw, 0.3, 25)
      s < total ? requestAnimationFrame(step) : ok()
    }
    requestAnimationFrame(step)
  }), [leg % 2 === 1, +PACE])
  await say('crossing ' + (leg + 1), await frames(page))
}
out.peak = peak()
out.long = await page.evaluate(() => window.__long || [])
console.log('metres a crossing', Math.round(total), ' lifetime peak:', out.peak, ' machine load', busy(), '\nlong frames', JSON.stringify(out.long.slice(-12)))
if (OUT) appendFileSync(OUT, JSON.stringify(out) + '\n')
await g.close(); done()
