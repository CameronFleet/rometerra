// Round 12 (desktop): keyboard walking and camera, shortcuts, docked side panel,
// UI scale, tooltips, no browser menu - in Chrome at 1440x900 and 1920x1080 -
// plus an iPhone-size WebKit pass that compares the HUD layout with BASE_URL
// (an older build) when given.
import { go } from './go.js'
import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { once } from 'node:events'
import { fresh, saveKey } from '../src/game/game.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { chromium, webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = process.env.OUT || 'screenshots/round12'
await mkdir(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const errors = []
let slot = 0
async function start(page, data) {
  slot++
  await page.addInitScript(
    ([k, d, i]) => {
      if (location.search === '?slot=' + i && d) localStorage.setItem(k, JSON.stringify(d))
    },
    [saveKey, data, slot],
  )
  // A read-only probe of the camera's yaw (round 13: the street camera's boom and fades move labels, so the turn
  // direction is checked on the yaw itself).
  await page.route('**/main.js', async (r) => {
    const response = await r.fetch()
    await r.fulfill({ response, body: (await response.text()) + '\nwindow.__yaw=()=>view.yaw' })
  })
  await page.goto(url + '/?slot=' + slot)
  await page.click('#begin')
  await page.waitForTimeout(900)
}
const state = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
const shot = (page, name, opts = {}) => page.screenshot({ path: out + '/' + name + '.png', ...opts })
const box = (page, sel) => page.locator(sel).first().boundingBox()
const save = { ...fresh(), track: 'main', tips: 31, bag: { bread: 3, water: 2 } }

const chrome = await chromium.launch({ channel: process.env.CHANNEL || 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await chrome.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('pageerror', (e) => errors.push(e.message))
  await start(page, save)
  // Layout: scaled HUD, docked inventory, tab bar replaced.
  assert.ok(await page.locator('body.desk.docked').count(), 'desktop layout on')
  assert.ok(await page.locator('#dock section[data-page="Inventory"] .satchel').isVisible(), 'inventory docked')
  assert.ok(!(await page.locator('nav').isVisible()), 'tab bar replaced by the dock')
  const ui = Number(await page.evaluate(() => getComputedStyle(document.body).getPropertyValue('--ui')))
  assert.ok(ui > 1.1 && ui < 1.3, 'auto UI scale at 1440x900: ' + ui)
  const header = await box(page, '#profile')
  assert.ok(header.height > 61 * 1.1, 'HUD scaled up')
  const dock = await box(page, '#dock')
  const radar = await box(page, '#radar')
  assert.ok(dock.y > radar.y + radar.height, 'dock below the minimap')
  const trail = await box(page, '#trail')
  assert.ok(trail.x + trail.width < dock.x, 'quest card clear of the dock')
  await shot(page, 'after-1440-hud')

  // E talks to the nearest person; Enter and Space advance the dialogue.
  await page.keyboard.press('e')
  await page.waitForSelector('#nextLine', { timeout: 15000 })
  await page.waitForTimeout(1200)
  const line0 = await page.locator('#line').textContent()
  await shot(page, 'dialogue-desktop')
  await page.keyboard.press('Enter')
  await page.waitForTimeout(900)
  const line1 = await page.locator('#line').textContent()
  assert.notEqual(line1, line0, 'Enter advances')
  // A conversation owns the keyboard: WASD, E and Tab don't walk off mid-sentence.
  await page.keyboard.down('w')
  await page.waitForTimeout(300)
  await page.keyboard.up('w')
  await page.keyboard.press('Tab')
  assert.ok(await page.locator('#line').isVisible(), 'dialogue stays open under WASD and Tab')
  if (await page.locator('#nextLine').count()) {
    await page.keyboard.press(' ')
    await page.waitForTimeout(900)
    assert.notEqual(await page.locator('#line').textContent(), line1, 'Space advances')
  }
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)

  // WASD walks (camera-relative), Shift runs, release stops.
  const a = await state(page)
  await page.keyboard.down('w')
  await page.waitForTimeout(900)
  assert.ok(await page.evaluate(() => !document.body.classList.contains('moving')), 'no route while steering')
  await page.keyboard.up('w')
  await page.waitForTimeout(300)
  const b = await state(page)
  const walked = Math.hypot(b.x - a.x, b.z - a.z)
  assert.ok(walked >= 2, 'W walks: ' + walked)
  await page.keyboard.down('Shift')
  await page.keyboard.down('s')
  await page.waitForTimeout(900)
  await page.keyboard.up('s')
  await page.keyboard.up('Shift')
  await page.waitForTimeout(300)
  const c = await state(page)
  const ran = Math.hypot(c.x - b.x, c.z - b.z)
  assert.ok(ran > walked * 1.4, 'Shift runs: ' + ran + ' vs ' + walked)
  // It stops cleanly: no drift after release.
  await page.waitForTimeout(500)
  const d = await state(page)
  assert.equal(Math.hypot(d.x - c.x, d.z - c.z), 0, 'stops on release')
  // Keyboard cancels an auto-walk.
  await go(page)
  await page.waitForTimeout(250)
  const auto = await page.evaluate(() => document.body.classList.contains('moving'))
  await page.keyboard.down('a')
  await page.waitForTimeout(400)
  await page.keyboard.up('a')
  await page.waitForTimeout(700)
  assert.ok(!(await page.evaluate(() => document.body.classList.contains('moving'))), 'WASD cancels auto-walk (was ' + auto + ')')

  // Arrow keys orbit and tilt.
  await page.keyboard.press('r')
  await page.waitForTimeout(700)
  const marker = '#labels button'
  const m0 = await box(page, marker)
  await page.keyboard.down('ArrowLeft')
  await page.waitForTimeout(450)
  await page.keyboard.up('ArrowLeft')
  await page.waitForTimeout(500)
  const m1 = await box(page, marker)
  assert.ok(Math.abs(m1.x - m0.x) > 20, 'ArrowLeft turns the camera')
  // Inverted 18 Dec: ArrowLeft now swings the view like a rightward drag,
  // ArrowRight the other way. Compared on the camera's yaw.
  const yaw = () => page.evaluate(() => window.__yaw())
  const ya = await yaw()
  await page.keyboard.down('ArrowLeft')
  await page.waitForTimeout(300)
  await page.keyboard.up('ArrowLeft')
  const yb = await yaw()
  await page.mouse.move(500, 600)
  await page.mouse.down({ button: 'right' })
  await page.mouse.move(560, 600, { steps: 4 })
  await page.mouse.up({ button: 'right' })
  await page.waitForTimeout(300)
  const yc = await yaw()
  assert.equal(Math.sign(yb - ya), Math.sign(yc - yb), 'ArrowLeft turns like a rightward drag (inverted)')
  await page.keyboard.press('r')
  await page.waitForTimeout(700)
  const n0 = await box(page, marker)
  const yr = await yaw()
  await page.keyboard.down('ArrowRight')
  await page.waitForTimeout(450)
  await page.keyboard.up('ArrowRight')
  await page.waitForTimeout(500)
  const n1 = await box(page, marker)
  assert.ok(Math.abs((await yaw()) - yr) > 0.1, 'ArrowRight turns the camera')
  assert.equal(Math.sign((await yaw()) - yr), -Math.sign(yb - ya), 'ArrowRight turns opposite to ArrowLeft')
  await page.keyboard.press('r')
  await page.waitForTimeout(700)
  const t0 = await box(page, marker)
  await page.keyboard.down('ArrowUp')
  await page.waitForTimeout(500)
  await page.keyboard.up('ArrowUp')
  await page.waitForTimeout(500)
  const t1 = await box(page, marker)
  assert.ok(Math.abs(t1.y - t0.y) > 10, 'ArrowUp tilts the camera')
  await page.keyboard.press('r')
  await page.waitForTimeout(700)
  // Mouse: drag and right-drag orbit, wheel zooms.
  const r0 = await box(page, marker)
  await page.mouse.move(500, 600)
  await page.mouse.down({ button: 'right' })
  await page.mouse.move(640, 600, { steps: 6 })
  await page.mouse.up({ button: 'right' })
  await page.waitForTimeout(500)
  const r1 = await box(page, marker)
  assert.ok(Math.abs(r1.x - r0.x) > 20, 'right-drag orbits')
  await page.mouse.wheel(0, -300)
  await page.waitForTimeout(500)
  assert.ok(Math.abs((await box(page, marker)).y - r1.y) > 4, 'wheel zooms')
  await page.keyboard.press('r')
  await page.waitForTimeout(600)
  // No browser menu over the game.
  const blocked = await page.evaluate(() => {
    const e = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 500, clientY: 500 })
    document.querySelector('#world').dispatchEvent(e)
    const f = new MouseEvent('contextmenu', { bubbles: true, cancelable: true })
    document.querySelector('#profile').dispatchEvent(f)
    return e.defaultPrevented && f.defaultPrevented
  })
  assert.ok(blocked, 'right-click menu suppressed')

  // Shortcuts switch the dock tabs and open the map / settings / keys.
  for (const [key, name] of [['k', 'Skills'], ['j', 'Journal'], ['c', 'Equipment'], ['l', 'Journal'], ['p', 'Equipment'], ['i', 'Inventory']]) {
    await page.keyboard.press(key)
    await page.waitForTimeout(150)
    assert.equal(await page.locator('#dock section').getAttribute('data-page'), name, key + ' opens ' + name)
  }
  await page.keyboard.press('m')
  await page.waitForTimeout(300)
  assert.equal(await page.locator('#veil section').getAttribute('data-page'), 'Map', 'M opens the map')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)
  assert.ok(await page.locator('#veil').isHidden(), 'Esc closes')
  await page.keyboard.press('h')
  await page.waitForTimeout(300)
  assert.ok(await page.locator('.keyhelp').isVisible(), 'H shows keys')
  await shot(page, 'keys-overlay')
  await page.keyboard.press('Escape')
  await page.keyboard.press('?')
  await page.waitForTimeout(200)
  assert.ok(await page.locator('.keyhelp').isVisible(), '? shows keys')
  await page.keyboard.press('Escape')
  // Keys never fire while typing.
  await page.evaluate(() => {
    const el = document.createElement('input')
    el.id = 'probe'
    document.body.append(el)
    el.focus()
  })
  await page.keyboard.type('kjm')
  assert.equal(await page.locator('#dock section').getAttribute('data-page'), 'Inventory', 'typing is ignored')
  assert.ok(await page.locator('#veil').isHidden(), 'typing opens nothing')
  await page.evaluate(() => document.querySelector('#probe').remove())

  // Tooltips with key hints.
  await page.hover('#dock [data-dock="Inventory"]')
  await page.waitForTimeout(600)
  const tip = await page.evaluate(() => getComputedStyle(document.querySelector('#dock [data-dock="Inventory"]'), '::after'))
  await shot(page, 'tooltip', { clip: { x: dock.x - 40, y: dock.y - 10, width: dock.width + 50, height: 190 } })
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('#dock [data-dock="Inventory"]'), '::after').content), '"Inventory (I)"')
  void tip
  await page.hover('[data-open="Settings"]:visible')
  await page.waitForTimeout(600)
  const cog = await box(page, '[data-open="Settings"]:visible')
  await shot(page, 'tooltip-cog', { clip: { x: cog.x - 160, y: cog.y - 10, width: 220, height: 120 } })
  assert.equal(await page.evaluate(() => getComputedStyle([...document.querySelectorAll('[data-open="Settings"]')].find((b) => b.offsetWidth)).cursor), 'pointer', 'pointer cursor')

  // Item actions straight from the docked panel: right-click, Eat, Drop.
  await page.mouse.move(700, 450)
  await page.locator('#dock [data-act="item bread"]').click({ button: 'right' })
  await page.waitForTimeout(300)
  assert.equal(await page.locator('#veil section').getAttribute('data-page'), 'itemMenu', 'right-click opens item actions')
  await shot(page, 'dock-item-menu')
  await page.locator('#veil [data-act="drop bread"]').click()
  await page.waitForTimeout(300)
  assert.ok(await page.locator('#veil').isHidden(), 'item menu closes after drop')
  assert.equal((await state(page)).bag.bread, 2, 'dropped one bread')
  assert.ok(await page.locator('#dock [data-act="recover"]').isVisible(), 'undo drop shown in the dock')
  await page.locator('#dock [data-act="recover"]').click()
  await page.waitForTimeout(200)
  assert.equal((await state(page)).bag.bread, 3, 'undo restores')
  // Hold (long press) also opens the menu.
  const slotBox = await box(page, '#dock [data-act="item water"]')
  await page.mouse.move(slotBox.x + 20, slotBox.y + 20)
  await page.mouse.down()
  await page.waitForTimeout(600)
  await page.mouse.up()
  await page.waitForTimeout(200)
  assert.equal(await page.locator('#veil section').getAttribute('data-page'), 'itemMenu', 'hold opens item actions')
  await page.keyboard.press('Escape')
  // Equip from the Equipment tab.
  await page.keyboard.press('c')
  await page.waitForTimeout(400)
  await shot(page, 'dock-equipment')
  await page.keyboard.press('i')

  // Settings: UI scale slider and docked toggle.
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
  assert.equal(await page.locator('#veil section').getAttribute('data-page'), 'Settings', 'Esc opens Settings when idle')
  const slider = page.locator('#uiScale')
  await slider.scrollIntoViewIfNeeded()
  await slider.evaluate((el) => {
    el.value = 130
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
  await page.waitForTimeout(300)
  const big = Number(await page.evaluate(() => getComputedStyle(document.body).getPropertyValue('--ui')))
  assert.ok(Math.abs(big - Math.min(ui * 1.3, 900 / 600)) < 0.03 && big > ui * 1.2, 'slider sets the scale: ' + big)
  assert.equal(await page.locator('#uiScaleOut').textContent(), '130%')
  await shot(page, 'ui-scale-slider')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
  await shot(page, 'after-1440-ui130')
  assert.equal((await state(page)).uiScale, 130, 'scale saved')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)
  await page.locator('#uiScale').evaluate((el) => {
    el.value = 100
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
  assert.equal(await page.locator('#uiScaleOut').textContent(), 'Auto')
  await page.locator('#dockPref').selectOption('off')
  await page.waitForTimeout(200)
  assert.ok(!(await page.locator('#dock').isVisible()), 'dock can be turned off')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)
  assert.ok(await page.locator('nav').isVisible(), 'tab bar back without the dock')
  await page.keyboard.press('i')
  await page.waitForTimeout(200)
  assert.equal(await page.locator('#veil section').getAttribute('data-page'), 'Inventory', 'I opens the modal inventory')
  await shot(page, 'after-1440-undocked-inventory')
  await page.keyboard.press('i')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)
  await page.locator('#dockPref').selectOption('on')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
  assert.ok(await page.locator('#dock section .satchel').isVisible(), 'dock back on')

  // Tab targets the nearest rival; WASD breaks away.
  await page.keyboard.press('Tab')
  await page.waitForFunction(() => !document.querySelector('#fieldEat').hidden, null, { timeout: 25000 })
  await shot(page, 'tab-target')
  await page.keyboard.down('s')
  await page.waitForTimeout(500)
  await page.keyboard.up('s')
  await page.waitForTimeout(300)
  assert.ok(await page.locator('#fieldEat').isHidden(), 'WASD breaks away from a fight')
  await page.close()

  // A small laptop window: the scale is clamped so the quest card and dock fit.
  const small = await chrome.newPage({ viewport: { width: 1024, height: 700 } })
  small.on('pageerror', (e) => errors.push(e.message))
  await start(small, { ...save, uiScale: 150 })
  const [q, k] = [await box(small, '#trail'), await box(small, '#dock')]
  assert.ok(q.x >= 0 && q.x + q.width < k.x, 'quest card fits beside the dock at 1024x700 and 150%')
  await shot(small, 'after-1024-ui150')
  await small.close()

  // 1920x1080 and an old save from round 10.
  const wide = await chrome.newPage({ viewport: { width: 1920, height: 1080 } })
  wide.on('pageerror', (e) => errors.push(e.message))
  const legacy = JSON.parse(await readFile(new URL('./fixtures/1af1a41.json', import.meta.url), 'utf8'))
  await start(wide, legacy)
  assert.ok(await wide.locator('#dock section .satchel').isVisible(), 'old save loads with the dock')
  const ui2 = Number(await wide.evaluate(() => getComputedStyle(document.body).getPropertyValue('--ui')))
  assert.ok(ui2 > 1.35, '1080p scale ' + ui2)
  await shot(wide, 'after-1920-hud')
  await wide.close()
} finally {
  await chrome.close()
}

