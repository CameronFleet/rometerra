// M2 (W6) playtest, Playwright WebKit: The Doors of Saturn (1.7) played through from a save at the end of
// M1 with the 1.7 gates met (tests/m2-doors-fixture.js), at iPhone size (393x659 @2, touch) and on the
// desktop (1280x800). Checks the arrival mood in the street, the Aerarium interior (entered at the temple),
// the staged beats (Metellus at the door, the voice outside, the doors forced, the count, the drain), the thief's
// fight in the street below the stair (won on the iPhone; on the desktop lost twice and skipped), both
// hiding branches (iPhone: a safe place, the search; desktop: an unsafe one, the find), both choices, the
// rewards, the mood restored. Then perf in the vaults at iPhone size (median/p95 frame JS ms, draw calls).
//   ONLY=iphone|desktop|film|streets|perf node tests/m2-doors.js   (each under 5 minutes)   OUT=folder for screenshots (default .playtest/m2-doors)
import { go } from './go.js'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { saveKey } from '../src/game/game.js'
import { places } from '../src/game/registry.js'
import { quests as registry } from '../quests/index.js'
import { text } from '../quests/text-ink2.js'
import { day } from '../src/game/calendar.js'
import { boot, harness, wait, frameTimer, measure, storyDate } from './m1-helpers.js'
import { doorsSave } from './m2-doors-fixture.js'
import { arenaPlay } from './arena-bot.js'
import { at } from '../src/city/city-turn.js' // (a place in the first map's metres, on whichever map this is)

const out = process.env.OUT || '.playtest/m2-doors'
await mkdir(out, { recursive: true })
const steps = registry.doors.steps
const idx = (id) => steps.findIndex((x) => x.id === id)
const env = await boot()
const report = { sizes: {}, perf: {} }
// main.js's own objects for the test (the perf tour's pattern).
const expose = (page) =>
  page.route('**/main.js', async (r) => {
    const response = await r.fetch()
    await r.fulfill({ response, body: (await response.text()) + '\nwindow.__t={p,s,get path(){return path},get view(){return view},travel,talk}' })
  })
const seedOnce = (page, save) =>
  page.addInitScript(
    ([k, d]) => {
      if (!sessionStorage.getItem('seeded')) {
        localStorage.setItem(k, JSON.stringify(d))
        sessionStorage.setItem('seeded', '1')
      }
    },
    [saveKey, save],
  )
async function open(h, save, query = '') {
  await expose(h.page)
  await seedOnce(h.page, save)
  await h.page.goto(env.url + '/?hour=11' + query)
  await h.click('#begin')
  await wait(1500)
  for (let i = 0; i < 4 && (await h.visible('#film:not([hidden]) button')); i++) await h.click('#film button'), await wait(500)
  for (let i = 0; i < 3 && (await h.visible('#questCard:not([hidden]) button')); i++) await h.click('#questCard button'), await wait(400)
}
const aer = (page) => page.evaluate(() => ({ active: window.__aerarium?.active, mode: window.__aerarium?.mode, beat: window.__aerarium?.beat, calls: window.__aerarium?.calls, pickets: window.__aerarium?.pickets }))
const density = (page) => page.evaluate(() => window.__traffic?.sim?.density)

