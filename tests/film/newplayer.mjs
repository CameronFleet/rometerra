// node tests/film/newplayer.mjs <built folder> <out> [phone|laptop] [parts, as 1,3]: what a new player's line, map and fingers do (26 Dec 2026).
// Everything is done by tap, click or key. One line a check, OK or FAULT with what was seen, and a picture; the last line: END: n OK, n FAULT.
//   1 the Post, the map opened in three ways   2 after the Post, two loaves in the bag   3 reload in the middle of a story
//   4 Titus beside the Cutpurse                5 untracked, The Feud picked from the list, reload
// It ends by itself after 4 minutes at most; a part it did not get through is a FAULT that says so. SEEDS=1: only the saves, no browser.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { mkdirSync, readdirSync } from 'node:fs'
import { join, resolve, extname } from 'node:path'
import { pathToFileURL } from 'node:url'
const born = Date.now(), MOST = 225e3
const [dir, out, device = 'phone', only = '1,2,3,4,5'] = process.argv.slice(2), phone = device === 'phone', parts = only.split(',').map(Number)
if (!out || !['phone', 'laptop'].includes(device)) throw Error('newplayer.mjs <built folder> <out> [phone|laptop] [parts]')
mkdirSync(out, { recursive: true })
let good = 0, bad = 0
let ended = false
const check = (part, what, ok, seen, last) => { if (ended && !last) return; ok ? good++ : bad++; console.log((ok ? 'OK    ' : 'FAULT ') + device + ' ' + part + ' ' + what + ': ' + (typeof seen === 'string' ? seen : JSON.stringify(seen))) }
const note = (part, text) => console.log('note  ' + device + ' ' + part + ' ' + text)

// ---- The saves, made by the built game's own rules ----
const b = join(resolve(dir), 'b', readdirSync(join(dir, 'b'))[0]), load = (f) => import(pathToFileURL(join(b, f)))
const game = await load('game.js'), { saveFile } = await load('mapsave.js'), { newJourney } = await load('tutorial.js'), { sites, nearest, nodes } = await load('world.js')
const { offered } = await load('journal.js'), { rows, said } = await load('stories/line.js'), engine = await load('stories/engine.js')
const specs = engine.registerStories(await (await load('stories/old.js')).playable((await load('stories/switch.js')).on)), source = { key: 'tab', raw: null }
const post = specs.find((q) => q.id === 'post'), thief = post.street.people.thief.stays(0), felix = post.street.people.felix.stays(0), titus = sites.titus
const far = (a, c) => Math.hypot(a.x - c.x, a.z - c.z)
// The Post, played by the engine's rules up to this step (none: to its end).
function played(until, at) {
  const s = newJourney()
  if (!engine.follow(s, 'post', source)) throw Error('the Post did not begin')
  for (let a, n = 0; (a = engine.current(s, 'post')) && a.id !== until; ) {
    if (n++ > 60) throw Error('no end to the Post')
    const r = engine.act(s, 'post', a.id, s.receipts.stories.slots.post.token, { worked: true, ...(a.id === 'snatch' && { status: 'won', phase: 1, dodged: true, checkpoint: { post: { hurt: true, ate: false } } }), ...(a.options && { choice: a.options[0].id ?? a.options[0] }) })
    if (!r.ok) throw Error('no way past ' + a.id)
  }
  if (!until) delete s.intro
  const q = nearest(at)
  return Object.assign(s, { x: q.x, z: q.z })
}
const seeds = {
  start: played('door', post.street.start),
  thief: played('snatch', { x: titus.x + 1.8, z: titus.z - 0.6 }), // Titus between him and the Cutpurse
  felix: played('aisle', { x: titus.x + 1.8, z: titus.z + 1 }),
  after: played('', { x: 4, z: 14 }),
}
const NAME = post.name, next = offered(seeds.after, undefined, rows(seeds.after, specs)), feud = specs.find((q) => q.id === 'feud'), contract = game.task(seeds.after)[1]
// Words that belong to something he doesn't follow.
const others = [contract, 'Next story', 'No quest tracked', ...specs.map((q) => q.name).filter((n) => n !== NAME)]
const foreign = (text) => (/contract|notice board/i.test(text) ? 'the contract' : others.find((n) => text.includes(n)))
if (process.env.SEEDS) {
  for (const [k, s] of Object.entries(seeds)) console.log(k, 'at', s.x, s.z, 'step', engine.current(s, 'post')?.id, 'said', JSON.stringify(said(s, specs)), 'bread', s.bag.bread, 'contract', s.contract, 'intro', s.intro, 'Titus', far(s, titus).toFixed(1), 'Cutpurse', far(s, thief).toFixed(1), 'Felix', far(s, felix).toFixed(1), 'save', JSON.stringify(saveFile(s)).length)
  const by = (s) => nodes.filter((n) => n.id && ['talk', 'voice', 'trade'].includes(n.type)).sort((a, c) => far(s, a) - far(s, c)).slice(0, 3).map((n) => n.id + ' ' + far(s, n).toFixed(1))
  console.log('next', JSON.stringify(next), 'feud', JSON.stringify(rows(seeds.after, specs).find((r) => r.id === 'st-feud')), 'nearest people', by(seeds.felix), 'not his:', others.join(' | '))
  process.exit()
}

