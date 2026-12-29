// Only in the test build (build-test.js): a small panel for a phone, and a mark that tells us after a crash where it was.
// Tap ▾ to put it away. It reads the game and changes nothing in it.
import * as world from './src/city/world.js'
import { stairs } from './src/terrain/stairs.js'
import { lean } from './src/graphics/detail.js'
const KEY = 'panel', HOURS = (t) => new Date(t).toTimeString().slice(0, 8)
const store = { get: (k) => { try { return JSON.parse(localStorage.getItem(KEY + ':' + k)) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(KEY + ':' + k, JSON.stringify(v)) } catch {} } }
const game = () => globalThis.romeTest
const place = (p) => { try { return world.district(p.x, p.z) || 'Rome' } catch { return 'Rome' } }
const at = (p) => (p ? `${place(p)} (${Math.round(p.x)}, ${Math.round(p.z)})` : 'the title')

// ---- The mark. A page that is closed or left says so; one that Safari ends says nothing.
const before = store.get('mark'), began = Date.now(), restarts = store.get('restarts') || []
let lost = 0
if (before && !before.left) {
  const mins = Math.max(0, (before.now - before.began) / 60000)
  restarts.unshift({ when: before.now, text: `The page restarted at ${before.at}, after ${mins < 1 ? Math.round(mins * 60) + ' seconds' : mins.toFixed(1) + ' minutes'}${before.away ? ', while it was in the background' : ''}. Last seen ${HOURS(before.now)}.${before.lost ? ' Its graphics had been lost ' + before.lost + ' time(s).' : ''} ${before.mb || ''}` })
  restarts.length = Math.min(restarts.length, 8)
  store.set('restarts', restarts)
}
let mb = ''
let left = false // (Safari says "hidden" after "leaving")
const mark = () => store.set('mark', { began, now: Date.now(), at: at(game()?.p), away: document.hidden, left, lost, mb })
mark()
setInterval(mark, 4000)
addEventListener('pagehide', () => ((left = true), mark()))
addEventListener('pageshow', () => ((left = false), mark()))
document.addEventListener('visibilitychange', () => mark())

