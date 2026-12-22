// Only in the test build (build-test.js): a small panel for a phone, and a mark that tells us after a crash where it was.
// Tap ▾ to put it away. It reads the game and changes nothing in it.
import * as world from './world.js'
const KEY = 'panel', HOURS = (t) => new Date(t).toTimeString().slice(0, 8)
const store = { get: (k) => { try { return JSON.parse(localStorage.getItem(KEY + ':' + k)) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(KEY + ':' + k, JSON.stringify(v)) } catch {} } }
const game = () => globalThis.romeTest
const place = (p) => { try { return (world.district?.(p)?.name || world.district?.(p) || 'Rome') + '' } catch { return 'Rome' } }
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
const mark = (left = false) => store.set('mark', { began, now: Date.now(), at: at(game()?.p), away: document.hidden, left, lost, mb })
mark()
setInterval(mark, 4000)
addEventListener('pagehide', () => mark(true))
addEventListener('pageshow', () => mark())
document.addEventListener('visibilitychange', () => mark())

// ---- Frames
const gaps = []
let last = 0
const frame = (t) => {
  if (last && !document.hidden) gaps.push([t, t - last])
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
css.textContent = `#testPanel{position:fixed;left:8px;top:calc(env(safe-area-inset-top) + 132px);z-index:4000;font:11px/1.45 ui-monospace,Menlo,monospace;color:#f6ead0;background:#1b1412d9;border:1px solid #c9a35a66;border-radius:10px;max-width:228px;touch-action:manipulation;-webkit-user-select:none;user-select:none}
#testPanel button{font:600 12px system-ui;color:#ffe1ab;background:#3a2019;border:1px solid #c9a35a88;border-radius:8px;min-height:44px;min-width:44px;padding:0 12px}
#testPanel .body{display:none;padding:6px 10px 8px;white-space:pre-wrap}#testPanel.open .body{display:block}#testPanel .row{display:none;gap:6px;padding:0 8px 8px}#testPanel.open .row{display:flex}
#testPanel .open-it{display:block;border:0;background:none}#testPanel.open .open-it{display:none}#testPanel .bad{color:#ffb38f}`
document.head.append(css)
const box = document.createElement('div')
box.id = 'testPanel'
box.innerHTML = '<button class="open-it" aria-label="Open the test panel">TEST</button><div class="body"><div class="bad"></div><div class="now"></div><div style="margin-top:5px;opacity:.85">This is a test build. If something goes wrong, tell Tiro what happened, and the position shown.</div></div><div class="row"><button class="copy">Copy</button><button class="hide">Hide</button></div>'
box.classList.toggle('open', store.get('open') !== false)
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
    `at ${at(g?.p)}`,
    s ? `areas: ${s.areas.in || 0} in, ${s.made} made\nbuildings: ${s.halls.in || 0} in, ${s.fetched} files${s.fetchFailed ? ', ' + s.fetchFailed + ' FAILED' : ''}\nground+paving ${s.laidMB} MB` : 'loading by area: OFF',
    `scene ${arrays.toFixed(0)} MB, textures ${textures.toFixed(0)} MB`,
    `played ${((Date.now() - began) / 60000).toFixed(1)} min${lost ? `, graphics lost ${lost}x` : ''}`,
  ].join('\n')
}
function tick() {
  if (!box.classList.contains('open')) return
  $('.now').textContent = text()
  $('.bad').textContent = [restarts[0] && Date.now() - began < 180000 && before && !before.left ? restarts[0].text : '', errors.length ? errors.length + ' error(s): ' + errors.at(-1) : ''].filter(Boolean).join('\n')
}
setInterval(tick, 1000)
$('.copy').onclick = async () => {
  const all = ['Rometerra test ' + globalThis.rome?.build, new Date().toISOString(), text(), 'screen ' + innerWidth + 'x' + innerHeight + ' @' + devicePixelRatio, navigator.userAgent, ...restarts.map((r) => new Date(r.when).toISOString() + ' ' + r.text), ...errors.slice(-6).map((e) => 'error: ' + e)].join('\n')
  let ok = false
  try { await navigator.clipboard.writeText(all); ok = true } catch {
    const t = document.createElement('textarea')
    t.value = all
    box.append(t)
    t.select()
    try { ok = document.execCommand('copy') } catch {}
    t.remove()
  }
  $('.copy').textContent = ok ? 'Copied' : 'Could not copy'
  setTimeout(() => ($('.copy').textContent = 'Copy'), 1800)
}
document.body.append(box)
document.querySelector('#world')?.addEventListener('webglcontextlost', () => (lost++, mark()))
globalThis.romePanel = { text, restarts, errors, mark }