// ---- Server and browser ----
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' }
const server = createServer(async (q, r) => {
  const path = decodeURIComponent(q.url.split('?')[0]), file = path.endsWith('/') ? path + 'index.html' : path
  try { const body = await readFile(join(resolve(dir), file)); r.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' }); r.end(body) } catch { r.writeHead(404); r.end() }
})
await new Promise((f) => server.listen(0, '127.0.0.1', f))
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit } = await import('playwright')
let browser = null, page = null, doing = parts[0]
const through = new Set()
async function end(why) {
  if (ended) return
  ended = true
  if (why) for (const n of parts) if (!through.has(n)) check(n, n === doing ? 'not finished' : 'not begun', false, why, true)
  setTimeout(() => (console.log('END: ' + good + ' OK, ' + bad + ' FAULT'), process.exit(bad ? 1 : 0)), 8000).unref() // (a browser that won't close)
  await browser?.close().catch(() => {})
  server.closeAllConnections?.()
  server.close()
  console.log('END: ' + good + ' OK, ' + bad + ' FAULT')
  process.exit(bad ? 1 : 0)
}
setTimeout(() => end('out of time after ' + Math.round((Date.now() - born) / 1000) + ' s'), MOST - (Date.now() - born))
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => end('stopped from outside'))
browser = await webkit.launch()

