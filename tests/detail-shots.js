// The two sliders of Settings (detail.js), in WebKit at phone and laptop size: the same views at the lowest, the middle and the
// highest step, and what each costs. Then the settings page itself, with both sliders moved while the game runs.
//   ROME_MAP=2 node tests/detail-shots.js <outdir>      SIZE=phone|laptop  STEPS=0-0,2-2,4-4 (draw-quality)  ONLY=forum,...
import { mkdir, writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import { execFileSync } from 'node:child_process'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const out = process.argv[2], size = process.env.SIZE || 'phone'
await mkdir(out, { recursive: true })
const { fresh, saveKey } = await import('../src/game/game.js')
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
const SPOTS = { // x, z, the lens: yaw, pitch, zoom
  forum: [0, 12, 2.3, 0.17, 25],
  'forum-high': [14, 12, 0.75, 0.42, 100],
  terrace: [114, 136, 0.9, 0.16, 25],
  appia: [450, 730, 3.81, 0.17, 25],
}
const only = process.env.ONLY?.split(','), steps = (process.env.STEPS || '0-0,2-2,4-4').split(',')
const held = () => { // (what the page's own process holds, MB: only for comparing one run with another)
  try {
    return Math.max(...execFileSync('ps', ['-axo', 'rss=,command='], { encoding: 'utf8' }).split('\n').filter((l) => /ms-playwright|playwright-core/.test(l) && /WebContent/.test(l)).map((l) => Math.round(parseInt(l) / 1024)))
  } catch { return null }
}
const browser = await webkit.launch(), rows = {}
let bad = 0
try {
  for (const step of steps) {
    const [draw, quality] = step.split('-').map(Number)
    const page = await browser.newPage(size === 'phone' ? { ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 3 } : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
    page.on('pageerror', (e) => (bad++, console.log('PAGE ERROR', e.message)))
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/WebSocket/.test(m.text()) && (bad++, console.log('console', m.text().slice(0, 300))))
    await page.route('**/main.js*', async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,s,travel,get view(){return view}}' }) })
    const s = Object.assign(fresh(), { tips: 31, graduate: true, calendar: 7, denarii: 500 })
    delete s.intro
    await page.addInitScript(([k, s, d]) => {
      if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(s)), localStorage.setItem('rometerra.detail', JSON.stringify(d))
      localStorage.setItem('rometerra.guide', JSON.stringify({ off: true }))
      // Bytes sent to the graphics chip and still there.
      const G = WebGL2RenderingContext.prototype, on = new Map(), has = new Map()
      const wrap = (n, f) => { const old = G[n]; G[n] = function (...a) { const r = old.apply(this, a); f(a); return r } }
      wrap('bindBuffer', ([t, b]) => on.set(t, b))
      wrap('bufferData', ([t, d]) => on.get(t) && has.set(on.get(t), typeof d === 'number' ? d : d?.byteLength || 0))
      wrap('deleteBuffer', ([b]) => has.delete(b))
      window.__gpu = () => Math.round([...has.values()].reduce((a, b) => a + b, 0) / 1048576)
    }, [saveKey, s, { draw, quality }])
    await page.goto(`http://127.0.0.1:${server.address().port}/?dev=1&hour=11&map=2`)
    await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
    await page.click('#begin')
    await page.waitForTimeout(6000)
    const hide = await page.addStyleTag({ content: '#viaCard,#questCard,#callout,#labels,#film,body>*:not(canvas):not(main):not(script){display:none!important}' })
    for (const [name, [x, z, ...lens]] of Object.entries(SPOTS)) {
      if (only && !only.includes(name)) continue
      await page.evaluate(([x, z]) => (window.__t.travel(null), Object.assign(window.__t.p, { x, z })), [x, z])
      await page.waitForTimeout(6000)
      await page.evaluate((c) => globalThis.__cam(...c), lens)
      await page.waitForTimeout(3500)
      const r = await page.evaluate(async () => {
        const { view } = window.__t, { renderer, scene, camera } = view, gl = renderer.getContext(), px = new Uint8Array(4), t = []
        let last = performance.now()
        for (let i = 0; i < 120; i++) { const now = await new Promise(requestAnimationFrame); t.push(now - last); last = now }
        const info = { ...renderer.info.render }
        t.sort((a, b) => a - b)
        let best = Infinity
        for (let k = 0; k < 5; k++) { const s = performance.now(); for (let i = 0; i < 10; i++) renderer.render(scene, camera), gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); best = Math.min(best, (performance.now() - s) / 10) }
        return { fps: Math.round(1000 / t[60]), slow: +t[114].toFixed(1), picture: +best.toFixed(1), draws: info.calls, triangles: info.triangles, dots: gl.drawingBufferWidth + 'x' + gl.drawingBufferHeight, gpuMB: __gpu(), fog: [scene.fog.near, scene.fog.far, camera.far].map(Math.round).join('/') }
      })
      r.processMB = held()
      rows[step + ' ' + name] = r
      console.log(size, step, name.padEnd(10), JSON.stringify(r))
      await page.screenshot({ path: `${out}/${size}-${name}-${step}.jpg`, type: 'jpeg', quality: 88 })
    }
    if (process.env.PANEL !== '0' && step === steps.at(-1)) {
      await hide.evaluate((e) => e.remove())
      await page.click('[data-open="Settings"]:visible')
      await page.waitForTimeout(700)
      await page.evaluate(() => document.querySelector('#draw')?.scrollIntoView({ block: 'center' }))
      await page.screenshot({ path: `${out}/${size}-settings.jpg`, type: 'jpeg', quality: 90 })
      const box = await page.locator('#draw').boundingBox()
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
      await page.mouse.down()
      await page.mouse.move(box.x + 8, box.y + box.height / 2, { steps: 6 })
      await page.waitForTimeout(900)
      await page.screenshot({ path: `${out}/${size}-settings-held.jpg`, type: 'jpeg', quality: 90 })
      await page.mouse.up()
      console.log(size, 'let go: the page is back', await page.evaluate(() => !document.querySelector('.held') && !document.body.classList.contains('peek')), 'remembered', await page.evaluate(() => localStorage.getItem('rometerra.detail')))
      await page.reload()
      await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
      console.log(size, 'after a reload', await page.evaluate(() => localStorage.getItem('rometerra.detail')), 'dots', await page.evaluate(() => document.querySelector('canvas').width))
      await page.click('#begin')
      await page.waitForTimeout(4000)
      await page.click('[data-open="Settings"]:visible')
      await page.waitForTimeout(700)
      // Every step in turn, while it runs: the longest frame, and what is remembered.
      for (const [id, n] of [['draw', 0], ['quality', 0], ['quality', 4], ['draw', 4], ['draw', 1], ['quality', 1], ['draw', 3], ['quality', 3], ['draw', 2], ['quality', 2]]) {
        const longest = await page.evaluate(async ([id, n]) => {
          const el = document.getElementById(id), t = []
          el.value = n
          el.dispatchEvent(new Event('input', { bubbles: true }))
          let last = performance.now()
          for (let i = 0; i < 60; i++) { const now = await new Promise(requestAnimationFrame); t.push(now - last); last = now }
          return Math.round(Math.max(...t))
        }, [id, n])
        console.log(size, id, '->', n, 'longest frame', longest, 'ms', await page.evaluate(() => localStorage.getItem('rometerra.detail')))
      }
    }
    await page.close()
  }
} finally {
  await browser.close()
  server.close()
}
await writeFile(`${out}/${size}-costs.json`, JSON.stringify(rows, null, 1))
console.log('done, errors', bad)
process.exit(bad ? 1 : 0)
