// Races in the browser by drivers who have only the screen: node tests/chariot-drive.js <bot> <races> [seed] [out folder for pictures] (KEYS=1 on a laptop, SIDE=1 sideways)
// The pill is read from the page, the finger moves by real pointer events; the sand (where the band lies, where the wall is) is taken from
// the race, as an eye would. A clock of its own, 60 pictures a second, all of them drawn. One line a race, and the same seed on the bare rules beside it.
import { once } from 'node:events'
import { mkdir, readFile } from 'node:fs/promises'
import { run } from './chariot-sim.js'
import * as rules from '../src/racing/chariot-bots.js'
const [bot = 'read450', n = 3, seed = 11, out] = process.argv.slice(2)
if (out) await mkdir(out, { recursive: true })
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'; process.env.PORT = '0'
const { webkit, devices } = await import('playwright'), server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
const side = process.env.SIDE, browser = await webkit.launch(), page = await browser.newPage({ ...devices['iPhone 13'], viewport: side ? { width: 750, height: 340 } : { width: 393, height: 659 }, deviceScaleFactor: process.env.FILM ? 2 : 1 })
let bad = 0
page.on('pageerror', (e) => (bad++, console.log('PAGE ERROR', e.message, (e.stack || '').split('\n')[1])))
page.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log('console', m.text().slice(0, 200)))
await page.route('**/chariot-bots.js', async (r) => r.fulfill({ contentType: 'text/javascript', body: await readFile(new URL('../src/racing/chariot-bots.js', import.meta.url), 'utf8') }))
await page.addInitScript(() => {
  const real = window.requestAnimationFrame.bind(window); let queue = [], t = 0, own = false
  window.requestAnimationFrame = (f) => (own ? queue.push(f) : real(f))
  window.__own = () => { own = true; t = performance.now() }
  window.__tick = (ms) => { t += ms; const q = queue; queue = []; for (const f of q) f(t) }
  window.__real = real
})
const all = []; let window_done = 0
for (let i = 0; i < +n; i++) {
  await page.goto(`http://127.0.0.1:${server.address().port}/?map=2&race=rough&seed=${+seed + i * 13 - 7}`)
  await page.waitForFunction(() => window.__race?.mode === 'card', null, { timeout: 120000 }); await page.waitForTimeout(300)
  await page.evaluate(async (name) => {
    const bots = await import('./chariot-bots.js'), ui = document.querySelector('#race'), pill = ui.querySelector('.hint'), word = ui.querySelector('.word'), base = [innerWidth * 0.62, innerHeight * 0.72]
    const see = () => (pill.hidden ? null : { say: /gently|Lean/.test(pill.textContent) ? 'lean' : pill.querySelector('span').textContent, way: pill.className.split(' ')[1] || '' })
    const [, late, wrong] = { read250: [0, 250, 0.04], read450: [0, 450, 0.08] }[name] || [], drive = late ? bots.reader(late, wrong, see)(Math.random) : bots[name](Math.random)
    let down = false, was = 0, c = null, key = '', at = 0
    const log = (window.__log = { pills: [], words: [], both: 0, trace: [], near: 0, place: [] })
    const fire = (type, x, y) => ui.dispatchEvent(new PointerEvent(type, { pointerId: 7, pointerType: 'touch', isPrimary: true, bubbles: true, clientX: x, clientY: y })), inv = (v) => (Math.abs(v) < 0.02 ? 0 : Math.sign(v) * (0.16 + 0.84 * Math.abs(v) ** 0.8)) * 46
    window.__play = () => { const R = window.__race, r = R.race, q = r.you
      if (R.mode !== 'run' || !r.going || q.done !== null) return void (down && (fire('pointerup', ...base), (down = false)))
      const k = pill.hidden ? '' : pill.textContent, w = word.className.includes('on') ? word.textContent : ''
      if (k !== key) { if (key) log.pills.push([key, +(r.t - at).toFixed(2), +at.toFixed(1)]); key = k; at = r.t }
      if (k && w) log.both++
      if (w && log.words.at(-1) !== w) log.words.push(w)
      if (q.done === null && r.end - q.s < 110) log.near ||= +(r.teams.some((o) => o !== q && Math.abs(o.s - q.s) < 13))
      for (let n = Math.min(8, Math.max(1, Math.round((r.t - was) * 60))); n--; ) c = drive(r, q)
      was = r.t; if (c.cut) document.querySelector('.knife').click()
      if (c.on === false || name === 'still') { if (down) fire('pointerup', ...base), (down = false); return }
      if (!down) fire('pointerdown', ...base), (down = true)
      fire('pointermove', base[0] + inv(c.lean), base[1] - inv(c.pull)) }
    window.__own()
  }, bot)
  await page.click('#race .card button', { force: true, noWaitAfter: true })
  let st, shot = 0
  if (process.env.FILM && out) { // every second picture of the clock, 30 a second
    for (let k = 0; k < 2600; k++) {
      const m = await page.evaluate(() => { for (let j = 0; j < 2; j++) window.__tick(1000 / 60), window.__play(); return window.__race.mode })
      await page.screenshot({ path: `${out}/f${String(k).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 88 })
      if (m === 'done' && (window_done += 1) > 75) break
    }
  }
  do {
    st = await page.evaluate(() => new Promise((done) => { let k = 0; const go = () => { for (let j = 0; j < 4; j++) { window.__tick(1000 / 60); window.__play() } if (++k > 14 || ['done', 'off'].includes(window.__race.mode)) { const r = window.__race.race; done({ mode: window.__race.mode, t: r.t }) } else window.__real(go) }; go() }))
    if (out && i === 0 && shot < 90) await page.screenshot({ path: `${out}/${String(shot++).padStart(2, '0')}_${st.t.toFixed(1)}.jpg`, type: 'jpeg', quality: 80 })
  } while (st.mode !== 'done' && st.mode !== 'off')
  if (st.mode === 'off') { console.log('FAULT: the race ended itself, seed', +seed + i * 13); bad++; continue }
  if (!process.env.FILM) for (let k = 0; k < 20; k++) await page.evaluate(() => window.__tick(16))
  if (out) await page.screenshot({ path: `${out}/card${i}.jpg`, type: 'jpeg', quality: 85 })
  const r = await page.evaluate(() => { const r = window.__race.race, q = r.you, L = window.__log; return { ...window.__race.last, seed: r.seed, gap: q.place > 1 ? +(q.gapTo || 0).toFixed(1) : 0, spares: q.spares || 0, near: L.near, both: L.both, pills: L.pills, words: L.words, card: document.querySelector('#race .card').innerText.replace(/\n+/g, ' / ') } })
  const twin = rules[bot] && run(r.seed, rules[bot], { you: 'white' })
  all.push({ ...r, twin }); console.log(bot, 'seed', r.seed, 'place', r.place, 'time', r.time?.toFixed(1), 'behind', r.gap, 'fight', r.near, 'crash', r.spares, 'pills', r.pills.length, 'under 0.9 s:', r.pills.filter((p) => p[1] < 0.9).map((p) => p[0] + ' ' + p[1]).join('; ') || '-', 'both', r.both, '| rules', twin?.place, twin?.time?.toFixed(1))
  if (process.env.TELL) console.log(' ', r.pills.map((p) => p[2] + ' ' + p[0] + ' ' + p[1]).join(' | '), '\n  WORDS', r.words.join(' | '), '\n  CARD', r.card)
}
await browser.close(); server.close(); process.exit(bad ? 1 : 0)