// In the page from before its first frame: every change of what he can read, with its time, and the way as the big map draws it.
function watch() {
  const N = (window.__np = { rows: [], way: [] }), $ = (q) => document.querySelector(q), P = CanvasRenderingContext2D.prototype
  const vis = (e) => { if (!e || !e.getClientRects().length) return null; const c = getComputedStyle(e); return c.visibility === 'hidden' || +c.opacity < 0.1 ? null : e }
  const words = (e) => (vis(e) ? e.textContent.replace(/\s+/g, ' ').trim().slice(0, 160) : '')
  N.vis = vis
  N.look = () => {
    const title = $('#welcome'), city = vis($('#city')), pin = city?.pins?.find((q) => q.e?.key === 'goal')
    return {
      title: words(title?.querySelector('.arrival')),
      line: title || !vis($('#trail')) ? '' : [...($('#quest')?.children || [])].filter((e) => e.id !== 'range').map((e) => words(e)).filter(Boolean).join(' / '),
      arrow: !title && !!vis($('#bearing')),
      notice: title ? '' : [words($('#notice')), words($('#dispatch')), words($('#labels'))].filter(Boolean).join(' / '),
      map: city ? 'open' : '', pin: pin ? (pin.e.name || '?') + ' @' + Math.round(pin.e.x) + ',' + Math.round(pin.e.z) : '',
      card: words($('#destination')).replace(/\d[\d,.]* ?k?m\b/g, 'm'),
    }
  }
  let last = ''
  const tick = () => {
    requestAnimationFrame(tick)
    try { const now = N.look(), k = JSON.stringify(now); if (k !== last && N.rows.length < 400) (last = k), N.rows.push({ t: Math.round(performance.now()), ...now }) } catch (e) { N.wrong = String(e) }
  }
  requestAnimationFrame(tick)
  const wrap = (name, first) => { const was = P[name]; P[name] = function (...a) { if (this.canvas.id === 'city') first(this, a); return was.apply(this, a) } }
  let pts = []
  wrap('fillRect', (c) => c.fillStyle === '#dccf9a' && (N.way = [])) // (atlas-view.js: each picture begins with the ground)
  wrap('beginPath', () => (pts = []))
  wrap('moveTo', (c, a) => pts.push(a))
  wrap('lineTo', (c, a) => pts.push(a))
  wrap('stroke', (c) => c.strokeStyle === '#a3200f' && pts.length > 1 && N.way.push(...pts))
}
const wait = (ms) => page.waitForTimeout(ms), look = () => page.evaluate(() => __np.look())
const until = (f, arg, timeout = 12000) => page.waitForFunction(f, arg, { timeout, polling: 100 }).then(() => true, () => false)
const shot = (name) => page.screenshot({ path: join(out, device + '-' + name + '.jpg'), type: 'jpeg', quality: 82, scale: 'css' })
const tap = (x, y) => (phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y))
const kept = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}'), game.saveKey)
// A finger on the middle of the first of these that can be seen; false if there is none, or if something else lies over it.
async function press(q) {
  const at = await page.evaluate((q) => { for (const e of document.querySelectorAll(q)) { if (!__np.vis(e)) continue; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, top = document.elementFromPoint(x, y); if (top && (e.contains(top) || top.contains(e) && top !== document.body)) return [x, y] } return null }, q)
  if (at) await tap(...at)
  return !!at
}
const must = async (q) => { if (!(await press(q))) throw Error('cannot press ' + q) }
async function begin(quick) {
  await page.locator('#begin').waitFor({ timeout: 90000 })
  await wait(quick ? 300 : 1200)
  await page.locator('#begin').click()
  await page.waitForSelector('#welcome', { state: 'detached', timeout: 60000 })
}
async function open(seed) {
  const c = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 800 }, isMobile: phone, hasTouch: phone, serviceWorkers: 'block' })
  page = await c.newPage()
  page.on('pageerror', (e) => note(doing, 'error in the page: ' + String(e).slice(0, 200)))
  await page.addInitScript(([k, v]) => { if (!sessionStorage.seeded) localStorage.setItem(k, v), (sessionStorage.seeded = '1') }, [game.saveKey, JSON.stringify(saveFile(seed))])
  await page.addInitScript(watch)
  await page.goto('http://127.0.0.1:' + server.address().port + '/?hour=11&map=2', { waitUntil: 'domcontentloaded' })
  await begin()
}
const running = () => until(() => !!globalThis.__story?.().step, null, 30000).then((ok) => { if (!ok) throw Error('the story did not come up') })
const mapShut = async () => { if (await page.evaluate(() => document.querySelector('#veil').hidden)) return; if (!(await press('#veil:not([hidden]) .close'))) await page.keyboard.press('Escape'); await until(() => document.querySelector('#veil').hidden, null, 3000) }
const mapOpen = () => until(() => __np.look().map && document.querySelector('#city').mapView, null, 8000)
// What of the map can be seen: card, pin, himself and the way, in pixels of the screen.
const mapSeen = () => page.evaluate(() => {
  const el = document.querySelector('#city'), r = el.getBoundingClientRect(), k = r.width / el.width, card = __np.vis(document.querySelector('#destination')), c = card?.getBoundingClientRect(), pin = el.pins?.find((q) => q.e?.key === 'goal')
  const ys = __np.way.map((q) => r.y + q[1] * k), on = __np.way.filter((q) => q[0] * k > 0 && q[0] * k < r.width && q[1] * k > 0 && q[1] * k < r.height).length
  return { name: card?.querySelector('strong')?.textContent || '', step: card?.querySelector('p')?.textContent || '', text: card?.textContent || '', top: c ? Math.round(c.top) : null,
    pin: pin ? [Math.round(r.x + pin.x * k), Math.round(r.y + pin.tip * k)] : null, inside: !!pin && pin.x > 0 && pin.x < el.width && pin.y > 0 && pin.y < el.height,
    way: ys.length, on, low: ys.length ? Math.round(Math.max(...ys)) : null }
})
async function part(n, seed, f) {
  if (!parts.includes(n) || ended) return
  doing = n
  try { if (seed) await open(seed); await f() } catch (e) { if (ended) return; check(n, 'broke off', false, String(e).split('\n')[0].slice(0, 220)); await shot(n + '-broke-off').catch(() => {}) }
  through.add(n)
}
const leave = async () => { await page?.context().close().catch(() => {}); page = null }

