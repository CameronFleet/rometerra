// A film of the race at phone size, picture by picture on a clock of its own: node tests/chariot-film.js <out folder> <bot> <seed> <from-to,from-to> [name]
// The bot moves a finger on the glass with real pointer events. crash: seconds counted from the fall.
import { once } from 'node:events'
import { mkdir, readFile } from 'node:fs/promises'
const [out, bot, seed, cuts, name = bot] = process.argv.slice(2), FPS = 30
await mkdir(`${out}/${name}`, { recursive: true })
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'; process.env.PORT = '0'
const { webkit, devices } = await import('playwright'), server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
const browser = await webkit.launch(), page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
page.on('pageerror', (e) => console.log('PAGE ERROR', e.message))
await page.route('**/chariot-bots.js', async (r) => r.fulfill({ contentType: 'text/javascript', body: await readFile(new URL('../src/racing/chariot-bots.js', import.meta.url), 'utf8') }))
await page.addInitScript(() => {
  const real = window.requestAnimationFrame.bind(window); let queue = [], t = 0, own = false
  window.requestAnimationFrame = (f) => (own ? queue.push(f) : real(f))
  window.__own = () => { own = true; t = performance.now() }
  window.__tick = (ms) => { t += ms; const q = queue; queue = []; for (const f of q) f(t) }
})
await page.goto(`http://127.0.0.1:${server.address().port}/?map=2&race=rough&seed=${seed}`)
await page.waitForFunction(() => window.__race?.mode === 'card', null, { timeout: 120000 })
await page.waitForTimeout(500)
await page.evaluate(async (name) => {
  const bots = await import('./chariot-bots.js'), drive = bots[name](Math.random), el = document.querySelector('#race'), base = [innerWidth * 0.62, innerHeight * 0.76]
  let down = false, was = 0, c = null
  const fire = (type, x, y) => el.dispatchEvent(new PointerEvent(type, { pointerId: 7, pointerType: 'touch', isPrimary: true, bubbles: true, clientX: x, clientY: y })), inv = (v) => (Math.abs(v) < 0.02 ? 0 : Math.sign(v) * (0.16 + 0.84 * Math.abs(v) ** 0.8)) * 46
  window.__play = () => { const R = window.__race, r = R.race
    if (R.mode !== 'run' || !r.going) return void (down && (fire('pointerup', ...base), (down = false)))
    for (let n = Math.min(8, Math.max(1, Math.round((r.t - was) * 60))); n--; ) c = drive(r, r.you)
    was = r.t; if (c.cut) document.querySelector('.knife').click()
    if (!down) fire('pointerdown', ...base), (down = true)
    fire('pointermove', base[0] + inv(c.lean), base[1] - inv(c.pull)) }
  window.__own()
}, bot)
await page.waitForTimeout(300)
await page.click('#race .card button', { force: true, noWaitAfter: true })
const parts = cuts.split(',').map((q) => { const m = q.match(/^(end|fell)?(-?[\d.]+):(-?[\d.]+)$/); return { of: m[1] || '', a: +m[2], b: +m[3] } })
let shot = 0, i = 0, guard = 0
while (i < parts.length && guard++ < 9000) {
  const st = await page.evaluate((ms) => { window.__tick(ms); window.__play(); const r = window.__race.race; return { t: r.t, fell: r.you.fell?.t ?? null, left: (r.end - r.you.s) / Math.max(5, r.you.v), done: r.you.done, mode: window.__race.mode } }, 1000 / FPS)
  const p = parts[i], now = p.of === 'end' ? (st.done !== null ? st.t - st.done : -st.left) : p.of === 'fell' ? (st.fell === null ? -99 : st.t - st.fell) : st.t
  if (now >= p.b || (st.mode === 'done' && p.of !== 'end')) { i++; continue }
  if (now >= p.a) await page.screenshot({ path: `${out}/${name}/${String(shot++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 })
}
console.log(name, shot, 'pictures')
await browser.close(); server.close(); process.exit(0)
