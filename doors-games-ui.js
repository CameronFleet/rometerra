// M2 (W6): phone-first buttons for the Doors of Saturn fallback games (doors-games.js). The quest
// runner mounts it like any registered game with impl.ui: play(st, { mount, sound, onEnd }) → stop.
// W5's canvas games replace these at merge; nothing else depends on this file.
import { tick, input, stack, places, info } from './doors-games.js'

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const num = (n) => Number(n).toLocaleString('en-GB')
const unit = { 10000: 'ten thousands', 1000: 'thousands', 100: 'hundreds', 10: 'tens', 1: 'ones' }
let styled = false
function style() {
  if (styled) return
  styled = true
  const el = document.createElement('style')
  el.textContent = `
.dg{font-size:14px;line-height:1.3}
.dg .dgTop{display:flex;align-items:center;gap:8px;margin-bottom:6px;font-size:13px}
.dg .dgTop b{white-space:nowrap}
.dg .dgBar{flex:1;height:8px;border-radius:4px;background:#ffffff1f;overflow:hidden}
.dg .dgBar i{display:block;height:100%;background:#e9b44c;transition:width .2s linear}
.dg .dgBar i.low{background:#d4573b}
.dg .dgHelp{margin:0 0 8px;color:#c9d4d9;font-size:13px}
.dg .dgGrid{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.dg .dgGrid button{min-height:42px;border-radius:12px;border:1px solid #8a7a5a;background:#2a2620;color:#f4ead2;font:inherit;font-size:13px;padding:4px 8px;text-align:left;cursor:pointer}
.dg .dgGrid button.on{border-color:#e9b44c;background:#4a3a1e}
.dg kbd{display:none;opacity:.55;font-family:inherit;font-size:11px;font-weight:400;margin-left:6px}
.dg .dgNum{display:inline-block;min-width:1.4em;height:1.4em;line-height:1.4em;margin-right:4px;border-radius:50%;background:#e9b44c;color:#22180f;text-align:center;font-size:11px}
.dg .dgRead{min-height:3.9em;margin:6px 0;color:#e8dcc0;font-size:13px}
.dg .dgGo{width:100%;min-height:48px}
.dg .dgLine{display:flex;justify-content:space-between;gap:8px;margin:2px 0 6px;font-weight:600;color:#f1d48b}
.dg .dgLine small{color:#c9d4d9;font-weight:400}
.dg .dgStack{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;background:#1c1914;border:1px solid #5a4a30;border-radius:12px;padding:8px 6px 4px}
.dg .dgCol{display:flex;flex-direction:column;align-items:center;gap:2px}
.dg .dgPile{display:grid;grid-template-columns:repeat(3,12px);grid-auto-rows:8px;gap:2px;min-height:34px;align-content:end}
.dg .dgPile i{display:block;border-radius:2px;background:var(--c,#e3b448);box-shadow:inset 0 -2px 0 #0004}
.dg .dgCol small{font-size:10px;color:#a89c84;text-align:center}
.dg .dgCalls{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}
.dg .dgCalls button{min-height:50px;border-radius:12px;border:1px solid #8a7a5a;background:#2a2620;color:#f4ead2;font:inherit;font-size:16px;font-weight:700;cursor:pointer}
.dg .dgCalls button.bad{background:#7a2a1e}
.dg button.hint{border-color:#ffe3a6;box-shadow:0 0 0 3px #ffe3a688}
.dg .dgNote{min-height:2.6em;margin:8px 0 0;font-size:13px;color:#c9d4d9;text-align:center}
.dg .dgMiss{display:flex;gap:4px}
.dg .dgMiss i{display:block;width:10px;height:10px;border-radius:50%;background:#d4573b}
body.desk .dg kbd{display:inline}
`
  document.head.append(el)
}

