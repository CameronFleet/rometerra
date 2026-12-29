// Easter egg playtest (WebKit): find a roaming Bernese mountain dog and a milk cart
// Berner at iPhone size and on desktop, check they are drawn, and screenshot them.
//   OUT (folder; default .playtest/berners)
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { fresh, saveKey } from '../src/game/game.js'
import { nearest } from '../src/city/world.js'
import { boot, sizes, wait, benign } from './m1-helpers.js'

const out = process.env.OUT || '.playtest/berners'
await mkdir(out, { recursive: true })
const env = await boot()
const errors = []
const done = (ids) => Object.fromEntries(ids.map((id) => [id, { at: 20, done: true }]))
const story = ['prologue', 'morning-call', 'birds', 'seven-copies']
const save = (x, z) => ({ ...fresh(), track: 'orders', tips: 255, ...nearest({ x, z }), quests: done(story), calendar: 7 })
let slot = 0
const found = {}

async function open(size, x, z) {
  const ctx = await env.browser.newContext(sizes[size])
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(size + ': ' + e.message))
  page.on('console', (m) => m.type() === 'error' && !benign.test(m.text()) && errors.push(size + ' console: ' + m.text()))
  await page.route('**/main.js', async (r) => {
    const response = await r.fetch()
    await r.fulfill({ response, body: (await response.text()) + '\nwindow.__t={travel,get path(){return path},p,s,get view(){return view}}' })
  })
  slot++
  await page.addInitScript(
    ([k, d, i]) => {
      if (location.search.startsWith('?slot=' + i) && !sessionStorage.getItem('seeded')) {
        localStorage.setItem(k, JSON.stringify(d))
        sessionStorage.setItem('seeded', '1')
      }
    },
    [saveKey, save(x, z), slot],
  )
  await page.goto(env.url + '/?slot=' + slot + '&hour=11')
  const tap = (sel) => (size === 'iphone' ? page.tap(sel) : page.click(sel))
  await tap('#begin')
  await page.waitForTimeout(1500)
  for (let i = 0; i < 4 && (await page.locator('#film:not([hidden]) button').count()); i++) {
    await tap('#film button')
    await page.waitForTimeout(600)
  }
  for (let i = 0; i < 3 && (await page.locator('#questCard:not([hidden]) button').count()); i++) {
    await tap('#questCard button')
    await page.waitForTimeout(400)
  }
  await page.waitForFunction(() => window.__traffic?.pack && window.__t?.view)
  return { ctx, page }
}
// Frame Lucius and a point (x, z) side by side: the camera looks across the line between them.
async function look(page, x, z, zoom = 9, pitch = 0.5, off = 0.3) {
  await page.evaluate(
    ([x, z, zoom, pitch, off]) => {
      const { p, view } = window.__t
      const want = Math.atan2(p.x - x, p.z - z) + off
      let d = want - view.yaw
      d = Math.atan2(Math.sin(d), Math.cos(d))
      view.orbit(-d / 0.006, 0)
      view.zoom(zoom - view.distance)
      view.orbit(0, -1000)
      view.orbit(0, (pitch - 0.17) / 0.004)
      document.querySelector('#viaCard')?.setAttribute('hidden', '')
    },
    [x, z, zoom, pitch, off],
  )
}
// Move Lucius next to a point (on open ground), facing it.
async function stand(page, x, z, back = 4) {
  return page.evaluate(
    ([x, z, back]) => {
      const { p } = window.__t
      const a = Math.atan2(p.x - x, p.z - z)
      for (let k = 0; k < 16; k++) {
        const b = a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.4
        const px = x + Math.sin(b) * back,
          pz = z + Math.cos(b) * back
        p.x = px
        p.z = pz
        if (window.__t.s) return { x: px, z: pz }
      }
    },
    [x, z, back],
  )
}

