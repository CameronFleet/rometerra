// Pictures of the same spots with streaming on or off, and what was laid. STREAM=1|0 QUERY='&map=2' OUT=folder (heavy.sh)
import { open, wait, done, frames, reset } from './lib.js'
const { OUT, STREAM = '0', QUERY = '&map=2' } = process.env, stream = STREAM === '1', tag = stream ? 'on' : 'off'
const SPOTS = [['forum', 0, 15, [0.4, 0.55, 45]], ['forum-low', -10, 40, [2.6, 0.25, 25]], ['colosseum', 250, 75, [1.2, 0.3, 70]], ['esquiline', 700, -150, [0.4, 0.5, 60]], ['aventine', -188, 525, [0.2, 0.7, 120]], ['subura', 190, -200, [3.6, 0.35, 40]], ['north', -112, -537, [0.1, 0.3, 45]], ['trastevere', -525, 250, [5, 0.45, 70]]]
const t0 = Date.now(), g = await open({ stream, extra: QUERY, begin: false }), { page } = g
await page.screenshot({ path: `${OUT}/title-${tag}.png` })
await page.tap('#begin')
await wait(300)
await page.screenshot({ path: `${OUT}/first-${tag}.png` })
console.log(tag, 'loaded', g.loaded, 'errors', g.errors.slice(0, 5))
if (stream) console.log('streaming ready', await page.evaluate(() => Promise.race([__stream.done.then(() => 'yes'), new Promise((r) => setTimeout(() => r('NO after 30 s'), 30000))])), Date.now() - t0, 'ms')
await page.addStyleTag({ content: 'body > *:not(#world):not(:has(#world)) { visibility: hidden !important }' })
await wait(4000)
if (await page.evaluate(() => !!document.querySelector('#questCard:not([hidden])'))) console.log('WARNING: a card is up')
for (const [n, x, z, cam] of SPOTS) {
  const at = await page.evaluate(async ([x, z, c]) => { const { nearest } = await import('/world.js'), q = nearest({ x, z }); window.__long = []; Object.assign(__t.p, { x: q.x, z: q.z }); __cam(...c); return [q.x, q.z] }, [x, z, cam])
  await wait(1200); const long = await page.evaluate(() => (window.__long || []).slice(0, 4).map((q) => [q.gap, q.js]))
  await wait(3500); await reset(page); await wait(1500)
  const f = await frames(page), s = await page.evaluate(() => window.__stream?.state())
  await page.screenshot({ path: `${OUT}/${n}-${tag}.png` })
  console.log(n, JSON.stringify(at), 'frame', f.med, f.p99, f.worst, 'draws', f.draws, 'ktris', f.ktris, 'jump long frames [gap, js]', JSON.stringify(long), s ? JSON.stringify({ laid: s.laid, laidMB: s.laidMB, instant: s.layInstant, step: s.layStepWorst, bare60: s.bare60, missing: s.missing, pages: s.pagesUsed, shelf: s.shelfMB, denied: s.denied }) : '')
}
console.log('end', JSON.stringify(await g.read()).slice(0, 700), 'ERR', g.errors.slice(0, 5)); await g.close(); done()
