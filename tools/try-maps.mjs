// Opens the city map several times in a row, also one straight after another, in Chrome at phone size, under the live site's security header. For every release.  node tools/try-maps.mjs [folder ...]   (through heavy.sh; no folder: ready)
// Ends with 1 when a map doesn't open. Stops by itself after 170 seconds and always closes its browser.
import { spawn } from 'node:child_process'
import { resolve } from 'node:path'
import { openLocal } from '/Users/cameronfleet/tiro-browser-tests/local-browser.mjs'
const root = new URL('../', import.meta.url).pathname, dirs = process.argv.slice(2), open = []
let bad = 0
const finish = async (code) => { await Promise.race([Promise.allSettled(open.splice(0).map((f) => f())), new Promise((ok) => setTimeout(ok, 6000))]); console.log('errors', bad); process.exit(code) }
setTimeout(() => { bad++; console.log('BAD  not done after 170 seconds'); finish(1) }, 170000)
try {
  for (const dir of dirs.length ? dirs.map((d) => resolve(d)) : [root + 'ready']) {
    const srv = spawn('node', [root + 'tools/serve.mjs', dir]); open.push(() => srv.kill())
    const url = await new Promise((ok) => srv.stdout.once('data', (d) => ok(String(d).trim())))
    const { page, context, close } = await openLocal({ browser: 'chromium', size: 'iphone' }); open.push(close)
    page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text())) { bad++; console.log('BAD  console', m.text().slice(0, 200)) } })
    page.on('pageerror', (e) => { bad++; console.log('BAD  page', e.message) })
    page.setDefaultTimeout(40000)
    await page.goto(url); await page.waitForFunction(() => globalThis.study?.ready && study.book.live)
    await page.evaluate(() => study.still())
    const maps = await page.evaluate(() => { const l = Object.entries(study.book.live.models).filter(([, m]) => m.on && m.spots.length).sort((a, b) => b[1].spots.length - a[1].spots.length).map(([id]) => id); return [l.at(-1), l[0], l.at(-2), l[1], l.at(-3)] }) // one place, the most places, and so on
    const show = (id) => page.evaluate(async (id) => { // opens, drags and closes it, as a finger would
      const wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), c = document.getElementById('chart'), t = performance.now(), gaps = []
      study.book.map(id); while (!study.book.chart.ready && performance.now() - t < 8000) await wait(20)
      const r = { ready: study.book.chart.ready, ms: Math.round(performance.now() - t), marks: study.book.chart.marks, says: document.getElementById('mapsay').textContent }
      if (r.ready) {
        await wait(300); document.getElementById('in').click()
        const fire = (type, x) => c.dispatchEvent(new PointerEvent(type, { pointerId: 71, clientX: x, clientY: 400, bubbles: true, pointerType: 'touch' }))
        fire('pointerdown', 100); let last = performance.now()
        for (let i = 0; i < 40; i++) { fire('pointermove', 100 + 80 * Math.sin(i / 6)); await new Promise((ok) => requestAnimationFrame(ok)); const n = performance.now(); gaps.push(n - last); last = n }
        fire('pointerup', 100); gaps.sort((a, b) => a - b); r.frame = [gaps[20], gaps[37]].map(Math.round)
      }
      document.querySelector('#map .shut').click(); await wait(200)
      return r
    }, id)
    const again = await page.evaluate(async ([a, b]) => { // closed and the next one opened at once
      const wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), opened = async () => { const t = performance.now(); while (!study.book.chart.ready && performance.now() - t < 5000) await wait(20); return study.book.chart.ready }
      study.book.map(a); const first = await opened()
      document.querySelector('#map .shut').click(); study.book.map(b); const second = await opened()
      document.querySelector('#map .shut').click(); await wait(200)
      return { first, second }
    }, maps)
    if (!again.first || !again.second) bad++
    console.log(again.first && again.second ? 'ok  ' : 'BAD ', dir.split('/').at(-1), 'the next map straight after closing one', JSON.stringify(again))
    const cdp = await context.newCDPSession(page)
    for (const rate of [1, 6]) { // 6: a processor six times slower, like an old phone
      await cdp.send('Emulation.setCPUThrottlingRate', { rate })
      for (const id of rate === 1 ? maps : maps.slice(0, 2)) { const r = await show(id); if (!r.ready) bad++; console.log(r.ready ? 'ok  ' : 'BAD ', dir.split('/').at(-1), rate === 1 ? '' : 'slow', id, JSON.stringify(r)) }
    }
    open.length = 0; await close(); srv.kill()
  }
} catch (e) { bad++; console.log('BAD ', e.message) }
await finish(bad ? 1 : 0)