async function play(size, picks) {
  const h = await harness(env, size, { out, prefix: size })
  const { page } = h
  const seen = {},
    shots = {}
  const shoot = async (name) => {
    if (shots[name]) return
    shots[name] = await h.shot(name)
  }
  await open(h, doorsSave())
  // Begin 1.7 at the treasury: the title card, then Aquila's summons in the street.
  await h.act('m1 begin doors')
  // The arrival film starts with the quest (film() checks it); skipped here.
  await page.waitForSelector('#arrivalFilm:not([hidden])')
  await h.click('#arrivalFilm button')
  await page.waitForSelector('#questCard:not([hidden])')
  assert.match(await page.locator('#questCard').textContent(), /The Doors of Saturn/)
  assert.match(await storyDate(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)), /Apr/)
  let wrongTried = false,
    fights = 0,
    won = null,
    xp = 0,
    skipped = false
  for (let k = 0; k < 1200; k++) {
    const s = await h.state()
    if (s.quests.doors?.done) break
    const step = steps[s.quests.doors.at]
    if (process.env.TRACE && k % 25 === 0) console.log(size, k, step.id, await page.evaluate(() => [window.__arena?.state?.status, document.querySelector('#veil')?.hidden, window.__aerarium?.active]))
    if (!seen[step.id]) {
      seen[step.id] = true
      if (step.id === 'summons') {
        // The street in the arrival mood: thin crowd and traffic, pickets, Caesar's soldier in the Forum.
        assert.equal(await density(page), 0.5)
        const a = await aer(page)
        assert.ok(a.pickets, 'arrival pickets out in the Forum')
      }
    }
    if (await h.visible('#questCard:not([hidden]) button')) {
      if (step.id === 'history') {
        assert.match(await page.locator('#questCard').textContent(), /Lucan/)
        await shoot('history')
      }
      await h.click('#questCard button')
      await wait(350)
      continue
    }
    // W5's games (the registry's, since W7): hide in picks.hide, then call the count (one wrong call first).
    const w5 = await h.snap()
    if (w5?.st.status === 'play' && (w5.st.id === 'hide' || w5.st.id === 'inventory')) {
      const a = await aer(page)
      assert.ok(a.active, 'the game is played inside the vaults')
      const st = w5.st
      if (st.id === 'hide') {
        assert.equal(a.beat.shot, 'over')
        const i = st.places.findIndex((x) => x.id === picks.hide)
        assert.ok(i >= 0, 'hiding place ' + picks.hide)
        if (st.phase === 'listen') {
          if (st.sel !== i) await h.tap(w5, 'place ' + i), await wait(250), await shoot('hiding')
          else await h.tap(w5, 'go')
        }
        await wait(300)
      } else {
        assert.equal(a.beat.shot, 'count')
        const l = st.lines[st.cur]
        if (l) {
          const right = l.options.indexOf(l.count)
          const wrong = l.options.findIndex((v, j) => j !== right && !l.gone.includes(j))
          if (!wrongTried && wrong >= 0) {
            wrongTried = true
            await h.tap(w5, 'call ' + wrong)
            await wait(250)
            await shoot('inventory')
          } else await h.tap(w5, 'call ' + right)
        }
        await wait(150)
      }
      continue
    }
    // The fallback games (doors-games.js), when W5's are not registered.
    const game = await page.evaluate(() => {
      const g = document.querySelector('.dg')
      return g?.mg ? JSON.parse(JSON.stringify({ id: g.mg.id, status: g.mg.status, look: g.mg.look, cur: g.mg.cur, line: g.mg.lines?.[g.mg.cur] })) : null
    })
    if (game?.status === 'play') {
      const a = await aer(page)
      assert.ok(a.active, 'the game is played inside the vaults')
      if (game.id === 'hide') {
        assert.equal(a.beat.shot, 'over')
        await h.click('.dg [data-place="' + picks.hide + '"]')
        await wait(250)
        await shoot('hiding')
        await h.click('.dg [data-dg="hide"]')
        await wait(900)
      } else {
        assert.equal(a.beat.shot, 'count')
        if (!wrongTried) {
          // One wrong call: the centurion's carts say otherwise.
          wrongTried = true
          await h.click('.dg [data-dg="call"]:not([data-n="' + game.line.count + '"])')
          await wait(200)
          assert.match(await page.locator('.dg .dgNote').textContent(), /carts say otherwise/)
          await shoot('inventory')
        }
        await h.click('.dg [data-n="' + game.line.count + '"]')
        await wait(120)
      }
      continue
    }
    // The thief's fight, in the street below the treasury stair, on the street's own combat (arena.js). picks.lose
    // loses twice and takes the runner's skip; otherwise it is fought and won, the first blow asked for by a tap.
    const fight = await page.evaluate(() => window.__arena?.state)
    if (fight) {
      assert.equal(step.id, 'fight')
      assert.equal(fight.id, 'vault-thief')
      fights++
      assert.equal((await aer(page)).active, false, 'out of the vault')
      assert.ok(await page.evaluate((q) => Math.hypot(__t.p.x - q.x, __t.p.z - q.z) < 8, { x: places['aerarium-stair'].x, z: places['aerarium-stair'].z }), 'below the stair')
      assert.deepEqual([fight.foes.length, fight.status], [1, 'play'])
      assert.ok(fight.foes[0].hp > 0 && fight.hp > 0)
      if (picks.lose) {
        assert.ok(fights <= 2, 'offered the skip after two lost fights')
        await page.evaluate(() => window.__arena.lose())
        await page.waitForSelector('#questFight:not([hidden]) [data-qf="lost"]')
        await shoot('driven-back')
        await h.click('#questFight [data-qf="lost"]')
        await page.waitForFunction(() => !window.__arena.state)
        assert.equal(steps[(await h.state()).quests.doors.at].id, 'fight', 'the story waits')
        await wait(400)
        const skip = await h.visible('[data-act="m1 skipgame doors"]')
        assert.equal(skip, fights === 2)
        if (skip) {
          await shoot('skip')
          await h.click('[data-act="m1 skipgame doors"]')
          skipped = true
          await wait(500)
        }
        continue
      }
      xp = s.xp.Brawling
      const name = page.locator('#turf .mark.red', { hasText: /sack|thief/i }).first()
      await name.waitFor({ state: 'visible' })
      const box = await name.boundingBox()
      await (size === 'iphone' ? page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2) : page.mouse.click(box.x + box.width / 2, box.y + box.height / 2))
      await page.waitForFunction(() => !window.__arena.state || window.__arena.state.engaged || window.__arena.state.foes[0].tele, null, { timeout: 8000 })
      await shoot('fight')
      won = await arenaPlay(page, { maxMs: 100000 })
      console.log(size, 'the thief:', JSON.stringify({ ...won, last: { hp: won.last?.hp, foe: won.last?.foes[0]?.hp, stats: won.last?.stats } }))
      assert.ok(won.last.foes[0].hp <= 0 && won.last.hp > 0, 'he is beaten')
      await wait(500)
      continue
    }
    const choose = page.locator('[data-act="m1 choose doors:' + picks.aquila + '"]:visible')
    if (await choose.count()) {
      await shoot('choice')
      await choose.first().click()
      await wait(400)
      continue
    }
    // Speech: line by line, so the staged beats can be checked as each speaker talks.
    if (await h.visible('#veil .speaker')) {
      const who = await page.locator('#veil .speaker strong').textContent()
      const a = await aer(page)
      if (step.id === 'summons' && !shots.summons) {
        assert.ok(a.active && a.beat.cut && a.beat.shot === 'summons', 'the summons is a cutscene at the door')
        assert.ok(await page.locator('#aerarium.cut').count(), 'letterboxed')
        await wait(1500)
        await shoot('summons')
      }
      if (step.id === 'standoff' && who === 'Metellus' && !shots.standoff) {
        assert.equal(a.beat.shot, 'doors-out')
        assert.equal(a.beat.metellus, 'door')
        await wait(900)
        await shoot('standoff')
      }
      if (step.id === 'standoff' && who === 'A voice beyond the doors') assert.equal(a.beat.shot, 'doors-out')
      if (step.id === 'breach' && a.beat?.doors === 'open' && !shots.breach) {
        await wait(1400)
        await shoot('breach')
      }
      if (step.id === 'drain' && a.beat?.aquila === 'sinking' && !shots.drain) {
        await wait(1200)
        await shoot('drain')
      }
      if (step.id === 'inventory' && !shots.vault) await shoot('vault')
      if (step.id === 'search' || step.id === 'found') assert.equal(step.id, picks.branch, 'hiding branch')
      if (step.id !== 'summons') assert.ok(a.active, step.id + ': inside')
      if (await h.visible('#nextLine')) {
        await h.click('#nextLine')
        await wait(step.id === 'breach' || step.id === 'threat' ? 500 : 120)
        continue
      }
    }
    const next = page.locator('[data-act="m1 next doors"]:visible, [data-act="m1 run doors"]:visible')
    if (await next.count()) {
      await next.first().click()
      await wait(350)
      continue
    }
    // Nothing showing: inside, Continue on the vault's bar; in the street, Go.
    if (await h.visible('#aerarium .aer-bar:not([hidden]) [data-aer="continue"]')) await h.click('#aerarium [data-aer="continue"]')
    else await go(h.page).catch(() => {})
    await wait(1200)
  }
  const s = await h.state()
  assert.ok(s.quests.doors.done, size + ': 1.7 finished (at ' + steps[s.quests.doors.at]?.id + ')')
  assert.equal(s.quests.doors.flags.hide, picks.hide)
  assert.equal(s.flags.aquila, picks.aquila === 'name' ? 'named' : 'covered')
  assert.equal(s.rep[picks.aquila === 'name' ? 'caesarian' : 'treasury'], 60)
  assert.ok(s.papers.includes('centurion-tally'))
  assert.equal(s.calendar, day(4, 3))
  assert.ok(seen.told && !seen.silent, 'the tribunes consequence (told)')
  assert.ok(seen[picks.branch] && !seen[picks.branch === 'search' ? 'found' : 'search'])
  assert.equal(fights, picks.lose ? 2 : 1, 'the fight was played')
  assert.equal(skipped, !!picks.lose, 'the skip after two lost fights')
  if (!picks.lose) assert.ok(s.xp.Brawling >= xp + 200, 'its Brawling is paid: ' + xp + ' to ' + s.xp.Brawling)
  // The completion cards over the city; back outside; the Forum fills again.
  for (let i = 0; i < 4 && (await h.visible('#questCard:not([hidden]) button')); i++) {
    if (i === 0) await shoot('commentarii')
    await h.click('#questCard button')
    await wait(400)
  }
  await page.waitForFunction(() => !window.__aerarium.active)
  await page.waitForFunction(() => window.__traffic.sim.density === 1)
  assert.ok(!(await aer(page)).pickets)
  // The restored-city toasts (text-ink2 mood.restore).
  await page.waitForFunction((t) => document.querySelector('#notice').textContent === t, text.mood.restore[0], { timeout: 10000 })
  // The emptied vaults, entered again from Aquila's spot by the temple.
  await h.act('m1 aerarium')
  await page.waitForFunction(() => window.__aerarium.active && window.__aerarium.mode === 'visit')
  assert.equal((await aer(page)).beat.bars, 'empty')
  await wait(800)
  await shoot('vault-empty')
  await h.click('#aerarium [data-aer="leave"]')
  await page.waitForFunction(() => !window.__aerarium.active)
  assert.deepEqual(h.errors, [], size + ' page errors')
  assert.deepEqual(h.consoleErrors, [], size + ' console errors')
  report.sizes[size] = { shots: Object.values(shots), picks }
  await page.close()
}

