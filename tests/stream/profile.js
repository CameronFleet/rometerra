// Whose script time is it? A walk by touch along the Tiber bank, (-220, 43) to (-308, 439), where Cameron's phone had frames
// of 42 to 85 ms. Every one-line call in the game's loop and in the view's render is timed, and every touch's handler.
// ROME_MAP=2 node tests/stream/profile.js (heavy.sh)
import { once } from 'node:events'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const { fresh, saveKey } = await import('../../src/game/game.js'), { webkit, devices } = await import('playwright'), server = (await import('../../server.js')).default
if (!server.listening) await once(server, 'listening')
const wrap = (src, head) => {
  const from = src.indexOf(head), to = src.indexOf(head.startsWith('  ') ? '\n  }\n' : '\n}\n', from), lines = src.slice(from, to).split('\n')
  if (from < 0) throw Error('no ' + head)
  let n = 0
  const out = lines.map((line) => { const l = line.replace(/ \/\/ .*$/, ''), m = l.match(/^(\s+)((?:[A-Za-z_$][\w$]*(?:\?\.|\.)?)+\(.*\))(\s*\/\/.*)?$/); if (!m || /^\s*(if|for|while|switch|return|requestAnimationFrame|function)\b/.test(l) || (l.match(/\(/g) || []).length !== (l.match(/\)/g) || []).length) return line; n++; return `${m[1]}__tm(${JSON.stringify(m[2].slice(0, 34))}, () => ${m[2]})` })
  console.log(head.trim(), n, 'calls timed')
  return src.slice(0, from) + out.join('\n') + src.slice(to)
}
const browser = await webkit.launch(), page = await browser.newPage({ ...devices['iPhone 13'] }), errors = []
page.on('pageerror', (e) => errors.push(e.message))
await page.route('**/main.js*', async (r) => { const a = await r.fetch(); await r.fulfill({ response: a, body: wrap(await a.text(), 'function loop(t) {').replace('function loop(t) {', 'function loop(t) { const a = performance.now(); __parts = []; try { return loop0(t) } finally { __frame(performance.now() - a) } }\nfunction loop0(t) {') + '\n;window.__t={p,s,get view(){return view},get path(){return path}}' }) })
await page.route('**/view.js*', async (r) => { const a = await r.fetch(); await r.fulfill({ response: a, body: wrap(await a.text(), '  function render(p, path') }) })
const s = Object.assign(fresh(), { x: 14, z: 12, tips: 255, graduate: true, calendar: 7 })
delete s.intro
await page.addInitScript(([k, s]) => {
  localStorage.setItem(k, JSON.stringify(s)); localStorage.setItem('rometerra.guide', JSON.stringify({ off: true }))
  window.__parts = []; window.__slow = []; window.__all = {}; window.__touch = []; window.__frames = []
  window.__tm = (n, f) => { const a = performance.now(), r = f(), d = performance.now() - a; __parts.push([n, d]); return r }
  window.__frame = (ms) => { if (!window.__on) return; __frames.push(ms); for (const [n, d] of __parts) { const q = (__all[n] ??= [0, 0]); q[0] += d; q[1] = Math.max(q[1], d) } if (ms > 9) __slow.push({ ms: +ms.toFixed(1), at: [Math.round(__t.p.x), Math.round(__t.p.z)], parts: __parts.filter((q) => q[1] > 0.8).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([n, d]) => n + ' ' + d.toFixed(1)) }) }
  const add = EventTarget.prototype.addEventListener
  EventTarget.prototype.addEventListener = function (type, f, o) { return add.call(this, type, typeof f === 'function' && /^(pointer|touch|click|mouse)/.test(type) ? function (...a) { const t = performance.now(), r = f.apply(this, a), d = performance.now() - t; if (window.__on && d > 1.5) __touch.push(type + ' ' + d.toFixed(1)); return r } : f, o) }
}, [saveKey, s])
await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=11&map=2&stream=1')
await page.waitForFunction(() => window.__t?.view && window.__stream, null, { timeout: 90000 })
await page.tap('#begin')
await page.waitForTimeout(4000)
await page.evaluate(() => Object.assign(__t.p, { x: -220, z: 43 }))
await page.waitForTimeout(4000)
await page.evaluate(() => (window.__on = true))
let taps = 0
const t0 = Date.now()
while (Date.now() - t0 < 110000) {
  const xy = await page.evaluate(async () => {
    const { route, nearest } = await import('./world.js'), p = __t.p, line = route({ x: p.x, z: p.z }, nearest({ x: -308, z: 439 }))
    const q = line.filter((q) => Math.hypot(q.x - p.x, q.z - p.z) < 18).at(-1)
    if (!q || line.length < 5) return null
    __cam(Math.atan2(p.x - q.x, p.z - q.z), 0.6, 26)
    await new Promise((r) => setTimeout(r, 250))
    const [x, y] = __t.view.screen(q, 0)
    return document.elementFromPoint(x, y)?.id === 'world' ? [x, y] : [195, 300]
  })
  if (!xy) break
  await page.touchscreen.tap(...xy)
  taps++
  await page.waitForTimeout(1300)
}
const r = await page.evaluate(() => ({ slow: __slow, all: __all, touch: __touch, frames: __frames, at: [__t.p.x, __t.p.z], walkers: __t.view.crowdDrawn }))
const f = [...r.frames].sort((a, b) => a - b), q = (k) => f[Math.floor(f.length * k)]?.toFixed(1)
console.log('ended at', r.at, 'after', taps, 'taps; frames', f.length, 'script middle', q(0.5), '95th', q(0.95), '99th', q(0.99), 'most', f.at(-1)?.toFixed(1), 'walkers', r.walkers)
console.log('touch handlers over 1.5 ms:', r.touch.length, r.touch.join(', ').slice(0, 600))
console.log('each call, mean and most ms:'); for (const [n, [sum, most]] of Object.entries(r.all).sort((a, b) => b[1][0] - a[1][0]).slice(0, 16)) console.log('  ', n.padEnd(36), (sum / f.length).toFixed(2), most.toFixed(1))
console.log('frames over 9 ms:', r.slow.length); for (const s of r.slow.sort((a, b) => b.ms - a.ms).slice(0, 25)) console.log('  ', s.ms, 'at', s.at.join(','), s.parts.join(' | '))
console.log('ERR', errors.slice(0, 5))
await browser.close(); server.close(); process.exit()