// ---- Frames
const gaps = []
let last = 0
// This runs before the game's own frame, so what changed since the last call is what the last frame did. For a frame
// over 50 ms it is kept: the last twenty go with Copy.
const slow = [], bell = new MessageChannel()
let was = null, from = 0, script = 0
const scripts = [] // the last 600 frames' script times
bell.port1.onmessage = () => { script = performance.now() - from; scripts.push(script); if (scripts.length > 600) scripts.shift() }
const middle = (l) => (l.length ? [...l].sort((a, b) => a - b)[l.length >> 1] : 0)
const now = () => {
  const q = globalThis.__stream, s = q?.stats, i = game()?.view?.renderer?.info
  return { squares: s?.made || 0, 'building files': s?.fetched || 0, 'KB sent by the loader': Math.round((s?.bytes || 0) / 1024), 'ground or paving squares': q?.laid?.made || 0, 'MB of them': +((q?.laid?.bytes || 0) / 1048576).toFixed(1), shaders: i?.programs?.length || 0, meshes: i?.memory.geometries || 0, textures: i?.memory.textures || 0 }
}
const frame = (t) => {
  const is = now()
  if (last && !document.hidden) {
    gaps.push([t, t - last])
    if (t - last > 50 && was) {
      const did = Object.entries(is).map(([k, v]) => [k, +(v - was[k]).toFixed(1)]).filter(([, v]) => v).map(([k, v]) => (v > 0 ? '+' : '') + v + ' ' + k)
      slow.push(`${((Date.now() - began) / 1000).toFixed(0)} s: ${Math.round(t - last)} ms (script ${Math.round(script)}) at ${at(game()?.p)}: ${did.join(', ') || 'the loader did nothing'}`)
      if (slow.length > 20) slow.shift()
    }
  }
  was = is
  from = performance.now()
  bell.port2.postMessage(0)
  last = t
  while (gaps.length && gaps[0][0] < t - 10000) gaps.shift()
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
document.addEventListener('visibilitychange', () => (last = 0))
const errors = []
addEventListener('error', (e) => errors.push(String(e.message || 'a file did not load').slice(0, 160)), true)
addEventListener('unhandledrejection', (e) => errors.push(String(e.reason).slice(0, 160)))

// ---- What the scene holds (Safari gives no figure for the page itself). Counted seldom: it looks at every mesh.
let arrays = 0, textures = 0
function weigh() {
  const scene = game()?.view?.scene
  if (!scene) return
  const seen = new Set(), maps = new Set()
  let a = 0, x = 0
  const add = (b) => { const u = (b?.data?.isInterleavedBuffer || b?.data?.array ? b.data.array : b?.array)?.buffer; if (u && !seen.has(u)) seen.add(u), (a += u.byteLength) }
  scene.traverse((o) => {
    if (o.geometry) { for (const k in o.geometry.attributes) add(o.geometry.attributes[k]); add(o.geometry.index) }
    add(o.instanceMatrix)
    for (const m of [].concat(o.material || [])) for (const k in m) { const t = m[k]; if (t?.isTexture && !maps.has(t)) { maps.add(t); const i = t.image; if (i?.width) x += i.width * i.height * 4 * (t.generateMipmaps ? 4 / 3 : 1) } }
  })
  arrays = a / 1048576
  textures = x / 1048576
  mb = `Scene ${arrays.toFixed(0)} MB, textures ${textures.toFixed(0)} MB.`
}
setInterval(() => box.classList.contains('open') && weigh(), 10000)
setTimeout(weigh, 6000)

// ---- The panel
const css = document.createElement('style')
css.textContent = `#testPanel{position:fixed;left:8px;top:calc(env(safe-area-inset-top) + 182px);z-index:3;font:10px/1.4 ui-monospace,Menlo,monospace;color:#f6ead0;background:#1b1412d9;border:1px solid #c9a35a66;border-radius:10px;max-width:150px;pointer-events:none;touch-action:manipulation;-webkit-user-select:none;user-select:none}
#testPanel button{pointer-events:auto;font:600 12px system-ui;color:#ffe1ab;background:#3a2019;border:1px solid #c9a35a88;border-radius:8px;min-height:40px;min-width:44px;padding:0 10px}
#testPanel .body{display:none;padding:6px 10px 8px;white-space:pre-wrap}#testPanel.open .body{display:block}#testPanel .row{display:none;gap:6px;padding:0 8px 8px}#testPanel.open .row{display:flex}
#testPanel.news{max-width:calc(100vw - 16px)}
#testPanel .open-it{display:block;border:0;background:none}#testPanel.open .open-it{display:none}#testPanel .bad{color:#ffb38f}`
document.head.append(css)
let played = 0
addEventListener('click', (e) => e.target.closest?.('#begin, #seasoned') && (played ||= Date.now()), true)
const box = document.createElement('div')
box.id = 'testPanel'
box.innerHTML = '<button class="open-it" aria-label="Open the test panel">TEST</button><div class="body"><div class="bad"></div><div class="now"></div></div><div class="row"><button class="copy">Copy</button><button class="hide">Hide</button></div>'
box.classList.toggle('open', store.get('open') === true)
const $ = (q) => box.querySelector(q), show = (on) => (box.classList.toggle('open', on), store.set('open', on), on && weigh(), tick())
$('.open-it').onclick = () => show(true)
$('.hide').onclick = () => show(false)
for (const k of ['pointerdown', 'pointerup', 'click', 'touchstart']) box.addEventListener(k, (e) => e.stopPropagation())
function text() {
  const g = game(), s = globalThis.__stream?.state?.(), n = gaps.length, worst = Math.max(0, ...gaps.map((q) => q[1])), over = gaps.filter((q) => q[1] > 50).length
  const span = n ? (gaps[n - 1][0] - gaps[0][0]) / 1000 : 0
  return [
    `${span ? (n / span).toFixed(0) : '-'} frames a second`,
    `worst in 10 s: ${worst.toFixed(0)} ms, ${over} over 50`,
    `the empty title screen: ${globalThis.romeRate ? globalThis.romeRate + ' frames a second' + (globalThis.romeRate < 40 ? ' (Low Power Mode, or the phone itself)' : '') : 'not measured'}`,
    `script in a frame: middle ${middle(scripts).toFixed(1)} ms, one in twenty over ${(scripts.length ? [...scripts].sort((a, b) => a - b)[Math.floor(scripts.length * 0.95)] : 0).toFixed(0)}`,
    g?.view ? `drawn at ${g.view.renderer.getPixelRatio().toFixed(2)} of ${devicePixelRatio}: ${g.view.renderer.domElement.width}x${g.view.renderer.domElement.height}, ${g.view.renderer.info.render.calls} draws, ${(g.view.renderer.info.render.triangles / 1e6).toFixed(2)} million triangles` : '',
    `starts ${lean.small ? 'SMALLER' : 'in full'}: ${lean.why}`,
    `at ${at(g?.p)}`,
    s ? `areas: ${s.areas.in || 0} in, ${s.made} made\nbuildings: ${s.halls.in || 0} in, ${s.fetched} files${s.fetchFailed ? ', ' + s.fetchFailed + ' FAILED' : ''}\nground+paving near him ${s.laidMB} MB, most ${s.laidPeakMB}` : 'loading by area: OFF',
    `scene ${arrays.toFixed(0)} MB, textures ${textures.toFixed(0)} MB`,
    `played ${((Date.now() - began) / 60000).toFixed(1)} min${lost ? `, graphics lost ${lost}x` : ''}`,
  ].join('\n')
}
const short = () => {
  const g = game(), q = globalThis.__stream?.state?.(), n = gaps.length, span = n ? (gaps[n - 1][0] - gaps[0][0]) / 1000 : 0
  return `${span ? (n / span).toFixed(0) : '-'} fps, worst ${Math.max(0, ...gaps.map((k) => k[1])).toFixed(0)} ms\n${at(g?.p)}\n${q ? `${q.areas.in || 0} areas, ${q.halls.in || 0} buildings\nground ${q.laidMB} MB${q.fetchFailed ? ', ' + q.fetchFailed + ' FAILED' : ''}` : 'by area: OFF'}\nscene ${arrays.toFixed(0)} + ${textures.toFixed(0)} MB`
}
function tick() {
  if (!box.classList.contains('open')) return
  const fresh = globalThis.romeNews?.length && (!played || Date.now() - played < 8000) ? '\nNew: ' + romeNews.join(' · ') : '' // (in full on the title, and in Copy)
  box.classList.toggle('news', !!fresh)
  $('.now').textContent = 'build ' + globalThis.rome?.build + '\n' + short() + fresh
  $('.bad').textContent = [restarts[0] && Date.now() - began < 180000 && before && !before.left ? restarts[0].text : '', errors.length ? errors.length + ' error(s): ' + errors.at(-1) : ''].filter(Boolean).join('\n')
}
setInterval(tick, 1000)
// Built before the tap: Safari lets a page copy only straight from it.
const os = navigator.userAgent.match(/OS (\d+[_\d]*) like Mac/)?.[1].replaceAll('_', '.')
const report = () => ['Rometerra test ' + globalThis.rome?.build + ' ' + location.search, ...(globalThis.romeNews || []).map((l) => 'new: ' + l), new Date().toISOString(), text(), 'screen ' + innerWidth + 'x' + innerHeight + ' @' + devicePixelRatio, os ? 'iOS ' + os : navigator.userAgent, ...restarts.map((r) => new Date(r.when).toISOString() + ' ' + r.text), slow.length ? 'Frames over 50 ms, the last ' + slow.length + ':' : 'No frame over 50 ms', ...slow, ...errors.slice(-6).map((e) => 'error: ' + e)].join('\n')
let ready = report()
setInterval(() => (ready = report()), 1000)
const say = (t) => { $('.copy').textContent = t; setTimeout(() => ($('.copy').textContent = 'Copy'), 2500) }
// Refused: the words in a box, already selected, for the phone's own Copy.
function byHand() {
  document.querySelector('#testText')?.remove()
  const w = document.createElement('div')
  w.id = 'testText'
  w.style.cssText = 'position:fixed;inset:0;z-index:9500;background:#1b1412f2;padding:calc(env(safe-area-inset-top) + 16px) 16px 24px;display:flex;flex-direction:column;gap:10px'
  w.innerHTML = '<textarea readonly style="flex:1;font:12px ui-monospace,Menlo,monospace;-webkit-user-select:text;user-select:text"></textarea><button style="min-height:48px;font:600 16px system-ui">Close</button>'
  const t = w.firstChild
  t.value = ready
  w.lastChild.onclick = () => w.remove()
  for (const k of ['pointerdown', 'pointerup', 'click', 'touchstart']) w.addEventListener(k, (e) => e.stopPropagation())
  document.body.append(w)
  t.focus()
  t.setSelectionRange(0, t.value.length)
}
$('.copy').onclick = () => {
  try { navigator.clipboard.writeText(ready).then(() => say('Copied'), byHand) } catch { byHand() }
}
document.body.append(box)
document.querySelector('#world')?.addEventListener('webglcontextlost', () => (lost++, mark()))
// ---- ?at=colosseum: start there (a place's id, the foot of a stair, or x,z), past the First Day as Skip tutorial does.
export function spotOf(name) {
  if (!name) return null
  const pair = name.match(/^(-?\d+),(-?\d+)$/), step = ['steps-' + name, 'steps-' + name + '-1', name].map((k) => stairs.find((o) => o.key === k)).find(Boolean)
  const site = Object.hasOwn(world.sites, name) && world.sites[name]
  if (pair || step) return world.nearest(pair ? { x: +pair[1], z: +pair[2] } : { x: step.segs[0].x, z: step.segs[0].z })
  if (!site) return null
  // Before it, on the way there from the Forum, not in its middle.
  const far = Math.hypot(site.x, site.z - 12) > (site.radius || 0) + 12, way = far ? world.route({ x: 0, z: 12 }, world.nearest(site)) : []
  return way.filter((q) => Math.hypot(q.x - site.x, q.z - site.z) > (site.radius || 3) + 5).at(-1) || world.nearest(site)
}
const asked = new URLSearchParams(location.search).get('at'), spot = spotOf(asked)
if (asked && !spot) errors.push('no place called ' + asked)
if (spot) {
  const wait = setInterval(() => {
    if (!game()?.view) return
    clearInterval(wait)
    Object.assign(game().p, { x: spot.x, z: spot.z })
  }, 50)
  let passed = false
  addEventListener('click', (e) => {
    const skip = document.querySelector('#seasoned')
    if (passed || !skip || !e.target.closest?.('#begin')) return
    passed = true
    e.preventDefault()
    e.stopImmediatePropagation()
    skip.click() // (it presses Begin itself)
  }, true)
  // &look=yaw,pitch,zoom: which way the camera looks there. After Begin, and again once the game has turned it for the place itself.
  const look = (new URLSearchParams(location.search).get('look') || '').split(',').map(Number)
  if (look.length === 3 && look.every(Number.isFinite)) addEventListener('click', (e) => e.target.closest?.('#begin') && [300, 1000].forEach((ms) => setTimeout(() => globalThis.__cam?.(...look), ms)))
}
globalThis.romePanel = { slow, text, report, restarts, errors, mark }
