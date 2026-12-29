// Round 13: draws a street mini-game into the context panel and feeds it
// pointer and keyboard input. The rules live in minigames.js.
import { tick, input, info, reading, balance, canBlock, N, W, PEN, weights } from './minigames.js'
import { minigames as registered } from '../game/registry.js' // M1: mini-games registered by later packages

const gold = '#e9b44c',
  ivory = '#f4ead2',
  dim = '#9fb0b8',
  red = '#d4573b',
  wood = '#8a5a35',
  ink = '#101b22'
const heights = { modius: 0.62, auctio: 0.66, cipher: 0.6, fur: 0.74, ignis: 0.62, tibia: 0.5, anseres: 1 / W, libra: 0.68 }
const notes = {
  good: 'Level measure',
  short: 'Short measure',
  spilt: 'Spilt!',
  bid: 'Bid noted',
  missed: 'Missed a bid',
  wrong: 'Not a bid',
  read: 'Read it',
  dodge: 'Too close: he’d dodge round it',
  empty: 'No carts left',
  cart: 'Cart in place',
  caught: 'Boxed in! He wriggles out under a stall…',
  hiss: 'Hiss',
  out: 'Out!',
  hit: 'In step',
  stray: 'Out of step',
  level: 'Level!',
}

// A region-based layout so taps, clicks and tests agree on where things are.
function regions(st, w, h) {
  const r = []
  if (st.id === 'auctio')
    for (let i = 0; i < 6; i++)
      r.push({ id: 'bidder ' + i, x: (i % 3) * (w / 3), y: Math.floor(i / 3) * (h / 2), w: w / 3, h: h / 2 })
  else if (st.id === 'cipher') {
    const bw = w / 3.4,
      y = h - 46
    r.push({ id: 'left', x: 6, y, w: bw, h: 40 })
    r.push({ id: 'read', x: w / 2 - bw / 2, y, w: bw, h: 40 })
    r.push({ id: 'right', x: w - bw - 6, y, w: bw, h: 40 })
  } else if (st.id === 'ignis') for (let i = 0; i < 3; i++) r.push({ id: 'fire ' + i, x: (i * w) / 3, y: 0, w: w / 3, h })
  else if (st.id === 'libra') {
    const bw = w / 6
    weights.forEach((_, i) => r.push({ id: 'weight ' + i, x: i * bw + 2, y: h - 50, w: bw - 4, h: 46 }))
  } else if (st.id === 'fur') {
    const cell = Math.floor(Math.min(w, h) / N),
      ox = (w - cell * N) / 2,
      oy = (h - cell * N) / 2
    r.push({ id: 'grid', x: ox, y: oy, w: cell * N, h: cell * N, cell })
  }
  return r
}

