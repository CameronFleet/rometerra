// Mini-game guidance: the drawing half. Wraps a minigames-ui.js engine so that any
// canvas mini-game gets, with no change to its rules:
//  - a "how this works" card before its first play (and after "?"), the game paused under it;
//  - on that first play, a guided first move: nextHint(st) in yellow with the hand on it and one line
//    saying why (why(st)); the game waits for it and takes nothing else, so it can't cost a life;
//  - on every play, the yellow pulse on nextHint(st) after IDLE_MS idle or two wrong moves.
// The pure half (seen cards, the trigger) is guide.js. Contract: docs/QUESTS.md "Mini-game guidance".
import { readGuide, markSeen, tracker, sameMove, onFirstMove, IDLE_MS } from './guide.js'

const yellow = '#ffd400'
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
    ctx.strokeStyle = yellow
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
function pulse(ctx, target, t, still) {
  const colour = yellow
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
    if (target.path) {
      // The whole stroke glows, start to finish.
      ctx.lineCap = ctx.lineJoin = 'round'
      ctx.lineWidth = 4 + 2 * k
      ctx.beginPath()
      target.path.forEach(([u, v], i) => (i ? ctx.lineTo(u, v) : ctx.moveTo(u, v)))
      ctx.stroke()
    } else if (target.to) {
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
    ctx.fillStyle = '#ffd40018'
    ctx.fill()
  }
  ctx.restore()
}

// Where along a polyline (px points) the fraction u falls.
function along(path, u) {
  const d = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]))
  let left = u * d.reduce((a, b) => a + b, 0)
  for (let i = 0; i < d.length; i++) {
    if (left <= d[i] && d[i]) return [path[i][0] + ((path[i + 1][0] - path[i][0]) * left) / d[i], path[i][1] + ((path[i + 1][1] - path[i][1]) * left) / d[i]]
    left -= d[i]
  }
  return path.at(-1)
}