// ---- 1: the map in the Post ----
await part(1, seeds.start, async () => {
  await running()
  await wait(2500)
  const ways = [['small map', () => must('#expand')], ['line', () => must('#questNow')], phone ? ['arrow', () => must('#bearing')] : ['key M', () => page.keyboard.press('m')]]
  for (const [i, [way, go]] of ways.entries()) {
    const line = (await look()).line
    await go()
    if (!(await mapOpen())) { check(1, 'map by ' + way, false, 'the map did not open'); await shot('1-' + (i + 1) + '-no-map'); await mapShut(); continue }
    await until(() => __np.way.length > 1 && __np.vis(document.querySelector('#destination')), null, 6000)
    await wait(1200)
    const q = await mapSeen()
    await shot('1-' + (i + 1) + '-map')
    check(1, 'map by ' + way + ', the card is the story’s', q.name === NAME && !!q.step && line.includes(q.step) && !foreign(q.text), q.text ? 'card: ' + q.name + ' / ' + q.step + '; line: ' + line : 'no card; line: ' + line)
    check(1, 'map by ' + way + ', pin and way above the card', q.top != null && q.inside && q.pin[1] < q.top && q.way > 1 && q.on === q.way && q.low < q.top, 'card from y ' + q.top + ', pin at ' + q.pin + ', way ' + q.way + ' points, ' + q.on + ' in the picture, lowest y ' + q.low)
    if (q.text) {
      await must('#destination .mcX')
      const came = await until(() => __np.vis(document.querySelector('#destination')), null, 300).then(() => until(() => !__np.vis(document.querySelector('#destination')), null, 1500))
      const back = came && (await until(() => __np.vis(document.querySelector('#destination')), null, 4000))
      check(1, 'map by ' + way + ', closed it stays closed', came && !back, !came ? 'the card did not close' : back ? 'it came back by itself: ' + (await look()).card : 'gone for 4 s; the next way must bring it back')
      if (back || !came) await shot('1-' + (i + 1) + '-card-back')
    }
    await mapShut()
    await wait(500)
  }
})
await leave()

// ---- 4: Titus beside the Cutpurse; then Titus with the goal far away ----
const site = { t: { x: titus.x, z: titus.z }, c: thief }
const panel = () => page.evaluate(() => { const v = document.querySelector('#veil'); return v.hidden ? '' : v.querySelector('section').dataset.page + ': ' + v.querySelector('section').innerText.replace(/\s+/g, ' ').slice(0, 90) })
const where = () => page.evaluate(({ t, c }) => { const m = __arena.me(), d = (q) => +Math.hypot(m.x - q.x, m.z - q.z).toFixed(1); return { titus: d(t), cutpurse: d(c), fight: !!__story().fight } }, site)
// On the screen: Titus's middle, and bare ground beside him, clear of his body, of the Cutpurse and of the buttons.
const spots = () => page.evaluate(({ t, c }) => {
  const at = (q) => __arenaScreen(q.x, q.z), T = at(t), C = at(c), one = at({ x: t.x + 1, z: t.z }), two = at({ x: t.x, z: t.z + 1 })
  if (!T || !one || !two) return null
  const m = Math.max(Math.hypot(one[0] - T[0], one[1] - T[1]), Math.hypot(two[0] - T[0], two[1] - T[1])), free = (x, y) => document.elementFromPoint(x, y)?.id === 'world'
  const off = (x, y, F, side, up) => !F || Math.abs(x - F[0]) > side || y < F[1] - up || y > F[1] + side
  let best = null
  for (const r of [1.4, 1.8, 2.2, 2.6]) for (let i = 0; i < 16 && !best; i++) {
    const q = at({ x: t.x + r * Math.cos(i * Math.PI / 8), z: t.z + r * Math.sin(i * Math.PI / 8) })
    if (q && free(...q) && off(...q, T, 0.45 * m + 6, 2 * m) && off(...q, C, 0.45 * m + 38, 2 * m + 38)) best = [...q.map(Math.round), r]
  }
  const body = [Math.round(T[0]), Math.round(T[1] - 0.8 * m)]
  return { body, free: free(...body), ground: best, metre: Math.round(m) }
}, site)
const titusTap = async (name, what) => {
  await page.evaluate(async () => { let was = ''; for (let n = 0, t = performance.now(); n < 12 && performance.now() - t < 4000; ) { await new Promise(requestAnimationFrame); const now = JSON.stringify(__arenaScreen(__arena.me().x, __arena.me().z).map(Math.round)); n = now === was ? n + 1 : 0; was = now } }) // (the lens stands still)
  const q = await spots()
  if (process.env.TITUS && q) q.body = process.env.TITUS.split(',').map(Number), q.free = true
  if (!q?.free) return check(4, what, false, 'Titus cannot be tapped: ' + JSON.stringify(q))
  await tap(...q.body)
  await until(() => !document.querySelector('#veil').hidden, null, 8000)
  await wait(700)
  const seen = await panel()
  await shot(name)
  check(4, what, seen.startsWith('titus:'), 'tapped ' + q.body + ', opened ' + (seen || 'nothing') + ', ' + JSON.stringify(await where()))
}
const pressE = async (name, what, right) => {
  const from = await where()
  await page.keyboard.press('e')
  await until(({ c, d }) => !document.querySelector('#veil').hidden || __story().fight || Math.hypot(__arena.me().x - c.x, __arena.me().z - c.z) < d, { c: thief, d: from.cutpurse - 2 }, 8000)
  await wait(500)
  const seen = await panel(), to = await where()
  await shot(name)
  check(4, what, right(seen, from, to), 'opened ' + (seen || 'nothing') + ', from ' + JSON.stringify(from) + ' to ' + JSON.stringify(to))
}
await part(4, seeds.thief, async () => {
  await running()
  await wait(2500)
  const q = await spots()
  if (!q?.ground) check(4, 'tap on the ground beside Titus', false, 'no bare ground found to tap: ' + JSON.stringify(q)), await shot('4-1-ground')
  else {
    const from = await where()
    await shot('4-1-before')
    await tap(q.ground[0], q.ground[1])
    await until(() => !document.querySelector('#veil').hidden, null, 4000)
    const seen = await panel(), to = await where()
    await shot('4-1-ground')
    check(4, 'tap on the ground beside Titus opens nothing', !seen && !to.fight, 'tapped ' + q.ground.slice(0, 2) + ', ' + q.ground[2] + ' m from him; opened ' + (seen || 'nothing') + ', from ' + JSON.stringify(from) + ' to ' + JSON.stringify(to))
    if (seen) await mapShut()
  }
  await titusTap('4-2-titus', 'a tap on Titus himself opens his page')
  await mapShut()
  await wait(400)
  if (!phone) await pressE('4-3-e', 'E with Titus close goes to the Cutpurse', (seen, a, z) => !seen && (z.fight || z.cutpurse < a.cutpurse - 1))
})
if (parts.includes(4)) await leave(), through.delete(4)
await part(4, seeds.felix, async () => {
  await running()
  await wait(2000)
  if (phone) await titusTap('4-4-titus-far', 'goal far away: a tap on Titus opens his page')
  else await pressE('4-4-e-far', 'goal far away: E opens Titus', (seen) => seen.startsWith('titus:'))
  await mapShut()
})

