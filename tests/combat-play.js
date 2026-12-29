// Playtest (F3, 21 Dec): the three early fights on an iPhone-size WebKit page (393x659 @2x, touch), as a player
// meets them: the First Day's cutpurse, a street rival, and the man tearing the copies down (Seven Copies, from a
// save parked on its posting step). The bot steps out of each wind-up by tapping the street, waits for Lucius to
// go back by himself, and must win. Also: he goes back unprompted, eating while stepped out, breaking away, a
// save put down between the posting and the fight, Try again / steadier / Later; and the street fight at 1280x800.
// Run: node tests/combat-play.js   (OUT for screenshots, ONLY=firstday,street,desktop,copies)
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { fresh, saveKey } from '../src/game/game.js'
import { newJourney } from '../src/game/tutorial.js'
import { xpFor } from '../src/player/xp.js'
import { arenaPlay } from './arena-bot.js'
import { guideOff } from './guide-off.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const url = 'http://127.0.0.1:' + server.address().port
const out = process.env.OUT || '.playtest/combat'
await mkdir(out, { recursive: true })
const only = process.env.ONLY?.split(',')
const run = (k) => !only || only.includes(k)
const phone = { ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 }
const desktop = { viewport: { width: 1280, height: 800 } }
const errors = []
const browser = await webkit.launch()
async function open(s, opts = phone, query = '') {
  const page = await browser.newPage(opts)
  page.setDefaultTimeout(30000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => /error|warning/.test(m.type()) && /TypeError|ReferenceError/.test(m.text()) && errors.push(m.text()))
  await page.addInitScript(guideOff)
  await page.addInitScript(([k, s]) => localStorage.getItem('combatKeep') || (localStorage.setItem(k, JSON.stringify(s)), localStorage.setItem('combatKeep', '1')), [saveKey, s])
  await page.goto(url + '/' + query)
  await page.click('#begin')
  await page.waitForFunction(() => !document.querySelector('#welcome'))
  return page
}
const state = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
const act = (page, k) =>
  page.evaluate((k) => {
    const b = document.createElement('button')
    b.dataset.act = k
    b.hidden = true
    document.body.append(b)
    b.click()
    b.remove()
  }, k)
// What a player can see of a street fight, and the label's place against the HUD.
const look = (page) =>
  page.evaluate(() => {
    const f = window.__street
    const el = document.querySelector('#turf .mark.danger, #turf .mark.open')
    const r = el && !el.hidden && el.querySelector('span').getBoundingClientRect()
    let covered = null
    if (r) {
      covered = [...document.querySelectorAll('header, #health, #place, #trail, nav, #camera, #notice, #fieldEat, #streetCard, #questCard')]
        .filter((h) => !h.hidden && getComputedStyle(h).visibility !== 'hidden' && getComputedStyle(h).opacity !== '0')
        .filter((h) => ((b) => b.width && b.left < r.right && b.right > r.left && b.top < r.bottom && b.bottom > r.top)(h.getBoundingClientRect()))
        .map((h) => h.id || h.tagName)
    }
    return { fight: f?.state || null, label: r ? el.textContent : '', cls: el?.className || '', covered, inView: r ? r.left >= 0 && r.right <= innerWidth : null }
  })
