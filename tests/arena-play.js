// Playtest (20 Dec): every quest fight in the street (arena.js / arena-view.js) on an iPhone-size WebKit page
// (393x659 @2x, touch), on the street's combat. For each fight a gate-level Lucius stands at its place, ?arena=<id>
// starts it, the bot (tests/arena-bot.js) attacks and walks out of the telegraphs, and must win. Also: stepping
// out avoids a blow, lose -> Try again at full health, steadier after two, ?dev=1 Win, the frame rate, and a save
// parked mid-quest before the Appian ambush walks into the fight.
// Run: node tests/arena-play.js   (BASE=https://... to run against a deployed site; OUT for screenshots)
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { fresh, saveKey } from '../src/game/game.js'
import { xpFor } from '../src/player/xp.js'
import { arenaPlay } from './arena-bot.js'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
let url = process.env.BASE,
  server = null
if (!url) {
  process.env.PORT = '0'
  server = (await import('../server.js')).default
  if (!server.listening) await once(server, 'listening')
  url = 'http://127.0.0.1:' + server.address().port
}
const out = process.env.OUT || '.playtest/arena'
await mkdir(out, { recursive: true })
const only = process.env.ONLY ? process.env.ONLY.split(',') : null
const fights = {
  'red-crew': { at: { x: -48, z: -5 }, lv: 6 },
  ambush: { at: { x: 150, z: 443 }, lv: 11 },
  crew: { at: { x: 40, z: 108 }, lv: 13 },
  'vault-thief': { at: { x: -46, z: 1 }, lv: 20 },
  optio: { at: { x: -46, z: 1 }, lv: 9 },
}
function save(at, lv) {
  const s = fresh()
  Object.assign(s, { x: at.x, z: at.z, tips: 31 })
  s.xp.Brawling = xpFor(lv)
  s.bag.bread = 4
  return s
}
const sample = (page, ms) =>
  page.evaluate(
    (ms) =>
      new Promise((done) => {
        const f = []
        let last = performance.now()
        const end = last + ms
        const step = (t) => {
          f.push(t - last)
          last = t
          if (t < end) requestAnimationFrame(step)
          else {
            const d = f.slice(5).sort((a, b) => a - b)
            done({ median: +d[d.length >> 1].toFixed(1), p95: +d[Math.floor(d.length * 0.95)].toFixed(1) })
          }
        }
        requestAnimationFrame(step)
      }),
    ms,
  )
