// The sky, light and ground (look.js) at phone size in WebKit.
//   ONLY=fights,quests,pairs,frames  OUT=dir  OLD=a checkout with the former look (for pairs and frames)  node tests/look-check.js
// fights: a street fight's red warning and name labels by day, dusk and night (pictures).   quests: a dusk step and a night
// step switch the light by themselves, and it comes back.   pairs: the same places in both.   frames: one frame's whole cost, in turn.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import { fresh, saveKey } from '../src/game/game.js'
import { xpFor } from '../src/player/xp.js'
import { quests as registry } from '../quests/index.js'
import { boot, wait, sizes, benign } from './m1-helpers.js'
import { SPOTS } from './street-spots.js'
const out = process.env.OUT || '.playtest/look'
await mkdir(out, { recursive: true })
const only = process.env.ONLY?.split(','), run = (k) => !only || only.includes(k)
const env = await boot(), faults = []
let old = null, oldUrl = null
if (process.env.OLD) {
  old = spawn(process.execPath, ['server.js'], { cwd: process.env.OLD, env: { ...process.env, PORT: '0' } })
  oldUrl = await new Promise((ok) => old.stdout.on('data', (d) => { const m = /127\.0\.0\.1:\d+/.exec(d); if (m) ok('http://' + m[0]) }))
}
async function open(url, save, query = '') {
  const page = await env.browser.newPage({ ...env.devices['iPhone 13'], ...sizes.iphone })
  page.on('pageerror', (e) => faults.push('page error: ' + e.message))
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !benign.test(m.text()) && faults.push('console: ' + m.text().slice(0, 300)))
  await page.route('**/main.js*', async (r) => {
    const a = await r.fetch()
    await r.fulfill({ response: a, body: (await a.text()) + '\nwindow.__t={p,s,travel,get view(){return view}}' })
  })
  await page.addInitScript(([k, s]) => {
    localStorage.setItem(k, JSON.stringify(s))
    localStorage.setItem('rometerra.guide', JSON.stringify({ off: true }))
  }, [saveKey, save])
  await page.goto(url + '/?hour=11' + query)
  await page.waitForFunction(() => window.__t?.view)
  await page.tap('#begin')
  await wait(3500)
  return page
}
const base = (x, z) => ({ ...fresh(), track: 'orders', tips: 255, graduate: true, calendar: 7, x, z })
const shoot = (page, name) => page.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 88 })
const sky = (page) => page.evaluate(() => { const s = window.__t.view.scene; return [s.background.getHexString(), s.fog.color.getHexString()].join() })
try {
  if (run('fights')) {
    const s = base(135, -80)
    s.xp.Brawling = xpFor(30)
    s.bag.bread = 9
    const page = await open(env.url, s, '&arena=red-crew&dev=1')
    for (const [ground, spot] of [['grass', 'back-a'], ['earth', 'line-north']]) for (const light of ['day', 'dusk', 'night']) {
      await page.evaluate(([l, [x, z]]) => (window.__t.view.light(l), Object.assign(window.__t.p, { x, z })), [light, SPOTS[spot]])
      await wait(300)
      await page.evaluate(async () => ((await import('/arena.js')).FIGHTS['red-crew'].at = null, window.__arena.start('red-crew'))) // here, not on the Saturn steps
      await wait(1600)
      await page.waitForFunction(() => window.__arena.state?.foes.some((f) => f.tele), null, { timeout: 30000, polling: 50 })
      await wait(450)
      await shoot(page, `fight-${ground}-${light}`)
    }
    await page.close()
  }
  if (run('quests')) {
    const done = (ids) => Object.fromEntries(ids.map((id) => [id, { at: registry[id].steps.length, done: true }]))
    const at = (id, step) => registry[id].steps.findIndex((q) => q.id === step)
    for (const [id, step, want, before, x, z] of [
      ['seven-copies', 'gate', 'dusk', ['prologue', 'morning-call', 'birds'], 0, 0],
      ['beans', 'instruct', 'night', ['prologue', 'morning-call', 'birds', 'seven-copies', 'rubicon', 'open-door'], 0, 0],
    ]) {
      const s = { ...base(x ?? 0, z ?? 0), quests: { ...done(before), [id]: { at: at(id, step) } }, unlocks: ['feud', 'pietas'], focus: 'q:' + id, calendar: 14 }
      const page = await open(env.url, s)
      const place = await page.evaluate(async ([id, step]) => {
        const { placeOf } = await import('/quests-view.js'), { quests } = await import('/quests/index.js')
        const w = placeOf(quests[id].steps.find((q) => q.id === step))
        if (w) Object.assign(window.__t.p, { x: w.x + 3, z: w.z + 3 })
        return w && [w.x, w.z]
      }, [id, step])
      await wait(2600)
      const near = await sky(page)
      await shoot(page, 'quest-' + want)
      await page.evaluate(() => Object.assign(window.__t.p, { x: window.__t.p.x + (window.__t.p.x > 100 ? -160 : 160) }))
      await wait(2600)
      const far = await sky(page)
      console.log('quest', id, step, 'place', place, near, '->', far)
      if (near === far) faults.push(id + ': the light did not change')
      await page.close()
    }
  }
  if (run('pairs') || run('frames')) {
    assert.ok(oldUrl, 'OLD=dir')
    const pages = { old: await open(oldUrl, base(135, -80)), new: await open(env.url, base(135, -80)) }
    const go = async (page, name, light) => {
      const [x, z, yaw, pitch, zoom] = SPOTS[name]
      await page.evaluate(([x, z, l, c]) => (window.__t.travel(null), Object.assign(window.__t.p, { x, z }), window.__t.view.light(l), globalThis.__cam(...c)), [x, z, light, [yaw, pitch, zoom]])
      await wait(2600)
    }
    for (const p of Object.values(pages)) await p.addStyleTag({ content: '#viaCard,#questCard,#callout,#labels,#film,body>*:not(canvas):not(main):not(script){display:none!important}' })
    if (run('frames'))
      for (const name of ['dense-a', 'street-a']) {
        const all = { old: [], new: [] }
        for (let turn = 0; turn < 3; turn++)
          for (const k of ['old', 'new']) {
            const page = pages[k]
            await page.bringToFront()
            await go(page, name, 'day')
            all[k].push(await page.evaluate(async () => {
              const r = window.__t.view.renderer, gl = r.getContext(), px = new Uint8Array(4), draw = r.render, t = [], gaps = []
              let sum = 0, last = performance.now()
              r.render = function (...a) {
                const at = performance.now()
                draw.apply(r, a)
                gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px) // waits for the picture to be finished
                sum += performance.now() - at
              }
              for (let i = 0; i < 90; i++) {
                const n = await new Promise(requestAnimationFrame)
                gaps.push(n - last)
                last = n
                t.push(sum)
                sum = 0
              }
              r.render = draw
              const mid = (q) => +q.slice(5).sort((a, b) => a - b)[42].toFixed(2)
              return [mid(t), mid(gaps), r.info.render.calls]
            }))
          }
        console.log('frames', name, 'draw+finish ms, frame gap ms, draws:', JSON.stringify(all))
      }
    if (run('pairs'))
      for (const [name, light] of [['street-c', 'day'], ['shop-b', 'day'], ['back-a', 'day'], ['wide-a', 'day'], ['street-c', 'dusk'], ['shop-b', 'night']])
        for (const k of ['old', 'new']) {
          await pages[k].bringToFront()
          await go(pages[k], name, light)
          await shoot(pages[k], `${name}-${light}-${k === 'old' ? 'before' : 'after'}`)
        }
  }
} finally {
  await env.close()
  old?.kill()
}
for (const f of new Set(faults)) console.log('  ' + f)
assert.equal(faults.length, 0)
console.log('PASS')
