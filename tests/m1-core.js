// M1 core playtest (WebKit, iPhone size): a new journey opens on 5 January with no
// errors, Skills shows 13 skills with Pietas greyed, the generic quest runner plays
// the example quest's card, talk, reach, item and choice steps and mounts its
// mini-game, and the Journal shows Quests, Commentarii, Papers and Standing.
// Screenshots go to .playtest/m1-*.png.
import { go } from './go.js'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { saveKey, fresh } from '../game.js'
import { storyDate } from './m1-helpers.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
const browser = await webkit.launch()
const example = readFileSync(new URL('../quests/example.js', import.meta.url), 'utf8')
try {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(30000)
  // The example quest is a test fixture, not shipped: serve it to this page only.
  await page.route('**/quests/example.js', (r) => r.fulfill({ body: example, contentType: 'text/javascript' }))
  const url = 'http://127.0.0.1:' + server.address().port
  const state = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
  const shot = (name) => page.screenshot({ path: '.playtest/m1-' + name + '.png', scale: 'css' })
  const act = (k) =>
    page.evaluate((k) => {
      const b = document.createElement('button')
      b.dataset.act = k
      b.hidden = true
      document.body.append(b)
      b.click()
      b.remove()
    }, k)
  const registerExample = () =>
    page.evaluate(async () => {
      const [{ quests }, { register }, ex] = await Promise.all([import('/quests/index.js'), import('/quests/index.js'), import('/quests/example.js')])
      if (!quests['example-errand']) register(ex.quests)
    })
  // 1. A new journey: skip the tutorial.
  await page.goto(url)
  await page.tap('#seasoned')
  await page.waitForTimeout(800)
  let s = await state()
  assert.equal(s.version, 3)
  assert.equal(s.opening, true)
  assert.equal(s.calendar, 5)
  assert.match(await storyDate(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)), /Non\. Ian\..*5 January/)
  await shot('street')
  // 2. Skills: 13, Pietas greyed.
  await page.tap('#profile')
  await page.waitForSelector('.skills')
  assert.equal(await page.locator('.skills button').count(), 13)
  assert.equal(await page.locator('.skills button.locked').count(), 1)
  assert.match(await page.locator('.skills button.locked').textContent(), /Pietas.*Birds Will Not Be Hurried/)
  await page.locator('.skills button.locked').scrollIntoViewIfNeeded()
  await shot('skills')
  await page.keyboard.press('Escape')
  await act('close')
  // 3. The quest runner on the example quest.
  await registerExample()
  // Give a lamp for the item step: write the save, then reload before the page can save over it.
  const seed = async (v) => {
    await page.evaluate(
      ([k, v]) => {
        const s = typeof v === 'string' ? JSON.parse(v) : v(JSON.parse(localStorage.getItem(k)))
        localStorage.setItem(k, JSON.stringify(s))
        Storage.prototype.setItem = () => {}
      },
      [saveKey, v],
    )
    await page.reload()
  }
  const now = await state()
  now.bag.lamp = 1
  await seed(JSON.stringify(now))
  await page.tap('#begin')
  await registerExample()
  await act('m1 begin example-errand')
  await page.waitForSelector('#questCard:not([hidden])')
  assert.match(await page.locator('#questCard header').textContent(), /a\.d\. VIII Id\. Ian\./)
  await shot('card')
  await page.tap('#questCard button')
  assert.match(await page.locator('#quest').textContent(), /A Letter for the Capitol.*Flavia/)
  const step = async () => (await state()).quests['example-errand'].at
  // talk at Flavia: Go walks there and the conversation opens (W7: since W7-polish it opens by itself
  // when he already stands at the step's place, as he does at the spawn by Flavia).
  await page.waitForTimeout(800)
  if (!(await page.locator('#skipLine').isVisible())) await go(page)
  await page.waitForSelector('[data-act="m1 next example-errand"], #skipLine', { timeout: 60000 })
  await page.tap('#skipLine')
  await page.tap('[data-act="m1 next example-errand"]')
  assert.equal(await step(), 2)
  // reach the Capitol (a street thug may interrupt the walk: tap Go again)
  for (let i = 0; i < 30 && (await step()) < 3; i++) {
    await go(page).catch(() => {})
    await page.waitForTimeout(4000)
  }
  if ((await step()) < 3) await shot('debug')
  assert.equal(await step(), 3)
  // item at Gaius
  await go(page)
  await page.waitForSelector('[data-act="m1 next example-errand"]', { timeout: 90000 })
  await page.tap('[data-act="m1 next example-errand"]')
  await page.waitForSelector('[data-act="m1 choose example-errand:mend"]')
  await shot('choice')
  await page.tap('[data-act="m1 choose example-errand:mend"]')
  await page.waitForFunction(([k]) => JSON.parse(localStorage.getItem(k)).quests['example-errand'].at === 5, [saveKey])
  s = await state()
  assert.equal(s.quests['example-errand'].at, 5)
  assert.equal(s.quests['example-errand'].flags.seal, 'mend')
  assert.equal(s.bag.lamp, undefined)
  // mini-game step mounts the built-in cipher game
  await act('m1 run example-errand')
  await page.waitForSelector('.mgStage canvas')
  await shot('minigame')
  await act('close')
  // 4. Journal with a finished quest, a paper and Dignitas (seeded save).
  const done = {
    ...fresh(),
    quests: { 'example-errand': { at: 8, done: true, flags: { seal: 'mend' } }, 'example-recollection': { at: 1, done: true } },
    papers: ['example-letter'],
    dignitas: 3,
    calendar: 7,
    rep: { scribes: 57 },
    unlocks: ['pietas'],
    vows: { known: ['jupiter', 'mars'] },
  }
  await seed(JSON.stringify(done))
  await page.tap('#begin')
  await registerExample()
  await page.tap(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
  await page.waitForSelector('.jTabs')
  await shot('journal')
  await act('m1 tab commentarii')
  await page.waitForSelector('.diary h3')
  // The two example pages, plus The First Day's page: saves without the new-journey flag count it as done (F3).
  assert.equal(await page.locator('article.diary').count(), 3)
  await shot('commentarii')
  await act('m1 tab papers')
  await act('m1 paper example-letter')
  await page.waitForSelector('.paper')
  assert.match(await page.locator('.paper').textContent(), /augur/)
  await act('m1 tab standing')
  await page.waitForSelector('text=Dignitas · 3')
  await shot('standing')
  assert.deepEqual(errors, [])
  console.log('M1 core playtest passed')
} finally {
  await browser.close()
  server.close()
}
