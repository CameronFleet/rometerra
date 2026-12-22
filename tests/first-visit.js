// What a first visit costs. A phone builds each shader the first time it is drawn, and that can stop a frame for a tenth
// of a second or more. This Mac keeps the shaders it has built before, so every other test here misses it. This one shifts
// each shader by next to nothing, another shift every run, so that none is known. Then it lists every slow frame from the
// start on, over a walk, dusk and night, with the shaders built in it (and what they paint).
//   node tests/first-visit.js        (add "known" to see the same visit with shaders the Mac may have kept)
import { once } from 'node:events'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const { fresh, saveKey } = await import('../game.js')
const { sites } = await import('../world.js')
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
const cold = process.argv[2] !== 'known', browser = await webkit.launch()
try {
  const page = await (await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })).newPage()
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message))
  await page.route('**/main.js*', async (r) => {
    const res = await r.fetch()
    await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,travel,get view(){return view}}' })
  })
  const s = fresh()
  Object.assign(s, { tips: 31, graduate: true, calendar: 7, denarii: 500 })
  delete s.intro
  await page.addInitScript(([k, s, n]) => {
    localStorage.setItem(k, JSON.stringify(s))
    localStorage.setItem('rometerra.guide', JSON.stringify({ off: true }))
    if (n) for (const C of [WebGL2RenderingContext]) {
      const own = C.prototype.shaderSource
      C.prototype.shaderSource = function (sh, text) { const i = text.lastIndexOf('}'); return own.call(this, sh, text.slice(0, i) + (/pc_fragColor/.test(text) ? ' pc_fragColor.r += ' + n + 'e-9;' : / gl_Position/.test(text) ? ' gl_Position.x += ' + n + 'e-12;' : '') + '\n}') }
    }
    window.__log = []
    window.__phase = 'start'
    const known = new Set()
    let last = performance.now(), hooked = false
    const tick = (t) => {
      const ms = t - last, r = window.__t?.view?.renderer
      last = t
      if (r && !hooked) { hooked = true; const draw = r.render; r.render = function (scene, camera) { window.__scene = scene; (window.__scenes ||= new Set()).add(scene); return draw.apply(this, arguments) } }
      const made = []
      for (const p of r?.info.programs || []) if (!known.has(p)) known.add(p), made.push(p)
      if (ms > 45 || made.length) {
        const who = new Map()
        if (made.length) for (const scene of window.__scenes || []) scene.traverse((o) => {
          for (const m of [o.material].flat()) {
            const p = m && r.properties?.get(m).currentProgram
            if (p && made.includes(p) && !who.has(p)) { let up = o.parent; const names = []; for (let q = o; q && names.length < 4; q = q.parent) if (q.name) names.push(q.name); who.set(p, `${o.type}/${m.type}${m.transparent ? '/clear' : ''}${Object.keys(m.defines || {}).filter((k) => !/STANDARD|PHYSICAL/.test(k)).join('+') && '/' + Object.keys(m.defines).join('+')} ${names.join('<')} ${o.geometry?.attributes.position?.count ?? ''}`) }
          }
        })
        window.__log.push({ phase: window.__phase, ms: Math.round(ms), made: made.map((p) => who.get(p) || p.name + ' ' + p.cacheKey.slice(0, 40)) })
      }
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [saveKey, s, cold ? (1 + Math.random() * 8).toFixed(6) : null])
  const phase = async (name, wait) => { await page.evaluate((n) => (window.__phase = n), name); await wait() }
  await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=11')
  await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
  await page.click('#begin')
  await page.waitForTimeout(8000)
  const tour = ['basilica', 'market', 'circus', 'arena', 'colosseum', 'thermae', 'pantheon'].filter((k) => sites[k]).slice(0, 5)
  for (const k of tour) await phase('walk to ' + k, async () => { await page.evaluate((to) => window.__t.travel(to), { x: sites[k].x, z: sites[k].z }); await page.waitForTimeout(16000) })
  for (const l of ['dusk', 'night', 'day']) await phase(l, async () => { await page.evaluate((l) => window.__t.view.light(l), l); await page.waitForTimeout(3000) })
  await phase('opening the map', async () => { await page.keyboard.press('m'); await page.waitForTimeout(2500) })
  for (const q of await page.evaluate(() => window.__log)) console.log(JSON.stringify(q))
  console.log('done', JSON.stringify(await page.evaluate(() => ({ programs: window.__t.view.renderer.info.programs.length, p: window.__t.p }))))
} finally {
  await browser.close()
  server.close()
}
process.exit(0)
