// Questlog round playtest (WebKit, iPhone 393x659@2 then desktop 1280x800):
//  1. The First Day done: every registered quest and The Feud are listed, each with a mark and a word for its state
//     (journal.js, design A of 24 Dec 2026); a locked quest opens its requirements with ✓/✗; the Locked button puts
//     the locked ones away and is remembered in localStorage (not in the save).
//  2. A mid-M1 save: done quests done, the current one started; the HUD's log button opens the
//     current quest's log (done steps struck through, the current step highlighted with Next:);
//     Show on map opens the map on the step's place.
//  3. (Until 23 Dec: the date strip in the street. The date is at the head of the Quests page now.)
//  4. Without ?dev=1 Settings has no Testing · quests; with it, Skip to The Open Door finishes
//     its prerequisites (green) and leaves it in progress, and the save is flagged dev.
// Screenshots: OUT (default ~/tiro/assets/rome-game/questlog/).
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { boot, harness, wait, sizes } from './m1-helpers.js'
import { saveKey } from '../src/game/game.js'
import { quests as reg } from '../quests/index.js'
import { prereqs } from '../src/game/dev-tools.js'

const OUT = process.env.OUT || homedir() + '/tiro/assets/rome-game/questlog'
mkdirSync(OUT, { recursive: true })
const env = await boot()
const total = Object.keys(reg).length
const results = {}
async function run(size) {
  const h = await harness(env, size, { out: OUT, prefix: size })
  const { page, act, press, state } = h
  const r = (results[size] = {})
  const shot = (name) => page.screenshot({ path: OUT + '/' + name + '-' + size + '.png' }).then(() => wait(50))
  const rows = () =>
    page.$$eval('.jr', (els) =>
      els.map((e) => ({
        id: e.dataset.act.split(' ')[2],
        status: ['done', 'active', 'ready', 'locked'].find((c) => e.classList.contains(c)),
        icon: !!e.querySelector('svg'),
        text: e.textContent,
      })),
    )
  const openJournal = async () => {
    await act('close')
    await press(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
    await wait(400)
    // (On a laptop a click on the tab already open folds the panel: once more opens it.)
    if (!(await page.locator('.jcs').first().isVisible())) await press('#dock [data-dock="Journal"]')
    await page.waitForSelector('.jcs')
  }
  const seed = async (fn) => {
    await page.evaluate(
      ([k, f]) => {
        const s = new Function('s', f)(JSON.parse(localStorage.getItem(k)))
        localStorage.setItem(k, JSON.stringify(s))
        Storage.prototype.setItem = () => {}
      },
      [saveKey, fn],
    )
    await page.reload()
    await page.waitForSelector('#begin')
    await h.click('#begin')
    await wait(1500)
  }

  // 1. A new journey (no ?dev=1).
  await page.goto(env.url)
  await h.click('#seasoned')
  await wait(1500)
  // Skip tutorial leaves The First Day to do, and until it is done the Journal shows only that.
  await press(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
  await page.waitForSelector('.nextBest')
  assert.equal(await page.locator('.jr').count(), 0, 'a beginner sees his one quest')
  await act('close')
  await seed(`
    delete s.intro
    s.quests = { prologue: { at: ${reg.prologue.steps.length}, done: true } }
    delete s.focus
    return s`)
  await openJournal()
  let list = await rows()
  assert.equal(list.length, total + 1, 'every registered quest and The Feud are listed from the start')
  let s = await state()
  const wants = (q) => (s.quests?.[q.id]?.done ? ['done'] : s.quests?.[q.id] ? ['active'] : ['ready', 'locked'])
  for (const q of list) assert.ok(wants(q).includes(q.status) && q.icon && /Done|Started|Ready|Locked/.test(q.text), q.id + ' has its state, a mark and a word')
  r.fresh = list.map((q) => q.id + ':' + q.status).join(' ')
  await shot('01-list-fresh')
  // A locked quest: its requirements with ✓/✗.
  await press('[data-act="m1 log seven-copies"]')
  await page.waitForSelector('.jq.locked')
  assert.ok(await page.locator('.jp .reqs li.no').count(), 'unmet requirements are crossed')
  assert.match(await page.locator('.jp').textContent(), /Finish The Birds Will Not Be Hurried/)
  assert.match(await page.locator('.jp').textContent(), /Will begin:/)
  await shot('02-locked-requirements')
  // The locked ones put away: remembered on the phone, not in the save (tests/journal.js has the rest).
  await press('.jback')
  await press('.jc.locked')
  assert.ok(!(await rows()).some((q) => q.status === 'locked'))
  assert.match(await page.evaluate(() => localStorage.getItem('rometerra-quests-away')), /locked/)
  assert.equal(JSON.stringify(await state()).includes('quests-away'), false, 'not in the save')
  await shot('03-list-hidden')
  await press('.jc.locked')
  assert.equal((await rows()).length, total + 1)

  // 2. A mid-M1 save: the prologue and The Morning Call done, The Birds in progress (step 4).
  await seed(`
    delete s.intro
    s.quests = { prologue: { at: ${reg.prologue.steps.length}, done: true }, 'morning-call': { at: ${reg['morning-call'].steps.length}, done: true }, birds: { at: 3 } }
    s.focus = 'q:birds'
    s.calendar = 6
    return s`)
  await openJournal()
  list = await rows()
  const colour = Object.fromEntries(list.map((q) => [q.id, q.status]))
  assert.equal(colour.prologue, 'done')
  assert.equal(colour['morning-call'], 'done')
  assert.equal(colour.birds, 'active')
  assert.equal(colour['seven-copies'], 'locked')
  r.mid = list.map((q) => q.id + ':' + q.status).join(' ')
  await shot('04-list-mid')
  // The HUD's current-quest button opens the Birds' log.
  await act('close')
  await page.waitForSelector('#trail:not([hidden])')
  if (!(await page.locator('#questNow').isVisible())) await press('#quest') // the line opens into the card
  const nb = await page.locator('#questNow').boundingBox()
  assert.ok(nb.width >= 44 && nb.height >= 44, 'the HUD button is at least 44 px (' + nb.width + 'x' + nb.height + ')')
  await shot('05-hud-button')
  await press('#questNow')
  await page.waitForSelector('.jq.active')
  assert.match(await page.locator('.jq h2').textContent(), /The Birds Will Not Be Hurried/)
  assert.equal(await page.locator('.qSteps li.current').count(), 1, 'one current step')
  assert.ok(await page.locator('.qSteps li.done').count(), 'done steps are ticked')
  assert.match(await page.locator('.jn').textContent(), /^Next:/)
  assert.match(await page.locator('.qSteps li.todo').textContent(), /\d+ more steps? to come/, 'later steps are counted, not told')
  r.next = (await page.locator('.jn').textContent()).trim()
  await shot('06-log')
  // Every tap target in the list and log is at least 44 px high.
  const small = await page.$$eval('.jp button, .jback', (bs) => bs.filter((b) => b.offsetParent && b.getBoundingClientRect().height < 43.5).map((b) => b.textContent.trim().slice(0, 30)))
  assert.deepEqual(small, [], 'tap targets under 44 px')
  // Show on map: the map opens on the step's place.
  await press('.jp [data-act="m1 map birds"]')
  await page.waitForSelector('#destination:not([hidden])')
  r.map = (await page.locator('#destination').textContent()).trim().slice(0, 80)
  assert.ok(r.map.length > 3, 'the map card names the place')
  await wait(600)
  await shot('07-show-on-map')
  await act('close')

  // 3. The story date: at the head of the Quests page, and nowhere in the street.
  assert.equal(await page.locator('#fasti').count(), 0)
  await openJournal()
  assert.match(await page.locator('h1 small').first().textContent(), /January · 49 BC/)
  await act('close')

  // 4. Settings: no Testing · quests without ?dev=1.
  await press('[data-open="Settings"]:visible')
  await page.waitForSelector('#testing')
  assert.equal(await page.locator('#devQuests').count(), 0, 'no dev section without ?dev=1')
  await act('close')
  // With ?dev=1: Skip to The Open Door.
  await page.goto(env.url + '/?dev=1')
  await page.waitForSelector('#begin')
  await h.click('#begin')
  await wait(1500)
  await press('[data-open="Settings"]:visible')
  await page.waitForSelector('#devQuests')
  await page.locator('#devQuests').scrollIntoViewIfNeeded()
  await shot('09-dev-section')
  await press('#devQuests [data-act="m1 devskip open-door"]')
  await wait(500)
  s = await state()
  assert.equal(s.flags?.dev, true, 'the save is flagged dev')
  assert.ok(s.quests['open-door'] && !s.quests['open-door'].done, 'The Open Door in progress')
  for (const id of prereqs('open-door')) assert.ok(s.quests[id]?.done, id + ' done')
  // Jump to step 2 of The Open Door.
  await page.locator('select[data-devjump="open-door"]').selectOption('2')
  await wait(400)
  assert.equal((await state()).quests['open-door'].at, 1, 'jumped to step 2')
  await openJournal()
  list = await rows()
  const c2 = Object.fromEntries(list.map((q) => [q.id, q.status]))
  assert.equal(c2['open-door'], 'active')
  for (const id of prereqs('open-door')) assert.equal(c2[id], 'done', id + ' done after the skip')
  r.skip = list.map((q) => q.id + ':' + q.status).join(' ')
  await shot('10-after-skip')
  assert.deepEqual(h.errors, [], 'page errors')
  await page.close()
}

try {
  for (const size of ['iphone', 'desktop']) await run(size)
  console.log(JSON.stringify(results, null, 1))
  console.log('questlog: ok')
} finally {
  await env.close()
}
