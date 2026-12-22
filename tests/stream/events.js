// The second round: JOB=border | slow | flyover | hidden | lost. STREAM=1|0 as in journey.js.
import { appendFileSync } from 'node:fs'
import { open, wait, done, frames, reset } from './lib.js'
const { JOB = 'border', STREAM = '1', EXTRA = '', OUT = '/tmp/events.jsonl', SHOTS } = process.env
const stream = STREAM === '1'
const g = await open({ stream, extra: EXTRA + (process.env.ROME_MAP === '2' ? '&map=2' : '') + (JOB === 'slow' ? '&lag=400' : ''), routes: JOB === 'slow' ? (page) => page.route('**/stream-baked/near-*', async (r) => { await wait(800); await r.continue() }) : undefined })
const { page } = g, out = { job: JOB, stream, extra: EXTRA }
if (stream) await page.evaluate(() => __stream.done)
await wait(5000)
const settle = async () => { await page.requestGC(); await wait(1500); await page.requestGC(); await wait(1000); return g.mem() }
const shot = (n) => SHOTS && page.screenshot({ path: `${SHOTS}/${JOB}-${n}-${stream ? 'on' : 'off'}.png` })
const watch = () => page.evaluate(() => { window.__miss = []; clearInterval(window.__w); window.__w = setInterval(() => window.__stream && __miss.push(__stream.state().missing), 100) })
const missed = () => page.evaluate(() => __miss.length ? { min: Math.min(...__miss), under60: __miss.filter((m) => m < 60).length, of: __miss.length } : null)
// Moves him along (x, z) of a function of seconds.
const move = (code, secs) => page.evaluate(([code, secs]) => new Promise((ok) => {
  const at = new Function('t', 'return ' + code), t0 = performance.now()
  const step = () => { const t = (performance.now() - t0) / 1000, [x, z] = at(t); __cam(Math.atan2(__t.p.x - x, __t.p.z - z) || 0, 0.3, 25); __t.p.x = x; __t.p.z = z; t < secs ? requestAnimationFrame(step) : ok() }
  requestAnimationFrame(step)
}), [code, secs])
out.mem = [await settle()]
if (JOB === 'border') {
  // Along the line between two columns of squares (x = 288), 14 m either side of it, at 19 m/s.
  await page.evaluate(() => Object.assign(__t.p, { x: 288, z: -300 })); await wait(4000)
  const a = (await g.read()).stream; await watch(); await reset(page)
  await move('[288 + 14 * Math.sin(t * 1.2), -300 + t * 9]', 60)
  const b = (await g.read()).stream
  out.made = b?.made - a?.made; out.dropped = b?.dropped - a?.dropped
} else if (JOB === 'slow') {
  await page.evaluate(() => Object.assign(__t.p, { x: -90, z: -430 })); await wait(9000)
  await watch(); await reset(page)
  await move('[-90 + t * 8, -430 + t * 16]', 45)
} else if (JOB === 'flyover') {
  await watch(); out.flights = []
  for (const i of [0, 1]) {
    await reset(page)
    const n = await page.evaluate((i) => { const f = __t.film; (f.play || f.start || f.show)?.call(f, i); return Object.keys(f) }, i)
    out.api = n
    await wait(9000)
    out.flights.push(await frames(page)); await shot('film' + i)
    await page.locator('#film:not([hidden]) button').first().tap({ timeout: 1500 }).catch(() => {})
    await wait(1500)
  }
  await page.evaluate(async () => { const { elevation } = await import('/geography.js'), { walkable } = await import('/world.js'); let best = [0, 0, -1]; for (let x = -700; x < 900; x += 6) for (let z = -800; z < 700; z += 6) if (walkable(x, z) && elevation(x, z) > best[2]) best = [x, z, elevation(x, z)]; Object.assign(__t.p, { x: best[0], z: best[1] }) })
  await wait(5000); await reset(page)
  for (let k = 0; k < 16; k++) { await page.evaluate((k) => __cam(k * 0.4, 0.3, 144), k); await wait(700); if (k === 6) await shot('hill') }
} else if (JOB === 'hidden') {
  // Headless pages are never really hidden: the frames are held back and the page told so. iOS itself is not tested by this.
  await reset(page); await shot('before')
  await page.evaluate(async () => {
    const R = window.requestAnimationFrame, held = []
    window.requestAnimationFrame = (f) => held.push(f)
    let hidden = true
    Object.defineProperty(document, 'hidden', { get: () => hidden, configurable: true }); Object.defineProperty(document, 'visibilityState', { get: () => (hidden ? 'hidden' : 'visible'), configurable: true })
    document.dispatchEvent(new Event('visibilitychange')); await new Promise((r) => setTimeout(r, 20000))
    Object.assign(__t.p, { x: 360, z: 330 }) // (he may be somewhere else when it comes back)
    hidden = false; window.requestAnimationFrame = R; document.dispatchEvent(new Event('visibilitychange')); held.forEach((f) => R(f))
  })
  await wait(6000); await shot('after')
} else if (JOB === 'lost') {
  await shot('before'); await reset(page)
  out.back = await page.evaluate(async () => {
    const gl = __t.view.renderer.getContext(), e = gl.getExtension('WEBGL_lose_context')
    if (!e) return 'no WEBGL_lose_context'
    e.loseContext(); await new Promise((r) => setTimeout(r, 2500))
    const lost = gl.isContextLost(); e.restoreContext()
    const t = performance.now(), n = __f.iv.length
    while (performance.now() - t < 20000) { await new Promise((r) => setTimeout(r, 50)); if (!gl.isContextLost() && __f.iv.length > n + 3 && (!window.__stream || (__stream.state().stage === 'ready' && __stream.state().bare60 === 0 && __stream.state().queue === 0))) break }
    return { lost, ms: Math.round(performance.now() - t), error: gl.getError() }
  })
  await wait(4000); await shot('after')
}
out.frames = await frames(page)
out.missing = await missed().catch(() => null)
out.long = await page.evaluate(() => window.__long || [])
out.mem.push(await settle()); out.end = await g.read(); out.errors = g.errors.slice(0, 6)
appendFileSync(OUT, JSON.stringify(out) + '\n')
console.log(JOB, stream ? 'ON' : 'OFF', JSON.stringify({ ...out, end: out.end.stream, long: out.long.slice(-10) }))
await g.close(); done()