// guide(st, { mount, engine, help, nextHint, why, wrongs, point, idleMs }) -> { engine, attach(), stop() }
//  engine: the game's minigames-ui.js engine (regions, draw, tick, down, move, up, key).
//  help(st) -> { key, title, lines, keys, picture } | null; nextHint(st) -> hint | null; wrongs(st) -> [st.last values].
//  firstHint(st) -> the guided first move, when it should differ from nextHint: { ..., any: [region ids] } rings
//  several regions, and a tap on any of them makes it.
//  why(st) -> one plain line: what the guided first move is and why it is right.
//  point(st, region, p, w, h) -> [x, y] canvas px for a hint's game-unit point in that region.
// Pass the returned engine to play(), then call attach() once play() has built the panel.
export function guide(st, { mount, engine: E, help, nextHint, firstHint = nextHint, why = () => '', wrongs = () => [], point = () => null, idleMs } = {}) {
  const store = globalThis.localStorage
  const prefs = readGuide(store)
  if (prefs.off) return { engine: E, attach() {}, stop() {}, off: true }
  const clock = () => globalThis.performance?.now() || Date.now()
  const tr = tracker({ idleMs: idleMs ?? globalThis.__guideIdleMs ?? IDLE_MS, now: clock() })
  const touch = !!globalThis.matchMedia?.('(pointer: coarse)').matches
  const shown = {} // help keys whose card came up in this play
  let card = null, // the open card element
    first = null, // the guided first move, while it is still to be made
    line = '', // and its one line of why
    over = false, // it has been made: the usual note comes back
    pressing = false,
    lead = 0,
    nudged = -1e9, // when a touch missed it (the ring jumps)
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
      from = hint.from ? R.find((r) => r.id === hint.from) : null,
      path = hint.path?.length > 1 ? hint.path.map((q) => point(st2, rect, q, w, h)) : null
    return { id: hint.id, kind: hint.kind, rect, pt, to, from, path }
  }
  // The guided first move begins (its card just closed) and ends (it has been made).
  function begin() {
    first = firstHint(st)
    if (!first) return
    line = why(st) || ''
    lead = Math.floor(Math.random() * 12) // which open choice the hand visits first
    if (!touch) line = line.replace(/\bTap\b/g, 'Click').replace(/\btap\b/g, 'click')
    over = pressing = false
    ghostT0 = clock()
    note()
  }
  function made() {
    first = null
    over = true
    pressing = false
    tr.activity(clock())
    note()
  }
  const note = () => mount?.querySelector?.('.mgNote')?.classList.toggle('first', !!first)
  const settle = () => first && !first.any && !sameMove(nextHint(st), first) && made()
  function openCard(fresh) {
    const h = help(st)
    if (!h || !mount || card) return
    shown[h.key] = true
    card = document.createElement('div')
    card.className = 'mgGuide'
    card.setAttribute('role', 'dialog')
    card.setAttribute('aria-label', 'How to play: ' + h.title)
    card.innerHTML =
      '<div class="mgGuideCard">' + picture(h.picture) + '<h3>' + esc(h.title) + '</h3>' +
      h.lines.map((l) => '<p>' + esc(touch ? l : l.replace(/\bTap\b/g, 'Click').replace(/\btap\b/g, 'click')) + '</p>').join('') +
      (!touch && h.keys ? '<p class="mgGuideKeys">Keys: ' + esc(h.keys) + '</p>' : '') +
      '<button class="mgGuideGo" type="button">' + (fresh ? 'Start' : 'Back to it') + '</button></div>'
    card.dataset.first = fresh ? '1' : ''
    mount.appendChild(card)
    card.addEventListener('pointerdown', (e) => e.stopPropagation())
    card.querySelector('.mgGuideGo').addEventListener('click', closeCard)
    publish()
  }
  function closeCard() {
    if (!card) return
    const fresh = card.dataset.first === '1'
    card.remove()
    card = null
    const h = help(st)
    if (h) markSeen(store, h.key)
    if (fresh) begin()
    tr.activity(clock())
    publish()
  }
  // First time for this card (a game's second half has its own): show it.
  function check() {
    if (!attached || card || st.status !== 'play') return
    const h = help(st)
    if (h && !shown[h.key] && !readGuide(store).seen[h.key]) openCard(true)
  }
  // For tests: canvas.guide = { card, first (the guided move is still to be made), ghost, line, hint, why, target }.
  const state = { card: false, first: false, ghost: false, line: '', hint: false, why: '', target: null }
  const pub = (v) => v && { id: v.id, kind: v.kind, rect: v.rect, pt: v.pt, to: v.to, path: v.path }
  function publish(target) {
    state.card = !!card
    if (target !== undefined) state.target = pub(target)
    state.first = !!first
    state.line = first ? line : ''
    if (canvas) canvas.guide = state
  }
  // An input: note the activity, and whether the game called it wrong. A drag (move, only
  // sent while pressed) is activity too, so a long trace is never "idle".
  function act(f, isDown = true, busy = isDown) {
    return (...a) => {
      if (card) return
      const s = a[0]
      if (busy) tr.activity(clock())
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
      if (card || first) return // paused under the card, and until the guided first move is made
      return E.tick(s, dt)
    },
    draw(ctx, s, w, h, opts) {
      E.draw(ctx, s, w, h, opts)
      if (card || s.status !== 'play') return publish(null)
      const now = opts.now ?? clock(),
        t = now / 1000,
        hint = nextHint(s)
      if (first) {
        const all = first.any?.map((id) => view(s, w, h, { ...first, id })).filter(Boolean)
        // The hand visits each open choice in turn, favouring none.
        const v = all ? all[Math.floor((now - ghostT0) / 2400 + lead) % all.length] : view(s, w, h, hint)
        state.hint = false
        state.ghost = !!v && !pressing
        publish(v)
        if (!v) return
        ctx.save()
        const jump = Math.max(0, 1 - (now - nudged) / 450)
        for (const q of all || [v]) pulse(ctx, q, t, opts.still && !jump)
        if (jump) pulse(ctx, v, 0, true)
        if (!pressing) drawGhost(ctx, v, (now - ghostT0) / 1000, opts.still)
        ctx.restore()
        return
      }
      const on = tr.update(hint, s.score, now)
      state.hint = on
      state.why = on ? tr.why : ''
      state.ghost = false
      const v = view(s, w, h, hint)
      publish(v)
      if (!(v && on)) return
      ctx.save()
      for (const q of hint.any?.map((id) => view(s, w, h, { ...hint, id })).filter(Boolean) || [v]) pulse(ctx, q, t, opts.still)
      ctx.restore()
    },
    // The note under the game: the first move's why, then the controls, then what the game says.
    hud(s) {
      const out = E.hud(s)
      if (first && line) return { ...out, note: line }
      return over && !out.note ? { ...out, note: E.info?.[s.id]?.[touch ? 'touch' : 'keys'] || '' } : out
    },
    down(s, r, x, y, w, h, ...rest) {
      if (first && !card) {
        const v = view(s, w, h, nextHint(s))
        const q = v?.rect
        // Regions may overlap (a page button on its card): inside the ring, it's the ringed one.
        if (!first.any && q && x >= q.x && y >= q.y && x <= q.x + q.w && y <= q.y + q.h) r = q
        if (!onFirstMove(first, r?.id, { x, y, at: v?.pt })) return void (nudged = clock())
        pressing = first.kind === 'drag'
        E.down(s, r, x, y, w, h, ...rest)
        return first.kind === 'drag' ? settle() : r.id === first.id || first.any?.includes(r.id) ? made() : undefined
      }
      if (!card) tr.tap(nextHint(s), clock())
      return act(E.down)(s, r, x, y, w, h, ...rest)
    },
    move(...a) {
      act(E.move, false, true)(...a)
      if (pressing) settle()
    },
    up(...a) {
      act(E.up, false)(...a)
      if (pressing) (pressing = false), (ghostT0 = clock())
    },
    key(s, k, isDown, repeat) {
      if (card) {
        if (isDown && (k === 'enter' || k === ' ')) closeCard()
        return
      }
      // The guided first move by keyboard: Enter makes it. Where no move is ever wrong (walking the
      // Forum), any key will do. A key let go always reaches the game.
      if (first && isDown) {
        if (repeat) return
        if (!wrongs(s).length || first.any) made()
        else {
          if ((k === 'enter' || k === ' ') && first.kind === 'tap' && canvas) {
            const w = canvas.cssW,
              h = parseFloat(canvas.style.height),
              v = view(s, w, h, firstHint(s))
            if (v) {
              const [x, y] = v.pt || [v.rect.x + v.rect.w / 2, v.rect.y + v.rect.h / 2]
              E.down(s, v.rect, x, y, w, h, -1)
              E.up?.(s, -1)
              made()
            }
          } else nudged = clock()
          return
        }
      }
      if (isDown && !repeat) tr.tap(nextHint(s), clock())
      return act(E.key, isDown && !repeat)(s, k, isDown, repeat)
    },
  }
  // The ghost: glide in, press, (drag), lift; again every 2.4 s until the move is made.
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
    if (v.kind === 'drag' && v.path) {
      // On to the gold ring, press, along the real stroke, lift.
      const u = still ? 0 : (sec % 3) / 3
      if (u < 0.2) return ghost(ctx, x + 46 * (1 - u / 0.2), y + 70 * (1 - u / 0.2), u / 0.2)
      if (u < 0.28) return ghost(ctx, x, y, 1, (u - 0.2) / 0.08)
      if (u < 0.88) return ghost(ctx, ...along(v.path, (u - 0.28) / 0.6), 1, 1)
      return ghost(ctx, ...v.path.at(-1), 1 - (u - 0.88) / 0.12)
    }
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