// iPhone: no desktop layout, same HUD boxes as the previous build.
const phone = await webkit.launch()
try {
  const ids = ['#profile', '#health', '#radar', '#mp', '#trail', 'nav', '#expand']
  const measure = async (base) => {
    const page = await phone.newPage({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
    page.on('pageerror', (e) => errors.push(e.message))
    await page.addInitScript(([k, d]) => localStorage.getItem(k) || localStorage.setItem(k, JSON.stringify(d)), [saveKey, save])
    await page.goto(base)
    await page.locator('#begin').tap()
    await page.waitForTimeout(1200)
    const rects = await page.evaluate((ids) => ids.map((q) => {
      const r = document.querySelector(q)?.getBoundingClientRect()
      return r && [q, Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)].join(' ')
    }), ids)
    return { page, rects }
  }
  const now = await measure(url)
  assert.equal(await now.page.locator('body.desk').count(), 0, 'no desktop layout on iPhone')
  assert.ok(await now.page.locator('#dock').isHidden(), 'no dock on iPhone')
  assert.ok(await now.page.locator('nav').isVisible(), 'tab bar on iPhone')
  await now.page.locator('nav [data-open="Inventory"]').tap()
  await now.page.waitForTimeout(400)
  assert.equal(await now.page.locator('#veil section').getAttribute('data-page'), 'Inventory', 'inventory opens from the tab bar')
  await shot(now.page, 'iphone-after-inventory')
  await now.page.locator('#veil .close').tap()
  await now.page.waitForTimeout(300)
  await shot(now.page, 'iphone-after')
  if (!process.env.BASE_URL) console.log('SKIPPED: iPhone comparison with the previous build (set BASE_URL)')
  if (process.env.BASE_URL) {
    const before = await measure(process.env.BASE_URL)
    await shot(before.page, 'iphone-before')
    assert.deepEqual(now.rects, before.rects, 'iPhone HUD layout unchanged')
    console.log('iPhone HUD boxes match the previous build')
  }
} finally {
  await phone.close()
  server.close()
}
assert.deepEqual(errors, [], 'no page errors')
console.log('round 12 desktop playtest passed')
