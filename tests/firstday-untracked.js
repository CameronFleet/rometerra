// The First Day played by finger with nothing tracked, from its first lesson to the letter, with a reload halfway: no line,
// no arrow, no goal on the map, and never a Go. He is put down near each place (a walk with the joystick), and taps it.
//   ROME_MAP=2 node tests/firstday-untracked.js [picture prefix]
import assert from 'node:assert/strict'
import { boot, harness, wait } from './m1-helpers.js'
import { lessons, lessonFor } from '../src/game/tutorial.js'
import { sites, bathOrigin } from '../src/city/world.js'
import { guideOff } from './guide-off.js'
const pictures = process.argv[2]
const env = await boot()
const page = await env.browser.newPage({ ...env.devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
await page.route('**/main.js*', async (r) => { const a = await r.fetch(); await r.fulfill({ response: a, body: (await a.text()) + '\n;window.__t={p,s,travel,patrol,currentGoal,get view(){return view}}' }) })
const h = await harness(env, 'iphone', { page, out: '.' })
const { state, visible, act } = h
const shot = (n) => pictures && page.screenshot({ path: pictures + n + '.jpg', type: 'jpeg', quality: 85 })
const intro = () => page.evaluate(() => __t.s.intro)
const start = async () => { await page.waitForFunction(() => window.__t?.view, null, { timeout: 120000 }); await page.tap('#begin'); await wait(3000) }
const clear = async () => {
  for (let i = 0; i < 25; i++) {
    if (await visible('#film:not([hidden])')) await page.keyboard.press('Escape')
    else if (await visible('#questCard:not([hidden]) button')) await page.tap('#questCard button')
    else if (await visible('#skipLine:not([disabled])')) await page.tap('#skipLine')
    else if (await visible('[data-act="train"]:visible')) await page.tap('[data-act="train"]:visible')
    else if (await visible('[data-act^="m1 letter"]:visible')) await page.locator('[data-act^="m1 letter"]:visible').first().tap()
    else if (await visible('[data-act^="m1 deliver"]:visible')) await page.locator('[data-act^="m1 deliver"]:visible').first().tap()
    else if (await visible('[data-act^="m1 next"]:visible')) await page.locator('[data-act^="m1 next"]:visible').first().tap()
    else return
    await wait(600)
  }
}
// Nothing in the street says where to go.
const bare = async (why) => {
  await wait(200)
  const seen = await page.evaluate(() => ({ line: document.querySelector('#trail').offsetHeight, arrow: !document.querySelector('#bearing').hidden, goal: !!__t.currentGoal(), flag: __t.s.untracked, dot: document.querySelector('nav [data-open="Journal"]').matches('.waiting'), said: document.querySelector('nav [data-open="Journal"]').ariaLabel, label: document.querySelectorAll('#labels button').length }))
  assert.deepEqual(seen, { line: 0, arrow: false, goal: false, flag: true, dot: (await intro()) != null, said: (await intro()) != null ? 'Quests, the First Day is not finished' : 'Quests', label: 0 }, why)
}
// Put down a few steps off, he taps the place itself.
const tapPlace = async (at, high = [1.2, 0.6, 1.8, 0.1]) => {
  await page.evaluate(async ([x, z]) => {
    const { nearest } = await import('/world.js').then((w) => (w.nearest ? w : import('/roads.js')))
    __t.travel(null); Object.assign(__t.p, nearest ? nearest({ x: x + 3, z: z + 6 }) : { x: x + 3, z: z + 6 })
  }, [at.x, at.z])
  await wait(3500)
  for (const y of high) {
    const [u, v] = await page.evaluate(([at, y]) => __t.view.screen(at, y), [{ x: at.x, z: at.z }, y])
    await page.touchscreen.tap(u, v)
    await wait(2500)
    if (await visible('#veil:not([hidden])')) return true
  }
  return false
}
// Or looks it up on the map and is taken there.
const byMap = async (name) => {
  await page.tap('#expand'); await wait(1500)
  if (!(await page.locator('#mapSearch').isVisible())) await page.locator('#mapHandle').tap()
  await page.fill('#mapSearch', name); await wait(700)
  await page.locator('#mapList [data-act^="mapfocus"]').first().tap(); await wait(1200)
  await page.locator('#destination button', { hasText: 'Take me there' }).tap()
  await page.waitForFunction(() => !document.body.matches('.moving'), null, { timeout: 90000 }); await wait(1200)
}
let bad = 0
try {
  await page.goto(env.url); await start(); await clear()
  assert.equal(await intro(), 0)
  assert.ok(await visible('#trail:not([hidden])'), 'a new player starts with it tracked')
  assert.match(await page.locator('#quest').textContent(), /1\/12.*Tap the street to walk/)
  assert.ok(await visible('#advance'), 'with Help beside it')
  await page.tap('#quest'); await page.tap('#untrack')
  await bare('untracked at the first lesson')
  let turns = 0, reloaded = false
  while ((await intro()) != null && turns++ < 40) {
    const n = await intro(), key = lessonFor({ intro: n })[0]
    console.log(n, key)
    await clear()
    if ((await intro()) !== n) continue
    if (await page.evaluate(() => __t.s.bath.inside)) { await page.locator('[data-act="leave"]:visible').first().tap(); await wait(5000) } // out of the Balneum: its own search has its own marks
    await act('close'); await bare(key)
    if (key === 'walk') await page.touchscreen.tap(300, 430)
    else if (key === 'map') { const r = await page.locator('#radar').boundingBox(); await page.touchscreen.tap(r.x + r.width * 0.48, r.y + r.height * 0.26) }
    else if (key === 'talk') { if (!(await tapPlace(sites.flavia))) await byMap('Flavia'); await clear() }
    else if (key === 'fight') {
      const rival = await page.evaluate(async () => { const { turf, distance } = await import('/world.js'); const e = [25, 24, 26, 0, 1].map((k) => turf.find((q) => q.key === k)).find((q) => q && !q.down && !__t.s.kit.fallen[q.key]); return { x: e.x, z: e.z } })
      await tapPlace(rival, [1.35, 0.8])
      for (let i = 0; i < 160 && (await intro()) === 3; i++) await wait(500)
    } else if (key === 'eat') {
      await page.tap('nav [data-open="Inventory"]'); await wait(500)
      if (await visible('[data-act="practiceFood"]')) await page.tap('[data-act="practiceFood"]')
      else { await page.tap('[data-act="item bread"]'); await wait(300); await page.tap('[data-act="use bread"]') }
    } else if (key === 'equip') {
      await page.tap('nav [data-open="Equipment"]'); await wait(500); await page.tap('[data-act="slot shield"]'); await wait(300); await page.tap('[data-act="equip parma"]')
    } else if (key === 'skills') await page.tap('nav [data-open="Skills"]')
    else if (key === 'subura') { if (!(await tapPlace(sites.gaius))) await byMap('Gaius') }
    else if (key === 'baths') { await page.evaluate(([x, z]) => { __t.travel(null); Object.assign(__t.p, { x, z }) }, [bathOrigin.x, bathOrigin.z + 14]); await wait(3000); await byMap('Balneum') }
    else if (key === 'capitol') await byMap('Jupiter Capitolinus')
    else if (key === 'journal') { await page.tap('nav [data-open="Journal"]'); await wait(400); await shot('journal') }
    else if (key === 'track') {
      await page.tap('nav [data-open="Journal"]'); await wait(400)
      assert.ok(await page.locator('.nextBest [data-act="m1 follow prologue"]').count(), 'Track is offered')
      await page.tap('.nextBest .actions [data-act="m1 log prologue"]')
    }
    await wait(1200); await clear()
    if (key === 'equip' && !reloaded) { reloaded = true; await wait(1500); await page.reload(); await start(); await clear(); await bare('after a reload') }
    if ((await intro()) === n) console.log('  still at ' + key)
  }
  assert.equal(await intro(), undefined, 'every lesson is done')
  await act('close'); await bare('and it did not turn tracking on again')
  assert.ok(reloaded)
  // Back to Flavia for the letter: her quest goes on untracked, and hands over to the next without the line coming back.
  // A tap in the crowd can find somebody else, who then only talks: the next time he is taken to her by the map. Whoever speaks is read to the
  // end, by the button under the last line.
  const over = async () => (await state()).quests.prologue.done
  for (let n = 0; n < 4 && !(await over()); n++) {
    if (n % 2) { await byMap('Flavia'); await page.waitForSelector('#veil:not([hidden])', { timeout: 6000 }).catch(() => {}) } else await tapPlace(sites.flavia)
    console.log('  at Flavia by ' + (n % 2 ? 'the map' : 'a tap') + ': ' + (await page.evaluate(() => document.querySelector('#veil:not([hidden])')?.innerText.replace(/\s+/g, ' ').slice(0, 100) || 'nobody speaks')))
    for (let i = 0; i < 15 && !(await over()) && (await visible('#veil:not([hidden])')); i++) {
      if (await visible('#skipLine:not([disabled])')) await page.tap('#skipLine')
      else { const on = page.locator('#veil:not([hidden]) .action.primary:visible').first(); if (!(await on.count())) break; await on.tap() }
      await wait(700)
    }
    if (!(await over())) await act('close'), await wait(500)
  }
  assert.ok((await state()).quests.prologue.done, 'The First Day is done')
  await clear(); await act('close'); await bare('and its end hands over quietly'); await shot('end')
  // Track in the Quests page brings it all back.
  await page.tap('nav [data-open="Journal"]'); await wait(500)
  await page.locator('.jr.active').first().tap(); await wait(400) // (the quest's own page has Track)
  await page.locator('[data-act^="m1 follow"]:visible').first().tap(); await wait(900)
  assert.ok(await visible('#trail:not([hidden])')); assert.equal((await state()).untracked, undefined)
  assert.equal(await page.locator('#trail').getAttribute('data-state'), 'open', 'and says so at once')
  await wait(4300)
  assert.equal(await page.locator('#trail').getAttribute('data-state'), 'slim')
  assert.deepEqual(h.errors, [])
  console.log('ok   the First Day untracked, ' + turns + ' turns; lessons ' + lessons.filter((l) => !l[4]).length)
} catch (e) { bad++; console.log('FAIL ' + e.message.split('\n').slice(0, 12).join('\n')); await shot('fail') }
await env.close()
process.exit(bad ? 1 : 0)