// Perf at iPhone size inside the vaults: the count (carriers moving, the busiest beat) and the plan view.
async function perf() {
  for (const [name, at, flags] of [
    ['count', idx('count'), { hide: 'decrees' }],
    ['hide', idx('hide'), {}],
    ['standoff', idx('standoff'), {}],
    ['fight', idx('fight'), { hide: 'decrees' }],
  ]) {
    const h = await harness(env, 'iphone', { out, prefix: 'iphone' })
    await h.page.addInitScript(frameTimer)
    const save = doorsSave()
    save.quests.doors = { at, ...(Object.keys(flags).length ? { flags } : {}) }
    save.focus = 'q:doors'
    await open(h, save)
    await h.act('m1 run doors')
    await h.page.waitForFunction(() => window.__aerarium?.active, null, { timeout: 20000 })
    await wait(2500)
    await h.page.evaluate(() => window.__aerarium.resetFrames())
    const m = await measure(h.page, 5000)
    m.vault = await h.page.evaluate(() => window.__aerarium.fps())
    m.calls = await h.page.evaluate(() => window.__aerarium.calls)
    m.triangles = await h.page.evaluate(() => window.__aerarium.triangles)
    report.perf[name] = m
    console.log('perf', name, JSON.stringify(m))
    assert.ok(m.calls <= 60, name + ': draw calls ' + m.calls)
    assert.deepEqual(h.errors, [])
    await h.page.close()
  }
}

