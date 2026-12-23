import { go } from './go.js'
import { arenaPlay } from './arena-bot.js'
// M1 opening playtest (WebKit, iPhone size): a new game's Begin shows the First
// Day's title card (5 January) and the rent scene, the lessons run with the
// prologue's words (Flavia's round of twelve letters, no grain story), the last
// lesson follows The First Day, Flavia gives the letter for Aquila, and The
// Morning Call's card follows. Skip tutorial on a new game leaves the prologue
// followed. Screenshots: .playtest/m1-opening/.
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { saveKey } from '../game.js'
import { storyDate } from './m1-helpers.js'
import { readFileSync } from 'node:fs'
import { places } from '../registry.js'
import '../quests/index.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
const out = '.playtest/m1-opening/'
mkdirSync(out, { recursive: true })
const browser = await webkit.launch()
// (A page left or loaded again while it was still fetching a file says so; a file that is not there answers 404, and counts.)
const errors = []
const listen = (p) => {
  p.on('pageerror', (e) => /Importing a module script failed/.test(e.message) || errors.push(e.message))
  p.on('response', (r) => r.status() >= 400 && /\.js(\?|$)/.test(r.url()) && errors.push(r.status() + ' ' + r.url()))
}
try {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  listen(page)
  page.setDefaultTimeout(30000)
  const url = 'http://127.0.0.1:' + server.address().port + (process.env.ROME_MAP === '2' ? '/?map=2' : '')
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
  assert.match(await page.locator('#quest').textContent(), /1\/12.*Tap the street to walk/)
  await shot('04-lesson-walk')
  // 2. Flavia's lesson: the round of twelve letters, then the cutpurse.
  await seed('s.intro = 2; return s')
  await go(page)
  await page.waitForSelector('#line', { timeout: 60000 })
  await page.waitForFunction(() => document.querySelector('#line')?.textContent.length > 24) // it is being typed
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
  // 2b. The courier round's stops are real deliveries (F3; three of them, four letters each, since
  // the clarity round of 21 Dec): Go to Gaius, hand over four letters, he answers; the Subura flyover follows (one of two in the First Day). The baths
  // are a delivery too, with no flyover. The minimap lesson sets off no flyover.
  await act('close')
  await seed('s.intro = 7; s.x = 70; s.z = -12; return s')
  assert.match(await page.locator('#quest').textContent(), /8\/12.*Letters 1–4.*Gaius/)
  await go(page)
  await page.waitForSelector('[data-act="m1 deliver subura"]', { timeout: 60000 })
  await shot('12-deliver-gaius')
  await page.tap('[data-act="m1 deliver subura"]')
  await page.waitForSelector('#line')
  await page.tap('#skipLine').catch(() => {})
  await page.waitForTimeout(300)
  assert.match(await page.locator('#line').textContent(), /brother-in-law|commission/)
  await shot('13-gaius-answers')
  await page.tap('[data-act="m1 delivered subura"]')
  await page.waitForTimeout(600)
  s = await state()
  assert.equal(s.intro, 8)
  assert.equal(await page.locator('#film:not([hidden])').count(), 1, 'the Subura flyover after the delivery')
  await shot('14-subura-flyover')
  await page.keyboard.press('Escape')
  await seed('s.intro = 8; return s')
  await go(page)
  await page.waitForSelector('[data-act="m1 deliver baths"]', { timeout: 60000 })
  await page.tap('[data-act="m1 deliver baths"]')
  // The eighth letter is for a dead man: where it goes is a choice, and the bath-keeper answers.
  await page.tap('#skipLine')
  await page.waitForFunction(() => /Balbus/.test(document.querySelector('#line')?.textContent), null, { timeout: 15000 }) // it is typed out
  await page.tap('[data-act="m1 letter baths:towel"]')
  await page.waitForSelector('#line')
  assert.match(await page.locator('.speaker strong').textContent(), /bath-keeper/i)
  await page.tap('#skipLine')
  await page.waitForSelector('[data-act="m1 delivered baths"]')
  await shot('15-deliver-baths')
  await page.tap('[data-act="m1 delivered baths"]')
  await page.waitForTimeout(600)
  assert.equal((await state()).intro, 10, 'then the Capitol: the Salt Quay round is retired')
  assert.equal(await page.locator('#film:not([hidden])').count(), 0, 'no flyover after the baths')
  // 3. The last lesson: follow The First Day in the Journal; then back to Flavia.
  await act('close')
  await seed('s.intro = 12; return s')
  await page.tap(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
  await page.waitForSelector('.nextBest')
  assert.match(await page.locator('.nextBest').textContent(), /The First Day/)
  await shot('06-journal-follow')
  await page.tap('.nextBest .actions [data-act="m1 log prologue"]') // the lesson: open its quest log
  await act('close')
  await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).intro === undefined, saveKey).catch(() => {})
  await page.waitForTimeout(400)
  assert.match(await page.locator('#quest').textContent(), /The First Day.*thirteenth letter/)
  await shot('07-back-to-flavia')
  await go(page)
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
  listen(p2)
  await p2.goto(url)
  await p2.tap('#seasoned')
  await p2.waitForTimeout(600)
  assert.match(await p2.locator('#quest').textContent(), /The First Day.*Read the page/)
  await go(p2)
  await p2.waitForSelector('#questCard:not([hidden])')
  await p2.screenshot({ path: out + '11-skip-card.png', scale: 'css' })
  // 5. A veteran (v2 save, level 26, 1800 d): no First Day and no rent; the resume card
  // names the new story; the Morning Call is a recollection with its date dimmed.
  const p3 = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  listen(p3)
  await p3.goto(url)
  await p3.evaluate(([k, v]) => localStorage.setItem(k, v), [saveKey, readFileSync(new URL('./fixtures/v2-veteran.json', import.meta.url), 'utf8')])
  await p3.reload()
  await p3.waitForSelector('#begin')
  const welcome = await p3.locator('#welcome').textContent()
  assert.match(welcome, /New story · Ink and Wax/)
  assert.doesNotMatch(welcome, /Rent overdue/)
  await p3.screenshot({ path: out + '16-veteran-welcome.png', scale: 'css' })
  await p3.tap('#begin')
  await p3.waitForTimeout(600)
  const vs = await p3.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
  assert.ok(vs.quests.prologue.done, 'the First Day is skipped')
  await p3.tap(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
  await p3.waitForSelector('.nextBest')
  assert.match(await p3.locator('.nextBest').textContent(), /New story · Ink and Wax.*The Morning Call/)
  await p3.screenshot({ path: out + '17-veteran-journal.png', scale: 'css' })
  await p3.tap('.nextBest [data-act="m1 begin morning-call"]')
  await p3.waitForSelector('#questCard:not([hidden])')
  const vcard = await p3.locator('#questCard').textContent()
  assert.match(vcard, /6 January.*Set down later/s)
  assert.match(vcard, /I set down here how I came to the treasury/)
  assert.match(await storyDate(await p3.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)), /6 January.*recollection/)
  await p3.screenshot({ path: out + '18-veteran-card.png', scale: 'css' })
  await p3.tap('#questCard button')
  await p3.waitForTimeout(400)
  assert.match(await p3.locator('#quest').textContent(), /The Morning Call/)
  assert.match(await p3.locator('#advance').getAttribute('title'), /The Morning Call/)
  // Mid-quest, the resume card names the story quest, not a public contract.
  await p3.reload()
  await p3.waitForSelector('#begin')
  assert.match(await p3.locator('.arrival h2').textContent(), /The Morning Call/)
  await p3.screenshot({ path: out + '19-veteran-resume.png', scale: 'css' })
  // 6. The end of the opening: after Nine Black Beans, a card lists what is open now.
  const p4 = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  listen(p4)
  await p4.goto(url)
  await p4.tap('#begin')
  await p4.waitForTimeout(400)
  const pt = places.puticuli
  await p4.evaluate(
    ([k, pt]) => {
      const s = JSON.parse(localStorage.getItem(k))
      delete s.intro
      s.graduate = true
      for (const id of ['prologue', 'morning-call', 'birds', 'seven-copies', 'rubicon', 'warnings', 'open-door']) s.quests[id] = { at: 99, done: true }
      s.unlocks = ['feud', 'grain', 'aerarium', 'pietas']
      s.calendar = 19
      s.quests.beans = { at: 7 }
      s.focus = 'q:beans'
      s.x = pt.x
      s.z = pt.z
      localStorage.setItem(k, JSON.stringify(s))
      Storage.prototype.setItem = () => {}
    },
    [saveKey, pt],
  )
  await p4.reload()
  await p4.tap('#begin')
  await p4.waitForTimeout(500)
  await go(p4)
  await p4.waitForSelector('[data-act^="m1 choose beans:"]', { timeout: 30000 }).catch(async (e) => {
    await p4.screenshot({ path: out + 'fail-end.png', scale: 'css' })
    console.log(JSON.stringify(await p4.evaluate((k) => { const s = JSON.parse(localStorage.getItem(k)); return [s.x, s.z, s.quests, s.focus] }, saveKey)))
    throw e
  })
  await p4.locator('[data-act^="m1 choose beans:"]').first().click()
  for (let i = 0; i < 3 && !(await p4.locator('#questCard.end:not([hidden])').count()); i++) {
    await p4.waitForSelector('#questCard:not([hidden])')
    await p4.tap('#questCard button')
    await p4.waitForTimeout(300)
  }
  await p4.waitForSelector('#questCard.end:not([hidden])')
  assert.match(await p4.locator('#questCard').textContent(), /End of the opening.*Feud.*grain.*Cacus.*Muster Line.*later update/s)
  await p4.screenshot({ path: out + '20-end-card.png', scale: 'css' })
  await p4.tap('#questCard [data-act="follow main"]')
  await p4.waitForTimeout(400)
  assert.equal((await p4.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)).track, 'main')
  assert.doesNotMatch(await p4.locator('#quest').textContent(), /Public contract/)
  await p4.screenshot({ path: out + '21-after-end.png', scale: 'css' })
  // 7. A long Go during a story step (the Forum to the Esquiline, ~680 m) offers a hired
  // litter; walking stays the default. Phone (tap) and desktop (mouse).
  for (const [tag, opts, touch] of [
    ['phone', { ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 }, true],
    ['desktop', { viewport: { width: 1280, height: 800 } }, false],
  ]) {
    const p5 = await browser.newPage(opts)
    listen(p5)
    const press = (sel) => (touch ? p5.tap(sel) : p5.click(sel))
    await p5.goto(url)
    await press('#begin')
    await p5.waitForTimeout(400)
    await p5.evaluate((k) => {
      const s = JSON.parse(localStorage.getItem(k))
      delete s.intro
      s.graduate = true
      for (const id of ['prologue', 'morning-call', 'birds', 'seven-copies', 'rubicon', 'warnings', 'open-door']) s.quests[id] = { at: 99, done: true }
      s.unlocks = ['feud', 'grain', 'aerarium', 'pietas']
      s.calendar = 19
      s.quests.beans = { at: 1 }
      s.focus = 'q:beans'
      s.gold = 5
      localStorage.setItem(k, JSON.stringify(s))
      Storage.prototype.setItem = () => {}
    }, saveKey)
    await p5.reload()
    await press('#begin')
    await p5.waitForTimeout(500)
    await go(p5)
    await p5.waitForSelector('[data-act="m1 litter beans"]')
    const offer = await p5.locator('#veil, .dock, body').first().textContent()
    assert.match(offer, /A long walk|Hire a litter · 1 d/)
    assert.match(await p5.locator('[data-act="m1 walk beans"]').getAttribute('class'), /primary/, 'walking is the default')
    await p5.screenshot({ path: out + '22-litter-offer-' + tag + '.png', scale: 'css' })
    const t0 = Date.now()
    await press('[data-act="m1 litter beans"]')
    // On foot this is about 70 s; the litter sets Lucius down at the door at once.
    await p5.waitForSelector('#skipLine', { timeout: 15000 })
    assert.ok(Date.now() - t0 < 15000)
    assert.match(await p5.locator('#info').textContent(), /4 d/, 'the bearers took their denarius')
    assert.match(await p5.locator('.speaker strong').textContent(), /Minucius|Publius/)
    await p5.screenshot({ path: out + '23-litter-arrived-' + tag + '.png', scale: 'css' })
    await p5.close()
  }
  // 8. The fight on the steps takes input, at desktop size with the mouse: Duck the
  // wind-up, Strike while Ursus is open, until he gives up the steps.
  {
    const p6 = await browser.newPage({ viewport: { width: 1280, height: 800 } })
    listen(p6)
    await p6.goto(url)
    await p6.click('#begin')
    await p6.waitForTimeout(400)
    await p6.evaluate((k) => {
      const s = JSON.parse(localStorage.getItem(k))
      delete s.intro
      s.graduate = true
      for (const id of ['prologue', 'morning-call', 'birds', 'seven-copies', 'rubicon', 'warnings']) s.quests[id] = { at: 99, done: true }
      s.unlocks = ['feud', 'pietas']
      s.flags = { 'rubicon-news': true, gang: 'brawling' }
      s.calendar = 17
      s.quests['open-door'] = { at: 7, flags: { crew: 'brawling' } }
      s.focus = 'q:open-door'
      s.xp.Brawling = 2000
      localStorage.setItem(k, JSON.stringify(s))
      Storage.prototype.setItem = () => {}
    }, saveKey)
    await p6.reload()
    await p6.click('#begin')
    await p6.waitForTimeout(500)
    await go(p6)
    // 20 Dec: the fight is in the street (arena.js): Ready, dodge the red, Continue on the win card.
    await p6.waitForFunction(() => window.__arena?.state, null, { timeout: 60000 })
    await p6.waitForTimeout(800)
    await p6.screenshot({ path: out + '24-fight-ready-desktop.png', scale: 'css' })
    const r = await arenaPlay(p6, { retry: true })
    assert.ok(['won', 'ended'].includes(r.result), 'Ursus beaten in the street (' + r.result + ')')
    assert.ok((r.steps || 0) + (r.stats?.booms || 0) > 0, 'Ursus telegraphed at least once (Lucius walked out of it)')
    await p6.screenshot({ path: out + '25-fight-won-desktop.png', scale: 'css' })
    await p6.close()
  }
  assert.deepEqual(errors, [])
  console.log('M1 opening playtest passed')
} finally {
  await browser.close()
  server.close()
}
