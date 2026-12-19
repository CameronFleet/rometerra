// M1 opening playtest (WebKit, iPhone size): a new game's Begin shows the First
// Day's title card (5 January) and the rent scene, the lessons run with the
// prologue's words (Flavia's round of twelve letters, no grain story), the last
// lesson follows The First Day, Flavia gives the letter for Aquila, and The
// Morning Call's card follows. Skip tutorial on a new game leaves the prologue
// followed. Screenshots: .playtest/m1-opening/.
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { saveKey } from '../game.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
const out = '.playtest/m1-opening/'
mkdirSync(out, { recursive: true })
const browser = await webkit.launch()
try {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(30000)
  const url = 'http://127.0.0.1:' + server.address().port
  const state = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
  const shot = async (name) => {
    await page.waitForTimeout(350)
    await page.screenshot({ path: out + name + '.png', scale: 'css' })
  }
  const act = (k) =>
    page.evaluate((k) => {
      const b = document.createElement('button')
      b.dataset.act = k
      b.hidden = true
      document.body.append(b)
      b.click()
      b.remove()
    }, k)
  const seed = async (f) => {
    await page.evaluate(
      ([k, f]) => {
        const s = new Function('s', f)(JSON.parse(localStorage.getItem(k)))
        localStorage.setItem(k, JSON.stringify(s))
        Storage.prototype.setItem = () => {}
      },
      [saveKey, f],
    )
    await page.reload()
    await page.tap('#begin')
  }
  // 1. Begin: the title card, then the rent.
  await page.goto(url)
  await page.waitForSelector('#begin')
  assert.match(await page.locator('#welcome').textContent(), /The First Day.*Rent overdue/)
  await shot('01-welcome')
  await page.tap('#begin')
  await page.waitForSelector('#questCard:not([hidden])')
  assert.match(await page.locator('#questCard').textContent(), /Non\. Ian\..*5 January.*The First Day.*Nones of January.*Rent overdue/s)
  assert.equal(await page.locator('#film:not([hidden])').count(), 0, 'no Rubicon flyover before the Nones')
  await shot('02-title-card')
  await page.tap('#questCard button')
  await page.waitForSelector('#line')
  assert.match(await page.locator('.speaker strong').textContent(), /Sextus Murrius|Murrius/)
  await shot('03-rent')
  await page.tap('#skipLine')
  await page.tap('[data-act="m1 next prologue"]')
  let s = await state()
  assert.equal(s.quests.prologue.at, 2)
  assert.equal(s.intro, 0)
  assert.match(await page.locator('#quest').textContent(), /1\/13.*Tap the street to walk/)
  await shot('04-lesson-walk')
  // 2. Flavia's lesson: the round of twelve letters, then the cutpurse.
  await seed('s.intro = 2; return s')
  await page.tap('#advance')
  await page.waitForSelector('#line', { timeout: 60000 })
  const lines = []
  for (let i = 0; i < 6; i++) {
    lines.push((await page.locator('.speaker strong').textContent()) + ': ' + (await page.locator('#line').textContent()))
    if (!(await page.locator('#nextLine').count())) break
    await page.tap('#nextLine')
    await page.waitForTimeout(500)
  }
  console.log(lines.join('\n'))
  assert.match(lines.join(' '), /Flavia: Twelve letters/)
  assert.doesNotMatch(lines.join(' '), /grain/i)
  await shot('05-flavia-lesson')
  assert.match(await page.locator('[data-act=train]').textContent(), /satchel/)
  // 3. The last lesson: follow The First Day in the Journal; then back to Flavia.
  await act('close')
  await seed('s.intro = 12; return s')
  await page.tap('#quest')
  await page.waitForSelector('.nextBest')
  assert.match(await page.locator('.nextBest').textContent(), /The First Day/)
  await shot('06-journal-follow')
  await page.tap('.nextBest [data-act="m1 follow prologue"]')
  await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).intro === undefined, saveKey).catch(() => {})
  await page.waitForTimeout(400)
  assert.match(await page.locator('#quest').textContent(), /The First Day.*thirteenth letter/)
  await shot('07-back-to-flavia')
  await page.tap('#advance')
  await page.waitForSelector('[data-act="m1 next prologue"], #skipLine', { timeout: 90000 })
  await page.waitForTimeout(1500)
  assert.match(await page.locator('#line').textContent(), /pay|thirteenth/)
  await shot('08-the-letter')
  await page.tap('#skipLine')
  await page.tap('[data-act="m1 next prologue"]')
  await page.waitForSelector('#questCard:not([hidden])')
  s = await state()
  assert.ok(s.quests.prologue.done)
  assert.ok(s.quests['morning-call'], 'The Morning Call follows')
  assert.equal(s.focus, 'q:morning-call')
  assert.match(await page.locator('#questCard').textContent(), /6 January.*The Morning Call/s)
  await shot('09-morning-call-card')
  await page.tap('#questCard button')
  assert.match(await page.locator('#quest').textContent(), /The Morning Call.*Aquila/)
  await shot('10-strip')
  assert.equal(s.track, 'orders', 'no grain story tracked')
  // 4. Skip tutorial on a new game: the prologue is followed, its card waits for Go.
  const p2 = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  p2.on('pageerror', (e) => errors.push(e.message))
  await p2.goto(url)
  await p2.tap('#seasoned')
  await p2.waitForTimeout(600)
  assert.match(await p2.locator('#quest').textContent(), /The First Day.*Read the page/)
  await p2.tap('#advance')
  await p2.waitForSelector('#questCard:not([hidden])')
  await p2.screenshot({ path: out + '11-skip-card.png', scale: 'css' })
  assert.deepEqual(errors, [])
  console.log('M1 opening playtest passed')
} finally {
  await browser.close()
  server.close()
}
