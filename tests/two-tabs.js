// The same journey in two tabs, in real pages (one-tab.js): node tests/two-tabs.js [shots folder]. It runs on dist/ (npm run
// build); OLD=<another dist> adds a tab that still runs an older build. LONG=1 plays one tab only, with everything in it that
// could look like a second one. Headless WebKit; saves are made here.
import { webkit, devices } from 'playwright'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { types } from '../files.js'
import { fresh, saveKey as K } from '../game.js'
import { saveFile } from '../mapsave.js'
import { nearest, sites } from '../world.js'
import { places } from '../registry.js'
import { quests } from '../quests/index.js'
import { stepPlace } from '../quests.js'

const here = new URL('../dist/', import.meta.url).pathname, old = process.env.OLD, shots = process.argv[2]
if (shots) mkdirSync(shots, { recursive: true })
const read = async (root, f) => {
  const b = await readFile(join(root, f))
  // A hand in the page's own scope, added only here.
  return /(^|\/)main\.js$/.test(f) && b.length > 50000 ? b + '\n;window.__in = (c) => eval(c)' : b
}
const site = createServer(async (q, r) => {
  const u = new URL(q.url, 'http://a'), f = decodeURIComponent(u.pathname).slice(1) || 'index.html'
  if (f === 'blank') return r.end('<title>elsewhere</title>')
  for (const root of (u.searchParams.has('old') ? [old] : [here, old]).filter(Boolean))
    try {
      const body = await read(root, f)
      r.writeHead(200, { 'Content-Type': types[f.split('.').pop()] || 'application/octet-stream' })
      return r.end(body)
    } catch {}
  r.writeHead(404).end()
})
await new Promise((k) => site.listen(0, '127.0.0.1', k))
const home = `http://127.0.0.1:${site.address().port}/`, url = home + '?hour=11&dev=1'
const save = (gold) => {
  const s = { ...fresh(), gold, serial: 1, played: 900, track: 'orders', tips: 255, ...nearest({ x: 150, z: -60 }) }
  delete s.intro
  return JSON.stringify(saveFile(s))
}
const browser = await webkit.launch()
const phone = { ...devices['iPhone 13'], deviceScaleFactor: 2 }
let errors = []
async function world(gold = 100, init) {
  const c = await browser.newContext(phone)
  await c.addInitScript(([K, v]) => {
    if (localStorage.getItem('test:seeded')) return
    localStorage.setItem('test:seeded', '1')
    localStorage.setItem(K, v)
  }, [K, save(gold)])
  // Any notice, in any tab, at any time.
  await c.addInitScript(() => new MutationObserver(() => {
    if (document.querySelector('#otherTab')) localStorage.setItem('test:notice', '1')
  }).observe(document, { childList: true, subtree: true }))
  // Every write of the save, by the page that makes it.
  await c.addInitScript((K) => {
    const set = Storage.prototype.setItem
    window.__wrote = []
    Storage.prototype.setItem = function (k, v) {
      set.call(this, k, v)
      if (k === K) window.__wrote.push(JSON.parse(v).gold)
    }
  }, K)
  if (init) await c.addInitScript(init)
  return c
}
const ready = (p) => p.waitForFunction(() => window.__in && (document.querySelector('#begin') ? !document.querySelector('#begin').disabled : true), null, { timeout: 60000 })
async function title(c, at = url) {
  const p = await c.newPage()
  p.on('pageerror', (e) => errors.push(e.message.slice(0, 200)))
  await p.goto(at)
  await ready(p)
  return p
}
const begun = (p) => p.waitForFunction(() => window.__in?.('playing') && !document.querySelector('#begin'), null, { timeout: 60000 })
async function start(c, at) {
  const p = await title(c, at)
  await p.tap('#begin')
  await begun(p)
  return p
}
const on = (p, code) => p.evaluate((c) => { window.__in(c) }, code)
const stored = (p) => p.evaluate((K) => JSON.parse(localStorage.getItem(K))?.gold, K)
const aside = (p) => p.evaluate((K) => JSON.parse(localStorage.getItem(K + ':stopped'))?.gold, K)
const told = (p, ms = 3000) => p.waitForSelector('#otherTab', { timeout: ms }).then(() => true, () => false)
const earn = (p, n) => on(p, `s.gold += ${n}; save()`)
const look = async (p, name) => shots && (await p.screenshot({ path: join(shots, name + '.png') }))
const done = async (c, what) => {
  await c.close()
  assert.deepEqual(errors, [], what)
  console.log('ok', what)
}
const only = process.env.ONLY && new RegExp(process.env.ONLY)
const tries = []
const check = (name, fn) => tries.push([name, fn])