// The arrival mood in the street, framed on the Forum's pickets (both sizes).
async function streets(size) {
  const h = await harness(env, size, { out, prefix: size })
  const save = doorsSave({ x: 14, z: -3 })
  save.quests.doors = { at: idx('summons'), flags: { film: 'seen' } }
  save.focus = 'q:doors'
  await open(h, save)
  assert.equal(await h.visible('#arrivalFilm:not([hidden])'), false, 'the film is not played twice')
  await h.page.keyboard.press('Escape').catch(() => {}) // the street's name card
  // Turn the camera to the soldiers posted by the Via Sacra.
  await h.page.evaluate(() => window.__t.view.orbit(Math.PI / 3 / 0.006, 0))
  await wait(3000)
  assert.equal(await density(h.page), 0.5)
  assert.ok((await aer(h.page)).pickets)
  const shot = await h.shot('arrival-streets')
  report.sizes[size + '-streets'] = shot
  // Caesar's pickets at the treasury with the Thirteenth's standard, and Caesar holding court by it.
  await h.page.evaluate((q) => Object.assign(window.__t.p, q), at(-27, 3))
  await h.page.evaluate(() => window.__t.view.orbit(-Math.PI / 2.2 / 0.006, 0))
  await wait(2500)
  report.sizes[size + '-pickets'] = await h.shot('pickets-treasury')
  // Talk to him: one of his lines (text-ink2 mood.arrival.caesar).
  await h.page.evaluate((n) => window.__t.talk(n), { id: 'caesar', name: text.mood.arrival.caesar.name, ...at(-34, -2) })
  await wait(600)
  const said = await h.page.locator('#notice').textContent()
  assert.ok(text.mood.arrival.caesar.lines.some((l) => said.includes(l)), 'Caesar speaks: ' + said)
  report.sizes[size + '-caesar-talk'] = await h.shot('caesar-talk')
  assert.deepEqual(h.errors, [])
  await h.page.close()
}

