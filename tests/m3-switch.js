// M3 phase 2: Rome <-> Ostia, over and over, in WebKit at iPhone size (393x659 @2x, touch): does anything leak,
// what does each place hold, and how long is each crossing? Numbers go to OUT/switch.json.
// Headless WebKit on a Mac is NOT an iPhone: it shows leaks and relative size, not iOS's kill limit, thermals or
// a phone's load times.
//   TRIPS=36  OUT=.playtest/m3  SHOTS=1  BROWSER=webkit|chromium (chromium adds an exact JS heap after a forced GC)
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { wait } from './m1-helpers.js'
import { glMeter, sceneBytes, before, started, processes } from './m3-meter.js'
import { guideOff } from './guide-off.js'
import { asked, onMap } from './on-map.js'
import { fresh, saveKey } from '../game.js'
import { once } from 'node:events'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const kind = process.env.BROWSER || 'webkit'
const pw = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = process.env.OUT || '.playtest/m3'
const trips = Number(process.env.TRIPS || 36)
await mkdir(out, { recursive: true })
const browser = await pw[kind].launch(kind === 'chromium' ? { args: ['--js-flags=--expose-gc', '--enable-precise-memory-info'], executablePath: process.env.CHROMIUM || undefined } : {})
const errors = []
let result, own
try {
  const ctx = await browser.newContext({ ...pw.devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  const old = before()
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/Failed to load|Importing a module|dynamically imported|WebSocket|GPU stall/.test(m.text()) && errors.push(m.text().slice(0, 200)))
  await page.addInitScript(glMeter)
  await page.addInitScript(guideOff)
  await page.addInitScript(([k, d]) => localStorage.getItem(k) || localStorage.setItem(k, JSON.stringify(d)), [saveKey, { ...fresh(), track: 'orders', tips: 255, x: -150, z: 90 }])
  await page.route('**/main.js', async (r) => {
    const a = await r.fetch()
    await r.fulfill({ response: a, body: (await a.text()) + '\nwindow.__t={travel,cross,get path(){return path},p,s,get view(){return view}}' })
  })
  await page.goto('http://127.0.0.1:' + server.address().port + '/?hour=11&' + asked, { waitUntil: 'commit' })
  own = started(old).filter((p) => p.kind === 'page')
  await page.waitForFunction(() => window.__t?.view)
  await onMap(page)
  own.push(...started(old).filter((p) => p.kind === 'gpu'))
  // Another test that opened its browser in the same second would be counted as ours.
  if (kind === 'webkit') assert.deepEqual(own.map((p) => p.kind).sort(), ['gpu', 'page'], 'cannot tell which processes are this page: run it again')
  await page.tap('#begin')
  await wait(1500)
  for (let i = 0; i < 4 && (await page.locator('#film:not([hidden]) button').count()); i++) {
    await page.tap('#film button')
    await wait(500)
  }
  await wait(2500)
  const heap = async () => {
    await page.requestGC()
    return kind === 'chromium' ? +(await page.evaluate(() => (window.gc?.(), performance.memory.usedJSHeapSize / 1048576))).toFixed(1) : undefined
  }
  const read = async () => {
    const jsHeapMB = await heap()
    await wait(700)
    const r = await page.evaluate(() => {
      const i = __t.view.renderer.info
      return { ...__gl(), geometries: i.memory.geometries, threeTextures: i.memory.textures, calls: i.render.calls, triangles: i.render.triangles, children: __t.view.scene.children.length }
    })
    return { ...r, ...(jsHeapMB && { jsHeapMB }), ...(kind === 'webkit' && { mem: processes(own) }) }
  }
  // The swap itself, then the first frame drawn there (uploads and shader builds happen in it).
  const go = (to) =>
    page.evaluate(async (to) => {
      const t = performance.now()
      const ok = await __t.cross(to)
      const swapped = performance.now() - t
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      return { ok, ms: Math.round(swapped), drawn: Math.round(performance.now() - t) }
    }, to)
  const fps = () =>
    page.evaluate(async () => {
      const d = []
      let last = performance.now()
      while (d.length < 60) {
        await new Promise(requestAnimationFrame)
        const n = performance.now()
        d.push(n - last)
        last = n
      }
      return Math.round(d.sort((a, b) => a - b)[30] * 10) / 10
    })
  const romeShots = async (when) => {
    for (const [n, x, z, yaw, pitch, zoom] of [['quay', -150, 90, 0.14, 0.3, 25], ['forum', 0, 3, 0.4, 0.3, 40], ['high', 0, 3, 0.4, 0.9, 140], ['trees', -150, 260, 0.4, 0.4, 60]]) {
      await page.evaluate(([x, z, a, b, c]) => (Object.assign(__t.p, { x, z }), __cam(a, b, c)), [x, z, yaw, pitch, zoom])
      await wait(3000)
      await page.screenshot({ path: out + '/rome-' + n + '-' + when + '.png' })
    }
    await page.evaluate(() => Object.assign(__t.p, { x: -150, z: 90 }))
  }
  const start = await read()
  const cityMB = await page.evaluate('(' + sceneBytes + ')(__t.view)')
  if (process.env.SHOTS) await romeShots('before')
  const rows = []
  let ostiaMB, frame
  for (let i = 1; i <= trips; i++) {
    const there = await go('ostia')
    assert.ok(there.ok, 'reached Ostia on trip ' + i)
    await wait(300)
    const ostia = await read()
    if (i === 1) {
      ostiaMB = await page.evaluate('(' + sceneBytes + ')(__t.view)')
      frame = await fps()
      // He can walk there, the camera follows, and the save says so in a way an older build can still open.
      await page.evaluate(() => __t.travel({ x: 2350, z: 0 }))
      await page.waitForFunction(() => !__t.path.length, null, { timeout: 40000 })
      const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
      assert.deepEqual([saved.x, saved.z, saved.abroad?.id], [-150, 90, 'ostia'])
      if (process.env.SHOTS) {
        for (const [n, x, z, yaw, pitch, zoom] of [
          ['decumanus', 2350, 0, 0.6, 0.3, 30], ['quay', 2330, -104, 0.4, 0.34, 34], ['above', 2350, -20, 0.2, 0.9, 140], ['beach', 2160, 2, -0.9, 0.3, 40],
        ]) {
          await page.evaluate(([x, z, a, b, c]) => (Object.assign(__t.p, { x, z }), __cam(a, b, c)), [x, z, yaw, pitch, zoom])
          await wait(1200)
          await page.screenshot({ path: out + '/ostia-' + n + '.png' })
        }
      }
    }
    const back = await go('rome')
    assert.ok(back.ok, 'back in Rome on trip ' + i)
    await wait(300)
    const rome = await read()
    rows.push({ trip: i, there, back, ostia, rome })
    console.log(i, there.drawn + ' ms there', back.drawn + ' ms back', '| Ostia', ostia.bufferMB + ' MB', ostia.buffers, ostia.textures, ostia.programs, ostia.geometries, ostia.jsHeapMB || ostia.mem.page + '/' + ostia.mem.gpu, '| Rome', rome.bufferMB + ' MB', rome.buffers, rome.textures, rome.programs, rome.geometries, rome.jsHeapMB || rome.mem.page + '/' + rome.mem.gpu)
  }
  if (process.env.SHOTS) await romeShots('after')
  // Put him in the other world by hand (as a lost fight or a quest jump would): the scene follows.
  for (const [x, id] of [[2350, 'ostia'], [0, undefined]]) {
    await page.evaluate((x) => Object.assign(__t.p, { x, z: 3 }), x)
    await page.waitForFunction((id) => __t.view.region?.id === id && document.querySelector('#crossing').hidden, id, { timeout: 10000 })
    assert.equal(await page.evaluate(() => __t.p.x), x)
  }
  // Reload in Ostia: the save opens there.
  await go('ostia')
  await page.reload()
  await page.waitForFunction(() => window.__t?.view?.region?.id === 'ostia' && document.querySelector('#crossing').hidden, null, { timeout: 60000 })
  await page.tap('#begin')
  await wait(800)
  assert.ok(await page.evaluate(() => __t.p.x > 2000))
  // The art cannot be fetched: he stays in Rome, at the quay, with a message.
  await go('rome')
  await page.route('**/ostia-town.json*', (r) => r.abort())
  await page.reload()
  await page.waitForFunction(() => window.__t?.view)
  await onMap(page)
  await page.tap('#begin')
  await wait(800)
  assert.equal((await go('ostia')).ok, false)
  assert.deepEqual(await page.evaluate(() => [__t.view.region, __t.p.x < 1400]), [null, true])
  result = { kind, cityMB, ostiaMB, ostiaFrameMs: frame, start, rows }
  await writeFile(out + '/switch-' + kind + '.json', JSON.stringify(result, null, 1))
  // ---- budgets ----
  const second = rows[1],
    last = rows.at(-1)
  for (const place of ['ostia', 'rome'])
    for (const k of ['textures', 'programs', 'framebuffers'])
      assert.ok(last[place][k] <= second[place][k] + 1, place + ' ' + k + ' grew ' + second[place][k] + ' -> ' + last[place][k])
  // Otto the dog swaps between a fixed set of poses, and the ones he has used stay uploaded (0.1 MB each, a dozen
  // at most). Anything lost on every trip would pass this allowance well before the 24th.
  assert.ok(last.ostia.geometries <= second.ostia.geometries + 12, 'Ostia geometries grew')
  assert.ok(last.ostia.buffers <= second.ostia.buffers + 40, 'Ostia buffers grew')
  if (kind === 'webkit') {
    // The browser's own heap settles in steps of 20 MB or so in the first dozen trips (an idle page does the same), so
    // compare the lowest readings of the last two thirds. In 36 trips that catches a loss of 1.7 MB a trip, as the
    // old check (30 MB between trips 2-6 and 20-24) did; tests/m3-faults.js `collected` looks for lost objects one by one.
    const third = Math.floor(rows.length / 3),
      low = (list) => Math.min(...list.map((r) => r.ostia.mem.page))
    const climb = low(rows.slice(-third)) - low(rows.slice(third, 2 * third))
    // And the slope from the 13th trip on: 0.05 MB a trip on a clean build, 0.47 with 1 MB a trip leaked on purpose.
    const y = rows.slice(12).map((r) => r.ostia.mem.page),
      mid = (y.length - 1) / 2
    const slope = y.reduce((a, v, i) => a + (i - mid) * v, 0) / y.reduce((a, v, i) => a + (i - mid) ** 2, 0)
    console.log('page memory, last third against the middle one:', climb, 'MB, slope', slope.toFixed(2), 'MB a trip')
    if (rows.length >= 36) assert.ok(slope < 0.35, 'page memory rises by ' + slope.toFixed(2) + ' MB a trip')
    if (rows.length >= 24) assert.ok(climb < 20, 'page memory climbed by ' + climb + ' MB')
  }
  assert.ok(rows.every((r) => r.ostia.bufferMB <= 60 && r.ostia.triangles < 150000 && r.ostia.calls < 120), 'Ostia budget')
  assert.deepEqual(errors, [])
  console.log('leaks, times and Ostia: ok')
  // Last, so that being over it does not hide the checks above.
  assert.ok(cityMB <= 450, 'city arrays ' + cityMB + ' MB, over the 450 MB budget')
} finally {
  await browser.close().catch(() => {})
  server.close()
}
assert.deepEqual(errors, [])
console.log('PASS', trips, 'trips')