// `engine` (optional) lets another rules module reuse this panel, loop and
// input plumbing: { tick, info, height(st, w), cap, maxHeight, regions(st, w, h),
// draw(ctx, st, w, h, opts), end(st), hud(st) -> { score, note },
// down(st, region, x, y, w, h, pointerId), move(st, x, y, w, h), up(st, pointerId),
// key(st, key, isDown, repeat) }. Without it, the street events play as before.
export function play(st, { mount, sound = () => {}, onEnd, engine: E = null }) {
  if (!E && registered[st.id]) return playRegistered(st, registered[st.id], { mount, sound, onEnd }) // M1: registry.js games
  const still = () => document.body.classList.contains('still')
  const scale = () => ({ S: 0.9, L: 1.18 })[document.body.dataset.size] || 1
  const meta = (E ? E.info : info)[st.id]
  const touch = matchMedia('(pointer: coarse)').matches
  mount.innerHTML =
    '<div class="mgHud"><b class="mgScore"></b><span class="mgTimer"><i></i></span><b class="mgClock"></b></div>' +
    '<canvas class="mgCanvas" aria-label="' +
    meta.goal +
    '"></canvas><p class="mgNote" aria-live="polite">' +
    (touch ? meta.touch : meta.keys) +
    '</p>'
  const canvas = mount.querySelector('canvas'),
    ctx = canvas.getContext('2d')
  const $score = mount.querySelector('.mgScore'),
    $bar = mount.querySelector('.mgTimer i'),
    $clock = mount.querySelector('.mgClock'),
    $note = mount.querySelector('.mgNote')
  let w = 0,
    h = 0,
    raf = 0,
    last = performance.now(),
    seen = '',
    lastScore = 0,
    lastMiss = 0,
    ended = false,
    keyed = false,
    lastNote = ''
  canvas.mg = st
  // Closing the panel (×, Escape, walking off) ends the attempt.
  const gone = () => !canvas.isConnected || !!canvas.closest('[hidden]')
  function size() {
    const cw = Math.max(240, mount.clientWidth || 320)
    const zoom = document.body.classList.contains('desk')
      ? parseFloat(getComputedStyle(document.body).getPropertyValue('--ui')) || 1
      : 1
    const ratio = E ? E.height(st, cw) : heights[st.id]
    const ch = Math.round(Math.min(cw * ratio, (innerHeight * (E?.cap ?? 0.36)) / zoom, E?.maxHeight ?? 300))
    if (cw === w && ch === h) return
    w = cw
    h = ch
    const dpr = Math.min(2, devicePixelRatio || 1)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    canvas.style.height = h + 'px'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    canvas.regions = regions(st, w, h)
    canvas.cssW = w
  }
  const font = (px, bold = true) => (bold ? '600 ' : '') + Math.round(px * scale()) + 'px Cinzel, Georgia, serif'
  function hud() {
    if (E) {
      const timed = Number.isFinite(st.limit)
      $bar.parentNode.hidden = $clock.hidden = !timed
      if (timed) {
        const left = Math.max(0, st.time)
        $bar.style.width = (100 * left) / st.limit + '%'
        $bar.classList.toggle('low', left < 6)
        const clock = Math.ceil(left) + ' s'
        if ($clock.textContent !== clock) $clock.textContent = clock
      }
      const { score, note } = E.hud(st)
      if ($score.textContent !== score) $score.textContent = score
      if (note && note !== lastNote) $note.textContent = note
      lastNote = note || lastNote
      return
    }
    const left = Math.max(0, st.time)
    $bar.style.width = (100 * left) / st.limit + '%'
    $bar.classList.toggle('low', left < 6)
    const clock = Math.ceil(left) + ' s'
    if ($clock.textContent !== clock) $clock.textContent = clock
    const score =
      st.id === 'fur' ? 'Caught ' + st.score + '/' + st.need : st.id === 'anseres' ? 'Penned ' + st.score + '/' + st.need : st.score + '/' + st.need
    const text = score + (Number.isFinite(st.maxMisses) ? ' · slips ' + st.misses + '/' + st.maxMisses : '')
    if ($score.textContent !== text) $score.textContent = text
    let note = st.last && notes[st.last]
    if (st.id === 'ignis' && st.t > 5 && st.t < 11) note = 'A man of Crassus’s offers to buy the bakery cheap, as it burns'
    if (note && note !== lastNote) $note.textContent = note
    lastNote = note || lastNote
  }
  function feedback() {
    if (st.score > lastScore) sound([440 + 60 * st.score])
    if (st.misses > lastMiss) sound([140])
    lastScore = st.score
    lastMiss = st.misses
  }
  function frame(now) {
    if (gone()) return stop()
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    ;(E ? E.tick : tick)(st, dt)
    feedback()
    size()
    if (E) canvas.regions = E.regions(st, w, h)
    draw(ctx, st, w, h, { still: still(), font, keyed, now }, E)
    hud()
    if (st.status !== 'play' && !ended) {
      ended = true
      setTimeout(() => !gone() && onEnd(st.status, st), 650)
    }
    raf = requestAnimationFrame(frame)
  }
  // Input ------------------------------------------------------------
  const local = (e) => {
    const b = canvas.getBoundingClientRect()
    // Desktop panels use CSS zoom: map visual pixels back to canvas pixels.
    const k = b.width ? w / b.width : 1
    return [(e.clientX - b.left) * k, (e.clientY - b.top) * k]
  }
  const hitRegion = (x, y) => canvas.regions.find((r) => x >= r.x && y >= r.y && x <= r.x + r.w && y <= r.y + r.h)
  function down(e) {
    if (st.status !== 'play') return
    e.preventDefault()
    try {
      canvas.setPointerCapture(e.pointerId)
    } catch {}
    keyed = false
    const [x, y] = local(e)
    const r = hitRegion(x, y)
    if (E) return E.down(st, r, x, y, w, h, e.pointerId)
    switch (st.id) {
      case 'modius':
        return input(st, 'press')
      case 'tibia':
        return input(st, 'tap')
      case 'anseres':
        return input(st, 'target', (x / w) * W, y / h)
      case 'fur': {
        if (!r) return
        const gx = Math.floor((x - r.x) / r.cell),
          gy = Math.floor((y - r.y) / r.cell)
        // Forgiving taps: snap to an open gap next to the finger.
        let best = [gx, gy]
        if (!canBlock(st, gx, gy)) {
          const near = st.gaps
            .map((k) => [k % N, Math.floor(k / N)])
            .filter(([a, b]) => canBlock(st, a, b) && Math.hypot(a - (x - r.x) / r.cell + 0.5, b - (y - r.y) / r.cell + 0.5) < 1.6)
          if (near.length) best = near[0]
        }
        return input(st, 'block', ...best)
      }
    }
    if (!r) return
    const [kind, i] = r.id.split(' ')
    if (kind === 'bidder') input(st, 'tap', +i)
    else if (kind === 'fire') input(st, 'throw', +i)
    else if (kind === 'weight') input(st, 'cycle', +i)
    else input(st, kind)
  }
  function move(e) {
    if (E) return e.buttons && st.status === 'play' && E.move?.(st, ...local(e), w, h)
    if (st.id !== 'anseres' || !e.buttons) return
    const [x, y] = local(e)
    input(st, 'target', (x / w) * W, y / h)
  }
  function up(e) {
    if (E) return st.status === 'play' && E.up?.(st, e.pointerId)
    if (st.id === 'modius') input(st, 'release')
  }
  const dirs = { arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0], arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1] }
  const held = new Set()
  function key(e) {
    if (gone()) return stop()
    const k = e.key.toLowerCase()
    if (k === 'escape' || e.metaKey || e.ctrlKey || e.altKey) return
    if (e.target?.closest?.('input, textarea, [contenteditable]')) return // typing in chat
    // The game owns the keyboard while it runs: no walking off mid-task.
    e.stopImmediatePropagation()
    if (/^(arrow|tab$| $|enter$)/.test(k) || k.length === 1) e.preventDefault()
    if (st.status !== 'play') return
    const isDown = e.type === 'keydown'
    keyed = true
    if (E) return E.key?.(st, k, isDown, e.repeat)
    if (st.id === 'anseres' && dirs[k]) {
      isDown ? held.add(k) : held.delete(k)
      const v = [...held].reduce((a, j) => [a[0] + dirs[j][0], a[1] + dirs[j][1]], [0, 0])
      st.target = null
      return input(st, 'dir', v[0], v[1])
    }
    if (!isDown) {
      if (st.id === 'modius' && (k === ' ' || k === 'enter')) input(st, 'release')
      return
    }
    if (e.repeat) return
    const n = '123456'.indexOf(k),
      qwe = 'qweasd'.indexOf(k)
    switch (st.id) {
      case 'modius':
        if (k === ' ' || k === 'enter') input(st, 'press')
        break
      case 'tibia':
        if (k === ' ' || k === 'enter') input(st, 'tap')
        break
      case 'auctio':
        if (n >= 0 || qwe >= 0) input(st, 'tap', n >= 0 ? n : qwe)
        break
      case 'cipher':
        if (k === 'arrowleft' || k === 'a') input(st, 'left')
        else if (k === 'arrowright' || k === 'd') input(st, 'right')
        else if (k === 'enter' || k === ' ') input(st, 'read')
        break
      case 'fur':
        if (dirs[k]) input(st, 'move', ...dirs[k])
        else if (k === ' ' || k === 'enter') input(st, 'place')
        break
      case 'ignis': {
        const f = { 1: 0, 2: 1, 3: 2, arrowleft: 0, arrowdown: 1, arrowright: 2, a: 0, s: 1, d: 2 }[k]
        if (f != null) input(st, 'throw', f)
        break
      }
      case 'libra':
        if (n >= 0) input(st, 'cycle', n)
        break
    }
  }
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)
  canvas.addEventListener('contextmenu', (e) => e.preventDefault())
  addEventListener('keydown', key, true)
  addEventListener('keyup', key, true)
  function stop() {
    cancelAnimationFrame(raf)
    removeEventListener('keydown', key, true)
    removeEventListener('keyup', key, true)
  }
  size()
  raf = requestAnimationFrame(frame)
  return stop
}