// ---- 3: reload in the middle of a story (the page of part 4, where he follows the Post to Felix) ----
await part(3, parts.includes(4) ? null : seeds.felix, async () => {
  await running()
  const before = await look()
  const goal = await page.evaluate(() => { const g = __story().goal; return Math.round(g.x) + ',' + Math.round(g.z) })
  // Everything he could read since the first frame that is not his story: when, for how long, and what.
  const strange = async () => {
    const { rows, now, wrong } = await page.evaluate(() => ({ rows: __np.rows, now: Math.round(performance.now()), wrong: __np.wrong })), out = []
    if (wrong) note(3, 'the watch itself failed: ' + wrong)
    rows.forEach((r, i) => { for (const k of ['title', 'line', 'notice', 'card', 'pin']) {
      const what = k === 'pin' ? r.pin && !r.pin.endsWith('@' + goal) && r.pin : foreign(r[k]) && r[k]
      if (!what) continue
      const last = out.findLast((o) => o.k === k), end = rows[i + 1]?.t ?? now
      last && last.what === what && last.end === r.t ? (last.end = end) : out.push({ k, what, from: r.t, end })
    } })
    return { rows, text: out.map((o) => o.k + ' at ' + o.from + ' ms for ' + (o.end - o.from) + ' ms: ' + o.what).join('; ') }
  }
  const story = (r) => { const q = r.find((e) => e.line); return q ? 'first line at ' + q.t + ' ms: ' + q.line : 'no line at all' }
  await page.reload({ waitUntil: 'domcontentloaded' })
  await begin(true)
  await shot('3-1-first')
  await running()
  await wait(2500)
  let s = await strange(), now = await look()
  const lines = [...new Set(s.rows.map((r) => r.line).filter(Boolean))]
  await shot('3-2-line')
  check(3, 'reload, the line is his story’s from the first frame', !s.text && lines.length > 0 && lines.every((l) => l.includes(NAME)) && now.line === before.line, (s.text || 'nothing else flashed up') + '; ' + story(s.rows) + '; lines: ' + lines.join(' | ') + '; before: ' + before.line)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await begin(true)
  await page.waitForFunction(() => __np.vis(document.querySelector('#expand')), null, { timeout: 10000, polling: 20 })
  await must('#expand')
  const early = await page.evaluate(() => !globalThis.__story?.().step)
  await mapOpen()
  await shot('3-3-map-first')
  await running()
  await wait(3000)
  s = await strange()
  const first = await mapSeen()
  await shot('3-4-map')
  check(3, 'reload, the map opened at once shows nothing else', !s.text, (s.text || 'nothing else flashed up') + '; opened ' + (early ? 'before' : 'after') + ' the story was there; card now: ' + (first.name ? first.name + ' / ' + first.step : 'none'))
  await mapShut()
  await wait(400)
  await must('#expand')
  await mapOpen()
  await until(() => __np.vis(document.querySelector('#destination')), null, 4000)
  const q = await mapSeen()
  await shot('3-5-map-again')
  check(3, 'reload, the map opened again has the story’s card', q.name === NAME && !!q.step, q.text ? q.name + ' / ' + q.step : 'no card')
})
await leave()

