// M3 (W3): the barge and Ostia's own basics, in WebKit at iPhone size. Every case has its own page, and the run goes
// on after a failure.   ONLY=ride,skip   OUT=<folder for pictures>   ROME_MAP=2 for the bigger city
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { PLACE as TREASURY } from '../aerarium.js'
import { QUAYS } from '../barge.js'
import { plain } from '../extent.js'
import { fresh, saveKey } from '../game.js'
import { guideOff } from './guide-off.js'
import { wait } from './m1-helpers.js'
import { asked, onMap } from './on-map.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const url = 'http://127.0.0.1:' + server.address().port
const browser = await webkit.launch()
process.on('unhandledRejection', () => {}) // what a failed case left running
const ART = '**/ostia-town.json*' // the models: all that is fetched for the trip
const inOstia = { x: -150, z: 90, abroad: { id: 'ostia', x: 2350, z: 0 } } // as packRegions writes it

async function open(save = {}, { desk = false, routes, begin = true } = {}) {
  const ctx = await browser.newContext(desk ? { viewport: { width: 1280, height: 800 } } : { ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  const page = await ctx.newPage()
  page.errors = []
  page.on('pageerror', (e) => page.errors.push(e.message))
  await page.addInitScript(guideOff)
  await page.addInitScript(([k, d]) => localStorage.getItem(k) || localStorage.setItem(k, JSON.stringify(d)), [saveKey, { ...fresh(), track: 'orders', tips: 255, x: -150, z: 90, ...save }])
  await page.route('**/main.js', async (r) => {
    const a = await r.fetch()
    await r.fulfill({ response: a, body: (await a.text()) + '\nwindow.__t={about,duel,patrol,events,currentGoal,mini,travel,cross,act,save,held,p,s,get crossing(){return crossing},get path(){return path},get pending(){return pending},get view(){return view}}' })
  })
  await routes?.(page)
  await page.goto(url + '/?dev=1&hour=11&' + asked, { waitUntil: 'commit' })
  await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
  await onMap(page)
  if (begin) await start(page)
  return page
}
async function start(page) {
  await page.evaluate(() => document.querySelector('#begin').click())
  await wait(1200)
  for (let i = 0; i < 4 && (await page.locator('#film:not([hidden]) button').count()); i++) {
    await page.evaluate(() => document.querySelector('#film button').click())
    await wait(400)
  }
  await wait(1200)
}
const saved = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
const where = (page) => page.evaluate(() => ({ x: Math.round(__t.p.x), z: Math.round(__t.p.z), region: __t.view.region?.id || 'rome' }))
const QUAY = { x: QUAYS.rome.x, z: QUAYS.rome.z }
const AT_QUAY = { x: Math.round(plain(QUAY.x)), z: Math.round(plain(QUAY.z)) } // as a save writes it: the first map's metres
const LANDING = { x: 2324, z: -106 }
const SEEN = { 'barge-down': true, 'barge-up': true }
const act = (page, a) => page.evaluate((a) => __t.act(a), a)
const nav = (page, name) => page.evaluate((n) => document.querySelector('nav [data-open="' + n + '"]').click(), name)
const film = (page) => page.evaluate(() => (__t.about.film.on ? __t.about.film.shot || 'starting' : ''))
const seek = (page, t) => page.evaluate((t) => __t.about.film.seek(t), t)
const text = (page, q) => page.evaluate((q) => { const e = document.querySelector(q); return e && !e.hidden && getComputedStyle(e).display !== 'none' ? e.textContent : '' }, q)
const settled = (page, id, ms = 40000) => page.waitForFunction((id) => (__t.view.region?.id || 'rome') === id && !__t.crossing && !__t.about.riding, id, { timeout: ms })
const near = (a, b, d = 3) => assert.ok(Math.hypot(a.x - b.x, a.z - b.z) <= d, JSON.stringify([a, b]))
const shoot = async (page, name) => process.env.OUT && page.screenshot({ path: process.env.OUT + '/' + name + '.jpg', type: 'jpeg', quality: 86 })

const cases = {
  // The first ride from end to end, the first way home, and a later ride.
  async ride() {
    const page = await open(AT_QUAY)
    assert.match(await text(page, '#counter'), /Barge to Ostia/, 'a prompt at the quay')
    await page.evaluate(() => document.querySelector('#counter').click())
    await wait(1500)
    assert.match(await text(page, '#veil'), /Nonius.*Down to Ostia|Down to Ostia.*Nonius/s)
    assert.match(await text(page, '#veil'), /No fare/)
    await page.evaluate(() => document.querySelector('[data-act="aboard"]').click())
    for (const [t, id] of [[3, 'cast'], [11, 'tow'], [20, 'line'], [28, 'reach']]) {
      await seek(page, t)
      await wait(500)
      assert.equal(await film(page), id)
      assert.ok((await text(page, '#bargeFilm p')).length > 20)
    }
    await seek(page, 31.9)
    await page.waitForFunction(() => __t.about.film.shot === 'quay', null, { timeout: 40000 })
    assert.equal((await where(page)).region, 'ostia')
    await seek(page, 7.9)
    await settled(page, 'ostia')
    near(await where(page), LANDING)
    await wait(1400)
    assert.match(await text(page, '#placeCard'), /Ostia/)
    assert.equal((await saved(page)).flags['barge-down'], true)
    // Home: a card, then the tow, once.
    await act(page, 'aboard')
    await page.waitForFunction(() => __t.about.film.shot === 'hitch', null, { timeout: 40000 })
    await seek(page, 12.9)
    await settled(page, 'rome')
    near(await where(page), QUAY)
    assert.equal((await saved(page)).abroad, undefined)
    // Later rides are only the card, up for a few seconds.
    const t = Date.now()
    await act(page, 'aboard')
    await wait(500)
    assert.equal(await film(page), '')
    assert.match(await text(page, '#crossing'), /Down the Tiber/)
    await settled(page, 'ostia')
    assert.ok(Date.now() - t > 2500 && Date.now() - t < 12000, 'took ' + (Date.now() - t))
    return page
  },
  // Skip at any moment: he always lands, whole, and the street is his again.
  async skip() {
    const page = await open(AT_QUAY)
    for (const [i, at] of [0, 0.4, 7.4, 16, 31.8].entries()) {
      await page.evaluate(() => delete __t.s.flags['barge-down'])
      await act(page, 'aboard')
      if (at) await wait(250), await seek(page, at), await wait(120)
      await page.evaluate(() => document.querySelector('#bargeFilm button').click())
      await settled(page, 'ostia')
      const q = await where(page)
      near(q, LANDING)
      assert.equal(await film(page), '', 'no film left on, ' + i)
      assert.equal(await page.evaluate(() => document.body.classList.contains('flying')), false)
      await act(page, 'aboard')
      await wait(400)
      await page.waitForFunction(() => __t.about.film.on || !__t.about.riding, null, { timeout: 30000 })
      if (await film(page)) await page.keyboard.press('Escape')
      await settled(page, 'rome')
      near(await where(page), QUAY)
    }
    // ... and in Ostia's own shot, by the key.
    await page.evaluate(() => delete __t.s.flags['barge-down'])
    await act(page, 'aboard')
    await seek(page, 31.95)
    await page.waitForFunction(() => __t.about.film.shot === 'quay', null, { timeout: 40000 })
    await page.keyboard.press('Escape')
    await settled(page, 'ostia')
    return page
  },
  // Everything pressed twice, and keys and taps while the film runs.
  async taps() {
    const page = await open(AT_QUAY, { desk: true })
    await page.evaluate(() => (__t.act('aboard'), __t.act('aboard'), __t.about.ride(), __t.travel({ x: 0, z: 3 }), __t.act('go nia')))
    await wait(500)
    await page.keyboard.press('e')
    await page.keyboard.press('m')
    await page.keyboard.down('d')
    await page.mouse.click(500, 400)
    await page.mouse.click(500, 400)
    await wait(600)
    assert.equal(await film(page), 'cast', 'still on')
    assert.equal(await page.evaluate(() => __t.path.length), 0)
    near(await where(page), QUAY, 0)
    await page.evaluate(() => { const b = document.querySelector('#bargeFilm button'); b.click(); b.click() })
    await page.keyboard.up('d')
    await settled(page, 'ostia')
    near(await where(page), LANDING)
    await wait(1500)
    assert.equal((await where(page)).region, 'ostia', 'one ride, not two')
    assert.equal(await page.evaluate(() => document.querySelector('#veil').hidden), true)
    return page
  },
  // A reload during the film: at the quay in Rome, nothing lost, and the film is still to come. During Ostia's part: in Ostia.
  async reload() {
    const page = await open(AT_QUAY)
    await page.evaluate(() => ((__t.s.gold = 77), __t.act('aboard')))
    await wait(1200)
    await page.reload()
    await page.waitForFunction(() => window.__t?.view && !__t.crossing, null, { timeout: 60000 })
    near(await where(page), QUAY)
    assert.equal((await where(page)).region, 'rome')
    assert.deepEqual([await page.evaluate(() => __t.s.gold), await page.evaluate(() => __t.s.flags?.['barge-down'])], [77, undefined])
    await start(page)
    await act(page, 'aboard')
    await wait(300)
    assert.ok(await film(page))
    await seek(page, 31.95)
    await page.waitForFunction(() => __t.about.film.shot === 'quay', null, { timeout: 40000 })
    await page.reload()
    await page.waitForFunction(() => window.__t?.view?.region?.id === 'ostia' && !__t.crossing, null, { timeout: 60000 })
    near(await where(page), LANDING)
    return page
  },
  // No connection: told at once, still on the quay, nothing marked as seen; and it goes when there is one.
  async offline() {
    let off = true
    const page = await open(AT_QUAY, { routes: (p) => p.route(ART, (r) => (off ? r.abort() : r.continue())) })
    await act(page, 'aboard')
    await page.waitForFunction(() => !__t.about.riding, null, { timeout: 15000 })
    assert.match(await text(page, '#notice'), /connection/)
    near(await where(page), QUAY)
    assert.equal(await film(page), '')
    assert.equal(await page.evaluate(() => __t.s.flags?.['barge-down']), undefined)
    // The film has not been seen, so a connection that dies later, on a second ride, is told the same way.
    await page.evaluate((f) => (__t.s.flags = f), SEEN)
    await act(page, 'aboard')
    await page.waitForFunction(() => !__t.about.riding, null, { timeout: 20000 })
    assert.equal((await where(page)).region, 'rome')
    off = false
    await act(page, 'aboard')
    await settled(page, 'ostia')
    return page
  },
  // A slow one: the film ends before the download does, and the card waits for it.
  async slow() {
    const page = await open({ ...AT_QUAY }, { routes: (p) => p.route(ART, async (r) => (await wait(9000), r.continue().catch(() => {}))) })
    await act(page, 'aboard')
    await wait(200)
    await seek(page, 31.95)
    await wait(700)
    assert.match(await text(page, '#crossing'), /Down the Tiber/)
    await settled(page, 'ostia')
    return page
  },
  // One failed or hung download of the models costs one try, not the whole visit.
  async models() {
    let how = 'abort'
    const asked = []
    const page = await open({ ...AT_QUAY, flags: SEEN }, { routes: (p) => p.route(ART, (r) => (asked.push(how), how === 'abort' ? r.abort() : how === 'hang' ? undefined : r.continue())) })
    const ride = async () => {
      const t = Date.now()
      await act(page, 'aboard')
      await page.waitForFunction(() => !__t.about.riding, null, { timeout: 20000 })
      return Date.now() - t
    }
    await ride()
    assert.equal((await where(page)).region, 'rome')
    how = 'hang'
    const took = await ride()
    assert.ok(took > 8000 && took < 14000, 'gave up in ' + took)
    assert.match(await text(page, '#notice'), /connection/)
    near(await where(page), QUAY)
    how = 'ok'
    const before = asked.length
    await ride()
    assert.equal((await where(page)).region, 'ostia', 'the next try works, without a reload')
    assert.equal(asked.length, before + 1)
    return page
  },
  // The same when the save opens in Ostia: "Try again" works after a failure and after a hang.
  async stranded() {
    let how = 'abort'
    const page = await open({ ...inOstia, flags: SEEN }, { routes: (p) => p.route(ART, (r) => (how === 'abort' ? r.abort() : how === 'hang' ? undefined : r.continue())) })
    assert.match(await text(page, '#veil'), /out of reach/)
    how = 'hang'
    await page.evaluate(() => document.querySelector('[data-act="ferry"]').click())
    await page.waitForFunction(() => !__t.crossing && /out of reach/.test(document.querySelector('#veil').textContent), null, { timeout: 16000 })
    assert.deepEqual((await saved(page)).abroad, inOstia.abroad)
    how = 'ok'
    await page.evaluate(() => document.querySelector('[data-act="ferry"]').click())
    await settled(page, 'ostia', 15000)
    near(await where(page), { x: 2350, z: 0 })
    return page
  },
  // Models of another build are not drawn, and he is told what to do.
  async updated() {
    let other = true
    const page = await open({ ...AT_QUAY, flags: SEEN }, { routes: (p) => p.route(ART, (r) => (other ? r.fulfill({ contentType: 'application/json', body: '{"v":"another","depth":""}' }) : r.continue())) })
    await act(page, 'aboard')
    await page.waitForFunction(() => !__t.about.riding, null, { timeout: 20000 })
    assert.equal((await where(page)).region, 'rome')
    assert.match(await text(page, '#notice'), /has been updated/)
    other = false
    await act(page, 'aboard')
    await settled(page, 'ostia')
    return page
  },
  // Nobody pays for models he does not go to see.
  async fetching() {
    let asked = 0
    const page = await open({ x: 0, z: 3 }, { routes: (p) => p.route(ART, (r) => (asked++, r.continue())) })
    await wait(6000)
    assert.equal(asked, 0, 'far from the quay, never been')
    await page.evaluate((q) => Object.assign(__t.p, { x: q.x + 40, z: q.z }), QUAY)
    await wait(2500)
    assert.equal(asked, 1, 'near the quay')
    const again = await open({ x: 0, z: 3, flags: SEEN }, { routes: (p) => p.route(ART, (r) => (asked++, r.continue())) })
    await wait(3000)
    assert.equal(asked, 2, 'he has been before')
    assert.deepEqual(again.errors, [])
    return page
  },
  // The Doors of Saturn, at a step inside the treasury: only that quest's own panels take him there.
  async doors() {
    const { doorsSave } = await import('./m2-doors-fixture.js')
    const { quests } = await import('../quests/index.js'), { insideStep } = await import('../aerarium.js')
    const at = quests.doors.steps.findIndex((q) => insideStep(q))
    assert.ok(at >= 0)
    const base = doorsSave()
    const save = (more) => ({ ...base, quests: { ...base.quests, doors: { at, flags: { film: 'seen' } } }, focus: 'q:doors', flags: { ...base.flags, ...SEEN }, ...more })
    const inside = (page) => page.evaluate(() => document.body.classList.contains('aerarium'))
    const stays = async (page, a, region) => {
      const from = await where(page)
      await (a.startsWith('spot') ? act(page, a) : nav(page, a))
      await wait(1500)
      assert.deepEqual([(await where(page)).region, await inside(page)], [region, false], a)
      near(await where(page), from)
      assert.ok(await text(page, '#veil'), a + ' is open in ' + region + ' ' + JSON.stringify(await page.evaluate(() => [__t.crossing, document.querySelector('#notice').textContent, document.querySelector('#questCard').hidden])))
      await act(page, 'close')
    }
    const page = await open(save(inOstia))
    await settled(page, 'ostia')
    for (const a of ['Inventory', 'Skills', 'Journal']) await stays(page, a, 'ostia')
    await page.evaluate((q) => Object.assign(__t.p, q), LANDING)
    await wait(300)
    await stays(page, 'spot barge-ostia', 'ostia')
    await act(page, 'aboard')
    await settled(page, 'rome')
    await wait(600)
    await stays(page, 'spot barge-rome', 'rome')
    await stays(page, 'Inventory', 'rome')
    // At the treasury itself the quest takes over, as ever.
    await page.evaluate((q) => Object.assign(__t.p, q), { x: TREASURY.x + 1, z: TREASURY.z + 2 })
    await page.waitForFunction(() => document.body.classList.contains('aerarium'), null, { timeout: 8000 })
    return page
  },
  // The time limit of one ride does not end the film of the next.
  async twice() {
    const page = await open(AT_QUAY)
    await page.evaluate(async () => {
      const real = window.setTimeout
      window.setTimeout = (f, ms, ...a) => real(f, ms === 60000 ? 22000 : ms, ...a) // the film's limit, sooner
      const { ostia } = (await import('/regions.js')).regions
      window.__real = ostia.art
      ostia.art = () => new Promise(() => {})
      __t.act('aboard')
      window.__from = performance.now()
    })
    await wait(300)
    await page.evaluate(() => document.querySelector('#bargeFilm button').click())
    await page.waitForFunction(() => !__t.about.riding, null, { timeout: 16000 })
    await page.evaluate(async () => {
      ;(await import('/regions.js')).regions.ostia.art = window.__real
      __t.act('aboard')
    })
    await page.waitForFunction(() => performance.now() - __from > 23500, null, { timeout: 30000 })
    assert.ok(await film(page), 'the second film plays on')
    await page.evaluate(() => document.querySelector('#bargeFilm button').click())
    await settled(page, 'ostia')
    return page
  },
  // A panel puts the place's name away.
  async named() {
    const page = await open({ ...inOstia, flags: SEEN })
    await settled(page, 'ostia')
    await page.waitForFunction(() => !document.querySelector('#placeCard').hidden, null, { timeout: 8000 })
    await nav(page, 'Inventory')
    await wait(200)
    assert.equal(await text(page, '#placeCard'), '')
    await act(page, 'close')
    await wait(300)
    assert.match(await text(page, '#placeCard'), /Ostia/)
    return page
  },
  // A fight or a street event as he boards.
  async fight() {
    const page = await open(AT_QUAY)
    // A rival has him: the bargeman waits.
    await page.evaluate(() => (__t.patrol.__was = Object.getOwnPropertyDescriptor(__t.patrol, 'target'), Object.defineProperty(__t.patrol, 'target', { configurable: true, get: () => ({}) })))
    await act(page, 'aboard')
    assert.match(await text(page, '#notice'), /Finish the fight/)
    assert.equal(await film(page), '')
    await page.evaluate(() => Object.defineProperty(__t.patrol, 'target', __t.patrol.__was))
    // Something is going on in the street: it stays there.
    await page.evaluate(() => __t.act('eventPlay 0'))
    await wait(400)
    await page.evaluate((f) => ((__t.s.flags = f), __t.act('aboard')), SEEN)
    await settled(page, 'ostia')
    await wait(2500)
    assert.equal(await page.evaluate(() => document.querySelector('#veil').hidden), true, 'nothing open')
    assert.equal(await text(page, '#encounter'), '')
    // Nor from the middle of a duel; once he has given it up, he can go.
    await act(page, 'aboard')
    await settled(page, 'rome')
    const { challenge } = await import('../brawl.js')
    const bout = fresh()
    assert.ok(challenge(bout, bout, 0.39))
    await page.evaluate((w) => ((__t.s.track = 'watch'), (__t.s.watch = w), __t.act('aboard')), bout.watch)
    await wait(300)
    assert.equal((await where(page)).region, 'rome')
    assert.equal(await page.evaluate(() => __t.about.riding), false)
    await page.evaluate(() => (__t.act('retire'), __t.act('aboard')))
    await settled(page, 'ostia')
    assert.equal(await page.evaluate(() => __t.s.watch.board), null)
    return page
  },
  // "Go" to somebody in the other place: to the quay, over, and on.
  async go() {
    const page = await open({ x: 2350, z: -60 - 0, ...inOstia, flags: SEEN })
    await settled(page, 'ostia')
    const goal = await page.evaluate(() => ({ ...__t.currentGoal(), via: __t.currentGoal().via?.name }))
    assert.equal(goal.name, 'The barge to Rome')
    assert.match(await text(page, '#range'), /barge to Rome · for /)
    await page.evaluate(() => __t.act('advance'))
    await wait(300)
    const end = await page.evaluate(() => __t.path.at(-1))
    near(end, LANDING)
    assert.doesNotMatch(await text(page, '#notice'), /No open path/)
    await page.waitForFunction(() => !document.querySelector('#veil').hidden, null, { timeout: 40000 })
    assert.match(await text(page, '#veil'), /walk on to/)
    await shoot(page, 'go-card')
    await page.evaluate(() => document.querySelector('[data-act="aboard"]').click())
    await settled(page, 'rome')
    await wait(400)
    const last = await page.evaluate(() => __t.path.at(-1))
    assert.ok(last && last.x > -200, 'walking on: ' + JSON.stringify(last))
    assert.equal(await page.evaluate(() => __t.currentGoal().via), undefined)
    // And from Rome to a spot in Ostia.
    await page.evaluate(() => __t.travel({ name: 'the beach', x: 2148, z: 58 }))
    await wait(200)
    near(await page.evaluate(() => __t.path.at(-1)), QUAY)
    return page
  },
  // The map and the minimap of Ostia; each map names the way to the other.
  async maps() {
    const page = await open({ ...inOstia, flags: SEEN })
    await settled(page, 'ostia')
    await wait(800)
    const colours = await page.evaluate(() => {
      const c = document.createElement('canvas'), m = __t.mini
      c.width = c.height = 40
      const x = c.getContext('2d')
      x.drawImage(m, 0, 0, 40, 40)
      const d = x.getImageData(0, 0, 40, 40).data, set = new Set()
      for (let i = 0; i < d.length; i += 4) set.add([d[i] >> 5, d[i + 1] >> 5, d[i + 2] >> 5].join())
      return set.size
    })
    assert.ok(colours > 12, 'the minimap is not blank: ' + colours)
    await page.evaluate(() => document.querySelector('#expand').click())
    await wait(900)
    await shoot(page, 'ostia-map')
    assert.match(await text(page, '#mapOther'), /To Rome/)
    const names = await page.evaluate(() => [...document.querySelectorAll('#mapList .mname')].map((e) => e.textContent).join('|'))
    for (const n of ['The metal seller', 'The money-changer', 'Forum of Ostia', 'Decumanus', 'Porta Romana']) assert.ok(names.includes(n), n + ' in ' + names.slice(0, 200))
    assert.ok(!/Flavia|Colosseum/.test(names))
    await page.evaluate(() => document.querySelector('[data-act="abroad ostia-bank"]').click())
    await wait(300)
    assert.ok(await page.evaluate(() => __t.path.length > 0))
    await act(page, 'aboard')
    await settled(page, 'rome')
    await page.evaluate(() => document.querySelector('#expand').click())
    await wait(900)
    await shoot(page, 'rome-map')
    assert.match(await text(page, '#mapOther'), /To Ostia/)
    await page.evaluate(() => document.querySelector('#mapOther').click())
    await wait(1500)
    assert.match(await text(page, '#veil'), /Down to Ostia/, 'he stands at the quay already: the bargeman speaks')
    return page
  },
  // Talk, buy and bank.
  async town() {
    const page = await open({ ...inOstia, flags: SEEN, gold: 50, bank: { wool: 2 } })
    await settled(page, 'ostia')
    const visit = async (id) => {
      await page.evaluate((id) => { const q = __t.about.spots().find((q) => q.id === id); Object.assign(__t.p, { x: q.x, z: q.z }) }, id)
      await wait(500)
    }
    await visit('ostia-clerk')
    await shoot(page, 'clerk')
    assert.match(await text(page, '#counter'), /Philippus/)
    await page.evaluate(() => document.querySelector('#counter').click())
    await wait(1800)
    await shoot(page, 'clerk-talk')
    assert.match(await text(page, '#veil'), /clerk at the grain office/)
    await act(page, 'close')
    await visit('ostia-metal')
    await page.evaluate(() => document.querySelector('#counter').click())
    await wait(300)
    await shoot(page, 'metal')
    await act(page, 'provision copper')
    await act(page, 'provision wool')
    assert.deepEqual(await page.evaluate(() => [__t.s.bag.copper, __t.s.bag.wool]), [1, undefined], 'metal only')
    assert.match(await text(page, '#veil'), /Copper, tin and iron/)
    await act(page, 'close')
    await visit('ostia-bank')
    await page.evaluate(() => document.querySelector('#counter').click())
    await wait(300)
    await shoot(page, 'bank')
    assert.match(await text(page, '#veil'), /money-changer.*wool/s)
    await act(page, 'Take wool')
    await act(page, 'Store copper')
    assert.deepEqual(await page.evaluate(() => [__t.s.bag.wool, __t.s.bank.copper]), [1, 1])
    return page
  },
  // The First Day: not yet. And he can always come home.
  async firstday() {
    const { newJourney } = await import('../tutorial.js')
    const page = await open({ ...newJourney(), ...AT_QUAY, intro: undefined }, {})
    await page.evaluate(() => (__t.act('close'), __t.act('spot barge-rome')))
    await wait(1500)
    assert.equal(await page.evaluate(() => !!document.querySelector('[data-act="aboard"]')), false)
    await act(page, 'aboard')
    await wait(300)
    assert.equal(await film(page), '')
    assert.equal((await where(page)).region, 'rome')
    return page
  },
  // Reduced motion: each shot is one still.
  async still() {
    const page = await open({ ...AT_QUAY, motion: 'on' })
    await act(page, 'aboard')
    await wait(400)
    const pose = () => page.evaluate(() => JSON.stringify(__t.about.film.sample().eye))
    const a = await pose()
    await wait(700)
    assert.equal(await pose(), a)
    await seek(page, 9)
    await wait(300)
    assert.notEqual(await pose(), a)
    return page
  },
}
const only = process.env.ONLY?.split(',')
let failed = 0
try {
  for (const [name, fn] of Object.entries(cases)) {
    if (only && !only.includes(name)) continue
    try {
      const page = await Promise.race([fn(), wait(75000).then(() => Promise.reject(Error('no answer after 75 s')))])
      assert.deepEqual(page.errors, [])
      console.log('ok     ', name)
    } catch (e) {
      failed++
      console.log('FAILED ', name, '·', String(e.message).split('\n').slice(0, 12).join(' ').slice(0, 260))
    }
    for (const c of browser.contexts()) await c.close()
  }
} finally {
  await browser.close().catch(() => {})
  server.close()
}
console.log(failed ? failed + ' failed' : 'PASS')
process.exit(failed ? 1 : 0)
