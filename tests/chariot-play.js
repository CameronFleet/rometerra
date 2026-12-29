// The rough race in WebKit at phone size, driven by real touch events: node tests/chariot-play.js <outdir> [seconds] [wide]
// A thumb bot (chariot-bots.js) reads the race and moves a finger on the glass. Pictures at chosen moments; frames at the end.
import { once } from 'node:events'
import { mkdir } from 'node:fs/promises'
const out = process.argv[2], secs = +process.argv[3] || 60, wide = process.argv.includes('wide'), video = process.argv.includes('film'), bot = process.env.BOT || 'thumb', seed = process.env.SEED || 5
await mkdir(out, { recursive: true })
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
const browser = await webkit.launch(), size = wide ? { width: 1280, height: 760 } : { width: 393, height: 659 }
const context = await browser.newContext({ ...(wide ? {} : devices['iPhone 13']), viewport: size, deviceScaleFactor: video ? 1 : 2, ...(process.env.STILL ? { reducedMotion: 'reduce' } : {}), ...(video ? { recordVideo: { dir: out, size } } : {}) })
const page = await context.newPage(), t0 = Date.now()
let bad = 0
page.on('pageerror', (e) => (bad++, console.log('PAGE ERROR', e.message, (e.stack || '').split('\n')[1])))
page.on('console', (m) => m.type() === 'error' && console.log('console', m.text().slice(0, 300)))
await page.route('**/chariot-bots.js', async (r) => r.fulfill({ contentType: 'text/javascript', body: await (await import('node:fs/promises')).readFile(new URL('../src/racing/chariot-bots.js', import.meta.url), 'utf8') }))
try {
  await page.goto(`http://127.0.0.1:${server.address().port}/?map=2&race=rough&seed=${seed}${process.env.MORE || ""}${process.env.COLOUR ? '&colour=' + process.env.COLOUR : ''}`)
  await page.waitForFunction(() => window.__race?.mode === 'card', null, { timeout: 120000 })
  console.log('ready after', ((Date.now() - t0) / 1000).toFixed(1) + 's')
  await page.waitForTimeout(700)
  await page.screenshot({ path: out + '/0-card.jpg', type: 'jpeg', quality: 85 })
  await page.evaluate(async ([name, touch]) => {
    const bots = await import('./chariot-bots.js'), drive = bots[name](Math.random), el = document.querySelector('#race'), id = 7
    const w = innerWidth, h = innerHeight, base = [w * 0.62, h * 0.76]
    let down = false, was = 0
    const fire = (type, x, y) => el.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: true, bubbles: true, clientX: x, clientY: y }))
    const inv = (v) => (Math.abs(v) < 0.02 ? 0 : Math.sign(v) * (0.16 + 0.84 * Math.abs(v) ** 0.8)) * 46
    const move = () => {
      requestAnimationFrame(move)
      const R = window.__race
      if (R.mode !== 'run' || !R.race.going) return void (down && (fire('pointerup', ...base), (down = false)))
      let c = null; const n = Math.min(6, Math.max(1, Math.round((R.race.t - was) * 60))); was = R.race.t
      for (let i = 0; i < n; i++) c = drive(R.race, R.race.you)
      if (c.cut) document.querySelector('.knife').click()
      if (!touch) return void (R.auto ||= () => ({ lean: c.lean, pull: c.pull }))
      if (!down) fire('pointerdown', ...base), (down = true)
      fire('pointermove', base[0] + inv(c.lean), base[1] - inv(c.pull))
    }
    move()
  }, [bot, true])
  await page.click('#race .card button')
  if (process.env.GATE) for (const ms of [700, 2600, 1500]) await page.waitForTimeout(ms), await page.screenshot({ path: `${out}/gate${ms}.jpg`, type: 'jpeg', quality: 85 })
  const shots = (process.env.SHOTS || '3,9,18,19,20,21,34,40').split(',').map(Number)
  const begun = Date.now()
  for (const at of shots.filter((v) => v < secs)) {
    await page.waitForFunction((v) => window.__race.race.t >= v || window.__race.mode === 'done', at, { timeout: 120000 })
    if (!video) await page.screenshot({ path: `${out}/t${String(at).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 85 })
  }
  if (process.env.CRASH) for (const [name, test, after] of [['fell', "q.state === 'drag'", 600], ['drag', "q.state === 'drag'", 900], ['near', "q.goal != null && q.goal - q.s < 22", 0], ['mount', "q.state === 'mount'", 450], ['again', "q.spares > 0 && q.state === 'drive'", 1200], ['cut', "!!q.cut", 900]]) {
    await page.waitForFunction((k) => window.__race.mode === 'done' || new Function('q', 'return ' + k)(window.__race.race.you), test, { timeout: 60000 })
    await page.waitForTimeout(after)
    await page.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 85 })
  }
  await page.waitForFunction((v) => window.__race.race.t >= v || window.__race.mode === 'done', secs, { timeout: 150000 }).catch(() => console.log('STUCK'))
  await page.waitForTimeout(400)
  if (!video) await page.screenshot({ path: `${out}/end.jpg`, type: 'jpeg', quality: 85 })
  console.log(JSON.stringify(await page.evaluate(() => { const R = window.__race, t = [...R.times].sort((a, b) => a - b), q = R.race.you; return { mode: R.mode, last: R.last, t: +R.race.t.toFixed(1), place: q.place, wheel: q.wheel, state: q.state, s: Math.round(q.s), trust: +q.trust.toFixed(2), frames: t.length, mean: +(t.reduce((a, b) => a + b, 0) / t.length).toFixed(1), p50: t[t.length >> 1], p99: t[Math.floor(t.length * 0.99)], max: t.at(-1) } })), 'real', ((Date.now() - begun) / 1000).toFixed(0) + 's')
} finally { await context.close(); await browser.close(); server.close() }
process.exit(bad ? 1 : 0)
