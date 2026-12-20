// Mini-game guidance: the drawing half. Wraps a minigames-ui.js engine so that any
// canvas mini-game gets, with no change to its rules:
//  - a "how this works" card before its first play (and after "?"), the game paused under it;
//  - on that first play, a ghost hand showing HOW to play (a tap or a drag) on a neutral element, in
//    white: demo(st), by default guide.js neutralDemo (M2-W10: never the answer);
//  - on every play, the yellow pulse on nextHint(st) after IDLE_MS idle or two wrong moves.
// The pure half (seen cards, the trigger) is guide.js. Contract: docs/QUESTS.md "Mini-game guidance".
import { readGuide, markSeen, tracker, neutralDemo, IDLE_MS } from './guide.js'

const yellow = '#ffd400',
  chalk = '#f4ead2' // the demo's ring: white, so it never reads as the answer
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

// The card's picture: a hand tapping (rings under the fingertip) or dragging (an arrow).
function picture(kind) {
  const hand =
    '<path d="M30 58 L30 30 Q30 24 35 24 Q40 24 40 30 L40 44 L44 44 Q48 44 48 48 L48 50 L51 50 Q55 50 55 54 L55 70 Q55 84 42 84 L36 84 Q26 84 22 72 L17 60 Q15 54 21 53 Q25 53 27 57 Z" fill="#f4ead2" stroke="#101b22" stroke-width="2.5" stroke-linejoin="round"/>'
  const mark =
    kind === 'drag'
      ? '<path d="M14 18 Q40 2 70 16" fill="none" stroke="' + yellow + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="7 6"/><path d="M64 8 L72 17 L61 21" fill="none" stroke="' + yellow + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
      : '<circle cx="35" cy="22" r="9" fill="none" stroke="' + yellow + '" stroke-width="3.5"/><circle cx="35" cy="22" r="17" fill="none" stroke="' + yellow + '" stroke-width="2.5" opacity=".55"/>'
  return '<svg class="mgGuidePic" viewBox="0 0 84 88" width="60" height="63" aria-hidden="true">' + mark + hand + '</svg>'
}

// The ghost hand on the canvas: the fingertip at (x, y), pressing when p > 0.
function ghost(ctx, x, y, alpha, press = 0) {
  const s = 1 - 0.12 * press
  ctx.save()
  ctx.globalAlpha = alpha
  if (press > 0) {
    ctx.strokeStyle = chalk
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(x, y, 10 + 16 * press, 0, 7)
    ctx.stroke()
  }
  ctx.translate(x, y)
  ctx.scale(s, s)
  ctx.translate(-35 * 0.62, -24 * 0.62) // fingertip of the picture's hand
  ctx.scale(0.62, 0.62)
  ctx.fillStyle = '#f4ead2'
  ctx.strokeStyle = '#101b22'
  ctx.lineWidth = 3
  ctx.lineJoin = 'round'
  ctx.shadowColor = '#000000aa'
  ctx.shadowBlur = 8
  ctx.fill(new Path2D('M30 58 L30 30 Q30 24 35 24 Q40 24 40 30 L40 44 L44 44 Q48 44 48 48 L48 50 L51 50 Q55 50 55 54 L55 70 Q55 84 42 84 L36 84 Q26 84 22 72 L17 60 Q15 54 21 53 Q25 53 27 57 Z'))
  ctx.shadowBlur = 0
  ctx.stroke(new Path2D('M30 58 L30 30 Q30 24 35 24 Q40 24 40 30 L40 44 L44 44 Q48 44 48 48 L48 50 L51 50 Q55 50 55 54 L55 70 Q55 84 42 84 L36 84 Q26 84 22 72 L17 60 Q15 54 21 53 Q25 53 27 57 Z'))
  ctx.restore()
}
function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h)
}
// The yellow pulse round a region, or round a spot (a point in a field, the start of a drag).
function pulse(ctx, target, t, still, colour = yellow) {
  const k = still ? 0.5 : (Math.sin(t * 5) + 1) / 2
  ctx.save()
  ctx.strokeStyle = colour
  ctx.shadowColor = colour
  ctx.shadowBlur = 10 + 8 * k
  ctx.lineWidth = 3 + 1.5 * k
  if (target.pt) {
    const [x, y] = target.pt
    ctx.beginPath()
    ctx.arc(x, y, 16 + 5 * k, 0, 7)
    ctx.stroke()
    if (target.to) {
      const [x2, y2] = target.to
      ctx.setLineDash([6, 6])
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x2, y2)
      ctx.stroke()
      ctx.setLineDash([])
      const a = Math.atan2(y2 - y, x2 - x)
      ctx.beginPath()
      ctx.moveTo(x2 - 10 * Math.cos(a - 0.5), y2 - 10 * Math.sin(a - 0.5))
      ctx.lineTo(x2, y2)
      ctx.lineTo(x2 - 10 * Math.cos(a + 0.5), y2 - 10 * Math.sin(a + 0.5))
      ctx.stroke()
    }
  } else {
    const r = target.rect,
      g = 2 + 3 * k
    rrect(ctx, r.x - g + 2, r.y - g + 2, r.w + 2 * g - 4, r.h + 2 * g - 4, 10)
    ctx.stroke()
    ctx.fillStyle = colour === yellow ? '#ffd40018' : '#f4ead214'
    ctx.fill()
  }
  ctx.restore()
}

