// What starting the game and one view cost, today's city and the new one (?map=2) one after the other in one WebKit.
//   node tests/map-costs.js   (fresh games only)
import { once } from 'node:events'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const { fresh, saveKey } = await import('../src/game/game.js')
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
const url = 'http://127.0.0.1:' + server.address().port
const browser = await webkit.launch()
const mark = (name) => `;(globalThis.__m??=[]).push([${JSON.stringify(name)},performance.now()]);`
// A mark before each of these lines.
const CUTS = {
  'view.js': [['let { cut, actors, picks, life, watch } = city(rome)', 'view: set-up'], ['const roadway = pave(rome', 'city()'], ['const flow = trafficView', 'paving'], ['const rig = architectureCamera', 'traffic, boards, fleet'], ['let blockers = blockersOf', 'camera set-up'], ['const ghosts = new Set()', 'camera boxes']],
  'art.js': [['const shopsCache = new Map()', 'city: ground, props'], ['const boards = {\n    \'Cattle', 'city: buildings'], ['buildLandmarks(scene', 'city: zones'], ['buildHouses(scene', 'city: landmarks'], ['dense = false\n  drapeScene', 'city: houses'], ['watch.plant() // M3', 'city: draping']],
}
const rows = {}
try {
  for (const round of [1, 2]) for (const map of [1, 2]) {
    const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
    page.on('pageerror', (e) => console.log('PAGE ERROR', e.message))
    const s = fresh()
    Object.assign(s, { tips: 31, graduate: true, calendar: 7 })
    delete s.intro
    await page.route(/\.js(\?.*)?$/, async (r) => {
      const res = await r.fetch(), name = new URL(r.request().url()).pathname.slice(1)
      let body = await res.text()
      for (const [line, what] of CUTS[name] || []) {
        if (!body.includes(line)) console.log('no line', line)
        body = body.replace(line, () => mark('< ' + what) + line)
      }
      if (/^(world|geography|houses|viae|city-plan|main|extent|landmarks|junctions)\.js$/.test(name)) body = mark('> ' + name).trim() + body + '\n' + mark('< ' + name)
      if (name === 'main.js') body += '\n;window.__t={p,s,travel,get view(){return view}}'
      await r.fulfill({ response: res, body })
    })
    await page.addInitScript(([k, s]) => { localStorage.setItem(k, JSON.stringify(s)); localStorage.setItem('rometerra.guide', JSON.stringify({ off: true })) }, [saveKey, s])
    await page.goto(url + '/?dev=1&hour=11' + (map === 2 ? '&map=2' : ''))
    await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
    const marks = await page.evaluate(() => [...__m, ['ready', performance.now()]])
    console.log(`\nmap ${map}, round ${round}: ready at ${Math.round(marks.at(-1)[1])} ms`)
    let last = marks[0][1]
    console.log('  first module of ours runs at ' + Math.round(last) + '  ' + marks.map(([n, t]) => { const d = Math.round(t - last); last = t; return n + ' ' + d }).join(' | '))
    if (round === 2) {
      await page.click('#begin')
      await page.waitForTimeout(5000)
      const at = map === 2 ? [10, 0] : [8, 0]
      await page.evaluate(([x, z]) => { const { p, travel, view } = window.__t; travel(null); Object.assign(p, { x, z }); view.light('day') }, at)
      await page.waitForTimeout(800)
      await page.evaluate(() => globalThis.__cam(1.5, 0.36, 44))
      await page.waitForTimeout(2500)
      const cost = await page.evaluate(async () => {
        const T = await import('three'), v = window.__t.view, r = v.renderer
        // One frame's draws, by what was drawn: count in onBeforeRender's place, by wrapping the renderer's own call.
        const by = {}, was = r.renderBufferDirect
        let shadows = 0, main = 0
        const label = (o) => { const names = []; for (let q = o; q; q = q.parent) if (q.name) names.push(q.name); return names.reverse().join('/') || (o.isInstancedMesh ? 'unnamed instances' : 'unnamed') + ' ' + Math.round(((o.geometry.index?.count ?? o.geometry.attributes.position?.count ?? 0) / 3) / 1000) + 'k x' + (o.count ?? 1) + (o.position.lengthSq() ? '' : ' at 0') }
        r.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
          const a = r.info.render.triangles, c = r.info.render.calls
          was.call(r, camera, scene, geometry, material, object, group)
          const n = r.info.render.triangles - a, k = (camera.isOrthographicCamera ? 'shadow: ' : 'view: ') + label(object)
          if (camera.isOrthographicCamera) shadows += n
          else main += n
          ;(by[k] ??= [0, 0])[0] += n
          by[k][1] += r.info.render.calls - c
        }
        await new Promise(requestAnimationFrame)
        await new Promise(requestAnimationFrame)
        r.renderBufferDirect = was
        // (Two frames may be in it: the shares are what counts.)
        return { shadows, main, now: { ...r.info.render }, list: Object.entries(by).sort((a, b) => b[1][0] - a[1][0]).slice(0, 34) }
      })
      console.log('Forum view: triangles', cost.now.triangles, 'draws', cost.now.calls, 'share for shadows', (cost.shadows / (cost.shadows + cost.main)).toFixed(2))
      for (const [k, [n, d]] of cost.list) console.log('  ' + n + ' in ' + d + '  ' + k)
    }
    await page.close()
  }
} finally {
  await browser.close()
  server.close()
}
process.exit(0)