export function play(st, { mount, sound, onEnd }) {
  style()
  const touch = matchMedia('(pointer: coarse)').matches
  const meta = info[st.id]
  mount.innerHTML = '<div class="dg" data-game="' + st.id + '"></div>'
  const root = mount.querySelector('.dg')
  let raf = 0,
    last = performance.now(),
    ended = false,
    painted = ''
  const colour = (l) => (/gold/i.test(l.item) ? '#e3b448' : /silver/i.test(l.item) ? '#c9ced6' : '#9a7650')
  function html() {
    if (st.id === 'hide') {
      const look = st.places[st.look]
      return (
        '<div class="dgGrid">' +
        st.places.map((p, i) => '<button data-dg="look" data-i="' + i + '" data-place="' + p.id + '"' + (i === st.look ? ' class="on"' : '') + '><b class="dgNum">' + (i + 1) + '</b> ' + esc(p.name) + '</button>').join('') +
        '</div><p class="dgRead">' + esc(look ? look.text : st.help || meta.goal) + '</p>' +
        '<button class="action primary dgGo" data-dg="hide"' + (look ? '' : ' disabled') + '>' + esc(look ? 'Hide it here' : 'Choose a place') + '</button>'
      )
    }
    const line = st.lines[st.cur] || st.lines.at(-1)
    const digits = stack(line.count)
    const note = st.status === 'won' ? st.tally : st.last === 'wrong' ? st.wrong : st.last === 'right' ? st.lines[st.cur - 1]?.call : st.barks[st.bark] || st.help
    return (
      '<div class="dgTop"><b>' + st.score + '/' + st.need + '</b><span class="dgMiss" aria-label="' + st.misses + ' wrong">' + '<i></i>'.repeat(st.misses) + '</span></div>' +
      '<div class="dgLine"><span>' + esc(line.item.split(',')[0]) + '</span><small>' + esc(line.bay) + '</small></div>' +
      '<div class="dgStack" style="--c:' + colour(line) + '">' +
      places.map((u, k) => '<div class="dgCol"><div class="dgPile">' + '<i></i>'.repeat(digits[k]) + '</div><small>' + digits[k] + ' ' + unit[u] + '</small></div>').join('') +
      '</div><div class="dgCalls">' +
      line.calls.map((n, i) => '<button data-dg="call" data-n="' + n + '"' + (st.misses >= 2 && n === line.count ? ' class="hint"' : '') + '>' + num(n) + (touch ? '' : ' <kbd>' + (i + 1) + '</kbd>') + '</button>').join('') +
      '</div><p class="dgNote">' + esc(note) + '</p>'
    )
  }
  function paint() {
    const h = html()
    if (h !== painted) root.innerHTML = painted = h
  }
  function act(kind, arg) {
    const before = st.score
    if (kind === 'look') input(st, 'look', Number(arg))
    else if (kind === 'hide') input(st, 'hide', st.look)
    else if (kind === 'call') input(st, 'call', Number(arg))
    if (st.score > before) sound?.([440 + 40 * st.score])
    else if (st.last === 'wrong') sound?.([180])
    paint()
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-dg]')
    if (!b || st.status !== 'play') return
    e.stopPropagation()
    act(b.dataset.dg, b.dataset.i ?? b.dataset.n)
  })
  function key(e) {
    if (!root.isConnected) return stop()
    if (e.type !== 'keydown' || e.metaKey || e.ctrlKey || e.altKey || st.status !== 'play') return
    const n = Number(e.key)
    if (st.id === 'hide') {
      if (n >= 1 && n <= st.places.length) act('look', n - 1)
      else if (e.key === 'Enter' && st.look >= 0) act('hide')
      else return
    } else if (n >= 1 && n <= 3) act('call', st.lines[st.cur]?.calls[n - 1])
    else return
    e.preventDefault()
    e.stopImmediatePropagation()
  }
  addEventListener('keydown', key, true)
  function frame(now) {
    if (!root.isConnected) return stop()
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    tick(st, dt)
    paint()
    if (st.status !== 'play' && !ended) {
      ended = true
      setTimeout(() => root.isConnected && onEnd(st.status, st), st.status === 'won' && st.id === 'inventory' ? 1800 : 700)
    }
    raf = requestAnimationFrame(frame)
  }
  function stop() {
    cancelAnimationFrame(raf)
    removeEventListener('keydown', key, true)
  }
  canvasless(mount, st)
  paint()
  raf = requestAnimationFrame(frame)
  return stop
}
// Tests and the dev page read the live state the way they read a canvas game's (.mgCanvas.mg).
function canvasless(mount, st) {
  mount.querySelector('.dg').mg = st
}