// guide(st, { mount, engine, help, nextHint, demo, wrongs, point, idleMs }) -> { engine, attach(), stop() }
//  engine: the game's minigames-ui.js engine (regions, draw, tick, down, move, up, key).
//  help(st) -> { key, title, lines, keys, picture } | null; nextHint(st) -> hint | null; wrongs(st) -> [st.last values].
//  demo(st) -> hint | null: the first-play ghost's neutral move (default: guide.js neutralDemo).
//  point(st, region, p, w, h) -> [x, y] canvas px for a hint's game-unit point in that region.
// Pass the returned engine to play(), then call attach() once play() has built the panel.
export function guide(st, { mount, engine: E, help, nextHint, demo = null, wrongs = () => [], point = () => null, idleMs } = {}) {
  const store = globalThis.localStorage
  const prefs = readGuide(store)
  if (prefs.off) return { engine: E, attach() {}, stop() {}, off: true }
  const clock = () => globalThis.performance?.now() || Date.now()
  const tr = tracker({ idleMs: idleMs ?? globalThis.__guideIdleMs ?? IDLE_MS, now: clock() })
  const touch = !!globalThis.matchMedia?.('(pointer: coarse)').matches
  const shown = {} // help keys whose card came up in this play
  let card = null, // the open card element
    ghostOn = false,
    ghostT0 = 0,
    canvas = null,
    attached = false

  const view = (st2, w, h, hint) => {
    if (!hint) return null
    const R = E.regions(st2, w, h) || [],
      rect = R.find((r) => r.id === hint.id)
    if (!rect) return null
    const pt = hint.at ? point(st2, rect, hint.at, w, h) : null,
      to = hint.to ? point(st2, rect, hint.to, w, h) : null,
      from = hint.from ? R.find((r) => r.id === hint.from) : null
    return { id: hint.id, kind: hint.kind, rect, pt, to, from }
  }
  function openCard(first) {
    const h = help(st)
    if (!h || !mount || card) return
    shown[h.key] = true
    card = document.createElement('div')
    card.className = 'mgGuide'
    card.setAttribute('role', 'dialog')
    card.setAttribute('aria-label', 'How to play: ' + h.title)
    card.innerHTML =
      '<div class="mgGuideCard">' + picture(h.picture) + '<h3>' + esc(h.title) + '</h3>' +
      h.lines.map((l) => '<p>' + esc(l) + '</p>').join('') +
      (!touch && h.keys ? '<p class="mgGuideKeys">Keys: ' + esc(h.keys) + '</p>' : '') +
      '<button class="mgGuideGo" type="button">' + (first ? 'Start' : 'Back to it') + '</button></div>'
    card.dataset.first = first ? '1' : ''
    mount.appendChild(card)
    card.addEventListener('pointerdown', (e) => e.stopPropagation())
    card.querySelector('.mgGuideGo').addEventListener('click', closeCard)
    publish()
  }
  function closeCard() {
    if (!card) return
    const first = card.dataset.first === '1'
    card.remove()
    card = null
    const h = help(st)
    if (h) markSeen(store, h.key)
    if (first) (ghostOn = true), (ghostT0 = clock())
    tr.activity(clock())
    publish()
  }
  // First time for this card (a game's second half has its own): show it.
  function check() {
    if (!attached || card || st.status !== 'play') return
    const h = help(st)
    if (h && !shown[h.key] && !readGuide(store).seen[h.key]) openCard(true)
  }
  const state = { card: false, ghost: false, hint: false, why: '', target: null, demo: null }
  const pub = (v) => v && { id: v.id, kind: v.kind, rect: v.rect, pt: v.pt, to: v.to }
  function publish(target, shown) {
    state.card = !!card
    if (target !== undefined) state.target = pub(target)
    if (shown !== undefined) state.demo = pub(shown)
    if (canvas) canvas.guide = state
  }
  // An input: note the activity, and whether the game called it wrong. A drag (move, only
  // sent while pressed) is activity too, so a long trace is never "idle".
  function act(f, isDown = true, busy = isDown) {
    return (...a) => {
      if (card) return
      const s = a[0]
      if (busy) tr.activity(clock())
      if (isDown) ghostOn = false
      const before = { misses: s.misses, score: s.score },
        prev = s.last
      s.last = ''
      try {
        return f?.(...a)
      } finally {
        const ev = s.last
        if (!ev) s.last = prev
        if (isDown) tr.result(ev, wrongs(s), before, { misses: s.misses, score: s.score })
      }
    }
  }
  const engine = {
    ...E,
    tick(s, dt) {
      check()
      if (card) return // paused under the card
      return E.tick(s, dt)
    },
    draw(ctx, s, w, h, opts) {
      E.draw(ctx, s, w, h, opts)
      if (card || s.status !== 'play') return publish(null)
      const now = opts.now ?? clock(),
        t = now / 1000,
        hint = nextHint(s),
        on = tr.update(hint, s.score, now)
      state.hint = on
      state.why = on ? tr.why : ''
      const v = view(s, w, h, hint)
      // The first-play ghost: a neutral move, never the answer (the answer is yellow, and only on `on`).
      let d = null
      if (ghostOn && !on) {
        const dh = demo ? demo(s) : neutralDemo(hint, (E.regions(s, w, h) || []).map((r) => r.id))
        d = dh && view(s, w, h, dh)
        if (d && dh.kind === 'drag' && !d.pt) {
          const r = d.rect
          d = { ...d, pt: [r.x + r.w * 0.3, r.y + r.h * 0.55], to: [r.x + r.w * 0.7, r.y + r.h * 0.55] }
        }
        // A tap in the same field as the answer's spot: tap the far side of the field, not the spot.
        if (d && dh.kind === 'tap' && v?.pt && d.id === v.id) {
          const r = d.rect
          let pt = [r.x + r.w - (v.pt[0] - r.x), r.y + r.h - (v.pt[1] - r.y)]
          if (Math.hypot(pt[0] - v.pt[0], pt[1] - v.pt[1]) < 60) pt = [r.x + ((v.pt[0] - r.x + r.w / 2) % r.w), pt[1]]
          d = { ...d, pt }
        }
      }
      state.ghost = ghostOn && !!d
      publish(v, d)
      if (!(v && on) && !d) return
      ctx.save()
      if (v && on) pulse(ctx, v, t, opts.still)
      else {
        pulse(ctx, d, t, opts.still, chalk)
        drawGhost(ctx, d, (now - ghostT0) / 1000, opts.still)
      }
      ctx.restore()
    },
    down: act(E.down),
    move: act(E.move, false, true),
    up: act(E.up, false),
    key(s, k, isDown, repeat) {
      if (card) {
        if (isDown && (k === 'enter' || k === ' ')) closeCard()
        return
      }
      return act(E.key, isDown && !repeat)(s, k, isDown, repeat)
    },
  }
  // The ghost: glide in, press, (drag), lift; again every 2.4 s until the first touch.
  function drawGhost(ctx, v, sec, still) {
    const centre = (r) => [r.x + r.w / 2, r.y + r.h / 2]
    const end = v.pt || centre(v.rect)
    if (still) return ghost(ctx, end[0], end[1], 0.95, 0.5)
    const cyc = 2.4,
      p = (sec % cyc) / cyc
    // A two-tap move (pick, then place) shows both taps.
    const stops = v.from ? [centre(v.from), end] : [end]
    const n = stops.length,
      seg = Math.min(n - 1, Math.floor(p * n)),
      q = p * n - seg,
      [x, y] = stops[seg],
      [sx, sy] = seg ? stops[seg - 1] : [x + 46, y + 70]
    const ease = (u) => 1 - (1 - u) ** 3
    if (v.kind === 'drag' && v.to) {
      // In, press at the start, drag to the end, lift.
      if (q < 0.3) return ghost(ctx, sx + (x - sx) * ease(q / 0.3), sy + (y - sy) * ease(q / 0.3), q / 0.3)
      if (q < 0.4) return ghost(ctx, x, y, 1, (q - 0.3) / 0.1)
      if (q < 0.85) {
        const u = ease((q - 0.4) / 0.45)
        return ghost(ctx, x + (v.to[0] - x) * u, y + (v.to[1] - y) * u, 1, 1)
      }
      return ghost(ctx, v.to[0], v.to[1], 1 - (q - 0.85) / 0.15)
    }
    if (q < 0.45) return ghost(ctx, sx + (x - sx) * ease(q / 0.45), sy + (y - sy) * ease(q / 0.45), Math.min(1, q / 0.2))
    if (q < 0.7) return ghost(ctx, x, y, 1, Math.sin(((q - 0.45) / 0.25) * Math.PI))
    return ghost(ctx, x, y, 1 - (q - 0.7) / 0.3)
  }
  function attach() {
    attached = true
    canvas = mount?.querySelector?.('.mgCanvas') || null
    mount?.classList?.add('mgGuided')
    const hud = mount?.querySelector?.('.mgHud')
    if (hud) {
      const b = document.createElement('button')
      b.type = 'button'
      b.className = 'mgHelpBtn'
      b.setAttribute('aria-label', 'How to play')
      b.textContent = '?'
      b.addEventListener('click', () => st.status === 'play' && openCard(false))
      hud.appendChild(b)
    }
    publish(null)
    check()
  }
  return { engine, attach, stop() {}, state, open: () => openCard(false), close: closeCard }
}
