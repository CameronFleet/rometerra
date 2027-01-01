// ROME_MAP=2 node tests/map-taps.js [picture prefix]: the bigger city's map under a finger, on a phone in WebKit.
// 1 a tapped pin leaves the page where it is, 2 a walk goes on through the map, 3 the quest's flag stands on the spot,
// 4 Trajan's Column can be tapped wherever it is drawn, 5 every quest's goal is on the map, in Ostia too, 6 an older
// player's saved settings. Also check map walks and Go on a tracked story.
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { webkit, devices } from 'playwright'
process.env.PORT = '0'
process.env.ROME_MAP = '2'
const { fresh, saveKey } = await import('../src/game/game.js')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
const pictures = process.argv[2], browser = await webkit.launch(), failed = []
try {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const s = Object.assign(fresh(), { tips: 31, graduate: true, calendar: 7 })
  delete s.intro
  await page.route(/\/main\.js(\?.*)?$/, async (r) => {
    const res = await r.fetch()
    await r.fulfill({ response: res, body: (await res.text()).replace('function currentGoal() {', 'function currentGoal() {\n  if (window.__goal) return leg(p, window.__goal) || window.__goal') + '\n;window.__t={p,s,act,cross,travel,view,get path(){return path},get pending(){return pending},get map(){return cityMap}}' })
  })
  await page.addInitScript(([k, s]) => { localStorage.setItem(k, JSON.stringify(s)); localStorage.setItem('rometerra.guide', JSON.stringify({ off: true })) }, [saveKey, s])
  await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=11')
  await page.waitForFunction(() => window.__t?.view, null, { timeout: 120000 })
  await page.locator('#begin').tap()
  await page.waitForTimeout(5000)
  for (let i = 0; i < 6; i++) {
    const next = page.locator('button:visible', { hasText: /^(Continue|Next|Close|Hide)$/ }).first()
    if (!(await next.count())) break
    await next.tap()
    await page.waitForTimeout(700)
  }
  const settled = async () => { await page.waitForFunction(() => document.querySelector('#city')?.dataset.settled === '1', null, { timeout: 20000 }); await page.waitForTimeout(250) }
  const open = async () => { await page.locator('#expand').tap(); await settled() }
  const shut = () => page.evaluate(() => document.querySelector('section.cityMap .close')?.click())
  const look = async (k, x, z) => { await page.evaluate(([k, x, z]) => { const m = __t.map; m.clear(); m.zoomTo(k, { x, z }) }, [k, x, z]); await page.waitForTimeout(120); await settled() }
  const place = async (x, z) => { await shut(); await page.evaluate(([x, z]) => { __t.travel(null); Object.assign(__t.p, { x, z }) }, [x, z]); await page.waitForTimeout(1200); await open() }
  // Where a spot of the city is on the screen.
  const on = (x, z) => page.evaluate(([x, z]) => { const c = document.querySelector('#city'), r = c.getBoundingClientRect(), v = c.mapView, d = c.width / c.clientWidth; return { x: r.x + (v.hw + (x - v.x) * v.scale) / d, y: r.y + (v.hh + (z - v.z) * v.scale) / d } }, [x, z])
  const card = () => page.evaluate(() => { const d = document.querySelector('#destination'); return d.hidden ? '' : d.querySelector('strong').textContent })
  const shot = (n) => pictures && page.screenshot({ path: pictures + n + '.jpg', type: 'jpeg', quality: 85 })
  const check = async (name, run) => { try { await run(); console.log('ok   ' + name) } catch (e) { failed.push(name); console.log('FAIL ' + name + ': ' + e.message.split('\n').slice(0, 6).join(' ')) } }

  await check('a tapped pin leaves the map where it is', async () => {
    await open()
    const where = () => page.evaluate(() => { const c = document.querySelector('#city'), up = []; for (let e = c; e; e = e.parentElement) up.push(e.scrollTop); return { top: c.getBoundingClientRect().top, close: document.querySelector('section.cityMap .close').getBoundingClientRect().top, scrolled: up.some(Boolean) } })
    const before = await where()
    const pins = await page.evaluate(() => { const c = document.querySelector('#city'), d = c.width / c.clientWidth; return __t.map.skin.last().pins.filter((q) => ['rival', 'quest'].includes(q.e.f) && q.e.key !== 'goal').map((q) => ({ name: q.e.name, x: q.x / d, y: q.y / d })).filter((q) => q.x > 30 && q.x < 320 && q.y > 90 && q.y < 560) })
    assert.ok(pins.length > 1, pins.length + ' pins on the screen')
    let cards = 0
    for (const q of pins.slice(0, 4)) {
      await page.touchscreen.tap(q.x, q.y)
      await page.waitForTimeout(500)
      if (await card()) cards++
      if (cards === 1) await shot('1-pin')
      assert.deepEqual(await where(), before, 'after tapping ' + q.name)
      await page.evaluate(() => __t.map.clear())
    }
    assert.ok(cards > 1, cards + ' cards')
    await shut()
  })
  await check('a walk goes on through the map', async () => {
    await page.evaluate(() => __t.travel({ x: 230, z: 130 }))
    await page.waitForTimeout(900)
    const walk = () => page.evaluate(() => ({ left: __t.path.length, end: __t.path.at(-1) && { x: __t.path.at(-1).x, z: __t.path.at(-1).z }, button: document.querySelector('#advance')?.textContent }))
    const before = await walk()
    assert.ok(before.left > 1)
    await open()
    await look(0.8, 110, 60)
    await shot('2-walk')
    assert.deepEqual((await walk()).end, before.end, 'with the map open')
    await page.locator('section.cityMap .close').tap()
    await page.waitForTimeout(400)
    const after = await walk(), from = await page.evaluate(() => ({ ...__t.p }))
    assert.deepEqual(after.end, before.end, 'with the map shut again')
    assert.equal(after.button, before.button)
    await page.waitForTimeout(1500)
    const now = await page.evaluate(() => ({ ...__t.p }))
    assert.ok(Math.hypot(now.x - from.x, now.z - from.z) > 1, 'he stands still')
    await page.evaluate(() => __t.travel(null))
  })
  await check('Walk there and quest Go start routes, and Stop cancels them', async () => {
    await place(4, 6)
    const contact = await page.evaluate(() => {
      const { x, z } = __t.map.list.find(e => e.act === 'storyContact breakfast')
      return { x, z }
    })
    await look(4, 230, 130)
    const at = await on(230, 130)
    await page.touchscreen.tap(at.x, at.y)
    const stopWalk = async () => {
      await page.waitForFunction(() => !__t.map && __t.path.length > 0, null, { timeout: 5000 })
      const end = await page.evaluate(() => __t.path.at(-1))
      await page.locator('#advance').tap({ timeout: 5000 })
      assert.equal(await page.evaluate(() => __t.path.length), 0)
      return end
    }
    await page.getByRole('button', { name: 'Walk there', exact: true }).tap({ timeout: 5000 })
    const end = await stopWalk()
    assert.ok(Math.hypot(end.x - 230, end.z - 130) < 20, JSON.stringify(end))
    await open()
    await page.evaluate(() => __t.act('mapfocus extra:story:breakfast'))
    await page.locator('#destination [data-act="storyContact breakfast"]').tap({ timeout: 5000 })
    const there = await stopWalk()
    assert.ok(Math.hypot(there.x - contact.x, there.z - contact.z) < 10, JSON.stringify(there))
    await page.evaluate(() => __t.act('storyTrack breakfast'))
    await open()
    await page.locator('#destination [data-act="advance"]').tap({ timeout: 5000 })
    const fromCard = await stopWalk()
    assert.ok(Math.hypot(fromCard.x - contact.x, fromCard.z - contact.z) < 10, JSON.stringify(fromCard))
    const go = page.locator('#advance', { hasText: /^Go$/ })
    await go.tap({ timeout: 5000 })
    const goal = await stopWalk()
    assert.ok(Math.hypot(goal.x - contact.x, goal.z - contact.z) < 10, JSON.stringify(goal))
  })
  await check('the quest’s flag stands on the spot', async () => {
    await page.evaluate(() => __t.act('storyTrack breakfast'))
    for (const [name, x, z] of [['3-here', 0, 12], ['3-near', 90, 60], ['3-far', 330, -190]]) {
      await place(x, z)
      for (const k of [0.1385, 0.9]) {
        const goal = await page.evaluate(() => { const g = __t.map.list.find((e) => e.key === 'goal'); return { x: g.x, z: g.z } })
        await look(k, k < 0.2 ? 0 : (x + goal.x) / 2, k < 0.2 ? 0 : (z + goal.z) / 2)
        if (k < 0.2) await page.evaluate(() => __t.map.zoom(0)), await page.waitForTimeout(500), await settled()
        const flag = await page.evaluate(() => { const c = document.querySelector('#city'), d = c.width / c.clientWidth, q = __t.map.skin.last().flag; return q && { x: q.x / d, y: q.y / d } }), at = await on(goal.x, goal.z)
        if (k < 0.2) await shot(name)
        assert.ok(flag && Math.hypot(flag.x - at.x, flag.y - at.y) < 1.5, name + ' ' + JSON.stringify([k, flag, at]))
      }
    }
  })
  await page.evaluate(() => __t.act('untrack'))
  await check('Trajan’s Column answers to a tap wherever it is drawn', async () => {
    await place(0, 12)
    const column = await page.evaluate(async () => { const { built, reachOf } = await import('./atlas-names.js'); const o = built.find((o) => o.kind === 'columncourt'); return { x: o.x, z: o.z, south: reachOf(o)[1], tall: o.tall } })
    const wrong = []
    for (const k of [0.1385, 0.2, 0.36, 0.5, 0.7, 1, 1.4, 2, 3, 4.5, 6]) {
      await look(k, column.x, column.z - Math.min(40, 70 / k))
      if (k < 0.2) await page.evaluate(() => __t.map.zoom(0)), await page.waitForTimeout(500), await settled()
      const grow = await page.evaluate(async (k) => { const n = await import('./atlas-names.js'); return n.growth(n.built.find((o) => o.kind === 'columncourt'), k) }, await page.evaluate(() => { const c = document.querySelector('#city'); return c.mapView.scale / (c.width / c.clientWidth) }))
      const base = await on(column.x, column.z + column.south), K = await page.evaluate(() => { const c = document.querySelector('#city'); return c.mapView.scale / (c.width / c.clientWidth) })
      for (const up of [0.15, 0.5, 0.85]) {
        const y = base.y - up * 36 * 0.62 * K * grow
        if (y < 90) continue
        await page.touchscreen.tap(base.x, y)
        await page.waitForTimeout(420)
        const said = await card()
        if (!/Column/.test(said)) wrong.push([k, up, said])
        if (k === 0.7 && up === 0.5) await shot('4-column')
        await page.evaluate(() => __t.map.clear())
        await look(K, ...(await page.evaluate(() => { const v = document.querySelector('#city').mapView; return [v.x, v.z] })))
      }
    }
    assert.deepEqual(wrong, [])
    // ... and the Basilica in front of it still has its own.
    await look(1.6, column.x, column.z)
    const hall = await page.evaluate(() => { const c = document.querySelector('#city'), d = c.width / c.clientWidth, q = __t.map.skin.items().find((q) => q.id === 'ulpia'); return { x: q.x, z: q.z } }), h = await on(hall.x + 25, hall.z - 25)
    await page.touchscreen.tap(h.x, h.y)
    await page.waitForTimeout(420)
    assert.match(await card(), /Basilica/)
  })
  await check('every quest’s goal is on the map, from Rome and from Ostia', async () => {
    const goals = await page.evaluate(async () => {
      const { placeOf } = await import('./quests-view.js'), { quests } = await import('./quests/index.js'), out = new Map()
      for (const q of Object.values(quests)) for (const step of q.steps || []) { const at = step.type !== 'card' && placeOf(step); if (at) out.set([at.id, at.x, at.z].join(), { ...at, step: q.id + '/' + step.id }) }
      return [...out.values()].map((q) => JSON.parse(JSON.stringify(q)))
    })
    assert.ok(goals.length > 30, goals.length + ' goals')
    const lost = [], round = async (world) => {
      for (const g of goals) {
        const r = await page.evaluate(async ([g, world]) => {
          window.__goal = g
          const m = __t.map
          m.refresh()
          const goal = m.list.find((e) => e.key === 'goal')
          if (!goal) return 'not in the list'
          if (world === 'rome') m.zoomTo(0.8, goal)
          else m.focus('goal')
          await new Promise((r) => setTimeout(r, 160))
          for (let i = 0; i < 40 && world === 'rome' && document.querySelector('#city').dataset.settled !== '1'; i++) await new Promise((r) => setTimeout(r, 100)) // (the names and pins are settled over several frames)
          if (world !== 'rome') return ''
          const c = document.querySelector('#city'), v = c.mapView, d = c.width / c.clientWidth, last = m.skin.last(), flag = last.flag
          return flag && Math.hypot(flag.x - v.hw - (goal.x - v.x) * v.scale, flag.y - v.hh - (goal.z - v.z) * v.scale) < 3 && flag.x > 0 && flag.y > 0 && flag.x < c.width && flag.y < c.height ? '' : 'no flag ' + JSON.stringify([flag, goal.x, goal.z, d])
        }, [g, world])
        if (r) lost.push(world + ' ' + g.step + ': ' + r)
      }
    }
    await place(0, 12)
    await round('rome')
    await page.evaluate(() => { __goal = { x: 344, z: 127 }; __t.map.refresh() })
    await page.locator('#mapFoot').tap()
    await page.locator('#mapEvery').tap() // All
    await page.locator('#mapEvery').tap() // None
    await page.locator('.rung[data-kind=trade]').tap()
    await page.locator('#mapFoot').tap()
    await page.waitForTimeout(300)
    if (!(await page.evaluate(() => __t.map.list.some((e) => e.key === 'goal') && __t.map.skin.items().some((q) => q.goal)))) lost.push('with only the shops shown')
    await page.locator('#mapFoot').tap()
    await page.locator('#mapEvery').tap() // All again: the names of the sights are a rung of their own, and the checks below count them
    await page.locator('#mapFoot').tap()
    await shut()
    await page.evaluate(() => __t.cross('ostia'))
    await page.waitForFunction(() => __t.view.region && !document.querySelector('#crossing:not([hidden])'), null, { timeout: 60000 })
    await page.waitForTimeout(1500)
    await page.locator('#expand').tap()
    await page.waitForTimeout(800)
    await round('ostia')
    await shot('5-ostia')
    await shut()
    await page.evaluate(() => { delete window.__goal; return __t.cross('rome') })
    await page.waitForFunction(() => !__t.view.region && !document.querySelector('#crossing:not([hidden])'), null, { timeout: 60000 })
    console.log('     ' + goals.length + ' goals')
    assert.deepEqual(lost, [])
  })
  await check('an older player’s saved settings', async () => {
    for (const zoom of [0.32, 2.6, 1, undefined]) {
      await page.evaluate((zoom) => { const { s, p } = __t; if (zoom) s.mapZoom = zoom; else delete s.mapZoom; Object.assign(p, { x: 0, z: 12 }) }, zoom)
      await page.waitForTimeout(1500)
      const ink = await page.evaluate(() => { const c = document.querySelector('#mini') || [...document.querySelectorAll('canvas')].find((c) => c.closest('#radar')), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, seen = new Set(); for (let i = 0; i < d.length; i += 404) seen.add(d[i] >> 4 << 8 | d[i + 1] >> 4 << 4 | d[i + 2] >> 4); return seen.size })
      assert.ok(ink > 15, 'the corner map at ' + zoom + ': ' + ink + ' colours')
      await open()
      assert.ok(await page.evaluate(() => __t.map.skin.last().count) > 5)
      await shut()
    }
  })
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  server.close()
}
console.log(failed.length ? failed.length + ' failed' : 'all of it holds')
process.exit(failed.length ? 1 : 0)