// M1: a generic host for mini-games registered with registry.js (W4's games).
// The game supplies tick/input/draw and, optionally, pointer(st, kind, x, y, w, h)
// with kind 'down' | 'move' | 'up', key(st, key, down) and height (h ÷ w).
function playRegistered(st, g, { mount, sound, onEnd }) {
  const meta = g.info
  const touch = matchMedia('(pointer: coarse)').matches
  mount.innerHTML =
    '<div class="mgHud"><b class="mgScore"></b><span class="mgTimer"><i></i></span><b class="mgClock"></b></div>' +
    '<canvas class="mgCanvas" aria-label="' + meta.goal + '"></canvas><p class="mgNote" aria-live="polite">' +
    (touch ? meta.touch : meta.keys) + '</p>'
  const canvas = mount.querySelector('canvas'),
    ctx = canvas.getContext('2d')
  const $score = mount.querySelector('.mgScore'),
    $bar = mount.querySelector('.mgTimer i'),
    $clock = mount.querySelector('.mgClock')
  let w = 0,
    h = 0,
    raf = 0,
    last = performance.now(),
    ended = false,
    score = st.score
  canvas.mg = st
  const gone = () => !canvas.isConnected || !!canvas.closest('[hidden]')
  const scale = () => ({ S: 0.9, L: 1.18 })[document.body.dataset.size] || 1
  const font = (px, bold = true) => (bold ? '600 ' : '') + Math.round(px * scale()) + 'px Cinzel, Georgia, serif'
  function size() {
    const cw = Math.max(240, mount.clientWidth || 320)
    const ch = Math.round(Math.min(cw * (g.height || 0.66), innerHeight * 0.4, 320))
    if (cw === w && ch === h) return
    w = cw
    h = ch
    const dpr = Math.min(2, devicePixelRatio || 1)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    canvas.style.height = h + 'px'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  function frame(now) {
    if (gone()) return stop()
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    g.tick(st, dt)
    if (st.score > score) sound([440 + 60 * st.score])
    score = st.score
    size()
    ctx.clearRect(0, 0, w, h)
    g.draw?.(ctx, st, w, h, { still: document.body.classList.contains('still'), font, now })
    const left = Math.max(0, st.time ?? 0)
    if (st.limit) $bar.style.width = (100 * left) / st.limit + '%'
    $clock.textContent = st.limit ? Math.ceil(left) + ' s' : ''
    $score.textContent = (st.score ?? 0) + '/' + (st.need ?? '?')
    if (st.status !== 'play' && !ended) {
      ended = true
      setTimeout(() => !gone() && onEnd(st.status, st), 650)
    }
    raf = requestAnimationFrame(frame)
  }
  const local = (e) => {
    const b = canvas.getBoundingClientRect(),
      k = b.width ? w / b.width : 1
    return [(e.clientX - b.left) * k, (e.clientY - b.top) * k]
  }
  const pointer = (kind) => (e) => {
    if (st.status !== 'play' || !g.pointer) return
    if (kind === 'down') {
      e.preventDefault()
      try {
        canvas.setPointerCapture(e.pointerId)
      } catch {}
    }
    g.pointer(st, kind, ...local(e), w, h)
  }
  function key(e) {
    if (gone()) return stop()
    const k = e.key.toLowerCase()
    if (k === 'escape' || e.metaKey || e.ctrlKey || e.altKey || !g.key) return
    if (e.target?.closest?.('input, textarea, [contenteditable]')) return
    e.stopImmediatePropagation()
    e.preventDefault()
    if (st.status === 'play' && !e.repeat) g.key(st, k, e.type === 'keydown')
  }
  canvas.addEventListener('pointerdown', pointer('down'))
  canvas.addEventListener('pointermove', pointer('move'))
  canvas.addEventListener('pointerup', pointer('up'))
  addEventListener('keydown', key, true)
  addEventListener('keyup', key, true)
  function stop() {
    cancelAnimationFrame(raf)
    removeEventListener('keydown', key, true)
    removeEventListener('keyup', key, true)
  }
  size()
  raf = requestAnimationFrame(frame)
  return stop
}

// Drawing ------------------------------------------------------------
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h)
}
export function text(ctx, s, x, y, font, color = ivory, align = 'center') {
  ctx.font = font
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  ctx.fillText(s, x, y)
}
export function person(ctx, x, y, s, tunic, arm) {
  // arm: 'down' | 'bid' | 'wave' | 'scratch'
  ctx.lineCap = 'round'
  ctx.fillStyle = tunic
  rr(ctx, x - 9 * s, y - 4 * s, 18 * s, 26 * s, 6 * s)
  ctx.fill()
  ctx.fillStyle = '#c99a72'
  ctx.beginPath()
  ctx.arc(x, y - 12 * s, 8 * s, 0, 7)
  ctx.fill()
  ctx.strokeStyle = '#c99a72'
  ctx.lineWidth = 4 * s
  ctx.beginPath()
  ctx.moveTo(x - 9 * s, y)
  ctx.lineTo(x - 13 * s, y + 16 * s)
  ctx.moveTo(x + 9 * s, y)
  if (arm === 'bid') ctx.lineTo(x + 11 * s, y - 34 * s)
  else if (arm === 'wave') ctx.lineTo(x + 26 * s, y - 6 * s)
  else if (arm === 'scratch') ctx.quadraticCurveTo(x + 20 * s, y - 10 * s, x + 6 * s, y - 20 * s)
  else ctx.lineTo(x + 13 * s, y + 16 * s)
  ctx.stroke()
  if (arm === 'bid') {
    ctx.fillStyle = '#c99a72'
    ctx.beginPath()
    ctx.arc(x + 11 * s, y - 36 * s, 4 * s, 0, 7)
    ctx.fill()
  }
}
function goose(ctx, x, y, s, flip, t) {
  ctx.fillStyle = '#f7f4ea'
  ctx.beginPath()
  ctx.ellipse(x, y, 11 * s, 7 * s, 0, 0, 7)
  ctx.fill()
  ctx.strokeStyle = '#f7f4ea'
  ctx.lineWidth = 3.5 * s
  ctx.beginPath()
  ctx.moveTo(x + 7 * s * flip, y - 2 * s)
  ctx.lineTo(x + 11 * s * flip, y - 12 * s + Math.sin(t) * s)
  ctx.stroke()
  ctx.fillStyle = '#f39a2b'
  ctx.beginPath()
  ctx.moveTo(x + 12 * s * flip, y - 13 * s)
  ctx.lineTo(x + 18 * s * flip, y - 11 * s)
  ctx.lineTo(x + 12 * s * flip, y - 10 * s)
  ctx.fill()
}
function draw(ctx, st, w, h, { still, font, keyed, now }, E) {
  const t = still ? 0 : now / 1000
  ctx.clearRect(0, 0, w, h)
  rr(ctx, 0, 0, w, h, 14)
  ctx.fillStyle = '#1b2a33'
  ctx.fill()
  const fn = E ? E.draw : { modius: drawModius, auctio: drawAuctio, cipher: drawCipher, fur: drawFur, ignis: drawIgnis, tibia: drawTibia, anseres: drawAnseres, libra: drawLibra }[st.id]
  fn(ctx, st, w, h, { t, font, keyed, still, now })
  if (st.status !== 'play') {
    ctx.fillStyle = '#101b22b8'
    rr(ctx, 0, 0, w, h, 14)
    ctx.fill()
    const end = E?.end?.(st) || (st.status === 'won' ? 'Done!' : st.reason === 'time' ? 'Time’s up' : 'Not this time')
    text(ctx, end, w / 2, h / 2, font(24), st.status === 'won' ? gold : ivory)
  }
}
function drawModius(ctx, st, w, h, { t, font }) {
  const cx = w * 0.58,
    top = h * 0.2,
    bot = h * 0.9,
    tw = Math.min(w * 0.36, 150),
    bw = tw * 0.82
  // Sack and stream.
  ctx.fillStyle = '#b8935a'
  rr(ctx, cx - tw * 0.9, 6, tw * 0.55, h * 0.16, 10)
  ctx.fill()
  if (st.pouring) {
    ctx.fillStyle = '#f0c35a'
    const wob = Math.sin(t * 30) * 1.5
    ctx.fillRect(cx - tw * 0.4 + wob, h * 0.15, 6 + st.rate * 6, bot - h * 0.15 - (bot - top) * st.fill)
  }
  // The modius: a tapered wooden measure with iron bands.
  const at = (f) => bot - (bot - top) * f
  const side = (f) => bw / 2 + ((tw - bw) / 2) * f
  ctx.fillStyle = '#5b3b24'
  ctx.beginPath()
  ctx.moveTo(cx - side(0), bot)
  ctx.lineTo(cx - side(1), top)
  ctx.lineTo(cx + side(1), top)
  ctx.lineTo(cx + side(0), bot)
  ctx.fill()
  // Grain.
  ctx.fillStyle = '#e8b84e'
  ctx.beginPath()
  ctx.moveTo(cx - side(0) + 4, bot - 3)
  ctx.lineTo(cx - side(st.fill) + 4, at(st.fill))
  ctx.lineTo(cx + side(st.fill) - 4, at(st.fill))
  ctx.lineTo(cx + side(0) - 4, bot - 3)
  ctx.fill()
  // The band to stop in.
  ctx.fillStyle = '#e9b44c40'
  ctx.fillRect(cx - side(1) - 10, at(1), side(1) * 2 + 20, at(st.lo) - at(1))
  ctx.strokeStyle = gold
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(cx - side(st.lo) - 12, at(st.lo))
  ctx.lineTo(cx + side(st.lo) + 12, at(st.lo))
  ctx.stroke()
  ctx.strokeStyle = '#2c2c2c'
  ctx.lineWidth = 3
  for (const f of [0.1, 0.55]) {
    ctx.beginPath()
    ctx.moveTo(cx - side(f), at(f))
    ctx.lineTo(cx + side(f), at(f))
    ctx.stroke()
  }
  // Tally of measures.
  for (let i = 0; i < st.need; i++) {
    ctx.fillStyle = i < st.score ? gold : '#ffffff22'
    ctx.beginPath()
    ctx.arc(22, 24 + i * 26, 9, 0, 7)
    ctx.fill()
  }
  text(ctx, st.pouring ? 'Pouring…' : 'Hold to pour', w * 0.2, h * 0.82, font(13, false), dim)
}
function drawAuctio(ctx, st, w, h, { t, font, keyed }) {
  const cw = w / 3,
    ch = h / 2,
    s = Math.min(cw, ch) / 70
  st.bidders.forEach((b, i) => {
    const x = (i % 3) * cw + cw / 2,
      y = Math.floor(i / 3) * ch + ch * 0.62
    if (b.gesture) {
      ctx.fillStyle = '#ffffff0c'
      rr(ctx, x - cw / 2 + 4, y - ch * 0.6 + 2, cw - 8, ch - 6, 10)
      ctx.fill()
    }
    const sway = b.gesture === 'wave' ? Math.sin(t * 14) * 3 : 0
    ctx.save()
    ctx.translate(sway, 0)
    person(ctx, x, y, s, ['#7d3f2d', '#3f5f7d', '#6b6b3a', '#5a3f6b', '#2f6b5a', '#8a6a2f'][i], b.gesture || 'down')
    ctx.restore()
    if (keyed) text(ctx, 'QWEASD'[i], x - cw / 2 + 14, y - ch * 0.45, font(11, false), dim)
  })
  text(ctx, 'Up = bid', w - 40, 12, font(11, false), dim)
}
function drawCipher(ctx, st, w, h, { font }) {
  const word = st.words[Math.min(st.score, st.words.length - 1)]
  // Wax tablet.
  ctx.fillStyle = '#6b4a2b'
  rr(ctx, 10, 8, w - 20, h * 0.36, 10)
  ctx.fill()
  ctx.fillStyle = '#2e2a22'
  rr(ctx, 18, 14, w - 36, h * 0.36 - 12, 6)
  ctx.fill()
  text(ctx, word.coded.split('').join(' '), w / 2, 8 + h * 0.18, font(Math.min(26, (w / word.coded.length) * 0.75)), '#d9c79b')
  const shown = st.status === 'play' ? reading(st) : word.plain
  text(ctx, shown.split('').join(' '), w / 2, h * 0.52, font(Math.min(28, (w / shown.length) * 0.78)), gold)
  text(ctx, 'Wheel turned back ' + st.wheel + ' · word ' + Math.min(st.score + 1, st.need) + ' of ' + st.need, w / 2, h * 0.66, font(12, false), dim)
  for (const r of regions(st, w, h)) {
    rr(ctx, r.x, r.y, r.w, r.h, 10)
    ctx.fillStyle = r.id === 'read' ? '#e9b44c' : '#ffffff1a'
    ctx.fill()
    text(ctx, r.id === 'left' ? '◀' : r.id === 'right' ? '▶' : 'Read', r.x + r.w / 2, r.y + r.h / 2, font(15), r.id === 'read' ? ink : ivory)
  }
}
function drawFur(ctx, st, w, h, { keyed }) {
  const [g] = regions(st, w, h),
    c = g.cell
  for (let k = 0; k < N * N; k++) {
    const x = k % N,
      y = Math.floor(k / N),
      px = g.x + x * c,
      py = g.y + y * c
    const edge = x === 0 || y === 0 || x === N - 1 || y === N - 1
    ctx.fillStyle = edge ? '#4b5a62' : '#3a3226'
    ctx.fillRect(px + 0.5, py + 0.5, c - 1, c - 1)
    if (st.grid[k] === 1) {
      ctx.fillStyle = ['#a33b2a', '#c98a2b', '#2f6b5a'][(x + y) % 3]
      rr(ctx, px + 1, py + 1, c - 2, c - 2, 3)
      ctx.fill()
    } else if (st.grid[k] === 2) {
      ctx.fillStyle = wood
      rr(ctx, px + 2, py + 3, c - 4, c - 8, 3)
      ctx.fill()
      ctx.fillStyle = '#222'
      ctx.beginPath()
      ctx.arc(px + c * 0.3, py + c - 4, c * 0.14, 0, 7)
      ctx.arc(px + c * 0.7, py + c - 4, c * 0.14, 0, 7)
      ctx.fill()
    } else if (st.gaps.includes(k)) {
      ctx.strokeStyle = canBlock(st, x, y) ? gold : '#e9b44c55'
      ctx.setLineDash([3, 3])
      ctx.strokeRect(px + 2, py + 2, c - 4, c - 4)
      ctx.setLineDash([])
    }
  }
  const { x, y } = st.thief
  ctx.fillStyle = red
  ctx.beginPath()
  ctx.arc(g.x + (x + 0.5) * c, g.y + (y + 0.5) * c, c * 0.38, 0, 7)
  ctx.fill()
  ctx.fillStyle = '#ffd27a'
  ctx.beginPath()
  ctx.arc(g.x + (x + 0.72) * c, g.y + (y + 0.3) * c, c * 0.15, 0, 7)
  ctx.fill()
  if (keyed) {
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 2
    ctx.strokeRect(g.x + st.cursor.x * c + 1, g.y + st.cursor.y * c + 1, c - 2, c - 2)
  }
  ctx.fillStyle = ivory
  ctx.font = '600 12px Georgia, serif'
  ctx.textAlign = 'left'
  ctx.fillText('Carts ' + st.carts, 6, 14)
}
function drawIgnis(ctx, st, w, h, { t, font, still }) {
  const names = ['Awning', 'Beam', 'Door']
  st.heat.forEach((heat, i) => {
    const x = (i + 0.5) * (w / 3),
      base = h - 30
    ctx.fillStyle = '#3a2a20'
    rr(ctx, x - w / 7, 22, (w / 7) * 2, base - 22, 8)
    ctx.fill()
    // Danger line at the top.
    ctx.fillStyle = '#d4573b55'
    ctx.fillRect(x - w / 7, 22, (w / 7) * 2, 4)
    if (heat > 0) {
      const top = base - (base - 26) * Math.min(1, heat)
      for (let j = 0; j < 3; j++) {
        const f = still ? 0 : Math.sin(t * 9 + j * 2 + i) * 4
        ctx.fillStyle = ['#d4573b', '#f08a2b', '#ffd36a'][j]
        ctx.beginPath()
        ctx.moveTo(x - w / 8 + j * 6, base)
        ctx.quadraticCurveTo(x - w / 10 + f, (top + base) / 2, x + f / 2, top + j * 10)
        ctx.quadraticCurveTo(x + w / 10 - f, (top + base) / 2, x + w / 8 - j * 6, base)
        ctx.fill()
      }
    } else text(ctx, 'Out', x, base - 30, font(14), '#8fd0c0')
    text(ctx, (i + 1) + ' · ' + names[i], x, h - 14, font(12, false), ivory)
  })
  // Buckets ready.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < st.ready ? '#5aa9d6' : '#ffffff22'
    rr(ctx, 8 + i * 22, 4, 16, 14, 3)
    ctx.fill()
  }
}
function drawTibia(ctx, st, w, h, { font, still }) {
  const line = w * 0.18,
    speed = w * 0.45,
    mid = h * 0.5
  ctx.fillStyle = '#ffffff10'
  ctx.fillRect(0, mid - 22, w, 44)
  ctx.strokeStyle = gold
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(line, mid - 30)
  ctx.lineTo(line, mid + 30)
  ctx.stroke()
  for (const n of st.notes) {
    const x = line + (n.t - st.t) * speed
    if (x < -20 || x > w + 20) continue
    ctx.fillStyle = n.hit ? '#8fd0c0' : n.gone ? '#d4573b88' : ivory
    ctx.beginPath()
    ctx.arc(x, mid, n.hit && !still ? 9 : 12, 0, 7)
    ctx.fill()
  }
  text(ctx, 'Tap on the line · ' + st.notes.filter((n) => n.hit || n.gone).length + '/' + st.notes.length, w / 2, h - 14, font(12, false), dim)
  text(ctx, '♪ tibicines', line, 14, font(12, false), dim)
}
function drawAnseres(ctx, st, w, h, { t }) {
  const sx = w / W,
    s = Math.max(0.8, w / 360)
  ctx.fillStyle = '#4a5a2e'
  rr(ctx, 0, 0, w, h, 14)
  ctx.fill()
  // The pen.
  ctx.fillStyle = '#6b5a3a'
  ctx.fillRect(PEN.x * sx, 0, w - PEN.x * sx, PEN.y * h)
  ctx.strokeStyle = '#d9c79b'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(PEN.x * sx, 0)
  ctx.lineTo(PEN.x * sx, PEN.y * h * 0.25)
  ctx.moveTo(w, PEN.y * h)
  ctx.lineTo(PEN.x * sx + (w - PEN.x * sx) * 0.75, PEN.y * h)
  ctx.stroke()
  ctx.setLineDash([4, 5])
  ctx.strokeStyle = gold
  ctx.beginPath()
  ctx.moveTo(PEN.x * sx, PEN.y * h * 0.25)
  ctx.lineTo(PEN.x * sx, PEN.y * h)
  ctx.lineTo(PEN.x * sx + (w - PEN.x * sx) * 0.75, PEN.y * h)
  ctx.stroke()
  ctx.setLineDash([])
  for (const g of st.geese) goose(ctx, g.x * sx, g.y * h, s, g.vx < 0 ? -1 : 1, t * 6 + g.wander)
  person(ctx, st.herder.x * sx, st.herder.y * h - 8 * s, s * 0.8, '#a33b2a', 'down')
  if (st.target) {
    ctx.strokeStyle = '#ffffff55'
    ctx.beginPath()
    ctx.arc(st.target.x * sx, st.target.y * h, 8, 0, 7)
    ctx.stroke()
  }
}
function drawLibra(ctx, st, w, h, { font }) {
  const cx = w / 2,
    py = h * 0.18,
    d = balance(st),
    tilt = Math.max(-0.22, Math.min(0.22, d * 0.03)),
    arm = Math.min(w * 0.34, 150)
  ctx.strokeStyle = '#c9a46a'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(cx, py)
  ctx.lineTo(cx, h - 62)
  ctx.stroke()
  const lx = cx - arm * Math.cos(tilt),
    ly = py - arm * Math.sin(tilt),
    rx = cx + arm * Math.cos(tilt),
    ry = py + arm * Math.sin(tilt)
  ctx.beginPath()
  ctx.moveTo(lx, ly)
  ctx.lineTo(rx, ry)
  ctx.stroke()
  const pan = (x, y) => {
    ctx.strokeStyle = '#c9a46a88'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x - 30, y + 38)
    ctx.moveTo(x, y)
    ctx.lineTo(x + 30, y + 38)
    ctx.stroke()
    ctx.fillStyle = '#c9a46a'
    rr(ctx, x - 38, y + 38, 76, 7, 3)
    ctx.fill()
  }
  pan(lx, ly)
  pan(rx, ry)
  // Packet and weights sitting on each pan.
  ctx.fillStyle = '#9b7b4b'
  rr(ctx, lx - 22, ly + 16, 30, 22, 4)
  ctx.fill()
  text(ctx, st.target + '', lx - 7, ly + 27, font(13), ink)
  const stack = (x, y, side) => {
    let k = 0
    weights.forEach(([, v], i) => {
      if (st.pan[i] !== side) return
      ctx.fillStyle = '#7f8c8f'
      rr(ctx, x + (k % 3) * 14 - 4, y + 28 - Math.floor(k / 3) * 12, 13, 10, 2)
      ctx.fill()
      k++
    })
  }
  stack(lx + 10, ly, -1)
  stack(rx - 18, ry, 1)
  text(ctx, d === 0 ? 'Level' : d > 0 ? 'Weights heavier' : 'Packet heavier', cx, 12, font(12, false), d === 0 ? gold : dim)
  for (const r of regions(st, w, h)) {
    const i = +r.id.split(' ')[1],
      p = st.pan[i]
    rr(ctx, r.x, r.y, r.w, r.h, 8)
    ctx.fillStyle = !st.have[i] ? '#ffffff08' : p === 1 ? gold : p === -1 ? '#8fd0c0' : '#ffffff1a'
    ctx.fill()
    const c = p ? ink : st.have[i] ? ivory : '#ffffff40'
    text(ctx, weights[i][1] + '', r.x + r.w / 2, r.y + 15, font(15), c)
    text(ctx, st.have[i] ? (p === 1 ? 'right' : p === -1 ? 'packet' : weights[i][0]) : 'lost', r.x + r.w / 2, r.y + 34, font(9.5, false), c)
  }
}
