// Lucius walks round Ostia from place to place at phone size, and at every step: is the lens inside a building, does he
// stand in something, has anything faded out altogether, and what does the view cost?
//   LIGHT=day|dusk|night  PLACES=office,forum  node tests/ostia-walk.js
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { wait } from './m1-helpers.js'
import { guideOff } from './guide-off.js'
import { fresh, saveKey } from '../src/game/game.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const stops = (process.env.PLACES || 'office,temples,market,forum,tavern,porta-romana,home-smith,sea-gate,beach-fight,cove-ship,hercules,landing').split(',')
const browser = await webkit.launch(),
  errors = []
try {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(guideOff)
  await page.addInitScript(([k, d]) => localStorage.setItem(k, JSON.stringify(d)), [saveKey, { ...fresh(), track: 'orders', tips: 255, x: -150, z: 90 }])
  await page.route('**/main.js', async (r) => {
    const a = await r.fetch()
    await r.fulfill({ response: a, body: (await a.text()) + '\nwindow.__t={travel,cross,get path(){return path},p,s,get view(){return view}}' })
  })
  await page.goto('http://127.0.0.1:' + server.address().port + '/?hour=11', { waitUntil: 'commit' })
  await page.waitForFunction(() => window.__t?.view)
  await page.click('#begin')
  await wait(1500)
  assert.ok(await page.evaluate(() => __t.cross('ostia')))
  await page.evaluate(async (light) => {
    const { BUILDINGS, PLACES, SOLIDS, within } = await import('/ostia.js')
    __t.view.light(light)
    const solid = BUILDINGS.filter((o) => !o.gate && !o.porch).map((o) => ({ ...o, c: Math.cos(o.yaw), s: Math.sin(o.yaw), r: o.round, rz: o.round }))
    const log = (window.__log = { bad: [], calls: 0, triangles: 0, frames: [], places: PLACES })
    const real = __t.view.renderer.render.bind(__t.view.renderer)
    let last = 0
    __t.view.renderer.render = (scene, camera) => {
      real(scene, camera)
      const e = camera.position
      if (e.y > 1000) return
      const now = performance.now()
      if (last) log.frames.push(now - last)
      last = now
      const i = __t.view.renderer.info.render,
        at = [__t.p.x - 2350, __t.p.z].map((v) => Math.round(v)).join()
      if (i.calls > log.calls) (log.calls = i.calls), (log.callsAt = at)
      if (i.triangles > log.triangles) {
        log.triangles = i.triangles
        log.trianglesAt = at
        log.parts = {}
        scene.traverseVisible((o) => {
          if (!o.geometry || !(o.isMesh || o.isPoints)) return
          const n = o.isBatchedMesh ? o._multiDrawCounts.subarray(0, o._multiDrawCount).reduce((a, b) => a + b, 0) : Math.min(o.geometry.drawRange.count, (o.geometry.index || o.geometry.attributes.position).count) * (o.isInstancedMesh ? o.count : 1)
          const k = o.name || (o.material.transparent || o.material.opacity < 1 ? 'fading' : o.userData.depthTwin ? 'twin' : o.isInstancedMesh ? 'strewn' + (o.geometry.attributes.part ? ' people' : '') : o.parent === __t.view.rootAt() ? 'own' : 'other')
          log.parts[k] = (log.parts[k] || 0) + Math.round(n / 3)
        })
      }
      const box = solid.find((o) => e.y < o.h - 1 && within(o, e.x, e.z, -0.1))
      // (The boom eases in, so a wall may graze the lens for a few frames; it fades meanwhile.)
      log.inside = box ? (log.inside || 0) + 1 : 0
      log.grazed = Math.max(log.grazed || 0, log.inside)
      if (log.inside > 15) log.bad.push('the lens stays inside ' + box.k + ' with Lucius at ' + at)
      if (SOLIDS.some((o) => within(o, __t.p.x, __t.p.z, 0))) log.bad.push('Lucius is inside something at ' + at)
    }
  }, process.env.LIGHT || 'day')
  for (const id of stops) {
    const from = await page.evaluate((id) => {
      const q = __log.places[id]
      __t.travel({ x: Math.round(q.x), z: Math.round(q.z) })
      return __t.path.length
    }, id)
    const t = Date.now()
    await page.waitForFunction(() => !__t.path.length, null, { timeout: 60000 })
    const r = await page.evaluate((id) => ({ off: Math.hypot(__t.p.x - __log.places[id].x, __t.p.z - __log.places[id].z), calls: __log.calls, triangles: __log.triangles, n: __log.bad.length }), id)
    console.log(id.padEnd(14), from + ' steps', Math.round((Date.now() - t) / 1000) + ' s', JSON.stringify(r))
    assert.ok(r.off < 1.6, 'he got to ' + id)
  }
  const r = await page.evaluate(() => {
    const f = __log.frames.sort((a, b) => a - b)
    return { ...__log, places: 0, bad: [...new Set(__log.bad)], frames: f.length, median: f[f.length >> 1], slow: f[Math.floor(f.length * 0.99)], over50: f.filter((v) => v > 50).length }
  })
  console.log(JSON.stringify(r, null, 1))
  assert.deepEqual(r.bad, [])
  assert.ok(r.calls <= 120 && r.triangles <= 150000, 'the budget of a view')
  assert.deepEqual(errors, [])
  console.log('PASS')
} finally {
  await browser.close().catch(() => {})
  server.close()
}