const ottoState = (page) => page.evaluate(() => {
  const { o } = window.__t.view.otto.sim
  const { p } = window.__t
  return { state: o.state, x: o.x, z: o.z, holding: o.holding, stick: o.stick, pets: o.pets, d: Math.hypot(o.x - p.x, o.z - p.z), seen: window.__t.view.otto.seen }
})
async function until(page, test, ms = 20000) {
  for (let t = 0; t < ms; t += 250) {
    const st = await ottoState(page)
    if (test(st)) return st
    await wait(250)
  }
  return ottoState(page)
}
// Walk Lucius by small steps (as the game would) for `secs`.
const stroll = (page, dx, dz, secs) =>
  page.evaluate(
    ([dx, dz, secs]) =>
      new Promise((done) => {
        const { p } = window.__t
        const t0 = performance.now()
        const tick = () => {
          const u = Math.min(1, (performance.now() - t0) / (secs * 1000))
          p.x += dx / 60
          p.z += dz / 60
          if (u < 1) requestAnimationFrame(tick)
          else done()
        }
        tick()
      }),
    [dx / secs, dz / secs, secs],
  )
async function ottoVisit(page, size) {
  const res = {}
  // Back to an open bit of the Forum, then Otto comes.
  await page.evaluate(() => {
    window.__t.p.x = 22
    window.__t.p.z = 2
  })
  await wait(400)
  await page.evaluate(() => window.__t.view.otto.sim.visit(window.__t.p))
  let st = await until(page, (st) => st.state === 'sit' || st.state === 'follow')
  assert.ok(['sit', 'follow'].includes(st.state), size + ': Otto arrives: ' + JSON.stringify(st))
  // Following.
  await stroll(page, 3.2, 0.4, 2.2)
  st = await ottoState(page)
  res.following = st
  assert.ok(st.d < 6, size + ': Otto keeps up: ' + st.d)
  await look(page, st.x, st.z, size === 'iphone' ? 9 : 8, 0.6, 0.45)
  await wait(500)
  await page.evaluate(() => document.querySelector('#viaCard')?.setAttribute('hidden', ''))
  await page.screenshot({ path: `${out}/${size}-otto-following.png` })
  // He sits when Lucius stops.
  st = await until(page, (st) => st.state === 'sit', 8000)
  assert.equal(st.state, 'sit', size + ': Otto sits when Lucius stops')
  await look(page, st.x, st.z, size === 'iphone' ? 7 : 7, 0.5, 0.55)
  await wait(500)
  // The name tag.
  const tag = await page.evaluate(() => {
    const el = document.querySelector('#ottoTag')
    const r = el.getBoundingClientRect()
    return { text: el.textContent, hidden: el.hidden, w: r.width, x: r.x, y: r.y }
  })
  assert.equal(tag.text, 'Ottonius Lanatus Maximus')
  assert.ok(!tag.hidden && tag.w > 40, size + ': name tag shows ' + JSON.stringify(tag))
  res.tag = tag
  // Pet him: tap where he is.
  const at = await page.evaluate(() => window.__t.view.otto.where())
  assert.ok(at, size + ': Otto on screen')
  if (size === 'iphone') await page.touchscreen.tap(at[0], at[1])
  else await page.mouse.click(at[0], at[1])
  await wait(220)
  st = await ottoState(page)
  const hearts = await page.locator('.ottoHeart').count()
  assert.ok(st.pets >= 1 && hearts > 0, size + ': petted, hearts ' + hearts + ' ' + JSON.stringify(st))
  res.petted = { pets: st.pets, hearts }
  await page.screenshot({ path: `${out}/${size}-otto-petting.png` })
  // The stick: he fetches one and drops it at Lucius's feet.
  await wait(1500)
  await page.evaluate(() => window.__t.view.otto.sim.fetch(window.__t.p))
  st = await until(page, (st) => st.holding, 10000)
  assert.ok(st.holding, size + ': Otto carries a stick')
  await look(page, st.x, st.z, size === 'iphone' ? 11 : 10, 0.5, 0.12)
  await wait(250)
  await page.screenshot({ path: `${out}/${size}-otto-stick-carry.png` })
  st = await until(page, (st) => !!st.stick, 12000)
  assert.ok(st.stick, size + ': the stick is dropped')
  const fromLucius = await page.evaluate((s) => Math.hypot(s.x - window.__t.p.x, s.z - window.__t.p.z), st.stick)
  assert.ok(fromLucius < 1.6, size + ': at his feet ' + fromLucius)
  await look(page, st.stick.x, st.stick.z, size === 'iphone' ? 6.5 : 7, 0.8, 0.5)
  await wait(400)
  await page.screenshot({ path: `${out}/${size}-otto-stick.png` })
  res.stick = { ...st.stick, fromLucius }
  return res
}