// ---- 2: after the Post ----
const arrow = () => until(() => __np.vis(document.querySelector('#bearing')), null, 8000)
const wakes = () => until(() => !!globalThis.__story, null, 30000).then((ok) => { if (!ok) throw Error('the stories did not come up') })
await part(2, seeds.after, async () => {
  await wakes()
  await wait(3000)
  const save = await kept(), seen = await look(), rows = await page.evaluate(() => __np.rows)
  await shot('2-1-line')
  check(2, 'after the Post the line offers the next story', !!next && seen.line.includes('Next story') && seen.line.includes(next.name) && save.bag?.bread === 2, 'line: ' + (seen.line || 'none') + '; expected ' + next?.name + '; bread in the bag ' + save.bag?.bread)
  const wrong = rows.filter((r) => /contract|notice board/i.test(r.line + r.notice + r.card) || r.line.includes(contract))
  check(2, 'no contract and no arrow at any moment', !wrong.length && !rows.some((r) => r.arrow), wrong.length ? 'at ' + wrong[0].t + ' ms: ' + [wrong[0].line, wrong[0].notice, wrong[0].card].join(' / ') : rows.some((r) => r.arrow) ? 'an arrow at ' + rows.find((r) => r.arrow).t + ' ms' : 'none in ' + rows.length + ' changes')
  await must('#expand')
  const opened = await mapOpen()
  await wait(2500)
  const q = await mapSeen()
  await shot('2-2-map')
  check(2, 'the map has no goal, no way and no card', opened && !q.pin && !q.way && !q.text, !opened ? 'the map did not open' : 'goal ' + (q.pin || 'none') + ', way ' + q.way + ' points, card ' + (q.text || 'none'))
  await mapShut()
})

// ---- 5: untracked, then The Feud (the page of part 2) ----
await part(5, parts.includes(2) ? null : seeds.after, async () => {
  await wakes()
  await wait(1500)
  if (!(await press('#untrack'))) await must('#quest'), await wait(500), await must('#untrack')
  await wait(1200)
  const none = await look(), was = (await kept()).untracked
  await shot('5-1-untracked')
  check(5, 'untracked: no line, no arrow', !none.line && !none.arrow, 'line ' + (none.line || 'none') + ', arrow ' + none.arrow + ', untracked in the save: ' + was)
  const row = '.jr[data-act="storyTrack feud"]', button = phone ? 'nav [data-open="Journal"]' : '#dock [data-dock="Journal"], nav [data-open="Journal"]'
  const listed = () => until((q) => __np.vis(document.querySelector(q)), row, 2500)
  await must(button)
  if (!(await listed())) await must(button), await listed() // (on the laptop the first press can fold the list away)
  await shot('5-2-list')
  await must(row)
  await arrow()
  const on = await look(), save = await kept()
  await shot('5-3-feud')
  check(5, 'The Feud picked: line and arrow, `untracked` gone', on.line.includes(feud.name) && on.arrow && !('untracked' in save), 'line ' + (on.line || 'none') + ', arrow ' + on.arrow + ', untracked in the save: ' + save.untracked + ', before ' + was)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await begin()
  await wakes()
  await arrow()
  const again = await look(), then = await kept()
  await shot('5-4-reloaded')
  check(5, 'reloaded: line and arrow still there', again.line.includes(feud.name) && again.arrow && !('untracked' in then), 'line ' + (again.line || 'none') + ', arrow ' + again.arrow + ', untracked in the save: ' + then.untracked)
})
await end()
