// The ways in and out of the rough race: keys, pause and go on, a real thumb on the glass, leaving for the city, a saved journey untouched. node tests/chariot-ways.js <outdir>
import { once } from 'node:events'
import { mkdir } from 'node:fs/promises'
const out = process.argv[2]; await mkdir(out, { recursive: true })
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'; process.env.PORT = '0'
const { webkit, devices } = await import('playwright'), server = (await import('../server.js')).default
const { fresh, saveKey } = await import('../src/game/game.js'), { saveFile } = await import('../src/map/mapsave.js')
if (!server.listening) await once(server, 'listening')
const browser = await webkit.launch(); let bad = 0
const say = (ok, what) => { if (!ok) bad++; console.log(ok ? 'OK  ' : 'FAIL', what) }
const open = async (o) => { const page = await browser.newPage(o); page.on('pageerror', (e) => say(false, 'page error ' + e.message)); const s = Object.assign(fresh(), { tips: 31, graduate: true, calendar: 7, denarii: 500 }); delete s.intro; const saved = JSON.stringify(saveFile(s)); await page.addInitScript(([k, v]) => localStorage.getItem(k) || localStorage.setItem(k, v), [saveKey, saved]); await page.goto(`http://127.0.0.1:${server.address().port}/?map=2&race=rough&seed=5`); await page.waitForFunction(() => window.__race?.mode === 'card', null, { timeout: 120000 }); return [page, saved] }
const at = (page) => page.evaluate(() => { const R = window.__race, q = R.race.you; return { mode: R.mode, going: R.race.going, t: R.race.t, d: q.d, v: q.v, breath: q.breath, lean: R.hand().lean, pull: R.hand().pull } })
{ // a phone, by real touches (WebKit's own touchscreen taps; the slide by pointer events of a touch)
  const [page, saved] = await open({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  await page.touchscreen.tap(...(await page.locator('#race .card button').boundingBox().then((b) => [b.x + b.width / 2, b.y + b.height / 2])))
  await page.waitForFunction(() => window.__race.race.going)
  const slide = (type, x, y) => page.evaluate(([type, x, y]) => document.elementFromPoint(x, y).dispatchEvent(new PointerEvent(type, { pointerId: 3, pointerType: 'touch', bubbles: true, clientX: x, clientY: y })), [type, x, y])
  await slide('pointerdown', 100, 560); await slide('pointermove', 100, 510); await page.waitForTimeout(500); let q = await at(page); say(q.pull === 1 && q.lean === 0, 'thumb up gives them their heads')
  await slide('pointermove', 60, 560); await page.waitForTimeout(300); q = await at(page); say(q.lean < -0.6 && q.pull === 0, 'thumb left leans left ' + q.lean.toFixed(2))
  await slide('pointerup', 60, 560); await page.waitForTimeout(400); q = await at(page); say(Math.abs(q.lean) < 0.05, 'let go, nothing')
  await page.locator('.stop').tap(); q = await at(page); await page.waitForTimeout(500); say(q.mode === 'pause' && (await at(page)).t === q.t, 'pause holds the race'); await page.screenshot({ path: out + '/pause.jpg', type: 'jpeg' })
  await page.locator('#race').getByText('Go on').tap(); await page.waitForTimeout(400); say((await at(page)).t > q.t, 'and goes on')
  await page.locator('.stop').tap(); await page.locator('#race').getByText('Leave').tap(); await page.waitForTimeout(3500); await page.screenshot({ path: out + '/left.jpg', type: 'jpeg' })
  say(await page.locator('#begin').isVisible(), 'back at the title'); say((await page.evaluate((k) => localStorage.getItem(k), saveKey)) === saved, 'the saved journey is as it was')
  await page.locator('#begin').tap(); await page.waitForTimeout(5000); await page.screenshot({ path: out + '/city.jpg', type: 'jpeg' })
  await page.close()
}
for (const [name, w, h, still] of [['side', 844, 390, 0], ['laptop', 1280, 760, 1]]) {
  const [page] = await open({ viewport: { width: w, height: h }, ...(still ? { reducedMotion: 'reduce' } : { hasTouch: true, isMobile: true }) })
  await page.screenshot({ path: `${out}/${name}-card.jpg`, type: 'jpeg' })
  await page.keyboard.press('Enter'); await page.waitForFunction(() => window.__race.race.going)
  await page.keyboard.down('KeyW'); await page.waitForTimeout(700); const a = await at(page); await page.keyboard.down('ArrowRight'); await page.waitForTimeout(400); const b = await at(page)
  say(a.pull === 1 && b.lean === 1, name + ': keys give heads and lean'); await page.keyboard.up('KeyW'); await page.keyboard.up('ArrowRight')
  await page.waitForFunction(() => window.__race.race.t > 18.6); await page.screenshot({ path: `${out}/${name}-turn.jpg`, type: 'jpeg' }); await page.close()
}
await browser.close(); server.close(); process.exit(bad ? 1 : 0)
