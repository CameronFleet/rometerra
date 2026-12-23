// Questlog round playtest (WebKit, iPhone 393x659@2 then desktop 1280x800):
//  1. The First Day done: the quest list is the Journal's default, the locked quests are hidden until
//     asked for (clarity round, 21 Dec 2026), then every registered quest is listed
//     and colour-coded (red / yellow / green, with an icon and a word); a red quest opens its
//     requirements with ✓/✗; "Hide quests I can't start yet" hides the locked ones and is
//     remembered in localStorage (not in the save).
//  2. A mid-M1 save: done quests green, the current one yellow; the HUD's log button opens the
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
import { saveKey } from '../game.js'
import { quests as reg } from '../quests/index.js'
import { prereqs } from '../dev-tools.js'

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
    page.$$eval('.qRow.ql', (els) =>
      els.map((e) => ({
        id: e.querySelector('.qOpen').dataset.act.split(' ')[2],
        colour: ['red', 'yellow', 'green'].find((c) => e.classList.contains(c)),
        status: ['done', 'active', 'ready', 'locked'].find((c) => e.classList.contains(c)),
        icon: e.querySelector('.qIcon').textContent,
        text: e.textContent,
      })),
    )
  const openJournal = async () => {
    await act('close')
    await press(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
    await wait(400)
    // (On a laptop a click on the tab already open folds the panel: once more opens it.)
    if (!(await page.locator('.jTabs').first().isVisible())) await press('#dock [data-dock="Journal"]')
    await page.waitForSelector('.jTabs')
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
  await page.evaluate(() => localStorage.removeItem('rometerra-quests-hide'))
  await h.click('#seasoned')
  await wait(1500)
  // Skip tutorial leaves The First Day to do, and until it is done the Journal shows only that.
  await press(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
  await page.waitForSelector('.nextBest')
  assert.equal(await page.locator('.qRow.ql').count(), 0, 'a beginner sees his one quest')
  await act('close')
  await seed(`
    delete s.intro
    s.quests = { prologue: { at: ${reg.prologue.steps.length}, done: true } }
    delete s.focus
    return s`)
  await openJournal()
  assert.equal(await page.locator('.jTabs button.on').textContent(), 'Quests', 'the quest list is the default tab')
  let list = await rows()
  assert.ok(list.length < total && !list.some((q) => q.status === 'locked'), 'locked quests are hidden by default')
  await press('.qHide')
  await page.waitForSelector('.qHide:not(.on)')
  list = await rows()
  assert.equal(list.length, total, 'every registered quest is listed when asked for')
  let s = await state()
  for (const q of list) {
    const want = s.quests?.[q.id]?.done ? 'green' : s.quests?.[q.id] ? 'yellow' : 'red'
    assert.equal(q.colour, want, q.id + ' colour on a new journey')
    assert.ok(q.icon && /Done|In progress|Not started/.test(q.text), q.id + ' has an icon and a word')
  }
  r.fresh = list.map((q) => q.id + ':' + q.colour).join(' ')
  await shot('01-list-fresh')
  // A red, locked quest: its requirements with ✓/✗.
  await press('.qRow.ql [data-act="m1 log seven-copies"]')
  await page.waitForSelector('.qLog.red')
  assert.ok(await page.locator('.qLog .reqs li.no').count(), 'unmet requirements are crossed')
  assert.match(await page.locator('.qLog').textContent(), /Finish The Birds Will Not Be Hurried/)
  assert.match(await page.locator('.qLog').textContent(), /Where it begins/)
  await shot('02-red-requirements')
  // Hide quests I can't start yet: remembered in localStorage, not the save.
  await press('.qBack')
  await page.waitForSelector('.qHide')
  const locked = (await rows()).filter((q) => q.status === 'locked').length
  assert.ok(locked > 0)
  await press('.qHide')
  await page.waitForSelector('.qHide.on')
  list = await rows()
  assert.equal(list.length, total - locked, 'locked quests hidden')
  assert.equal(await page.evaluate(() => localStorage.getItem('rometerra-quests-hide')), '1')
  assert.equal(JSON.stringify(await state()).includes('quests-hide'), false, 'not in the save')
  await shot('03-list-hidden')
  await press('.qHide')
  await page.waitForSelector('.qHide:not(.on)')
  assert.equal((await rows()).length, total)
  assert.equal(await page.evaluate(() => localStorage.getItem('rometerra-quests-hide')), '0', 'showing them is remembered too')

  // 2. A mid-M1 save: the prologue and The Morning Call done, The Birds in progress (step 4).
  await seed(`
    delete s.intro
    s.quests = { prologue: { at: ${reg.prologue.steps.length}, done: true }, 'morning-call': { at: ${reg['morning-call'].steps.length}, done: true }, birds: { at: 3 } }
    s.focus = 'q:birds'
    s.calendar = 6
    return s`)
  await openJournal()
  list = await rows()
  const colour = Object.fromEntries(list.map((q) => [q.id, q.colour]))
  assert.equal(colour.prologue, 'green')
  assert.equal(colour['morning-call'], 'green')
  assert.equal(colour.birds, 'yellow')
  assert.equal(colour['seven-copies'], 'red')
  r.mid = list.map((q) => q.id + ':' + q.colour).join(' ')
  await shot('04-list-mid')
  // The HUD's current-quest button opens the Birds' log.
  await act('close')
  await page.waitForSelector('#trail:not([hidden])')
  if (!(await page.locator('#questNow').isVisible())) await press('#quest') // the line opens into the card
  const nb = await page.locator('#questNow').boundingBox()
  assert.ok(nb.width >= 44 && nb.height >= 44, 'the HUD button is at least 44 px (' + nb.width + 'x' + nb.height + ')')
  await shot('05-hud-button')
  await press('#questNow')
  await page.waitForSelector('.qLog.yellow')
  assert.match(await page.locator('.qLog h2').textContent(), /The Birds Will Not Be Hurried/)
  assert.equal(await page.locator('.qSteps li.current').count(), 1, 'one current step')
  assert.ok(await page.locator('.qSteps li.done s').count(), 'done steps struck through')
  assert.match(await page.locator('.qNext').textContent(), /^Next:/)
  assert.match(await page.locator('.qSteps li.todo').textContent(), /\d+ more steps? to come/, 'later steps are counted, not told')
  r.next = (await page.locator('.qNext').textContent()).trim()
  await shot('06-log')
  // Every tap target in the list and log is at least 44 px high.
  const small = await page.$$eval('.qLog button, .qRow.ql button, .qHide, .qBack', (bs) => bs.filter((b) => b.offsetParent && b.getBoundingClientRect().height < 43.5).map((b) => b.textContent.trim().slice(0, 30)))
  assert.deepEqual(small, [], 'tap targets under 44 px')
  // Show on map: the map opens on the step's place.
  await press('.qLog [data-act="m1 map birds"]')
  await page.waitForSelector('#destination:not([hidden])')
  r.map = (await page.locator('#destination').textContent()).trim().slice(0, 80)
  assert.ok(r.map.length > 3, 'the map card names the place')
  await wait(600)
  await shot('07-show-on-map')
  await act('close')

  // 3. The story date: at the head of the Quests page, and nowhere in the street.
  assert.equal(await page.locator('#fasti').count(), 0)
  await openJournal()
  assert.match(await page.locator('.today').first().textContent(), /January · 49 BC/)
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
  const c2 = Object.fromEntries(list.map((q) => [q.id, q.colour]))
  assert.equal(c2['open-door'], 'yellow')
  for (const id of prereqs('open-door')) assert.equal(c2[id], 'green', id + ' green after the skip')
  r.skip = list.map((q) => q.id + ':' + q.colour).join(' ')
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
