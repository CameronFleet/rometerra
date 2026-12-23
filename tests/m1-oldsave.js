// M1 old saves (W7): every real v2 save in tests/fixtures/v2-*.json (built from the code of commit
// 9ed42e4, tools/make-v2-fixtures.mjs) loaded into the real game in WebKit at iPhone size
// (393x659 @2x, touch). For each: the game boots with no page or console errors; Skills shows 13
// skills whose "Lv N" is level() of the migrated XP and never below the old level (legacyLevel of
// the v2 XP); the bag, the kit and the gold are as before; the grain story step, the Feud chapter
// and the tracked storyline are as before; the Journal lists the new Ink and Wax series.
// Then, for the veteran: The Morning Call is played start to finish through the UI (after the
// First Day's letter, if the Journal asks for it), and the existing content still works for that
// save: a Feud stop opens, an odd job is offered and accepted, the Cacus altar appears offline at
// the fire pit, and Decimus offers the legion drill (only the first state of each).
// Screenshots: .playtest/m1-oldsave/. Report: .playtest/m1-oldsave/report.json.
import { go } from './go.js'
import assert from 'node:assert/strict'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { saveKey } from '../game.js'
import { level, legacyLevel } from '../xp.js'
import { journal } from '../stories.js'
import { boot, harness, wait, questMoney } from './m1-helpers.js'

const out = process.env.OUT || '.playtest/m1-oldsave'
await mkdir(out, { recursive: true })
const env = await boot()
const report = {}
const fixtures = (await readdir('tests/fixtures')).filter((f) => /^v2-.*\.json$/.test(f)).sort()

