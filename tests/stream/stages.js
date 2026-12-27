// Where the page process's memory goes: a blank page, then the game's modules one stage at a time, then the whole game.
import { base, open, wait, done } from './lib.js'
import { webkit, devices } from 'playwright'
import { execFileSync } from 'node:child_process'
import { before, started, processes } from '../m3-meter.js'
const detail = (own) => {
  const pid = own.find((p) => p.kind === 'page').pid
  return execFileSync('footprint', ['-p', String(pid)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter((l) => /(MB|GB)\s/.test(l)).slice(0, 16).join('\n')
}
if (process.env.PART !== 'game') {
  const b = await webkit.launch(), old = before()
  const page = await (await b.newContext({ ...devices['iPhone 13'] })).newPage()
  await page.route('**/probe.html', (r) => r.fulfill({ contentType: 'text/html', body: '<script type="importmap">{ "imports": { "three": "./node_modules/three/build/three.module.js" } }</script><body>' }))
  await page.goto(base + '/probe.html')
  await wait(500)
  const own = started(old)
  const say = async (n, t) => { await page.requestGC(); await wait(1500); const a = processes(own); await page.requestGC(); await wait(1000); console.log(n.padEnd(30), 'ms', Math.round(t), 'page', processes(own).page, '(before settling', a.page + ')') }
  await say('blank', 0)
  for (const m of ['three', './geography.js', './world.js', './viae.js', './junctions.js', './yards.js', './landscape.js', './models/houses-far.js', './art.js']) {
    const t = await page.evaluate(async (m) => { const a = performance.now(); (window.mods ??= {})[m] = await import(m); return performance.now() - a }, m)
    await say(m, t)
  }
  const t = await page.evaluate(async () => {
    const T = mods.three, L = mods['./landscape.js']; L.relief()
    const a = performance.now(); window.root = new T.Scene(); window.city = mods['./art.js'].city(root); return performance.now() - a
  })
  await say('city()', t)
  const t2 = await page.evaluate(async () => { const m = await import('./paving.js'); const a = performance.now(); m.paving(root); return performance.now() - a })
  await say('paving()', t2)
  console.log(detail(own))
  await b.close()
}
if (process.env.PART !== 'stages') {
  const g = await open({ gl: false, extra: process.env.EXTRA || '' })
  await wait(3000)
  console.log('game: running', g.mem())
  for (let i = 0; i < 3; i++) { await g.page.requestGC(); await wait(2500); console.log('game: after GC', i, g.mem()) }
  console.log(detail(g.own))
  await g.close()
}
done()