const errors = []
const phone = { ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 }
let browser
async function open(s, query, opts = phone) {
  const page = await browser.newPage(opts)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && !/favicon|ERR_|WebSocket|Failed to load resource/.test(m.text()) && errors.push(m.text()))
  await page.addInitScript(([k, s]) => localStorage.getItem('arenaTestKeep') || (localStorage.setItem(k, JSON.stringify(s)), localStorage.setItem('arenaTestKeep', '1')), [saveKey, s])
  await page.goto(url + '/' + query)
  await page.click('#begin')
  return page
}
try {
  browser = await webkit.launch()
  for (const [id, f] of Object.entries(fights)) {
    if (only && !only.includes(id)) continue
    const page = await open(save(f.at, f.lv), '?arena=' + id)
    await page.waitForFunction(() => window.__arena?.state, null, { timeout: 30000 })
    let perf = null
    const r = await arenaPlay(page, {
      before: async () => {
        await page.waitForFunction(() => window.__arena.state?.foes.some((f) => f.tele), null, { timeout: 30000 })
        await page.waitForTimeout(500)
        await page.screenshot({ path: out + '/' + id + '-telegraph.png' })
        perf = await sample(page, 2500)
        // Held upright and on its side: the ground he can step to is in the picture, under no card or button.
        for (const [width, height] of [[734, 343], [393, 659]]) {
          await page.setViewportSize({ width, height })
          await page.waitForTimeout(1200)
          const under = await page.evaluate(() => {
            const st = window.__arena.state,
              spot = window.__arena.spot()
            if (st?.status !== 'play' || !spot) return ['world', 'world']
            return [spot, st.me].map((q) => {
              const at = window.__arenaScreen(q.x, q.z)
              return at ? document.elementFromPoint(...at)?.id || document.elementFromPoint(...at)?.tagName : 'off screen'
            })
          })
          assert.deepEqual(under, ['world', 'world'], id + ' ' + width + 'x' + height + ': the safe spot and Lucius’s feet can be seen')
        }
      },
    })
    console.log(id, r.result, 'tries', r.tries, 'steps out', r.steps, Math.round(r.ms / 1000) + 's', 'frame', perf, 'stats', JSON.stringify(r.last?.stats))
    assert.equal(r.result, 'won', id + ' won by the careful bot')
    assert.ok(r.last.stats.blowsTaken > 0, id + ' ordinary blows were thrown at Lucius')
    assert.ok(perf.median < 20, id + ' 60 fps-ish on the phone page (median ' + perf.median + ' ms)')
    await page.close()
  }
  // Stepping out of a telegraph dodges it: wait for one filling under Lucius, walk out, see it land on nobody.
  if (!only || only.includes('dodge')) {
    const page = await open(save(fights['red-crew'].at, 6), '?arena=red-crew&dev=1')
    await page.waitForFunction(() => window.__arena?.state?.foes.some((f) => f.tele?.inside), null, { timeout: 40000 })
    const st = await page.evaluate(() => window.__arena.state)
    const t = st.foes.find((f) => f.tele?.inside).tele
    const n = Math.hypot(st.me.x - t.x, st.me.z - t.z) || 1
    const far = (t.r || 3) + 1.5
    const to = t.sh === 'line' ? { x: st.me.x + Math.cos(t.a) * far, z: st.me.z - Math.sin(t.a) * far } : { x: t.x + ((st.me.x - t.x) / n) * far, z: t.z + ((st.me.z - t.z) / n) * far }
    // A real tap on the street where he should step (as a player would).
    const [sx, sy] = await page.evaluate(([x, z]) => {
      const v = window.__arenaScreen?.(x, z)
      return v || [0, 0]
    }, [to.x, to.z])
    if (sx > 0) await page.touchscreen.tap(sx, sy)
    else await page.evaluate(([x, z]) => window.__arena.walk(x, z), [Math.round(to.x), Math.round(to.z)])
    await page.waitForFunction(() => !window.__arena.state.foes.some((f) => f.tele), null, { timeout: 5000 })
    const after = await page.evaluate(() => window.__arena.state)
    console.log('step out', { by: sx > 0 ? 'tap' : 'walk', moved: Math.hypot(after.me.x - st.me.x, after.me.z - st.me.z).toFixed(1), boomHits: after.stats.boomHits })
    assert.equal(after.stats.boomHits, 0, 'the telegraphed blow missed')
    await page.screenshot({ path: out + '/step-out.png' })
    // Lose and retry: the fight restarts at full health; twice lost, a steadier try.
    await page.evaluate(() => window.__arena.lose())
    await page.waitForSelector('#questFight [data-qf="again"]', { timeout: 5000 })
    await page.screenshot({ path: out + '/lost.png' })
    await page.tap('#questFight [data-qf="again"]')
    await page.waitForTimeout(300)
    const again = await page.evaluate(() => window.__arena.state)
    assert.equal(again.status, 'play')
    assert.equal(again.hp, again.max, 'full health again')
    assert.ok(again.foes.every((f) => f.hp === f.max), 'foes fresh')
    await page.evaluate(() => window.__arena.lose())
    await page.waitForSelector('#questFight [data-qf="steady"]', { timeout: 5000 })
    await page.tap('#questFight [data-qf="steady"]')
    await page.waitForTimeout(300)
    assert.ok((await page.evaluate(() => window.__arena.state)).steady, 'steady mode')
    // ?dev=1: the Win button settles it.
    assert.ok(await page.locator('#questFightWin').isVisible(), 'dev Win shows with ?dev=1')
    await page.tap('#questFightWin')
    await page.waitForSelector('#questFight [data-qf="won"]', { timeout: 5000 })
    await page.tap('#questFight [data-qf="won"]')
    assert.equal(await page.evaluate(() => window.__arena.result), 'won')
    await page.close()
  }
  // A save parked mid-quest just before the Appian ambush (via the ?dev=1 quest panel: skip to Letters for
  // Formiae, jump to its ambush step), then Go: Lucius walks to the Porta Capena and the street fight starts;
  // the win moves the quest on.
  if (!only || only.includes('oldsave')) {
    const { quests: registry } = await import('../quests/index.js')
    const idx = registry.formiae.steps.findIndex((x) => x.id === 'ambush')
    const page = await open(save(fights.ambush.at, 11), '?dev=1')
    await page.waitForTimeout(1500)
    const act = (k) =>
      page.evaluate((k) => {
        const b = document.createElement('button')
        b.dataset.act = k
        b.hidden = true
        document.body.append(b)
        b.click()
        b.remove()
      }, k)
    await act('close')
    await act('m1 devskip formiae')
    await page.waitForTimeout(500)
    await act('m1 devjump formiae:' + idx)
    await page.waitForTimeout(500)
    const at0 = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)).quests.formiae?.at, saveKey)
    console.log('formiae parked at step', at0, '(ambush is', idx + ')')
    await act('close')
    for (let i = 0; i < 40 && !(await page.evaluate(() => !!window.__arena?.state)); i++) {
      await page.evaluate(() => document.querySelector('#advance:not([hidden])')?.click())
      await page.waitForTimeout(1500)
    }
    await page.waitForFunction(() => window.__arena?.state?.id === 'ambush', null, { timeout: 5000 })
    await page.screenshot({ path: out + '/oldsave-ambush.png' })
    const r = await arenaPlay(page)
    assert.equal(r.result, 'ended', 'the runner took the win')
    await page.waitForTimeout(1500)
    const at = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)).quests.formiae.at, saveKey)
    assert.ok(at > idx, 'the quest moved past the ambush')
    // After the fight, Go must still take Lucius on (m2-series caught a run that stood still here).
    const me0 = await page.evaluate(() => window.__arena.me())
    let moved = 0,
      seen = []
    for (let i = 0; i < 12 && moved < 5; i++) {
      await act('close')
      await page.evaluate(() => document.querySelector('#advance:not([hidden])')?.click())
      await page.waitForTimeout(600)
      seen.push(await page.evaluate(() => [...document.querySelectorAll('#panel button, #questCard button')].filter((b) => b.offsetParent).map((b) => b.dataset.act || b.textContent.trim().slice(0, 16)).join('|')))
      const walk = await page.$('[data-act="m1 walk formiae"]')
      if (walk && (await walk.isVisible())) await walk.click()
      await page.waitForTimeout(1500)
      const me = await page.evaluate(() => window.__arena.me())
      moved = Math.hypot(me.x - me0.x, me.z - me0.z)
    }
    console.log('after the ambush, Go moved Lucius', moved.toFixed(1), 'm', moved < 5 ? JSON.stringify(seen) : '')
    assert.ok(moved >= 5, 'Go walks on after the ambush')
    await page.close()
  }
  // A save parked at a job spot opened the job's panel over the title's Continue (22 Dec): the offer waits for the game.
  if (!only || only.includes('jobspot')) {
    await import('../quests/index.js')
    const { places } = await import('../src/game/registry.js')
    const at = places['auction-spear']
    const s = save(at, 18)
    s.xp.Streetwise = xpFor(30)
    s.unlocks = [...(s.unlocks || []), 'auctions', 'feud']
    delete s.intro
    const page = await browser.newPage(phone)
    page.on('pageerror', (e) => errors.push(e.message))
    await page.addInitScript(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [saveKey, s])
    await page.goto(url + '/')
    await page.waitForSelector('#begin')
    await page.waitForTimeout(4000)
    assert.ok(await page.locator('#veil').isHidden(), 'no panel over the title')
    await page.screenshot({ path: out + '/jobspot-title.png' })
    await page.tap('#begin', { timeout: 5000 })
    await page.waitForSelector('#veil [data-act="m1 job auctions"]', { timeout: 10000 })
    console.log('job spot: Continue works, then the offer')
    await page.close()
  }
  assert.deepEqual(errors, [])
  console.log('arena playtest OK')
} finally {
  await browser?.close()
  server?.close()
}
