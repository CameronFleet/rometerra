// The bigger map with streaming on or off: how long the frame is when he is moved far at once, and whether pacing about
// makes the same squares again. ROME_MAP=2 STREAM=1|0 (through heavy.sh)
import { open, wait, done, pct } from './lib.js'
const stream = process.env.STREAM === '1', g = await open({ stream, extra: '&map=2' }), { page } = g
if (stream) await page.evaluate(() => __stream.done)
await wait(5000)
const PLACES = [[0, 15], [-112, -537], [256, 550], [375, -600], [450, 412], [-188, 525], [188, -75], [700, -150], [-525, 250], [875, 500], [-300, -700], [574, -765]]
const jumps = []
for (let i = 0; i < 24; i++) {
  const [x, z] = PLACES[(i * 5) % PLACES.length]
  jumps.push(await page.evaluate(async ([x, z]) => {
    const { nearest } = await import('/world.js')
    __f.iv = []; __f.js = []
    Object.assign(__t.p, nearest({ x, z }))
    await new Promise((r) => setTimeout(r, 2500))
    return { js: Math.round(Math.max(...__f.js)), gap: Math.round(Math.max(...__f.iv)), over: __f.iv.filter((v) => v > 50).length }
  }, [x, z]))
}
const l = (k) => jumps.map((q) => q[k])
console.log(stream ? 'ON' : 'OFF', '24 jumps: the longest frame of each, ms: median', pct(l('gap'), 0.5), 'most', Math.max(...l('gap')), '; in the game\'s own code median', pct(l('js'), 0.5), 'most', Math.max(...l('js')), '; frames over 50 in all', l('over').reduce((a, b) => a + b))
if (stream) for (const [x, z, reach] of [[0, 15, 30], [0, 15, 75], [188, -75, 75], [384, 0, 75], [-256, 256, 150]]) {
  const r = await page.evaluate(async ([x, z, reach]) => {
    Object.assign(__t.p, { x, z }); await new Promise((r) => setTimeout(r, 6000))
    const s0 = __stream.state(); let laid = 0; const seen = new Set()
    const t0 = performance.now()
    await new Promise((ok) => { const f = () => { const t = (performance.now() - t0) / 1000; __t.p.x = x + reach * Math.sin((t * 12.6) / reach); t < 40 ? requestAnimationFrame(f) : ok() }; requestAnimationFrame(f) })
    const s1 = __stream.state()
    return { detailMade: s1.made - s0.made, buildingsFetched: s1.fetched - s0.fetched, laid: s1.laidMade - s0.laidMade, again: s1.laidAgain - s0.laidAgain, laidMB: s1.laidMB }
  }, [x, z, reach])
  console.log('pacing 40 s,', 2 * reach, 'm there and back at', x, z, JSON.stringify(r))
}
console.log('walkers drawn now', await page.evaluate(() => __t.view.crowdDrawn)); console.log('ERR', g.errors.slice(0, 4)); await g.close(); done()