if (!process.env.LONG) {
  check('looking at the title in a second tab stops nobody', async () => {
    const c = await world(), a = await start(c), b = await title(c)
    await earn(a, 10)
    await b.close()
    await on(a, 's.played = 29')
    await a.waitForTimeout(3000)
    assert.ok(!(await told(a, 500)))
    assert.equal(await stored(a), 110)
    return c
  })
  check('the tab begun last counts; going on here loads the newer state and stops the other', async () => {
    const c = await world(), a = await start(c), b = await start(c)
    assert.ok(await told(a))
    await look(a, 'notice')
    assert.equal(await a.textContent('#otherTabTitle'), 'This game is open in another tab')
    await earn(b, 500)
    // Whatever the stopped tab tries, it writes nothing.
    await on(a, 's.gold = 1; save(); playing = true; s.played = 14')
    await a.evaluate(() => dispatchEvent(new Event('pagehide')))
    await a.waitForTimeout(1500)
    assert.equal(await stored(b), 600)
    assert.equal(await aside(b), 100)
    await a.tap('#otherTab .primary')
    await a.waitForFunction(() => !document.querySelector('#otherTab'), null, { timeout: 30000 })
    await begun(a)
    assert.equal(await a.evaluate(() => window.__in('s.gold')), 600)
    assert.ok(await told(b))
    assert.ok(!(await told(a, 500)))
    await b.getByText('Leave it').tap()
    await b.waitForTimeout(500)
    if (!b.isClosed()) {
      assert.match(await b.textContent('#otherTab'), /You can close this tab/)
      await look(b, 'left')
    }
    await earn(a, 1)
    assert.equal(await stored(a), 601)
    return c
  })
  check('a title that stood there while the other played on: Continue loads the newer state first', async () => {
    const c = await world(), b = await title(c), a = await start(c)
    await earn(a, 700)
    await b.tap('#begin')
    await b.waitForFunction(() => window.__in?.('playing') && window.__in('s.gold') === 800, null, { timeout: 60000 })
    assert.ok(await told(a))
    assert.ok(!(await told(b, 500)))
    return c
  })
  check('a tab that slept through it all finds out as it wakes, before it can write', async () => {
    const c = await world(100, () => addEventListener('storage', (e) => window.asleep && e.stopImmediatePropagation(), true))
    const a = await start(c)
    await a.evaluate(() => { window.asleep = true })
    const b = await start(c)
    await earn(b, 50)
    assert.ok(!(await told(a, 700)))
    await a.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
    assert.ok(await told(a, 500))
    assert.equal(await stored(a), 150)
    return c
  })
  check('a page the browser had kept, shown again after the other played on: it loads the newest, without a word', async () => {
    // (Headless WebKit keeps no pages, so the kept page is one that hears nothing, and is then told it is shown again.)
    const c = await world(100, () => addEventListener('storage', (e) => window.asleep && e.stopImmediatePropagation(), true))
    const a = await start(c)
    await a.evaluate(() => { window.asleep = true })
    const b = await start(c)
    await earn(b, 70)
    await b.close()
    await a.evaluate(() => localStorage.removeItem('test:notice'))
    await Promise.all([a.waitForNavigation(), a.evaluate(() => { dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })) })])
    await ready(a)
    assert.equal(await a.evaluate(() => window.__in('s.gold')), 170)
    assert.equal(await stored(a), 170)
    assert.equal(await a.evaluate(() => localStorage.getItem('test:notice')), null)
    await a.tap('#begin')
    await begun(a)
    assert.ok(!(await told(a, 500)))
    return c
  })
  check('a tab the phone threw away loads afresh and begins with the newest', async () => {
    const c = await world(), a = await start(c), b = await start(c)
    await earn(b, 60)
    await a.close()
    const again = await start(c)
    assert.equal(await again.evaluate(() => window.__in('s.gold')), 160)
    assert.ok(!(await told(again, 500)))
    return c
  })
  check('a new game, and a restored file, in the title of another tab', async () => {
    const c = await world(), a = await start(c), b = await title(c)
    await b.tap('[data-act="new"]')
    await b.locator('[data-act="erase"]').tap()
    assert.ok(await told(a))
    assert.equal(await aside(a), 100)
    await c.close()
    const d = await world(), e = await start(d), f = await title(d)
    await on(f, `loadFile(new File([${JSON.stringify(save(321))}], 'a.json'))`)
    await f.locator('[data-act="confirmImport"]').tap()
    assert.ok(await told(e))
    await f.waitForTimeout(500)
    assert.equal(await stored(e), 321)
    return d
  })
  check('Begin at the very moment the other tab saves', async () => {
    const c = await world()
    await start(c)
    for (let i = 0; i < 6; i++) {
      const old = c.pages().at(-1)
      await old.evaluate(() => { window.hammer = setInterval(() => window.__in('playing && (s.gold++, save())'), 5) })
      const b = await title(c)
      await b.tap('#begin')
      await b.waitForTimeout(4000)
      await begun(b)
      assert.ok(await told(old), 'the older one stops')
      await b.waitForTimeout(4000)
      assert.ok(!(await b.$('#otherTab')), 'the new one goes on, try ' + i)
      const was = await stored(b)
      await earn(b, 1000)
      assert.equal(await stored(b), was + 1000)
      await old.close()
    }
    return c
  })
  // At the place of a quest's step, with everything before it done.
  const at = (id, n) => {
    const k = stepPlace(quests[id].steps[n]), o = k ? nearest(sites[k] || places[k]) : null
    return `stop(); ${o ? `Object.assign(p, { x: ${o.x}, z: ${o.z} });` : ''} s.quests['${id}'] = { at: ${n}, flags: {} }; act('m1 run ${id}')`
  }
  const busy = {
    'in the middle of a street fight': `Object.assign(p, nearest({ x: turf[0].x + 1, z: turf[0].z + 1 })); patrol.handle('target', 0)`,
    'during a flight over the city': `film.play(1)`,
    'during a quest film': at('seven-copies', 2),
    'during a mini-game': at('morning-call', 2),
  }
  for (const [name, code] of Object.entries(busy))
    check('stopped ' + name, async () => {
      const c = await world(), a = await start(c)
      await on(a, code)
      await a.waitForTimeout(2500)
      await look(a, name.split(' ').pop() + '-before')
      const open = { fight: '#turf', city: 'body.flying #film:not([hidden])', film: 'body.cutscene', 'mini-game': '.mgCanvas' }[name.split(' ').pop()]
      assert.ok(await a.$(open), 'it is really open: ' + open)
      const b = await start(c)
      await earn(b, 5)
      assert.ok(await told(a))
      await look(a, name.split(' ').pop() + '-notice')
      const top = await a.evaluate(() => [[0.5, 0.5], [0.1, 0.1], [0.9, 0.9], [0.5, 0.95]].every(([x, y]) => document.elementFromPoint(x * innerWidth, y * innerHeight)?.closest('#otherTab')))
      assert.ok(top, 'the notice lies over everything')
      for (const k of ['flying', 'cutscene', 'duel', 'aerarium', 'legion', 'lemures', 'bargeFilm', 'arrivalFilm', 'opening', 'still']) {
        await a.evaluate((k) => document.body.classList.add(k), k)
        assert.ok(await a.isVisible('#otherTab .primary'), k)
        await a.evaluate((k) => document.body.classList.remove(k), k)
      }
      const before = await a.evaluate(() => window.__wrote.length)
      await a.waitForTimeout(3000)
      assert.equal(await a.evaluate(() => window.__wrote.length), before, 'the stopped tab writes nothing')
      const wrote = await b.evaluate(() => window.__wrote)
      assert.ok(wrote.includes(105))
      assert.equal(await stored(b), wrote.at(-1), 'what is stored is the other tab’s')
      await on(b, 'stop(); s.gold = 105; save()')
      await a.tap('#otherTab .primary')
      await a.waitForFunction(() => window.__in?.('playing') && !document.querySelector('#otherTab'), null, { timeout: 60000 })
      return c
    })
  if (old) {
    check('an older tab is begun beside a new one', async () => {
      const c = await world(), a = await start(c), o = await start(c, url + '&old=1')
      await earn(a, 500)
      const same = await told(a, 500)
      await on(o, 's.gold += 1; save()')
      assert.ok(await told(a))
      console.log('   new first, then old: noticed before the old tab saved anything else:', same, '| stored', await stored(a), '| put aside', await aside(a))
      return c
    })
    check('a new tab is begun beside an older one', async () => {
      const c = await world(), o = await start(c, url + '&old=1'), a = await start(c)
      await a.waitForTimeout(4000) // (in the first moment after Begin it would load again without a word: tab.crossed)
      await earn(a, 500)
      await on(o, 's.gold += 1; save()')
      assert.ok(await told(a))
      console.log('   old first, then new: stored', await stored(a), '| put aside', await aside(a))
      await a.tap('#otherTab .primary')
      await a.waitForFunction(() => window.__in?.('playing') && !document.querySelector('#otherTab'), null, { timeout: 60000 })
      return c
    })
  }
} else
  check('one tab only, played on and on: never a notice', async () => {
    const c = await world(), p = await start(c), did = {}
    const count = (k) => (did[k] = (did[k] || 0) + 1)
    const fine = async (what) => {
      assert.equal(await p.evaluate(() => localStorage.getItem('test:notice')), null, 'a notice after ' + what)
      count(what)
    }
    const go = async () => {
      await ready(p)
      if (await p.$('#begin')) await p.tap('#begin')
      await begun(p)
    }
    const until = Date.now() + (+process.env.MS || 200000)
    let gold = 100
    for (let round = 0; Date.now() < until; round++) {
      await on(p, `s.gold = ${(gold = 100 + round)}; save(); travel(nearest({ x: p.x + 9, z: p.z + 5 }))`)
      await p.waitForTimeout(2200)
      await on(p, 's.played = 14 + 15 * Math.floor(s.played / 15)')
      await p.waitForTimeout(1300)
      await fine('walking and saving by itself')
      await p.reload()
      await go()
      assert.equal(await p.evaluate(() => window.__in('s.gold')), gold)
      await fine('a reload')
      await p.goto(home + 'blank')
      await p.goBack()
      await p.waitForTimeout(300)
      const kept = await p.evaluate(() => !!window.__in?.('playing'))
      await go()
      await fine(kept ? 'back to a page the browser had kept' : 'back')
      await p.goto(home + 'blank')
      await p.goBack()
      await go()
      await p.goForward()
      await p.goBack()
      await go()
      await fine('back, forward and back')
      await p.evaluate(() => { dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })); dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })) })
      await p.waitForTimeout(400)
      assert.ok(await p.evaluate(() => window.__in('playing')), 'nothing newer: the kept page just goes on')
      await fine('a kept page shown again')
      if (round % 2 === 0) {
        await on(p, `cross('ostia')`)
        await p.waitForFunction(() => window.__in('!crossing && regionOf(p)?.id === "ostia"'), null, { timeout: 40000 })
        await on(p, 'save()')
        await p.reload()
        await go()
        await p.waitForFunction(() => window.__in('!crossing && regionOf(p)?.id === "ostia"'), null, { timeout: 40000 })
        await on(p, `cross('rome')`)
        await p.waitForFunction(() => window.__in('!crossing && !regionOf(p)'), null, { timeout: 40000 })
        await fine('Ostia and back, with a reload there')
      }
      if (round % 2 === 1) {
        await on(p, `loadFile(new File([${JSON.stringify(save(4000))}], 'a.json'))`)
        await p.locator('[data-act="confirmImport"]').tap()
        await p.waitForTimeout(1500)
        await go()
        assert.equal(await p.evaluate(() => window.__in('s.gold')), 4000)
        await fine('a restored file')
      }
      if (round % 3 === 2) {
        await p.reload()
        await ready(p)
        await p.tap('[data-act="new"]')
        await p.locator('[data-act="erase"]').tap()
        await p.waitForTimeout(1500)
        await ready(p)
        await p.tap('#seasoned')
        await begun(p)
        await fine('a new game')
      }
    }
    assert.equal(await p.evaluate((K) => localStorage.getItem(K + ':stopped'), K), null)
    console.log('  ', JSON.stringify(did))
    return c
  })
let bad = 0
for (const [name, fn] of tries) {
  if (only && !only.test(name)) continue
  errors = []
  try {
    await done(await fn(), name)
  } catch (e) {
    bad++
    console.log('FAIL', name, '\n  ', String(e.message).slice(0, 500), errors.join(' | '))
  }
}
await browser.close()
site.close()
process.exit(bad ? 1 : 0)
