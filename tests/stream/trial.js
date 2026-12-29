// The test build as it will be served: /trial/<random>/ by the real server's own settings, on a local port.
// Nothing may be refused or missing, nothing asked for outside the folder, nobody met online, and a live save kept at the
// same address must be the same, byte for byte, afterwards. (npm run build:test first; a browser: heavy.sh)
import http from 'node:http'
import { mkdirSync, openSync, mkdtempSync, readFileSync, readdirSync, statSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { extname, join, resolve } from 'node:path'
import { execFileSync, spawn } from 'node:child_process'
import { before, started } from '../m3-meter.js'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const root = resolve(process.env.DIR || 'dist-test'), BASE = '/trial/00000000-0000-4000-8000-000000000abc/', wait = (ms) => new Promise((r) => setTimeout(r, ms))
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.bin': 'application/octet-stream', '.txt': 'text/plain' }
// The real server, a copy on a local port: Caddy (CADDY=its path) with the /trial/ part of www.caddy as it is committed.
const box = mkdtempSync(join(tmpdir(), 'trial-')), PORT = 8931, site = 'http://127.0.0.1:' + PORT, log = join(box, 'access.log')
const live = execFileSync('git', ['-C', process.env.HOME + '/little-stalling-server', 'show', 'HEAD:server/www/www.caddy'], { encoding: 'utf8' }), from = live.indexOf('\t@trial path_regexp')
mkdirSync(join(box, 'www'))
symlinkSync(root, join(box, 'www', BASE.split('/')[2]))
writeFileSync(join(box, 'Caddyfile'), `{\n\tadmin off\n\tauto_https off\n\tpersist_config off\n}\n${site} {\n\tlog {\n\t\toutput file ${log}\n\t\tformat json\n\t}\n\thandle /blank {\n\t\theader Content-Type text/html\n\t\trespond "blank"\n\t}\n` + live.slice(from, live.indexOf('\t# Practice audio', from)).replace('/srv/www/tirothepa/tmp', join(box, 'www')) + '\thandle {\n\t\trespond 404\n\t}\n\theader X-Content-Type-Options nosniff\n}\n')
const caddy = spawn(process.env.CADDY, ['run', '--config', join(box, 'Caddyfile'), '--adapter', 'caddyfile'], { stdio: ['ignore', 'ignore', openSync(join(box, 'caddy.err'), 'w')], env: { ...process.env, XDG_DATA_HOME: box, XDG_CONFIG_HOME: box } })
process.on('exit', () => caddy.kill())
caddy.on('exit', (c) => c && console.log('Caddy ended', c))
for (let i = 0; i < 100; i++) { try { if ((await fetch(site + '/blank')).ok) break } catch { await wait(200) } }
const get = (f) => new Promise((ok, no) => http.get(site + BASE + f, { headers: { 'accept-encoding': 'gzip' } }, (r) => { let n = 0; r.on('data', (b) => (n += b.length)); r.on('end', () => ok({ n, type: r.headers['content-type'] || '', policy: r.headers['content-security-policy'], sniff: r.headers['x-content-type-options'], status: r.statusCode })) }).on('error', no))
const all = readdirSync(root, { recursive: true }).filter((f) => statSync(join(root, f)).isFile()), served = new Map()
for (const f of all) served.set(f, await get(f))
const bad = [], results = [], tests0 = readFileSync(log, 'utf8').length
const seen = () => readFileSync(log, 'utf8').slice(tests0).trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)).map((l) => ({ t: l.ts * 1000, path: l.request.uri.split('?')[0], status: l.status, size: l.size, how: l.resp_headers['Content-Encoding']?.[0] || 'as it is', up: l.request.headers.Upgrade }))
const check = (name, ok, more = '') => (results.push(ok), console.log(ok ? 'ok  ' : 'FAIL', name, more))
const old = before(), browser = await webkit.launch(), ctx = await browser.newContext({ ...devices['iPhone 13'] })
const watch = (page, out) => {
  page.on('pageerror', (e) => out.push('error ' + e.message)); page.on('websocket', (w) => bad.push('websocket ' + w.url()))
  page.on('request', (q) => !/^(blob|data):/.test(q.url()) && !q.url().startsWith(site + BASE) && !q.url().endsWith('/blank') && bad.push('request outside: ' + q.url()))
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall/.test(m.text()) && out.push(m.type() + ' ' + m.text().slice(0, 220)))
}
// A live game's save and settings, at the very same address.
const blank = await ctx.newPage()
await blank.goto(site + '/blank')
const LIVE = { 'via-sacra-1': JSON.stringify({ version: 3, x: 5, z: 9, gold: 1234, note: 'é ✓' }), 'via-sacra-1:trial-map2': 'other', 'rometerra.guide': '{"off":false}', 'rometerra.name': 'Lucius' }
await blank.evaluate((l) => { for (const k in l) localStorage.setItem(k, l[k]); sessionStorage.setItem('rometerra.reload', 'live') }, LIVE)
const said = [], page = await ctx.newPage()
watch(page, said)
await page.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', (e) => __csp.push(e.violatedDirective + ' ' + e.blockedURI)) })
const t0 = Date.now()
await page.goto(site + BASE)
await page.waitForFunction(() => globalThis.romeTest?.view, null, { timeout: 60000 })
await wait(1500)
const beforeTap = Date.now()
await page.locator('#begin').tap()
await wait(9000)
const firstStep = Date.now()
if (process.env.OUT) await page.screenshot({ path: process.env.OUT + '/trial-start.png' })
// The opening's cards, if any, then a walk between areas. LONG=1: some minutes, up a stair, into two great buildings, and
// a reload in the middle.
const walkTo = (stops, pace, most) => page.evaluate(async ([stops, pace, most]) => {
  const { nearest, route } = await import(document.querySelector('script[src*="main.js"]').src.replace('main.js', 'world.js')), p = romeTest.p
  let s = 0, worst = 1e9
  const t0 = performance.now(), reached = []
  for (const [x, z] of stops) {
    const line = route({ x: p.x, z: p.z }, nearest({ x, z }))
    let k = 0
    await new Promise((ok) => { let last = performance.now(); const f = () => { const now = performance.now(); let go = Math.min(0.1, (now - last) / 1000) * pace; last = now; while (go > 0 && k < line.length) { const q = line[k], d = Math.hypot(q.x - p.x, q.z - p.z); if (d <= go) (p.x = q.x), (p.z = q.z), (go -= d), (s += d), k++; else (p.x += ((q.x - p.x) * go) / d), (p.z += ((q.z - p.z) * go) / d), (s += go), (go = 0) } const m = globalThis.__stream?.state().missing; if (m < worst) worst = m; k < line.length && now - t0 < most ? requestAnimationFrame(f) : ok() }; requestAnimationFrame(f) })
    reached.push(Math.round(Math.hypot(p.x - x, p.z - z)))
  }
  return { s: Math.round(s), missing: worst, reached }
}, [stops, pace, most])
let walk = 0
// TOUCH=1: a new journey by touch alone: the story card, the street, a fight, a stair up and down, the joystick, a person
// and a shop's door. Only the camera is turned by the test.
if (process.env.TOUCH) {
  const { stairs } = await import('../../src/terrain/stairs.js'), { turf, nodes, sites } = await import('../../src/city/world.js'), { homes } = await import('../../src/buildings/houses.js')
  const at = () => page.evaluate(() => [romeTest.p.x, romeTest.p.z]), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), shot = (n) => process.env.OUT && page.screenshot({ path: `${process.env.OUT}/touch-${n}.jpg`, type: 'jpeg', quality: 80 })
  const shutCards = async () => { let n = 0; for (; n < 12; n++) { const b = page.locator('#questCard:not([hidden]) button:visible, section button.primary:visible, #nextLine:visible').first(); if (!(await b.isVisible().catch(() => false))) break; await b.tap(); await wait(500) } return n }
  await shot('fresh')
  check('the story card closes by touch', (await shutCards()) > 0 && !(await page.locator('#questCard').isVisible()))
  // The screen place of something, if a finger there would reach the street.
  const spot = (q, up = 0) => page.evaluate(([q, up]) => { const [x, y, z] = romeTest.view.screen(q, up), e = document.elementFromPoint(x, y); return z < 1 && e?.id === 'world' ? [x, y] : null }, [q, up])
  const look = (yaw, pitch = 0.6, zoom = 24) => page.evaluate((a) => __cam(...a), [yaw, pitch, zoom]).then(() => wait(500))
  let taps = 0, dead = 0
  // Walks there as a player would, one tap on the street after another.
  const go = async (goal, most) => {
    const t0 = Date.now()
    while (Date.now() - t0 < most) {
      const here = await at()
      if (far(here, [goal.x, goal.z]) < 2.5) return true
      await shutCards()
      const line = await page.evaluate(async ([goal]) => { const { route, nearest } = await import(document.querySelector('script[src*="main.js"]').src.replace('main.js', 'world.js')); return route({ x: romeTest.p.x, z: romeTest.p.z }, nearest(goal)).map((q) => ({ x: q.x, z: q.z })) }, [goal])
      if (!line.length) return true
      const ahead = line.filter((q) => far(here, [q.x, q.z]) < 13)
      const a = ahead.at(-1) || line[0]
      await look(Math.atan2(here[0] - a.x, here[1] - a.z))
      let done = false
      for (const q of [...ahead].reverse().filter((_, i) => i % 3 === 0)) {
        const xy = await spot(q)
        if (!xy) continue
        await page.touchscreen.tap(...xy)
        taps++
        await wait(250)
        for (let i = 0; i < 24 && (await page.evaluate(() => romeTest.path.length)); i++) await wait(150)
        if (far(await at(), here) > 0.8) { done = true; break }
        dead++
      }
      if (!done) await look(Math.random() * 6, 0.9, 28)
    }
    return false
  }
  const first = await at()
  // A stair, up and down.
  const o = stairs.find((o) => o.key === 'steps-asylum'), low = o.segs[0], end = o.segs.at(-1), top = { x: end.x + end.dx * end.l, z: end.z + end.dz * end.l }
  const start = await at()
  await go({ x: low.x, z: low.z }, 90000)
  await shot('stair-foot')
  const up = await go(top, 40000), high = await page.evaluate(() => romeTest.view.screen && romeTest.p)
  await shot('stair-top')
  const down = await go({ x: low.x, z: low.z }, 40000)
  await shot('stair-down')
  check('up and down a stair by taps', up && down, `${taps} taps, ${dead} did nothing`)
  // A fight. The First Day has none before its fourth lesson, so this is a player past it: his own save, and a new page.
  walk = far(start, [low.x, low.z])
  const { fresh } = await import('../../src/game/game.js'), past = Object.assign(fresh(), { x: 14, z: 12, tips: 255, graduate: true, stick: true, calendar: 7, denarii: 500 })
  delete past.intro
  await page.goto(site + '/blank')
  await page.evaluate((t) => localStorage.setItem('rometerra-test/rometerra-test-build', t), JSON.stringify(past))
  await page.goto(site + BASE + '?at=' + (turf[0].x + 5) + ',' + (turf[0].z + 4)) // (beside the opponent: he stands far from the Forum)
  await page.waitForFunction(() => globalThis.romeTest?.view, null, { timeout: 60000 })
  await wait(1000)
  await page.locator('#begin').tap()
  await wait(5000)
  await shutCards()
  check('a player past the First Day is read from his save', await page.evaluate(() => !!romeTest.s.graduate))
  const foe = turf[0]
  await go({ x: foe.x + 5, z: foe.z + 4 }, 25000)
  let fought = false
  for (let i = 0; i < 12 && !fought; i++) {
    const h = await at()
    await look(Math.atan2(h[0] - foe.x, h[1] - foe.z) + i * 0.3, 0.45, 16)
    const xy = await spot(foe, 1)
    if (xy) await page.touchscreen.tap(...xy)
    for (let k = 0; k < 12 && !fought; k++) (await wait(300)), (fought = await page.evaluate(() => !!romeTest.patrol.fighting))
    await shutCards()
  }
  check('a tap on an opponent starts a fight', fought)
  await shot('fight')
  const t0 = Date.now()
  while (Date.now() - t0 < 60000 && (await page.evaluate(() => !!romeTest.patrol.fighting))) { const b = page.locator('#fieldEat:visible'); if (await b.count()) if ((await page.evaluate(() => parseInt(document.querySelector('#health span')?.innerText || '99'))) < 12) await b.tap({ timeout: 500 }).catch(() => {}); await wait(400) }
  check('the fight runs to its end', fought && !(await page.evaluate(() => !!romeTest.patrol.fighting)), Math.round((Date.now() - t0) / 1000) + ' s, his health now ' + (await page.evaluate(() => document.querySelector('#health')?.textContent)))
  await shot('after-fight')
  // The joystick.
  const was = await at(), box = await page.evaluate(() => { const e = document.querySelector('#stick'), r = e?.getBoundingClientRect(); return e && !e.hidden && r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null })
  if (box) {
    await page.evaluate(async ([x, y]) => { const e = document.querySelector('#stick'), send = (t, dy) => e.dispatchEvent(new PointerEvent(t, { pointerId: 7, pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true, clientX: x, clientY: y - dy })); send('pointerdown', 0); for (let i = 1; i <= 10; i++) send('pointermove', i * 4), await new Promise((r) => setTimeout(r, 30)); await new Promise((r) => setTimeout(r, 1500)); send('pointerup', 40) }, box)
    check('the joystick moves him', far(await at(), was) > 2, far(await at(), was).toFixed(1) + ' m')
  } else console.log('---- no joystick on the screen (it is a setting)')
} else if (process.env.LONG) {
  const { stairs } = await import('../../src/terrain/stairs.js'), up = stairs.find((o) => o.key === 'steps-arx').segs, top = up.at(-1), ends = [[up[0].x, up[0].z], [top.x + top.dx * top.l, top.z + top.dz * top.l]]
  await page.locator('#questCard button').first().tap().catch(() => {})
  const a = await walkTo([ends[0], ends[1], [-425, -400], [-425, -429]], 12, 100000)
  if (process.env.OUT) await page.screenshot({ path: process.env.OUT + '/long-pantheon.png' })
  console.log('first part:', JSON.stringify(a), JSON.stringify(ends))
  const here = await page.evaluate(() => [romeTest.p.x, romeTest.p.z])
  await page.evaluate(() => new Promise((r) => setTimeout(r, 6000))) // (it saves by itself)
  await page.reload()
  await page.waitForFunction(() => globalThis.romeTest?.view, null, { timeout: 60000 })
  await wait(1500)
  await page.locator('#begin').tap()
  await wait(3000)
  const back = await page.evaluate(() => [romeTest.p.x, romeTest.p.z]), off = Math.hypot(back[0] - here[0], back[1] - here[1])
  check('a reload in the middle: he wakes where he was, and it is not called a crash', off < 60 && (await page.evaluate(() => romePanel.restarts.length)) === 0, off.toFixed(1) + ' m off')
  const b = await walkTo([[43, -154], [226, 30], [345, 124], [188, -75]], 12, 100000)
  console.log('second part:', JSON.stringify(b)); if (process.env.OUT) await page.screenshot({ path: process.env.OUT + '/long-end.png' })
  walk = a.s + b.s
  check('nothing unfinished near him on the way', Math.min(a.missing, b.missing) > 60, Math.min(a.missing, b.missing) + ' m')
} else walk = (await walkTo([[0, 15], [-112, -537]], 15, 60000)).s
await wait(5000)
const walked = Date.now()
// Copy, with a finger: the words are on the clipboard, or in a box to copy by hand.
for (let i = 0; i < 12; i++) { const c = page.locator('#questCard:not([hidden]) button:visible, section button.primary:visible, #nextLine:visible').first(); if (!(await c.isVisible().catch(() => false))) break; await c.tap(); await wait(500) }
if (await page.locator('#testPanel .open-it').isVisible()) await page.locator('#testPanel .open-it').tap()
await page.locator('#testPanel .copy').tap()
await wait(300)
const copied = await page.evaluate(() => ({ says: document.querySelector('#testPanel .copy').textContent, box: document.querySelector('#testText textarea')?.value, words: romePanel.report() }))
check('Copy works with one tap', copied.says === 'Copied' || copied.box?.length > 200, copied.says === 'Copied' ? 'copied' : 'shown in a box')
console.log(copied.words)
await page.evaluate(() => document.querySelector('#testText')?.remove())
const state = await page.evaluate(() => ({ slow: romePanel.slow, s: globalThis.__stream?.state(), csp: __csp, panel: romePanel.text(), keys: [...Array(localStorage.length)].map((_, i) => localStorage.key(i)) }))
if (process.env.OUT) await page.screenshot({ path: process.env.OUT + '/trial-walked.png' })
check('walked between areas', walk > (process.env.TOUCH ? 100 : 300), walk + ' m; ' + state.s?.areas.in + ' squares in, ' + state.s?.made + ' made, ' + state.s?.fetched + ' building files, failed ' + state.s?.fetchFailed)
check('loading by area is on, on the bigger map', state.s?.stage === 'ready' && state.s.fetchFailed === 0)
check('nothing refused by the security policy', state.csp.length === 0, state.csp.slice(0, 5).join(' | '))
check('no errors or warnings', said.length === 0, said.slice(0, 5).join(' | '))
console.log('the panel says:\n  ' + state.panel.replaceAll('\n', '\n  ')); console.log('frames over 50 ms:\n  ' + state.slow.join('\n  ')); console.log('its keys:', state.keys.join(', '))
const real = () => blank.evaluate(() => ({ all: Object.fromEntries([...Array(localStorage.length)].map((_, i) => [localStorage.key(i), localStorage.getItem(localStorage.key(i))])), session: sessionStorage.getItem('rometerra.reload') }))
const same = async (when) => { const now = await real(), l = Object.entries(LIVE).every(([k, v]) => now.all[k] === v), extra = Object.keys(now.all).filter((k) => !(k in LIVE) && !k.startsWith('rometerra-test/')); check('the live save is the same, byte for byte, ' + when, l && !extra.length, extra.join()) ; return now }
const now = await same('after playing')
check('its own save is under its own name', Object.keys(now.all).includes('rometerra-test/rometerra-test-build'))
if (process.env.TOUCH) {
  await wait(300)
  for (const a of seen()) if (a.path !== '/blank' && (!a.path.startsWith(BASE) || a.status >= 400 || a.up)) bad.push(a.status + ' ' + a.path)
  check('nothing missing, nothing outside the folder, nobody met online', bad.length === 0, bad.slice(0, 5).join(' | '))
  console.log(results.every(Boolean) ? 'ALL OK' : 'SOMETHING FAILED')
  await browser.close()
  process.exit(results.every(Boolean) ? 0 : 1)
}
// Safari ending the page: only this test's own page process, by its exact number.
const own = started(old).filter((p) => p.kind === 'page'), mb = own.map(({ pid }) => [pid, +(execFileSync('footprint', ['-p', String(pid)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).match(/Footprint: ([\d.]+) MB/)?.[1] || 0)]).sort((a, b) => b[1] - a[1])
if (mb[0]?.[1] > 200) process.kill(mb[0][0], 'SIGKILL')
await wait(1500)
const again = await ctx.newPage(), saidAgain = []
watch(again, saidAgain)
await again.goto(site + BASE)
await again.waitForFunction(() => globalThis.romePanel, null, { timeout: 60000 })
await again.waitForFunction(() => globalThis.romeTest?.view, null, { timeout: 60000 })
await wait(2500)
const mark = await again.evaluate(() => romePanel.restarts[0]?.text)
check('after a crash it says where and when', /^The page restarted at .+\(-?\d+, -?\d+\), after /.test(mark || ''), mark)
if (process.env.OUT) await again.screenshot({ path: process.env.OUT + '/trial-after-crash.png' })
await again.goto(site + BASE + '?stream=0')
await again.waitForFunction(() => globalThis.romeTest?.view, null, { timeout: 60000 })
await wait(2500)
check('?stream=0 turns loading by area off, and a page he left is not called a crash', await again.evaluate(() => !globalThis.__stream && romePanel.restarts.length === 1))
check('no errors the second time', saidAgain.length === 0, saidAgain.slice(0, 4).join(' | '))
if (process.env.AT) {
  const third = await (await browser.newContext({ ...devices['iPhone 13'] })).newPage(), n = saidAgain.length
  watch(third, saidAgain)
  await third.goto(site + BASE + '?at=pantheon')
  await third.waitForFunction(() => globalThis.romeTest?.view, null, { timeout: 60000 })
  await wait(1500)
  await third.locator('#begin').tap()
  await wait(4000)
  const r = await third.evaluate(() => ({ at: [romeTest.p.x, romeTest.p.z], first: romeTest.s.intro ?? null, card: !!document.querySelector('#questCard:not([hidden])') }))
  check('?at=pantheon starts there, past the First Day', Math.hypot(r.at[0] + 390, r.at[1] + 446) < 5 && r.first === null && saidAgain.length === n, JSON.stringify(r))
  if (process.env.OUT) await third.screenshot({ path: process.env.OUT + '/at.png' })
}
await same('at the end')
await wait(500)
const asked = seen()
for (const a of asked) if (a.path !== '/blank' && (!a.path.startsWith(BASE) || a.status >= 400 || a.up)) bad.push(a.status + ' ' + a.path)
check('nothing missing, nothing outside the folder, nobody met online', bad.length === 0, [...new Set(bad)].slice(0, 6).join(' | '))
const wrong = all.filter((f) => !TYPES[extname(f)] || !served.get(f).type.startsWith(TYPES[extname(f)]) || served.get(f).status !== 200 || served.get(f).sniff !== 'nosniff' || !served.get(f).policy)
check('every file has the right type, nosniff and the policy', !wrong.length, wrong.slice(0, 5).join(' | '))
check('no service worker, no WebAssembly, no address written into the files', !all.some((f) => /\.(js|html)$/.test(f) && /serviceWorker|WebAssembly|tirothepa\.com\/trial/.test(readFileSync(join(root, f), 'utf8'))))
// ---- What it weighs, as sent
const M = (n) => (n / 1048576).toFixed(1) + ' MB', kinds = {}
for (const f of all) { const e = extname(f); (kinds[e] ??= [0, 0])[0]++; kinds[e][1] += served.get(f).n }
console.log('file types:', Object.entries(kinds).map(([k, [n, b]]) => `${k} ${n} = ${M(b)}`).join(', '))
console.log('all', all.length, 'files:', M(all.reduce((n, f) => n + statSync(join(root, f)).size, 0)), 'on disk,', M([...served.values()].reduce((n, r) => n + r.n, 0)), 'as sent (gzip)')
const big = [...served].sort((a, b) => b[1].n - a[1].n).slice(0, 3); console.log('largest as sent:', big.map(([f, r]) => M(r.n) + ' ' + f).join(', '))
const upTo = (t) => { const l = new Map(asked.filter((a) => a.t < t && a.path.startsWith(BASE)).map((a) => [a.path, a])); return `${l.size} files, ${M([...l.values()].reduce((n, a) => n + a.size, 0))}` }
console.log('downloaded before Begin can be tapped:', upTo(beforeTap), '| before his first step (9 s after Begin):', upTo(firstStep), '| with the walk of', walk, 'm:', upTo(walked), '| compression:', [...new Set(asked.map((a) => a.how))].join(', '))
console.log('ready in', beforeTap - t0 - 1500, 'ms on this Mac,', results.every(Boolean) ? 'ALL OK' : 'SOMETHING FAILED')
await browser.close(); process.exit(results.every(Boolean) ? 0 : 1)
