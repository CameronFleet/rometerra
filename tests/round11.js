import { go } from './go.js'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { fresh, saveKey } from '../src/game/game.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
const browser = await webkit.launch()
const out = process.env.OUT || 'screenshots/round11'
await mkdir(out, { recursive: true })
const page = await browser.newPage({
  ...devices['iPhone 13'],
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
})
const errors = []
page.on('pageerror', (e) => {
  console.error(e)
  errors.push(e.message)
})
page.on('console', (m) => {
  if (m.type() === 'error') console.error(m.text().slice(0, 300))
})
page.setDefaultTimeout(12000)
const shot = async (name, ms = 360) => {
  await page.waitForTimeout(ms)
  console.log(name)
  return page.screenshot({ path: out + '/' + name + '.png' })
}
const tap = (sel) => page.locator(sel).first().tap()
const act = (k) => tap('[data-act="' + k + '"]')
const nav = (name) => tap('nav [data-open="' + name + '"]')
const state = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
let slot = 0
async function start(s) {
  slot++
  await page.addInitScript(
    ([k, data, i]) => {
      if (location.search === '?slot=' + i) {
        if (data) localStorage.setItem(k, JSON.stringify(data))
        else if (data === null) localStorage.removeItem(k)
      }
    },
    [saveKey, s, slot],
  )
  await page.goto('http://127.0.0.1:' + server.address().port + '/?slot=' + slot)
  await tap('#begin')
  await page.waitForTimeout(300)
}
// Expose the existing world-tap handler for reproducible pavement coordinates.
await page.route('**/main.js', async (r) => {
  const response = await r.fetch()
  await r.fulfill({ response, body: (await response.text()) + '\nwindow.walkTo=travel' })
})
// Inspect actual rendered transforms on the two Capitoline climbs.
await page.route('**/view.js', async (r) => {
  const response = await r.fetch()
  const body = (await response.text()).replace(
    'renderer.render(scene, camera)',
    '$&;window.actorFrame=performance.now();if(path.length && p.x===-65)(window.climb??=[]).push([camera.fov,...hero.g.matrixWorld.elements])',
  )
  await r.fulfill({ response, body })
})
const slotSave = (more = {}) => ({ ...fresh(), track: 'main', tips: 15, ...more })
const rect = (sel) => page.locator(sel).boundingBox()
const waitWalk = () => page.waitForSelector('body.moving')
const idle = () => page.waitForSelector('body:not(.moving)')
async function resize(dx) {
  const r = await rect('#resize')
  await page.mouse.move(r.x + 22, r.y + 22)
  await page.mouse.down()
  await page.mouse.move(r.x + 22 + dx, r.y + 22, { steps: 8 })
  await page.mouse.up()
  await idle()
  assert.equal(await page.locator('body.moving').count(), 0)
  const m = await rect('#radar'),
    c = await rect('[data-open="Settings"]:visible')
  assert.ok(c.y >= m.y + m.height - 1 && c.width >= 44)
}
try {
  await start(null)
  const skipFilm = async () => {
    await tap('#film button')
    await page.waitForSelector('body:not(.flying)')
    await page.waitForFunction(() => performance.now() - window.actorFrame < 350)
  }
  await shot('flyover-1', 800)
  await skipFilm()
  await page.touchscreen.tap(194, 590)
  await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).intro === 1, saveKey)
  await shot('tutorial-minimap')
  const radar = await rect('#radar')
  await page.touchscreen.tap(radar.x + radar.width * 0.48, radar.y + radar.height * 0.26)
  await page.waitForSelector('#film button')
  await shot('flyover-2', 700)
  await skipFilm()
  await idle()
  if (!(await page.isVisible('#skipLine'))) await go(page)
  await tap('#skipLine')
  await act('train')
  await shot('flyover-3', 850)
  await skipFilm()
  await go(page)
  await page.waitForSelector('.mark.self:visible')
  await shot('tutorial-fight', 370)
  await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).intro === 4, saveKey, {
    timeout: 45000,
  })
  await nav('Inventory')
  await act('item bread')
  await act('use bread')
  await nav('Equipment')
  await act('slot shield')
  await act('equip parma')
  await act('close')
  await nav('Skills')
  assert.equal((await state()).intro, 7)
  await act('close')
  for (let i = 4; i <= 7; i++) {
    await go(page)
    await waitWalk()
    await page.waitForSelector('#film button', { timeout: 180000 })
    await shot('flyover-' + i, 800)
    if (i === 4) await page.keyboard.press('Escape')
    else if (i === 5) {
      await page.mouse.move(160, 310)
      await page.mouse.down()
      await page.waitForTimeout(740)
      await page.mouse.up()
      assert.equal(await page.locator('body.moving').count(), 0)
    } else await skipFilm()
    await page.waitForSelector('body:not(.flying)')
    assert.equal((await state()).intro, i + 4)
  }
  await nav('Journal')
  await act('track main')
  assert.ok((await state()).graduate)
  await start(slotSave())
  await tap('[data-open="Settings"]:visible')
  await act('new')
  await shot('restart-confirm')
  assert.equal((await state()).intro, undefined)
  await act('close')
  await nav('Journal')
  await shot('quests-tutorial')
  await act('close')
  await tap('[data-open="Settings"]:visible')
  await act('movies')
  await act('movie 6')
  await page.waitForTimeout(2800)
  await shot('capitol-wide')
  await skipFilm()
  await nav('Journal')
  await act('close')
  await shot('hud')
  await shot('cog')
  const m = await rect('#radar')
  await page.touchscreen.tap(m.x + m.width * 0.48, m.y + m.height * 0.26)
  await waitWalk()
  await page.waitForSelector('#walkFlag:visible')
  await shot('minimap-tap', 55)
  await idle()
  await shot('minimap-arrive')
  await page.waitForSelector('#walkFlag', { state: 'hidden', timeout: 5000 })
  await resize(105)
  await shot('minimap-small')
  await resize(-180)
  await shot('minimap-large')
  assert.ok((await state()).radar >= 230)
  await start(await state())
  assert.ok((await rect('#radar')).width >= 230)
  await start(slotSave())
  await tap('#bearing')
  await page.waitForSelector('#nextLine')
  await shot('dialogue-1', 1200)
  await tap('#line')
  await shot('dialogue-2', 850)
  await tap('#nextLine')
  await tap('#nextLine')
  await shot('dialogue-fact', 1550)
  await act('finish main')
  await page.waitForSelector('#bearing.edge')
  await shot('quest-arrow')
  await tap('#bearing.edge span')
  await waitWalk()
  await shot('quest-arrow-walk', 530)
  await go(page)
  await idle()
  await page.waitForSelector('#walkFlag', { state: 'hidden', timeout: 5000 })
  await nav('Journal')
  await shot('quests')
  await act('close')
  await start(slotSave({ step: 6 }))
  await go(page)
  await tap('#skipLine')
  await shot('dialogue-choice', 1400)
  await act('finish main')
  assert.equal((await state()).choice, 'flavia')
  for (const [i, [x, z]] of [
    [6, 1],
    [103, 1],
    [-6, -16],
  ].entries()) {
    await start(slotSave({ x, z }))
    await nav('Journal')
    await act('errand story' + i)
    await act('walk story' + i)
    await page.waitForSelector('#nextLine')
    await shot('newquest-' + (i + 1), 1150)
    if (i === 0) {
      for (let step = 1; step <= 3; step++) {
        await tap('#skipLine')
        await act('tale 0')
        assert.equal((await state()).tales[0], step)
        if (step < 3) await go(page)
      }
    }
  }
  await start(slotSave({ track: 'watch', tales: [3, 3, 3], step: 7, choice: 'flavia' }))
  await nav('Journal')
  await page.locator('.jr.done').last().scrollIntoViewIfNeeded()
  await shot('quests-done')
  await act('close')
  await tap('[data-open="Settings"]:visible')
  await tap('#testing summary')
  await shot('settings-testing')
  await act('browser')
  await shot('item-browser')
  await page.fill('#filter', 'Flatbread')
  await act('selectItem bread')
  await act('amount 5')
  await act('give bread')
  await shot('item-given')
  await act('close')
  await tap('[data-open="Settings"]:visible')
  await shot('test-badge')
  await tap('#testing summary')
  await act('levels')
  await page.fill('#lvBrawling', '9')
  await page.locator('#lvBrawling').blur()
  await shot('skill-editor')
  assert.equal((await state()).xp.Brawling, 1280)
  assert.ok((await state()).test)
  await start(slotSave({ x: -65, z: -7 }))
  await page.evaluate(() => walkTo({ x: -65, z: -21 }))
  await shot('slope-up', 650)
  await idle()
  await page.evaluate(() => walkTo({ x: -65, z: -7 }))
  await shot('slope-down', 650)
  await idle()
  const frames = await page.evaluate(() => window.climb)
  assert.ok(frames.length > 5)
  for (const [fov, ...e] of frames) {
    assert.equal(fov, 34)
    assert.ok(Math.hypot(e[4], e[5] - 1, e[6]) < 1e-6)
    for (const k of [0, 4, 8]) assert.ok(Math.abs(Math.hypot(...e.slice(k, k + 3)) - 1) < 1e-6)
  }
  assert.deepEqual(errors, [])
} catch (e) {
  console.log((await page.locator('body').innerText()).slice(-580))
  await shot('failure', 0)
  throw e
} finally {
  await browser.close()
  server.close()
}
