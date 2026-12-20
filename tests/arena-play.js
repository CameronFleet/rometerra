// Playtest (20 Dec): every quest fight in the street (arena.js / arena-view.js) on an iPhone-size WebKit page
// (393x659 @2x, touch). For each fight, a gate-level Lucius stands at its place, ?arena=<id> starts it, the bot
// (tests/arena-bot.js) taps Ready, dodges red and guards gold with the real buttons, and must win. Also: a dodge
// really avoids a blow (i-frames), lose -> Try again restarts at full health, ?dev=1 Win, the frame rate in a
// fight, Space/F on a desk, and an old save parked mid-quest at the Appian ambush walks into the fight.
// Run: node tests/arena-play.js   (BASE=https://... to run against a deployed site; OUT for screenshots)
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { fresh, saveKey } from '../game.js'
import { xpFor } from '../xp.js'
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
    await page.waitForTimeout(1200)
    await page.screenshot({ path: out + '/' + id + '-1-ready.png' })
    const st0 = await page.evaluate(() => window.__arena.state)
    assert.equal(st0.card ? 'card' : '', 'card', id + ' Ready card first')
    assert.equal(st0.t, 0, id + ' the clock waits for Ready')
    let perf = null
    const r = await arenaPlay(page, {
      before: async () => {
        // Mid-fight: a screenshot of a telegraph and the frame rate.
        await page.evaluate(() => document.querySelector('#arena [data-ar="ready"]')?.click())
        await page.waitForFunction(() => window.__arena.state?.foes.some((f) => f.tele), null, { timeout: 20000 })
        await page.waitForTimeout(350)
        await page.screenshot({ path: out + '/' + id + '-2-telegraph.png' })
        perf = await sample(page, 2500)
      },
    })
    console.log(id, r.result, 'tries', r.tries, 'dodges', r.dodges, 'guards', r.guards, Math.round(r.ms / 1000) + 's', 'frame', perf)
    assert.equal(r.result, 'won', id + ' won by the careful bot')
    assert.ok(r.dodges + r.guards > 0, id + ' needed a dodge or a guard')
    assert.ok(perf.median < 20, id + ' 60 fps-ish on the phone page (median ' + perf.median + ' ms)')
    await page.close()
  }
  // A dodge avoids the blow: wait for a red telegraph under Lucius, tap Dodge, and see it land on nobody.
  if (!only || only.includes('dodge')) {
    const page = await open(save(fights['red-crew'].at, 6), '?arena=red-crew')
    await page.waitForFunction(() => window.__arena?.state, null, { timeout: 30000 })
    await page.tap('#arena [data-ar="ready"]')
    const res = await page.evaluate(
      () =>
        new Promise((done) => {
          const A = window.__arena
          const iv = setInterval(() => {
            const st = A.state
            const t = st?.foes.find((f) => f.tele && !f.tele.parry && f.tele.inside && f.tele.left < 0.35)?.tele
            if (!t) return
            clearInterval(iv)
            const hp = st.hp
            const btn = document.querySelector('#arena [data-ar="dodge"]')
            btn.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 3, pointerType: 'touch', isPrimary: true }))
            const after = A.state
            setTimeout(() => done({ iframe: after.iframe, hp, hpAfter: A.state.hp, hitBy: A.state.stats.hitBy, moved: Math.hypot(A.state.me.x - st.me.x, A.state.me.z - st.me.z) }), 700)
          }, 20)
        }),
    )
    console.log('dodge', res)
    assert.ok(res.iframe, 'i-frames on the dodge')
    assert.equal(res.hitBy, 0, 'the big blow missed')
    assert.ok(res.moved > 1, 'Lucius stepped')
    await page.screenshot({ path: out + '/dodge.png' })
    // Lose and retry: the fight restarts at full health, Ready card, not the quest.
    await page.evaluate(() => window.__arena.lose())
    await page.waitForSelector('#arena [data-ar="again"]', { timeout: 5000 })
    await page.screenshot({ path: out + '/lost.png' })
    await page.tap('#arena [data-ar="again"]')
    await page.waitForTimeout(300)
    const again = await page.evaluate(() => window.__arena.state)
    assert.equal(again.status, 'play')
    assert.equal(again.hp, again.max, 'full health again')
    assert.ok(again.foes.every((f) => f.hp === f.max), 'foes fresh')
    // Twice lost: a steadier try is offered.
    await page.evaluate(() => window.__arena.lose())
    await page.waitForSelector('#arena [data-ar="steady"]', { timeout: 5000 })
    await page.tap('#arena [data-ar="steady"]')
    await page.waitForTimeout(300)
    assert.ok((await page.evaluate(() => window.__arena.state)).steady, 'steady mode')
    await page.close()
  }
  // ?dev=1: the Win button settles it; desktop keys: Space dodges, F guards.
  if (!only || only.includes('desk')) {
    const desk = { viewport: { width: 1280, height: 800 } }
    const page = await open(save(fights.crew.at, 13), '?arena=crew&dev=1', desk)
    await page.waitForFunction(() => window.__arena?.state, null, { timeout: 30000 })
    await page.keyboard.press('Enter')
    await page.waitForTimeout(300)
    assert.equal((await page.evaluate(() => window.__arena.state)).card, '', 'Enter is Ready')
    await page.keyboard.press('Space')
    await page.waitForTimeout(50)
    assert.ok((await page.evaluate(() => window.__arena.state)).stats.dodges >= 1, 'Space dodges')
    await page.keyboard.press('f')
    await page.waitForTimeout(50)
    assert.ok((await page.evaluate(() => window.__arena.state)).guard, 'F guards')
    await page.screenshot({ path: out + '/desk.png' })
    assert.ok(await page.locator('#arena [data-ar="win"]').isVisible(), 'dev Win shows with ?dev=1')
    await page.click('#arena [data-ar="win"]')
    await page.waitForSelector('#arena [data-ar="won"]', { timeout: 5000 })
    await page.click('#arena [data-ar="won"]')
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
    await page.close()
  }
  assert.deepEqual(errors, [])
  console.log('arena playtest OK')
} finally {
  await browser?.close()
  server?.close()
}
