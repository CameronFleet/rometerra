// Round 13: The Muster Line (legion drill battle). Starts the quest from the
// Journal ("Walk there" to Decimus on the Campus Martius), plays every order
// through, leaves and resumes once, and records frame timings - in WebKit at
// iPhone size (touch) and in Chrome at desktop size (keyboard).
// OUT sets the screenshot folder (default screenshots/round13/legion).
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import { fresh, saveKey } from '../game.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { chromium, webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = process.env.OUT || 'screenshots/round13/legion'
await mkdir(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const report = {}
let slot = 0
// Start a short walk from Decimus so "Walk there" is quick.
const save = { ...fresh(), track: 'main', tips: 31, x: -195, z: -560, atlas: 8, masonry: 2, survey: [] }
async function start(page) {
  slot++
  await page.addInitScript(
    ([k, d, i]) => {
      if (location.search === '?slot=' + i && d && !sessionStorage.getItem('seeded')) {
        localStorage.setItem(k, JSON.stringify(d))
        sessionStorage.setItem('seeded', '1')
      }
    },
    [saveKey, save, slot],
  )
  await page.goto(url + '/?slot=' + slot)
  await page.click('#begin')
  await page.waitForTimeout(900)
}
const state = (page) => page.evaluate(() => window.__legion?.state && JSON.parse(JSON.stringify(window.__legion.state)))
const stored = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
const shot = (page, name) => page.screenshot({ path: out + '/' + name + '.png' })
async function until(page, test, ms = 20000) {
  const end = Date.now() + ms
  while (Date.now() < end) {
    const d = await state(page)
    if (d && test(d)) return d
    await page.waitForTimeout(60)
  }
  throw new Error('timed out: ' + test + ' ' + JSON.stringify(await state(page)) + JSON.stringify(await page.evaluate(() => window.__legion.log)))
}

async function openDrill(page, mobile) {
  // The quest card sits in the Journal with Track / Walk there.
  if (mobile) await page.click('[data-open="Journal"]')
  else await page.keyboard.press('j')
  await page.waitForTimeout(500)
  const card = page.locator('article', { hasText: 'The Muster Line' }).first()
  await card.waitFor({ timeout: 8000 })
  assert.match(await card.textContent(), /Decimus/, 'card names the contact')
  await shot(page, (mobile ? 'iphone' : 'desktop') + '-0-journal')
  await card.locator('[data-act="walk legion"]').click()
  // Walk to Decimus; the dialogue opens on arrival.
  await page.waitForSelector('#nextLine, [data-act="legion start"], [data-act="legion resume"]', { timeout: 60000 })
  for (let i = 0; i < 5 && (await page.locator('#nextLine').count()); i++) {
    await page.locator('#nextLine').click()
    await page.waitForTimeout(250)
  }
}
async function press(page, mobile, sel, key) {
  if (mobile) await page.locator(sel).first().tap({ timeout: 3000 }).catch((e) => console.log('tap failed', sel, e.message.split('\n').slice(0, 6).join(' | ')))
  else await page.keyboard.press(key)
}
async function ready(page, mobile) {
  await page.waitForSelector('[data-lg="ready"]', { timeout: 15000 }).catch(async (e) => {
    console.log(await page.evaluate(() => [document.body.className, document.querySelector('.lg-card').outerHTML.slice(0, 300), JSON.stringify(window.__legion.state).slice(0, 300)]))
    throw e
  })
  await page.waitForTimeout(500)
  await press(page, mobile, '[data-lg="ready"]', 'Space')
  await until(page, (d) => d.phase === 'live')
}
const tag = (mobile) => (mobile ? 'iphone' : 'desktop')
async function playOrder(page, mobile, opts = {}) {
  const d0 = await until(page, (d) => d.phase === 'brief')
  const id = ['form', 'advance', 'testudo', 'pila', 'gladius', 'relief'][d0.beat]
  const beat = d0.beat
  await ready(page, mobile)
  const go = () => press(page, mobile, '[data-lg="go"]', 'Space')
  if (id === 'form') {
    await page.waitForTimeout(700)
    await go()
    await until(page, (d) => d.order?.la === 'Dirigite aciem!')
    await page.waitForTimeout(900)
    await shot(page, tag(mobile) + '-1-line-formed')
  } else if (id === 'advance') {
    if (opts.early) {
      // Stepping off before the cornu: shouted at, Ordo drops.
      const before = (await state(page)).ordo
      await go()
      const d = await until(page, (d) => d.ordo < before)
      assert.match(d.shout, /cornu/, 'early step is called out')
    }
    await until(page, (d) => d.order?.la === 'Signa inferte!')
    await go()
  } else if (id === 'testudo') {
    if (mobile) await page.locator('[data-hold]').dispatchEvent('pointerdown', { pointerId: 1 })
    else await page.keyboard.down(' ')
    await until(page, (d) => d.t > 1.35)
    await shot(page, tag(mobile) + '-2-testudo-arrows')
    await until(page, (d) => d.t > 6.7)
    if (mobile) await page.locator('[data-hold]').dispatchEvent('pointerup', { pointerId: 1 })
    else await page.keyboard.up(' ')
  } else if (id === 'pila') {
    for (const [lo, hi] of [
      [12, 20],
      [7, 13],
    ]) {
      await until(page, (d) => d.window && d.window[0] === lo && d.gap <= hi - 2 && d.gap >= lo)
      await go()
    }
    await page.waitForTimeout(350)
    await shot(page, tag(mobile) + '-3-pila-volley')
  } else if (id === 'gladius') {
    await go()
    await until(page, (d) => d.want === 'melee' && d.order?.la === 'Ferite!')
    let shotTaken = false,
      chased = false
    for (;;) {
      const d = await state(page)
      if (d.phase !== 'live' || d.beat !== beat) break
      const c = d.cue
      if (c && !c.handled) {
        if (c.kind === 'shield' || c.kind === 'cover') await press(page, mobile, '[data-lg="shield"]', 'a')
        else if (c.kind === 'stab') await press(page, mobile, '[data-lg="stab"]', 'd')
        else if (c.kind === 'bait' && opts.chase && !chased) {
          chased = true
          const before = d.ordo
          await press(page, mobile, '[data-lg="chase"]', 'c')
          const after = await state(page)
          assert.ok(after.ordo < before && /file/.test(after.shout), 'chasing breaks ranks')
        }
        if (!shotTaken && c.kind === 'stab') {
          await page.waitForTimeout(200)
          await shot(page, tag(mobile) + '-4-melee')
          shotTaken = true
        }
        await page.waitForTimeout(c.kind === 'bait' ? 400 : 150)
      }
      await page.waitForTimeout(80)
    }
  } else if (id === 'relief') {
    await until(page, (d) => d.order?.la === 'Primi, recedite!')
    await go()
    await until(page, (d) => d.relief > 0.45)
    await shot(page, tag(mobile) + '-5-rotation')
  }
  const d = await until(page, (d) => d.marks.length > beat || d.phase === 'end')
  return d.marks[beat]
}

async function run(page, mobile) {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await start(page)
  await openDrill(page, mobile)
  assert.ok(await page.locator('[data-act="legion start"]').count(), 'Fall in offered')
  await page.locator('[data-act="legion start"]').click()
  await page.waitForSelector('#legion:not([hidden])')
  assert.ok(await page.evaluate(() => document.body.classList.contains('legion')), 'set piece on')
  await page.waitForTimeout(1200)
  await shot(page, tag(mobile) + '-0-brief')
  const marks = []
  // Orders 1-2, then leave and resume from Decimus.
  marks.push(await playOrder(page, mobile))
  marks.push(await playOrder(page, mobile, { early: !mobile }))
  await page.waitForSelector('[data-lg="ready"]')
  await press(page, mobile, '[data-lg="pause"]', 'Escape')
  await page.locator('[data-lg="leave"]').click()
  await page.waitForTimeout(600)
  assert.ok(!(await page.evaluate(() => document.body.classList.contains('legion'))), 'left the field')
  const saved = await stored(page)
  assert.equal(saved.legion.at.beat, 2, 'checkpoint at order 3')
  assert.deepEqual(saved.legion.at.marks, marks)
  // Reload: the checkpoint survives, and Decimus offers Resume.
  await page.reload()
  await page.click('#begin')
  await page.waitForTimeout(900)
  assert.equal((await stored(page)).legion.at.beat, 2, 'checkpoint survives a reload')
  await openDrill(page, mobile)
  await page.locator('[data-act="legion resume"]').click()
  await page.waitForSelector('#legion:not([hidden])')
  assert.equal((await state(page)).beat, 2, 'resumed at the testudo')
  for (let i = 2; i < 6; i++) marks.push(await playOrder(page, mobile, { chase: !mobile }))
  const d = await until(page, (d) => d.phase === 'end')
  await page.waitForTimeout(1500)
  await shot(page, tag(mobile) + '-6-reward')
  const fps = await page.evaluate(() => ({ ...window.__legion.fps(), triangles: window.__legion.triangles, calls: window.__legion.calls }))
  const after = await stored(page)
  assert.ok(d.result.win, 'the line held: ' + JSON.stringify(d.result))
  assert.ok(after.kit.owned.includes('phalerae'), 'phalerae awarded')
  assert.equal(after.legion.wins, 1)
  assert.ok(after.xp.Brawling > 0)
  assert.ok(!after.legion.at, 'checkpoint cleared')
  await page.locator('[data-lg="home"]').click()
  await page.waitForTimeout(500)
  assert.ok(!(await page.evaluate(() => document.body.classList.contains('legion'))), 'back in Rome')
  // Completed: the Journal lists it as done.
  if (mobile) await page.click('[data-open="Journal"]')
  else await page.keyboard.press('j')
  await page.waitForTimeout(400)
  assert.ok((await page.locator('#done').textContent()).includes('The Muster Line'), 'listed as completed')
  assert.deepEqual(errors, [], 'no page errors')
  return { marks: d.marks, total: d.result.total, ordo: d.result.ordo, fps }
}

const phone = await webkit.launch()
try {
  const page = await phone.newPage({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
  report.webkitIphone = await run(page, true)
} finally {
  await phone.close()
}
const chrome = await chromium.launch({ channel: process.env.CHANNEL || 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await chrome.newPage({ viewport: { width: 1440, height: 900 } })
  report.chromeDesktop = await run(page, false)
} finally {
  await chrome.close()
}
await writeFile(out + '/report.json', JSON.stringify(report, null, 2))
console.log(JSON.stringify(report, null, 2))
server.close()