async function load(name) {
  const v2 = JSON.parse(await readFile('tests/fixtures/' + name, 'utf8'))
  const ctx = await env.browser.newContext({ ...env.devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  await ctx.addInitScript(
    ([k, v]) => {
      if (!sessionStorage.getItem('seeded')) {
        localStorage.setItem(k, v)
        sessionStorage.setItem('seeded', '1')
      }
    },
    [saveKey, JSON.stringify(v2)],
  )
  const page = await ctx.newPage()
  const h = await harness(env, 'iphone', { out, prefix: name.replace(/\.json$/, ''), page })
  await page.goto(env.url)
  await page.waitForSelector('#begin, #seasoned')
  await h.click(v2.intro != null && (await page.locator('#seasoned').count()) ? '#begin' : '#begin')
  await wait(1500)
  for (let i = 0; i < 4 && (await h.visible('#film:not([hidden]) button')); i++) {
    await h.click('#film button')
    await wait(500)
  }
  for (let i = 0; i < 3 && (await h.visible('#questCard:not([hidden]) button')); i++) {
    await h.click('#questCard button')
    await wait(400)
  }
  return { v2, ctx, page, h }
}

async function check(name) {
  const t0 = Date.now()
  const { v2, ctx, page, h } = await load(name)
  const r = (report[name] = {})
  try {
    const s = await h.state()
    assert.equal(s.version, 3, name + ' migrated to v3')
    // Levels: the Skills grid shows level() of the migrated XP, never below the old level.
    await h.click('#profile')
    await page.waitForSelector('.skills')
    const shown = await page.$$eval('.skills button', (bs) => bs.map((b) => [b.dataset.act.slice(6), b.querySelector('strong')?.textContent || '']))
    assert.equal(shown.length, 13, name + ': 13 skills')
    r.levels = {}
    for (const [k, txt] of shown) {
      const lv = Number(txt.match(/Lv (\d+)/)?.[1] || 0)
      if (!lv) {
        assert.ok(!(k in v2.xp), name + ': only a new skill may be locked (' + k + ')')
        continue
      }
      assert.equal(lv, level(s.xp[k]), name + ' ' + k + ' shown level = level(xp)')
      if (k in v2.xp) assert.ok(lv >= Math.min(60, legacyLevel(v2.xp[k])), name + ' ' + k + ' Lv ' + lv + ' >= old ' + legacyLevel(v2.xp[k]))
      r.levels[k] = [k in v2.xp ? legacyLevel(v2.xp[k]) : null, lv]
    }
    await h.shot('skills')
    await h.act('close')
    // Items, kit, gold: as before.
    assert.deepEqual(s.bag, v2.bag, name + ' bag')
    assert.deepEqual([...s.kit.owned].sort(), [...v2.kit.owned].sort(), name + ' kit owned')
    for (const k of ['weapon', 'armour', 'head', 'shield', 'cape']) assert.equal(s.kit[k], v2.kit[k], name + ' kit ' + k)
    assert.equal(s.gold, v2.gold, name + ' gold')
    if (v2.bank) assert.deepEqual(s.bank, v2.bank, name + ' bank')
    // Story progress: the grain story step, the Feud chapter, the tracked storyline.
    assert.equal(s.step, v2.step, name + ' grain story step')
    assert.equal(s.watch?.index, v2.watch?.index, name + ' Feud index')
    assert.equal(s.track, v2.track, name + ' tracked storyline')
    assert.ok(!s.opening, name + ': not gated as a new journey')
    // The Journal: Ink and Wax available.
    if (s.intro == null) {
      await h.click(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
      await page.waitForSelector('.jTabs')
      const body = await page.locator('section').first().textContent()
      assert.match(body, /Ink and Wax/, name + ': Ink and Wax in the Journal')
      r.journal = (await page.$$eval('[data-act^="m1 begin"], [data-act^="m1 follow"]', (bs) => bs.map((b) => b.dataset.act))).slice(0, 6)
      // The storylines (grain story, Feud, tales, legion) are listed as the v2 code lists them.
      const before = journal(v2),
        now = journal(s)
      assert.deepEqual(now.active.map((q) => q.key), before.active.map((q) => q.key), name + ': active storylines as before')
      assert.deepEqual(now.done, before.done, name + ': finished storylines as before')
      r.storylines = { active: now.active.map((q) => q.key), done: now.done, current: now.current }
      for (const q of before.active) assert.ok(await page.locator('[data-act="follow ' + q.key + '"]').count(), name + ': ' + q.key + ' has its Track button')
      await h.shot('journal')
      await h.act('close')
    } else r.journal = 'tutorial (intro ' + s.intro + ')'
    assert.deepEqual(h.errors, [], name + ' page errors')
    assert.deepEqual(h.consoleErrors, [], name + ' console errors')
    r.seconds = Math.round((Date.now() - t0) / 1000)
    r.ok = true
    return { ctx, page, h }
  } catch (e) {
    await h.shot('failed').catch(() => {})
    r.failed = e.message
    throw e
  } finally {
    if (name !== 'v2-veteran.json') await ctx.close()
  }
}

const failures = []
let veteran = null
for (const f of fixtures) {
  try {
    const got = await check(f)
    if (f === 'v2-veteran.json') veteran = got
    console.log(f, 'ok', JSON.stringify(report[f]))
  } catch (e) {
    failures.push(f + ': ' + e.message)
    console.error(f, 'FAILED', e.message)
  }
}

// ---- The veteran plays on ----
if (veteran) {
  const { page, h, ctx } = veteran
  const r = (report.veteranPlay = {})
  try {
    // 1. The Morning Call, start to finish, begun from the Journal (the First Day's letter first if asked).
    await h.click(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
    await page.waitForSelector('.jTabs')
    const begins = await page.$$eval('[data-act^="m1 begin"]', (bs) => bs.map((b) => b.dataset.act))
    r.offered = begins
    // F3: a migrated save has The First Day done; The Morning Call opens as a recollection.
    assert.ok((await h.state()).quests.prologue?.done, 'the First Day is marked done for a veteran')
    const first = begins.includes('m1 begin morning-call') ? 'morning-call' : 'prologue'
    await h.act('m1 begin ' + first)
    const t0 = Date.now()
    if (first === 'morning-call') {
      await page.waitForSelector('#questCard:not([hidden])', { timeout: 15000 })
      r.card = (await page.locator('#questCard').textContent()).replace(/\s+/g, ' ').slice(0, 120)
      assert.match(r.card, /6 January.*Set down later/, 'The Morning Call is a recollection')
      await h.shot('veteran-morning-call-card')
    }
    if (first === 'prologue') {
      await h.drive('prologue', { stepMs: 120000 })
      await h.closeCards()
      const s = await h.state()
      if (s.focus !== 'q:morning-call') {
        await h.click(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
        await page.waitForSelector('.jTabs')
        await h.act('m1 begin morning-call')
      }
      r.prologueSeconds = Math.round((Date.now() - t0) / 1000)
    }
    const s0 = await h.state()
    await h.drive('morning-call', {
      stepMs: 120000,
      limit: 200,
      hooks: { game: async (g) => g === 'salutatio' && (await wait(400), await h.shot('veteran-salutatio')) },
    })
    await h.shot('veteran-morning-call-done')
    await h.closeCards()
    // The next quest (The Birds) begins by itself with its title card: read it and go on.
    for (let i = 0; i < 3 && (await h.visible('#questCard:not([hidden]) button')); i++) {
      r.nextCard = (await page.locator('#questCard').textContent()).replace(/\s+/g, ' ').slice(0, 80)
      await h.click('#questCard button')
      await wait(400)
    }
    const s1 = await h.state()
    assert.ok(s1.quests['morning-call'].done)
    assert.equal(s1.xp.Scribing - s0.xp.Scribing, 450, 'Morning Call Scribing 450')
    // Money: the registry's reward plus Aquila's two sesterces (8 asses) after the copy (litters excepted).
    const money = (s) => s.gold * 16 + (s.asses || 0)
    const fares = h.litters.reduce((a, l) => a + l.cost, 0)
    r.paid = money(s1) - money(s0)
    assert.equal(r.paid, questMoney('morning-call') - fares, 'Morning Call pays ' + questMoney('morning-call') + ' asses (litters ' + fares + ')')
    assert.equal(s1.step, 7, 'the grain story untouched')
    assert.equal(s1.watch.index, 50, 'the Feud untouched')
    assert.ok(s1.calendar >= 19, 'the story date stays at or after 19 Jan (' + s1.calendar + ')')
    r.morningCallSeconds = Math.round((Date.now() - t0) / 1000)
    // 2. A Feud stop: follow The Feud, Go, and its card opens.
    await h.act('close')
    await h.click(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
    await page.waitForSelector('.jTabs')
    await h.act('follow watch')
    await h.act('close')
    let feud = false
    for (let i = 0; i < 120 && !feud; i++) {
      // The stop's card: Fight (challenge) or Tactics / Restore seal, after the stop's conversation.
      feud = (await h.visible('[data-act="challenge"]')) || (await page.getByRole('button', { name: /^(Tactics|Restore seal)$/ }).first().isVisible().catch(() => false))
      if (feud) break
      if (await h.visible('#line')) {
        if (!r.feudSpeaker) r.feudSpeaker = (await page.locator('.speaker').first().textContent()).replace(/\s+/g, ' ').trim()
        if (await h.visible('#nextLine')) await h.click('#nextLine')
        else if (await h.visible('#skipLine:not([disabled])')) await h.click('#skipLine')
        await wait(400)
        continue
      }
      // Go again only once Lucius stands still: Go while walking or working stops him, and M2's
      // crafting times (ladders.js, a feast basket is 4.8 s) outlast the old 2.5 s wait.
      if (await page.evaluate(() => document.body.classList.contains('moving'))) {
        await wait(1000)
        continue
      }
      await go(h.page).catch(() => {})
      await wait(2500)
    }
    await h.shot('veteran-feud-stop')
    r.feud = feud
    assert.ok(feud, 'a Feud stop opens')
    await h.act('close')
    // 3. Odd jobs: the veteran's errand in hand (parked by following The Feud) is resumed from the
    // Journal's "Walk there" and delivered; then a new job is offered and accepted.
    const s2 = await h.state()
    r.errandBefore = s2.errand || s2.parked || ''
    if (s2.parked || s2.errand) {
      await h.click(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
      await page.waitForSelector('.jTabs')
      await page.locator('#odd').scrollIntoViewIfNeeded().catch(() => {})
      await h.act('unpark walk')
      // Go walks to the errand's contact (Track puts the errand back in hand); Deliver shows on arrival.
      for (let i = 0; i < 40 && !(await h.visible('[data-act="deliver"]')); i++) {
        if (await h.visible('#skipLine:not([disabled])')) await h.click('#skipLine')
        else if (!(await page.evaluate(() => document.body.classList.contains('moving')))) {
          await h.act('close')
          await go(h.page).catch(() => {})
        }
        await wait(3000)
      }
      r.errandStrip = (await h.strip()).replace(/\s+/g, ' ').slice(0, 100)
      await page.waitForSelector('[data-act="deliver"]', { timeout: 30000 })
      await h.shot('veteran-odd-job-deliver')
      const g = (await h.state()).gold
      await h.press('[data-act="deliver"]')
      const s3 = await h.state()
      assert.equal(s3.errand, '', 'the errand is delivered')
      assert.ok(s3.gold > g, 'the errand pays')
      r.delivered = r.errandBefore
    }
    let accepted = false
    for (const id of ['vendor', 'praetor', 'eques', 'runner']) {
      await h.act('close')
      await h.act('go ' + id)
      await page.waitForSelector('[data-act="accept ' + id + '"], #skipLine', { timeout: 120000 }).catch(() => {})
      if (!(await h.visible('[data-act="accept ' + id + '"]')) && (await h.visible('#skipLine'))) await h.click('#skipLine')
      if (await h.visible('[data-act="accept ' + id + '"]')) {
        await h.shot('veteran-odd-job-offer')
        await h.press('[data-act="accept ' + id + '"]')
        accepted = (await h.state()).errand === id
        if (accepted) {
          r.accepted = id
          break
        }
      }
    }
    assert.ok(accepted, 'an odd job is offered and accepted')
    // 4. Cacus offline: walk to the fire pit (the map pin's own action); the altar shows.
    await h.act('close')
    await h.act('firepit')
    await page.waitForFunction(() => /offer flame/i.test(document.querySelector('#cacus')?.innerText || ''), null, { timeout: 180000 })
    await wait(500)
    await h.shot('veteran-cacus-altar')
    r.cacus = true
    // 5. Decimus offers the legion drill (the veteran has a parked drill: Resume).
    // The veteran has won the drill already (The Muster Line is finished): walk to Decimus by name.
    await h.act('close')
    await h.act('go soldier')
    await page.waitForSelector('#nextLine, [data-act="legion start"], [data-act="legion resume"]', { timeout: 180000 })
    for (let i = 0; i < 6 && !(await page.locator('[data-act="legion start"], [data-act="legion resume"]').count()); i++) {
      if (await h.visible('#nextLine')) await h.click('#nextLine')
      else if (await h.visible('#skipLine')) await h.click('#skipLine')
      await wait(300)
    }
    assert.ok(await page.locator('[data-act="legion start"], [data-act="legion resume"]').count(), 'Decimus offers the drill')
    await h.shot('veteran-legion-offer')
    r.legion = await page.locator('[data-act="legion start"], [data-act="legion resume"]').first().getAttribute('data-act')
    assert.deepEqual(h.errors, [], 'veteran page errors')
    assert.deepEqual(h.consoleErrors, [], 'veteran console errors')
    r.ok = true
  } catch (e) {
    await h.shot('veteran-failed').catch(() => {})
    r.failed = e.message
    failures.push('veteran play: ' + e.message)
    console.error('veteran play FAILED', e)
  } finally {
    await ctx.close()
  }
}
await writeFile(out + '/report.json', JSON.stringify(report, null, 1))
console.log(JSON.stringify(report, null, 1))
await env.close()
if (failures.length) {
  console.error('FAILED:\n' + failures.join('\n'))
  process.exit(1)
}
console.log('M1 old-save playtest passed')