const shot = (page, name) => page.screenshot({ path: out + '/' + name + '.png' })
// Fight the rival, stepping out of each wind-up with a real tap (or click) on the street.
async function fightStreet(page, key, name, { eat = false } = {}) {
  await act(page, 'target ' + key)
  await page.waitForFunction(() => window.__street?.state, null, { timeout: 30000 })
  const seen = { steps: 0, opens: 0, back: 0, taps: 0 }
  let stepped = null,
    wasOpen = false,
    hurt = false
  const t0 = Date.now()
  while (Date.now() - t0 < 90000) {
    const v = await look(page)
    if (!v.fight) break
    const t = v.fight.tele
    if (t?.inside && t.id !== stepped && t.left < t.ms - 500) {
      if (!seen.steps) await shot(page, name + '-1-windup')
      assert.equal(v.label, 'Step out!')
      assert.deepEqual(v.covered, [], name + ' wind-up label clear of the HUD')
      stepped = t.id
      seen.steps++
      const to = await page.evaluate(() => {
        const { x, z } = window.__street.out()
        const at = window.__arenaScreen(x, z)
        // A tap on the HUD or a label is not a tap on the street.
        return { x, z, at: at && document.elementFromPoint(...at)?.id === 'world' ? at : null }
      })
      if (to.at) (seen.taps++, page.touch ? await page.touchscreen.tap(...to.at) : await page.mouse.click(...to.at))
      else await page.evaluate(([x, z]) => window.__arena.walk(Math.round(x), Math.round(z)), [to.x, to.z])
      if (eat && !hurt) {
        // Stepped out he can still eat: the button stays.
        hurt = true
        await page.waitForTimeout(500)
        assert.ok(await page.locator('#fieldEat').isVisible(), 'Eat stays while he steps out')
      }
    } else if (v.fight.open && !wasOpen) {
      wasOpen = true
      if (!seen.opens) await (page.waitForTimeout(350), shot(page, name + '-2-opening'))
      seen.opens++
      const w = await look(page)
      if (w.label) {
        assert.equal(w.label, 'Off balance!')
        assert.deepEqual(w.covered, [], name + ' opening label clear of the HUD')
      }
    } else if (!v.fight.open) wasOpen = false
    if (seen.opens && v.fight.engaged && !t) {
      if (!seen.back) await shot(page, name + '-3-back')
      seen.back++
    }
    await page.waitForTimeout(60)
  }
  console.log(name, seen, Math.round((Date.now() - t0) / 1000) + 's')
  // Nothing but the steps out was tapped: he went back by himself, or the man would still be standing.
  assert.ok(seen.steps && seen.opens, name + ': a wind-up and an opening')
  const s = await state(page)
  assert.ok(s.kit.fallen[key]?.coins, name + ': won, and a purse')
  await page.waitForTimeout(700)
  await shot(page, name + '-4-won')
  return s
}
const market = (x = -118) => {
  const s = fresh()
  Object.assign(s, { x, z: 143, tips: 31, track: 'main', viae: undefined })
  delete s.viae
  s.xp.Brawling = xpFor(4)
  s.bag.bread = 4
  s.kit.owned.push('indigo', 'hide', 'parma')
  Object.assign(s.kit, { weapon: 'indigo', armour: 'hide', shield: 'parma' })
  return s
}
try {
  if (run('firstday')) {
    const s = newJourney()
    Object.assign(s, { intro: 3, x: 0, z: 14 })
    const page = Object.assign(await open(s), { touch: true })
    const after = await fightStreet(page, 25, 'firstday')
    assert.equal(after.intro, 4, 'the fight lesson is done')
    assert.equal(after.xp.Brawling, 16, '2 XP per point of damage, on his ordinary 8 health')
    await page.close()
  }
  for (const [k, opts] of [['street', phone], ['desktop', desktop]])
    if (run(k)) {
      const page = Object.assign(await open(market(), opts), { touch: k === 'street' })
      await fightStreet(page, 7, k, { eat: true })
      // Purse, as ever; then break away from the other man.
      await act(page, 'target 7')
      await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).kit.fallen[7]?.rest, saveKey)
      await act(page, 'target 6')
      await page.waitForFunction(() => window.__street?.state, null, { timeout: 30000 })
      await page.evaluate(() => window.__arena.walk(-122, 156))
      await page.waitForFunction(() => !window.__street.state, null, { timeout: 15000 })
      await page.waitForTimeout(1500)
      assert.equal(await page.evaluate(() => window.__street.state), null, 'broken away, and he stays away')
      await page.close()
    }
  if (run('copies')) {
    // A save from before F3, parked on the posting step; the posting is won, then the man with the scraper.
    const s = fresh()
    Object.assign(s, { x: -2, z: -14, tips: 31, focus: 'q:seven-copies' })
    for (const id of ['prologue', 'morning-call', 'birds']) s.quests[id] = { at: 99, done: true }
    s.quests['seven-copies'] = { at: 3 }
    s.xp.Brawling = xpFor(6)
    s.xp.Scribing = xpFor(5)
    s.bag.bread = 3
    s.kit.owned.push('indigo', 'hide', 'parma', 'cap')
    Object.assign(s.kit, { weapon: 'indigo', armour: 'hide', shield: 'parma', head: 'cap' })
    const page = await open(s)
    await page.waitForTimeout(1200)
    await act(page, 'm1 next seven-copies') // not a win: the posting is not passed by accident
    assert.equal((await state(page)).quests['seven-copies'].flags, undefined)
    // Win the posting as its own playtest does elsewhere (tests/m1-ink.js); here the result is reported directly.
    await page.evaluate((k) => {
      const s = JSON.parse(localStorage.getItem(k))
      s.quests['seven-copies'].flags = { 'post-done': true }
      localStorage.setItem(k, JSON.stringify(s))
      Storage.prototype.setItem = () => {}
    }, saveKey)
    await page.reload()
    await page.click('#begin')
    await page.waitForTimeout(1200)
    assert.match(await page.locator('#quest').textContent(), /Stop the man tearing them down/)
    await shot(page, 'copies-0-step')
    const talk = async () => {
      for (let i = 0; i < 40 && !(await page.evaluate(() => !!window.__arena?.state)); i++) {
        const b = page.locator('#inkFight [data-ink]')
        if (await b.count()) {
          if (i < 30) await shot(page, 'copies-1-words')
          await b.first().tap()
        } else await page.evaluate(() => document.querySelector('#advance:not([hidden])')?.click())
        await page.waitForTimeout(700)
      }
      await page.waitForFunction(() => window.__arena?.state?.id === 'copies')
    }
    await talk()
    // Lose twice: Try again, then the steadier try; Later puts it down and Go brings it back.
    for (const n of [1, 2]) {
      await page.evaluate(() => window.__arena.lose())
      await page.waitForSelector('#questFight [data-qf="again"]')
      assert.equal(await page.locator('#questFight [data-qf="steady"]').count(), n - 1)
      assert.equal(await page.locator('#questFight [data-qf="lost"]').count(), 1, 'Later')
      if (n === 2) await shot(page, 'copies-5-lost')
      await page.tap(n === 1 ? '#questFight [data-qf="again"]' : '#questFight [data-qf="lost"]')
      await page.waitForTimeout(400)
    }
    assert.equal((await state(page)).quests['seven-copies'].at, 3)
    await talk()
    // Now fight it: shots of the wind-up and of the opening.
    const watch = (async () => {
      await page.waitForFunction(() => window.__arena.state?.foes.some((f) => f.tele?.inside && f.tele.left < 1900))
      await shot(page, 'copies-2-windup')
      await page.waitForFunction(() => window.__arena.state?.foes.some((f) => f.open))
      await page.waitForTimeout(400)
      await shot(page, 'copies-3-opening')
    })().catch((e) => console.log('shots:', e.message.split('\n')[0]))
    const r = await arenaPlay(page)
    await watch
    console.log('copies', r.result, 'tries', r.tries, 'steps', r.steps, JSON.stringify(r.last?.stats))
    assert.ok(r.last.stats.opens > 0, 'openings')
    await page.waitForTimeout(1200)
    await shot(page, 'copies-4-after')
    assert.match(await page.locator('#quest').textContent(), /gate on the Flaminian road/)
    await page.close()
  }
  assert.deepEqual(errors, [])
  console.log('combat playtest OK')
} finally {
  await browser.close()
  server.close()
}
process.exit(0)