// The arrival film (Cameron, 20:59): plays once as 1.7 begins (the arrival mood), in five shots with the
// voiceover captions; the legion marching in through the Porta Capena, Caesar and his lictors. Skip ends it,
// it is remembered in the save and not played again. Frame times during the march at this size.
async function film(size) {
  const h = await harness(env, size, { out, prefix: size })
  const { page } = h
  await page.addInitScript(frameTimer)
  await open(h, doorsSave())
  await h.act('m1 begin doors')
  await page.waitForSelector('#arrivalFilm:not([hidden])')
  assert.ok(await page.evaluate(() => document.body.classList.contains('flying')), 'the HUD is hidden')
  const shots = { 'film-news': 6, 'film-exodus': 19, 'march-in': 27.5, 'march-column': 37, 'caesar-close': 41.6, 'caesar-escort': 46.5, 'film-pickets': 54 }
  for (const [name, at] of Object.entries(shots)) {
    await page.evaluate((at) => window.__arrivalFilm.seek(at), at)
    await wait(650)
    const f = await page.evaluate(() => ({ shot: window.__arrivalFilm.shot, caption: document.querySelector('#arrivalFilm p').textContent }))
    const want = text.arrival.film.find((x) => x.id === f.shot)
    assert.equal(f.caption, want.line, name + ': caption')
    report.sizes[size + '-' + name] = await h.shot(name)
  }
  await page.evaluate(() => window.__arrivalFilm.seek(24.5))
  const m = await measure(page, 6000)
  report.perf[size + '-film-march'] = m
  assert.ok(m.median <= 20, size + ': the march holds about 60 fps (median ' + m.median + ' ms)')
  await h.click('#arrivalFilm button')
  await wait(400)
  const st = await h.state()
  assert.equal(st.quests.doors.flags.film, 'seen')
  assert.equal(await page.evaluate(() => [window.__arrivalFilm.on, document.body.classList.contains('flying')].join()), 'false,false')
  assert.ok(await h.visible('#questCard:not([hidden])'), 'the quest card is there after the film')
  assert.deepEqual(h.errors, [])
  await page.close()
}

// ONLY=film|streets|iphone|desktop|perf runs one part (for debugging).
const only = process.env.ONLY
const part = (k) => !only || only === k
try {
  if (part('film')) await film('iphone')
  if (part('film')) await film('desktop')
  if (part('streets')) await streets('iphone')
  if (part('streets')) await streets('desktop')
  if (part('iphone')) await play('iphone', { hide: 'decrees', branch: 'search', aquila: 'name' })
  if (part('desktop')) await play('desktop', { hide: 'sacks', branch: 'found', aquila: 'cover', lose: true })
  if (part('perf')) await perf()
  await writeFile(out + '/report.json', JSON.stringify(report, null, 1))
  console.log(JSON.stringify(report, null, 1))
  console.log('M2 Doors of Saturn playtest passed')
} catch (e) {
  console.error(e)
  process.exitCode = 1
} finally {
  await env.close()
}