try {
  for (const size of ['iphone', 'desktop']) {
    // 1. A roaming dog by the Forum.
    const { ctx, page } = await open(size, 20, -2)
    await wait(2500)
    const dog = await page.evaluate(() => {
      const { p } = window.__t
      const live = window.__traffic.pack.dogs.filter((d) => window.__traffic.pack.out(d))
      live.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))
      const d = live[0]
      return { id: d.id, x: d.x, z: d.z, state: d.state, dist: Math.hypot(d.x - p.x, d.z - p.z) }
    })
    assert.ok(dog.dist < 40, size + ': a dog near the Forum (' + dog.dist.toFixed(1) + ' m)')
    await stand(page, dog.x, dog.z, 3.6)
    await wait(600)
    const d2 = await page.evaluate((id) => window.__traffic.pack.dogs.find((d) => d.id === id), dog.id)
    await look(page, d2.x, d2.z, size === 'iphone' ? 8.5 : 7.5, 0.5, size === 'iphone' ? 0.55 : 0.5)
    await wait(1400)
    const drawn = await page.evaluate(() => window.__traffic.berners())
    assert.ok(drawn.dogs >= 1 && drawn.tails >= 1, size + ': dog drawn ' + JSON.stringify(drawn))
    await page.evaluate(() => document.querySelector('#viaCard')?.setAttribute('hidden', ''))
    await page.screenshot({ path: `${out}/${size}-dog.png` })
    found[size] = { dog: { ...dog, drawn } }
    // 2. A milk cart in the traffic: wait for one, then step up beside its lane.
    let cart = null
    for (let i = 0; i < 40 && !cart; i++) {
      cart = await page.evaluate(() => {
        const { p } = window.__t
        const c = window.__traffic.sim.agents.filter((a) => a.kind === 'bernercart').sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]
        return c && { x: c.x, z: c.z, hx: c.hx, hz: c.hz, side: c.run.dir, via: c.run.via, v: c.v }
      })
      if (!cart) await wait(500)
    }
    assert.ok(cart, size + ': a milk cart Berner in the traffic')
    // Stand on the cart's left kerb, a little ahead of it, and look back at it.
    await page.evaluate((c) => {
      const { p } = window.__t
      p.x = c.x + c.hx * 3.5 + c.hz * 3
      p.z = c.z + c.hz * 3.5 - c.hx * 3
    }, cart)
    await wait(300)
    const c2 = await page.evaluate(() => {
      const { p } = window.__t
      const c = window.__traffic.sim.agents.filter((a) => a.kind === 'bernercart').sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]
      return { x: c.x, z: c.z }
    })
    await look(page, c2.x, c2.z, size === 'iphone' ? 9 : 10, 0.5, size === 'iphone' ? 0.25 : 0.45)
    await wait(1200)
    const drawn2 = await page.evaluate(() => window.__traffic.berners())
    assert.ok(drawn2.carts >= 1, size + ': milk cart drawn ' + JSON.stringify(drawn2))
    await page.evaluate(() => document.querySelector('#viaCard')?.setAttribute('hidden', ''))
    await page.screenshot({ path: `${out}/${size}-cart.png` })
    found[size].cart = { ...cart, drawn: drawn2 }
    // 3. Otto: force a visit, see him follow and sit, read his name tag, pet him, get a stick.
    const o = await ottoVisit(page, size)
    found[size].otto = o
    await ctx.close()
  }
} finally {
  await env.close()
}
console.log(JSON.stringify(found, null, 1))
assert.deepEqual(errors, [], 'no page errors')
console.log('Berners playtest done:', out)
