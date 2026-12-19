// M1 slice mini-games on canvas: layout (hit regions), drawing, and pointer
// and key input, plugged into minigames-ui.js's play() as an engine. The rules
// live in slice-games.js. Phone first: every tap target is at least 44 px and
// no text is drawn under 12 px.
import { play as panel, rr, text, person } from './minigames-ui.js'
import { tick, input, info, tally, lit, lampRadius, FW, PW, LAMP, pileCols } from './slice-games.js'

const gold = '#e9b44c',
  ivory = '#f4ead2',
  dim = '#9fb0b8',
  red = '#d4573b',
  mint = '#8fd0c0',
  ink = '#101b22',
  wood = '#8a5a35',
  card = '#24363f'
const T = 44 // smallest tap target

// Canvas height for each game, in CSS px (the panel caps it to the screen).
const tall = { salutatio: 372, copy: 0, posting: 0, count: 384, chickens: 372, rite: 330 }
function height(st, w) {
  if (st.id === 'copy') return (st.lines.length * T + 150) / w
  if (st.id === 'posting') return 1 / FW
  return tall[st.id] / w
}

// Text helpers ----------------------------------------------------------
function wrap(ctx, s, maxW, font) {
  ctx.font = font
  const out = []
  let line = ''
  for (const word of String(s).split(/\s+/)) {
    const next = line ? line + ' ' + word : word
    if (line && ctx.measureText(next).width > maxW) {
      out.push(line)
      line = word
    } else line = next
  }
  if (line) out.push(line)
  return out
}
function para(ctx, s, x, y, maxW, font, color = ivory, lh = 18, max = 9, align = 'left') {
  const lines = wrap(ctx, s, maxW, font).slice(0, max)
  lines.forEach((l, i) => text(ctx, l, x, y + i * lh, font, color, align))
  return lines.length * lh
}
function button(ctx, r, label, font, { on = false, primary = false, off = false } = {}) {
  rr(ctx, r.x, r.y, r.w, r.h, 10)
  ctx.fillStyle = off ? '#ffffff0a' : primary ? gold : on ? '#e9b44c55' : '#ffffff1a'
  ctx.fill()
  if (on && !primary) {
    ctx.strokeStyle = gold
    ctx.lineWidth = 2
    ctx.stroke()
  }
  text(ctx, label, r.x + r.w / 2, r.y + r.h / 2, font, off ? '#ffffff55' : primary ? ink : ivory)
}
const row = (ids, x, y, w, h, gap = 6) => {
  const bw = (w - gap * (ids.length - 1)) / ids.length
  return ids.map((id, i) => ({ id, x: x + i * (bw + gap), y, w: bw, h }))
}
const find = (regions, id) => regions.find((r) => r.id === id)

// Layouts: the same regions feed taps, keys, tests and drawing --------------
const layouts = {
  salutatio(st, w, h) {
    const r = []
    if (st.phase === 'self') {
      const top = 64,
        bh = Math.max(T, Math.min(56, (h - top - 10) / st.options.length - 8))
      st.options.forEach((_, k) => r.push({ id: 'option ' + k, x: 8, y: top + k * (bh + 8), w: w - 16, h: bh }))
      return r
    }
    const n = st.callers.length,
      cols = n <= 9 ? 3 : 4,
      rows = Math.ceil(n / cols),
      top = 54,
      bottom = h - 54,
      panelH = 70,
      ch = Math.max(T, (bottom - top - panelH - 8) / rows),
      cw = (w - 12) / cols
    st.callers.forEach((_, i) => r.push({ id: 'caller ' + i, x: 6 + (i % cols) * cw, y: top + Math.floor(i / cols) * ch, w: cw - 4, h: ch - 4 }))
    r.push({ id: 'hint', x: w - 78, y: top + rows * ch + 4, w: 72, h: T })
    r.push(...row(st.groups.map((g) => 'group ' + g.id), 6, h - 50, w - 12, 46))
    return r
  },
  copy(st, w, h) {
    const r = st.lines.map((_, i) => ({ id: 'line ' + i, x: 6, y: 4 + i * T, w: w - 12, h: T }))
    const y = 8 + st.lines.length * T,
      area = { x: 6, y, w: w - 12, h: h - y - 6 },
      k = Math.min((area.w - 28) / st.path.width, area.h * 0.58)
    r.push({ id: 'trace', ...area, k, ox: area.x + (area.w - st.path.width * k) / 2, oy: area.y + 16 + (area.h - 16 - k) / 2 })
    return r
  },
  posting(st, w, h) {
    const s = w / FW,
      bw = 58
    const r = st.boards.map((b, i) => ({ id: 'board ' + i, x: b.x * s - bw / 2, y: b.y * h - T / 2, w: bw, h: T }))
    r.push({ id: 'desk', x: Math.max(0, st.desk.x * s - 26), y: st.desk.y * h - T / 2, w: 56, h: T })
    r.push({ id: 'field', x: 0, y: 0, w, h, s })
    return r
  },
  count(st, w, h) {
    const r = []
    if (st.phase === 'pile') {
      const l = st.lines[st.open],
        n = l.items.length,
        cols = pileCols(n),
        rows = Math.ceil(n / cols),
        area = { x: 6, y: 34, w: w - 12, h: h - 34 - 58 },
        iw = Math.max(T, Math.min(68, area.w / cols - 4)),
        ih = Math.max(T, Math.min(60, area.h / rows - 4))
      l.items.forEach((it, j) => {
        const cx = area.x + (it.x / PW) * area.w,
          cy = area.y + it.y * area.h
        r.push({ id: 'item ' + j, x: cx - iw / 2, y: cy - ih / 2, w: iw, h: ih })
      })
      r.push({ id: 'pile', ...area })
      r.push(...row(['back', 'trim', 'hint', 'enter'], 6, h - 52, w - 12, 48))
      return r
    }
    const top = 30,
      rh = Math.max(T + 2, Math.min(50, (h - top - 40) / st.lines.length))
    st.lines.forEach((_, i) => r.push({ id: 'line ' + i, x: 6, y: top + i * rh, w: w - 12, h: rh - 2 }))
    return r
  },
  chickens(st, w, h) {
    if (st.phase === 'feed') return [{ id: 'yard', x: 0, y: 0, w, h }]
    const r = [],
      cardH = h - 22 - T - 22 - T - 10 - 48 - 14
    r.push({ id: 'card', x: 6, y: 4, w: w - 12, h: cardH })
    r.push({ id: 'prev', x: 10, y: 4 + cardH - T - 4, w: 56, h: T })
    r.push({ id: 'next', x: w - 66, y: 4 + cardH - T - 4, w: 56, h: T })
    let y = 4 + cardH + 22
    r.push(...row(st.suspects.map((s) => 'who ' + s.id), 6, y, w - 12, T, 4))
    y += T + 22
    r.push(...row(st.coops.map((c) => 'coop ' + c.id), 6, y, w - 12, T))
    y += T + 10
    r.push(...row(['hint', 'accuse'], 6, y, w - 12, 48))
    return r
  },
  rite(st, w, h) {
    return row(['act bean', 'act bronze', 'act words'], 8, h - 82, w - 16, 76, 8)
  },
}

// Drawing ---------------------------------------------------------------
const draws = {
  salutatio(ctx, st, w, h, { font }) {
    const R = layouts.salutatio(st, w, h)
    if (st.phase === 'self') {
      para(ctx, st.data.self.prompt, w / 2, 20, w - 24, font(15), gold, 20, 2, 'center')
      text(ctx, 'Choose where you stand, and why', w / 2, 46, font(12, false), dim)
      st.options.forEach((o, k) => {
        const r = find(R, 'option ' + k),
          g = st.groups.find((g) => g.id === o.group)
        rr(ctx, r.x, r.y, r.w, r.h, 10)
        ctx.fillStyle = '#ffffff14'
        ctx.fill()
        text(ctx, g ? g.label : o.group, r.x + 12, r.y + r.h / 2, font(14), gold, 'left')
        para(ctx, o.reason, r.x + 92, r.y + r.h / 2 - (wrap(ctx, o.reason, r.w - 100, font(13, false)).length - 1) * 8, r.w - 100, font(13, false), ivory, 16, 2)
      })
      return
    }
    para(ctx, st.data.rule, w / 2, 14, w - 20, font(12, false), '#d9c79b', 15, 3, 'center')
    st.callers.forEach((c, i) => {
      const r = find(R, 'caller ' + i),
        sel = i === st.sel
      rr(ctx, r.x, r.y, r.w, r.h, 10)
      ctx.fillStyle = c.placed ? '#ffffff08' : sel ? '#e9b44c30' : card
      ctx.fill()
      if (sel) {
        ctx.strokeStyle = gold
        ctx.lineWidth = 2
        ctx.stroke()
      }
      ctx.globalAlpha = c.placed ? 0.4 : 1
      caller(ctx, r.x + 22, r.y + r.h * 0.56, Math.min(1, r.h / 62), c.look || {})
      text(ctx, c.name, r.x + 42, r.y + r.h * 0.4, font(13), ivory, 'left')
      ctx.globalAlpha = 1
      if (c.placed) text(ctx, st.groups.find((g) => g.id === c.placed).label, r.x + 42, r.y + r.h * 0.72, font(12, false), mint, 'left')
    })
    // The card being inspected: its clues, or the doorman's last word.
    const c = st.callers[st.sel],
      hint = find(R, 'hint'),
      y = hint.y
    if (c) {
      text(ctx, c.name + ':', 10, y + 10, font(13), gold, 'left')
      para(ctx, c.clues.join(' · '), 10, y + 28, w - 100, font(13, false), ivory, 16, 2)
    }
    if (st.reply && st.last === 'wrong') para(ctx, '“' + st.reply + '”', 10, y + 58, w - 20, font(12, false), '#f0a08c', 15, 1)
    button(ctx, hint, 'Hint ' + st.hints, font(13), { off: !st.hints })
    for (const g of st.groups) button(ctx, find(R, 'group ' + g.id), g.label, font(14), { off: !c })
  },
  copy(ctx, st, w, h, { font, t, still }) {
    const R = layouts.copy(st, w, h)
    st.lines.forEach((line, i) => {
      const r = find(R, 'line ' + i),
        odd = i === st.odd,
        done = i < st.score
      rr(ctx, r.x, r.y + 2, r.w, r.h - 4, 8)
      ctx.fillStyle = i === st.line && st.status === 'play' ? '#e9b44c22' : '#ffffff0a'
      ctx.fill()
      ctx.save()
      // The other hand: a sloping, rounder script in browner ink.
      if (odd) {
        ctx.translate(r.x + 40, r.y + r.h / 2)
        ctx.transform(1, 0, -0.28, 1, 0, 0)
        text(ctx, line.split('').join(' '), 0, 0, 'italic 600 ' + font(17).match(/(\d+)px/)[1] + 'px Georgia, serif', '#d8b98a', 'left')
      } else text(ctx, line, r.x + 40, r.y + r.h / 2, font(17), '#e6dcc2', 'left')
      ctx.restore()
      text(ctx, done ? '✓' : i === st.line ? '▸' : '', r.x + 18, r.y + r.h / 2, font(16), done ? mint : gold)
      if (odd && st.noticed) {
        text(ctx, 'another hand', r.x + r.w - 8, r.y + r.h / 2, font(12, false), '#f0a08c', 'right')
        ctx.strokeStyle = '#f0a08c'
        ctx.lineWidth = 1.5
        rr(ctx, r.x + 1, r.y + 3, r.w - 2, r.h - 6, 8)
        ctx.stroke()
      }
    })
    const a = find(R, 'trace'),
      warm = Math.max(0, st.warm / st.cool)
    // Wax: warm amber cooling to grey.
    const mix = (c1, c2, f) => c1.map((v, i) => Math.round(v + (c2[i] - v) * f))
    const [r0, g0, b0] = mix([70, 64, 56], [122, 86, 40], warm)
    ctx.fillStyle = '#4a3220'
    rr(ctx, a.x, a.y, a.w, a.h, 12)
    ctx.fill()
    ctx.fillStyle = `rgb(${r0},${g0},${b0})`
    rr(ctx, a.x + 6, a.y + 6, a.w - 12, a.h - 12, 8)
    ctx.fill()
    ctx.fillStyle = '#00000040'
    ctx.fillRect(a.x + 14, a.y + 10, a.w - 28, 6)
    ctx.fillStyle = warm > 0.3 ? '#f0c35a' : red
    ctx.fillRect(a.x + 14, a.y + 10, (a.w - 28) * warm, 6)
    text(ctx, warm > 0.3 ? 'Wax warm' : 'Setting…', a.x + a.w - 14, a.y + 26, font(12, false), warm > 0.3 ? '#f4e2b8' : '#ffd0c4', 'right')
    const P = (p) => [a.ox + p.x * a.k, a.oy + p.y * a.k]
    const pts = st.path.pts
    const stroke = (from, to, color, width) => {
      ctx.strokeStyle = color
      ctx.lineWidth = width
      ctx.lineCap = ctx.lineJoin = 'round'
      ctx.beginPath()
      for (let j = from; j < to; j++) {
        const [x, y] = P(pts[j])
        pts[j].start || j === from ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
    stroke(0, pts.length, '#ffffff38', Math.max(6, a.k * 0.16))
    stroke(0, st.at, '#2a1a0c', Math.max(4, a.k * 0.1))
    if (st.at < pts.length && st.status === 'play') {
      const [x, y] = P(pts[st.at]),
        pulse = still ? 0 : Math.sin(t * 6) * 3
      ctx.strokeStyle = gold
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(x, y, Math.max(10, a.k * st.tol * 0.6) + pulse, 0, 7)
      ctx.stroke()
    }
  },
  posting(ctx, st, w, h, { font, t, still }) {
    const R = layouts.posting(st, w, h),
      s = w / FW,
      P = (p) => [p.x * s, p.y * h]
    ctx.fillStyle = '#5e574b'
    rr(ctx, 0, 0, w, h, 14)
    ctx.fill()
    ctx.strokeStyle = '#ffffff10'
    ctx.lineWidth = 1
    for (let x = 0; x < w; x += 24) (ctx.beginPath(), ctx.moveTo(x, 0), ctx.lineTo(x, h), ctx.stroke())
    for (let y = 0; y < h; y += 24) (ctx.beginPath(), ctx.moveTo(0, y), ctx.lineTo(w, y), ctx.stroke())
    for (const c of st.crowds) {
      const [x, y] = P(c)
      ctx.fillStyle = '#2b2620aa'
      ctx.beginPath()
      ctx.arc(x, y, c.r * s, 0, 7)
      ctx.fill()
      for (let k = 0; k < 14; k++) {
        const a = k * 2.4,
          d = (0.25 + ((k * 37) % 10) / 14) * c.r * s
        ctx.fillStyle = ['#a07858', '#7d6a55', '#b58f6a'][k % 3]
        ctx.beginPath()
        ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 3.5, 0, 7)
        ctx.fill()
      }
    }
    const desk = find(R, 'desk')
    ctx.fillStyle = wood
    rr(ctx, desk.x + 6, desk.y + 10, desk.w - 12, desk.h - 18, 4)
    ctx.fill()
    for (let k = 0; k < Math.min(4, st.copies - st.hand); k++) {
      ctx.fillStyle = '#efe6cf'
      ctx.fillRect(desk.x + 12 + k * 3, desk.y + 6 - k * 2, 22, 12)
    }
    text(ctx, 'Desk', desk.x + desk.w / 2, desk.y + desk.h + 8, font(12, false), ivory)
    st.boards.forEach((b, i) => {
      const r = find(R, 'board ' + i),
        shake = b.tear > 0 && !still ? Math.sin(t * 40) * 1.5 : 0
      ctx.fillStyle = '#3a2a1c'
      rr(ctx, r.x + 6, r.y + 4, r.w - 12, r.h - 8, 4)
      ctx.fill()
      ctx.fillStyle = b.up ? '#f4efe0' : '#ffffff18'
      rr(ctx, r.x + 11 + shake, r.y + 8, r.w - 22, r.h - 16, 2)
      ctx.fill()
      if (b.up) {
        ctx.fillStyle = '#5b4a35'
        for (let k = 0; k < 3; k++) ctx.fillRect(r.x + 16 + shake, r.y + 13 + k * 6, r.w - 32 - (k === 2 ? 10 : 0), 2)
      }
      if (b.tear > 0) {
        ctx.fillStyle = red
        ctx.fillRect(r.x + 6, r.y + r.h - 4, (r.w - 12) * b.tear, 4)
      }
      text(ctx, b.name, r.x + r.w / 2, r.y + r.h + 8, font(12, false), b.up ? ivory : dim)
    })
    for (const k of st.toughs) {
      if (k.state === 'off') continue
      const [x, y] = P(k)
      person(ctx, x, y - 4, 0.62, '#7a2418', k.state === 'tear' ? 'bid' : 'down')
    }
    const [lx, ly] = P(st.lucius)
    if (st.goal && !st.goal.dir) {
      const [gx, gy] = P(st.goal)
      ctx.setLineDash([4, 5])
      ctx.strokeStyle = '#e9b44c88'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(lx, ly)
      ctx.lineTo(gx, gy)
      ctx.stroke()
      ctx.setLineDash([])
    }
    ctx.strokeStyle = '#e9b44c55'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(lx, ly, st.guard * s, 0, 7)
    ctx.stroke()
    person(ctx, lx, ly - 4, 0.66, '#c9902c', 'down')
    rr(ctx, lx + 8, ly - 26, 20, 16, 4)
    ctx.fillStyle = st.hand ? '#f4efe0' : red
    ctx.fill()
    text(ctx, st.hand + '', lx + 18, ly - 18, font(12), ink)
  },
  count(ctx, st, w, h, { font, t, still }) {
    const R = layouts.count(st, w, h)
    if (st.phase !== 'pile') {
      text(ctx, 'Ledger', 12, 15, font(13), gold, 'left')
      text(ctx, 'Book', w - 96, 15, font(13), gold, 'right')
      text(ctx, 'Count', w - 16, 15, font(13), gold, 'right')
      st.lines.forEach((l, i) => {
        const r = find(R, 'line ' + i),
          off = l.entered != null && l.entered !== l.ledger
        rr(ctx, r.x, r.y, r.w, r.h, 8)
        ctx.fillStyle = off && st.phase === 'check' ? '#d4573b30' : l.entered != null ? '#ffffff0c' : '#ffffff18'
        ctx.fill()
        text(ctx, l.label, r.x + 10, r.y + r.h / 2, font(14, false), ivory, 'left')
        text(ctx, l.ledger + '', w - 96, r.y + r.h / 2, font(15), '#d9c79b', 'right')
        text(ctx, l.entered == null ? '–' : l.entered + '', w - 16, r.y + r.h / 2, font(15), off ? '#ff9b85' : l.entered == null ? dim : mint, 'right')
      })
      const tip = st.phase === 'check' ? (st.need > 1 ? 'Tap each line that is short (' + st.score + '/' + st.need + ')' : 'Tap the line that is short') : 'Tap a line to count it'
      text(ctx, tip, w / 2, h - 16, font(13, false), st.phase === 'check' ? gold : dim)
      return
    }
    const l = st.lines[st.open],
      area = find(R, 'pile')
    text(ctx, l.label, 12, 16, font(14), gold, 'left')
    text(ctx, 'book ' + l.ledger + ' · counted ' + tally(st), w - 12, 16, font(13, false), ivory, 'right')
    ctx.fillStyle = '#2a2219'
    rr(ctx, area.x, area.y, area.w, area.h, 10)
    ctx.fill()
    l.items.forEach((it, j) => {
      const r = find(R, 'item ' + j),
        cx = r.x + r.w / 2,
        cy = r.y + r.h / 2
      stack(ctx, l.kind, cx, cy, Math.min(r.w, r.h) / 52, j)
      if (it.on) {
        ctx.strokeStyle = mint
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.moveTo(cx - 8, cy)
        ctx.lineTo(cx - 2, cy + 7)
        ctx.lineTo(cx + 10, cy - 8)
        ctx.stroke()
      }
    })
    // Lamplight: a cheap radial mask over the pile.
    const lx = area.x + (LAMP.x / PW) * area.w,
      ly = area.y + LAMP.y * area.h,
      rad = Math.max(1, lampRadius(st) * (area.w / PW)),
      flick = still ? 0 : Math.sin(t * 13) * 3 + Math.sin(t * 7.3) * 2
    ctx.save()
    rr(ctx, area.x, area.y, area.w, area.h, 10)
    ctx.clip()
    const g = ctx.createRadialGradient(lx, ly, rad * 0.55, lx, ly, rad + flick + 1)
    g.addColorStop(0, '#00000000')
    g.addColorStop(1, '#050302f4')
    ctx.fillStyle = st.dark > 0 ? '#050302f8' : g
    ctx.fillRect(area.x, area.y, area.w, area.h)
    if (st.glow >= 0 && st.glowT > 0) {
      const r = find(R, 'item ' + st.glow)
      ctx.strokeStyle = gold
      ctx.lineWidth = 3
      rr(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 8)
      ctx.stroke()
    }
    ctx.restore()
    // The lamp itself.
    ctx.fillStyle = '#b07a3a'
    ctx.beginPath()
    ctx.ellipse(lx, area.y + 10, 16, 6, 0, 0, 7)
    ctx.fill()
    if (st.dark <= 0) {
      ctx.fillStyle = st.light > 0.4 ? '#ffd36a' : '#f08a2b'
      ctx.beginPath()
      ctx.ellipse(lx + 12, area.y + 4 - 6 * st.light, 3 + 2 * st.light, 4 + 8 * st.light, 0, 0, 7)
      ctx.fill()
    } else text(ctx, 'Relighting…', area.x + area.w / 2, area.y + area.h / 2, font(15), ivory)
    for (const id of ['back', 'trim', 'hint', 'enter']) {
      const r = find(R, id)
      const label = { back: 'Back', trim: 'Trim', hint: 'Hint ' + st.hints, enter: 'Enter ' + tally(st) }[id]
      button(ctx, r, label, font(14), { primary: id === 'enter', on: id === 'trim' && st.light < 0.45, off: (id === 'hint' && !st.hints) || (id === 'trim' && st.dark > 0) })
    }
  },
  chickens(ctx, st, w, h, { font, t, still }) {
    const R = layouts.chickens(st, w, h)
    if (st.phase === 'feed') return drawYard(ctx, st, w, h, { font, t, still })
    const c = find(R, 'card'),
      e = st.evidence[st.page]
    rr(ctx, c.x, c.y, c.w, c.h, 10)
    ctx.fillStyle = '#e8dcbc'
    ctx.fill()
    text(ctx, e.who || 'What you see', c.x + 12, c.y + 16, font(13), '#6b3a1c', 'left')
    para(ctx, e.text, c.x + 12, c.y + 38, c.w - 24, '15px Georgia, serif', '#2a1a0c', 19, 5)
    for (const id of ['prev', 'next']) {
      const r = find(R, id)
      rr(ctx, r.x, r.y, r.w, r.h, 10)
      ctx.fillStyle = '#6b3a1c'
      ctx.fill()
      text(ctx, id === 'prev' ? '◀' : '▶', r.x + r.w / 2, r.y + r.h / 2, font(15), '#f4ead2')
    }
    text(ctx, st.page + 1 + ' / ' + st.evidence.length, c.x + c.w / 2, c.y + c.h - 26, font(13), '#6b3a1c')
    const first = find(R, 'who ' + st.suspects[0].id),
      coop = find(R, 'coop ' + st.coops[0].id)
    text(ctx, 'Who fed them in the night?', 10, first.y - 11, font(13), gold, 'left')
    for (const s of st.suspects) button(ctx, find(R, 'who ' + s.id), s.name, font(13, false), { on: st.who === s.id })
    text(ctx, 'Which coop still counts?', 10, coop.y - 11, font(13), gold, 'left')
    const colours = { white: '#f7f4ea', speckled: '#b89a74', black: '#2a2a2a' }
    for (const k of st.coops) {
      const r = find(R, 'coop ' + k.id)
      button(ctx, r, k.label || 'Coop ' + k.name, font(14), { on: st.coop === k.id })
      ctx.fillStyle = colours[k.birds] || ivory
      ctx.beginPath()
      ctx.arc(r.x + 14, r.y + r.h / 2, 6, 0, 7)
      ctx.fill()
    }
    button(ctx, find(R, 'hint'), 'Hint ' + (st.hints - st.used), font(14), { off: st.used >= st.hints })
    button(ctx, find(R, 'accuse'), 'Name them', font(14), { primary: !!(st.who && st.coop), off: !(st.who && st.coop) })
  },
  rite(ctx, st, w, h, { font, still }) {
    const R = layouts.rite(st, w, h),
      now = st.t * 1000,
      line = 74,
      speed = (w - line) / 2600,
      lanes = ['bean', 'bronze', 'words'],
      top = 42,
      lh = (h - 82 - top - 14) / 3
    const upcoming = st.core.upcoming(now, 2600)
    const round = upcoming[0]?.round ?? st.rounds - 1
    text(ctx, 'Round ' + Math.min(st.rounds, round + 1) + ' of ' + st.rounds, 12, 14, font(13), gold, 'left')
    const say = upcoming.find((b) => b.action === 'words') ? st.data.words[0] : st.data.words[1]
    para(ctx, say, w - 12, 14, w - 150, 'italic 13px Georgia, serif', '#d9c79b', 15, 2, 'right')
    lanes.forEach((a, i) => {
      const y = top + i * lh
      ctx.fillStyle = i % 2 ? '#ffffff08' : '#ffffff10'
      ctx.fillRect(0, y, w, lh - 2)
      text(ctx, { bean: 'Bean', bronze: 'Bronze', words: 'Words' }[a], 8, y + lh / 2, font(12), dim, 'left')
    })
    if (still) {
      // Reduced motion: no sliding notes. The next actions wait in a row and light up when due.
      upcoming.slice(0, 4).forEach((b, k) => {
        const due = Math.abs(b.t - now) <= st.window || b.state === 'holding',
          i = lanes.indexOf(b.action),
          x = line + 8 + k * 62
        rr(ctx, x, top + i * lh + 4, 54, lh - 10, 8)
        ctx.fillStyle = due ? gold : '#ffffff30'
        ctx.fill()
        text(ctx, k === 0 ? (due ? 'Now' : 'Next') : '', x + 27, top + i * lh + lh / 2, font(12), due ? ink : ivory)
      })
    } else
      for (const b of st.core.beats) {
        if (b.state === 'hit' || b.state === 'miss') continue
        const x = line + (b.t - now) * speed
        if (x > w + 20) break
        const i = lanes.indexOf(b.action),
          y = top + i * lh + lh / 2
        if (b.hold) {
          const x2 = line + (b.t + b.hold - now) * speed
          rr(ctx, Math.max(line, x), y - 9, Math.max(8, x2 - Math.max(line, x)), 18, 9)
          ctx.fillStyle = b.state === 'holding' ? gold : '#d9c79b'
          ctx.fill()
        } else {
          ctx.fillStyle = b.action === 'bean' ? '#2a2a2a' : '#c08a3e'
          ctx.strokeStyle = ivory
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.arc(x, y, 11, 0, 7)
          ctx.fill()
          ctx.stroke()
        }
      }
    ctx.strokeStyle = gold
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(line, top - 4)
    ctx.lineTo(line, top + 3 * lh)
    ctx.stroke()
    if (st.core.combo > 2) text(ctx, 'Combo ' + st.core.combo, w - 12, top + 3 * lh + 2, font(12), mint, 'right')
    for (const a of lanes) {
      const r = find(R, 'act ' + a)
      button(ctx, r, { bean: 'Bean', bronze: 'Bronze', words: 'Hold: Words' }[a], font(15), { on: !!st.down[a] })
    }
  },
}

function caller(ctx, x, y, s, look) {
  const toga = look.toga === 'none' ? '#8a6a4a' : '#ece6d4'
  person(ctx, x, y, s * 0.9, toga, 'down')
  if (look.toga === 'broad' || look.toga === 'narrow') {
    ctx.fillStyle = '#7a1f5c'
    ctx.fillRect(x - (look.toga === 'broad' ? 4 : 1.5) * s, y - 4 * s, (look.toga === 'broad' ? 8 : 3) * s, 24 * s)
  }
  if (look.ring) {
    ctx.fillStyle = look.ring === 'gold' ? gold : '#7f8c8f'
    ctx.beginPath()
    ctx.arc(x - 12 * s, y + 16 * s, 3.5 * s, 0, 7)
    ctx.fill()
  }
  if (look.letter) {
    ctx.fillStyle = '#f4efe0'
    ctx.fillRect(x + 8 * s, y + 6 * s, 10 * s, 7 * s)
    ctx.fillStyle = red
    ctx.fillRect(x + 12 * s, y + 8 * s, 3 * s, 3 * s)
  }
}
function stack(ctx, kind, x, y, s, j) {
  if (kind === 'sack') {
    ctx.fillStyle = j % 2 ? '#8b6b44' : '#9a7a50'
    ctx.beginPath()
    ctx.ellipse(x, y + 4 * s, 15 * s, 13 * s, 0, 0, 7)
    ctx.fill()
    ctx.fillStyle = '#6a5034'
    ctx.fillRect(x - 5 * s, y - 14 * s, 10 * s, 8 * s)
    return
  }
  const colour = kind === 'bar' ? (j % 3 ? '#e2b84a' : '#cfd3d6') : '#b87a45'
  for (let k = 0; k < 3; k++) {
    ctx.fillStyle = colour
    ctx.beginPath()
    const yy = y + (8 - k * 8) * s
    ctx.moveTo(x - 16 * s, yy + 5 * s)
    ctx.lineTo(x - 11 * s, yy - 3 * s)
    ctx.lineTo(x + 11 * s, yy - 3 * s)
    ctx.lineTo(x + 16 * s, yy + 5 * s)
    ctx.fill()
    ctx.fillStyle = '#00000030'
    ctx.fillRect(x - 16 * s, yy + 4 * s, 32 * s, 1.5 * s)
  }
}
function hen(ctx, x, y, s, peck, t) {
  const bob = peck ? Math.abs(Math.sin(t * 14)) * 5 * s : 0
  ctx.fillStyle = '#f7f4ea'
  ctx.beginPath()
  ctx.ellipse(x, y, 12 * s, 9 * s, 0, 0, 7)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(x + 10 * s, y - 8 * s + bob, 5.5 * s, 0, 7)
  ctx.fill()
  ctx.fillStyle = red
  ctx.fillRect(x + 8 * s, y - 15 * s + bob, 4 * s, 4 * s)
  ctx.fillStyle = '#f39a2b'
  ctx.beginPath()
  ctx.moveTo(x + 15 * s, y - 9 * s + bob)
  ctx.lineTo(x + 20 * s, y - 7 * s + bob)
  ctx.lineTo(x + 15 * s, y - 5 * s + bob)
  ctx.fill()
}
function drawYard(ctx, st, w, h, { font, t, still }) {
  const s = w / FW,
    sy = h
  ctx.fillStyle = '#6b5a3a'
  rr(ctx, 0, 0, w, h, 14)
  ctx.fill()
  for (const p of st.piles) {
    if (p.left > 0) {
      ctx.fillStyle = '#e8c46a'
      for (let k = 0; k < 10; k++) ctx.fillRect(p.x * s + Math.cos(k * 2.3) * 9 * p.left, p.y * sy + Math.sin(k * 1.7) * 6 * p.left, 3, 2)
    }
  }
  for (const k of st.hens) hen(ctx, k.x * s, k.y * sy, Math.max(0.9, w / 380), k.peck, still ? 0 : t)
  for (const p of st.piles) {
    if (!p.omen || p.fall <= 0) continue
    // Grain tumbling from eager beaks.
    ctx.fillStyle = '#ffd36a'
    for (let k = 0; k < 14; k++) {
      const f = still ? 0.5 : 1 - p.fall / 1.2
      ctx.fillRect(p.x * s + ((k * 13) % 40) - 20, p.y * sy - 14 + f * 24 + (k % 4) * 3, 3, 3)
    }
    text(ctx, 'Tripudium!', p.x * s, Math.max(16, p.y * sy - 34), font(15), gold)
  }
  text(ctx, 'Tap near the hens to scatter grain', w / 2, h - 14, font(13, false), ivory)
}

// HUD and notes -----------------------------------------------------------
const notes = {
  right: 'Right door',
  hint: 'The doorman tells you',
  self: 'Now find your own place',
  admitted: 'Admitted',
  cooled: 'The wax set. Warm it and start the line again',
  line: 'Line copied',
  noticed: 'That line is in another hand',
  same: 'Same hand as the rest',
  posted: 'Posted',
  fetched: 'More copies from the desk',
  torn: 'A notice torn down!',
  saved: 'The tough backs off',
  sputter: 'The lamp gutters',
  out: 'The lamp went out!',
  trim: 'Wick trimmed',
  dark: 'Too dark to see that one',
  entered: 'Entered in the ledger',
  matches: 'That line matches the book',
  recount: 'Aquila counts it again: your figure was wrong',
  short: 'Short before anyone touched it',
  found: 'Short. Is there another?',
  choose: 'Pick a name and a coop first',
  scatter: 'Grain scattered',
  tripudium: 'Grain falls from their beaks!',
  hit: 'On the beat',
  miss: 'Out of step',
}
function hud(st) {
  const slips = ' · slips ' + st.misses + '/' + st.maxMisses
  let score = '',
    note = notes[st.last]
  switch (st.id) {
    case 'salutatio':
      score = st.phase === 'self' ? 'Your place' : 'Sorted ' + st.score + '/' + st.callers.length
      score += ' · standing ' + (st.maxMisses - st.misses) + '/' + st.maxMisses
      if (st.reply && (st.last === 'wrong' || st.last === 'admitted' || st.last === 'right' || st.last === 'hint')) note = st.reply
      break
    case 'copy':
      score = 'Line ' + Math.min(st.need, st.score + 1) + '/' + st.need + slips
      if (st.last === 'trace') note = ''
      if (st.last === 'noticed' && st.data.noticed) note = st.data.noticed
      break
    case 'posting':
      score = 'Up ' + st.score + '/' + st.need + ' · in hand ' + st.hand + ' · copies ' + st.copies
      break
    case 'count':
      score = 'Entered ' + st.lines.filter((l) => l.entered != null).length + '/' + st.lines.length + ' · lamp out ' + st.misses + '/' + st.maxMisses
      if (st.last === 'short' && st.data.found) note = st.data.found
      break
    case 'chickens':
      score = st.phase === 'feed' ? 'Tripudium ' + st.score + '/' + st.need + ' · handfuls ' + st.handfuls : 'Wrong names ' + st.misses + '/' + st.maxMisses
      if (st.last === 'wrong') note = st.reply
      if (st.last === 'hint') note = st.hint
      if (st.last === 'right') note = 'The augur nods. Now feed the hungry ones'
      if (st.last === 'tripudium' && st.score >= st.need) note = st.data.omen
      break
    case 'rite':
      score = 'Beats ' + st.score + '/' + st.total + slips
      break
  }
  return { score, note }
}
function end(st) {
  if (st.status === 'won')
    return { salutatio: 'Admitted', copy: 'Copied clean', posting: 'Seven up!', count: 'Counted', chickens: 'Tripudium solistimum!', rite: 'The shades depart' }[st.id]
  if (st.reason === 'time') return 'Time’s up'
  return { salutatio: 'Turned away', copy: 'The wax has set', posting: 'Out of copies', count: 'The lamp is out', chickens: 'The augur gives up', rite: 'The rite is broken' }[st.id]
}

// Input -------------------------------------------------------------------
const holds = new Map() // pointerId -> rite action held
function down(st, r, x, y, w, h, pid) {
  const [kind, arg] = r ? r.id.split(' ') : ['', '']
  switch (st.id) {
    case 'salutatio':
      if (kind === 'caller') input(st, 'inspect', +arg)
      else if (kind === 'group') input(st, 'assign', arg)
      else if (kind === 'hint') input(st, 'hint')
      else if (kind === 'option') input(st, 'choose', +arg)
      return
    case 'copy':
      if (kind === 'line') return input(st, 'notice', +arg)
      return pen(st, x, y, w, h)
    case 'posting': {
      if (kind === 'board') return input(st, 'board', +arg)
      if (kind === 'desk') return input(st, 'desk')
      return input(st, 'go', (x / w) * FW, y / h)
    }
    case 'count':
      if (kind === 'line') return input(st, st.phase === 'check' ? 'confirm' : 'open', +arg)
      if (kind === 'item') return input(st, 'mark', +arg)
      if (['back', 'trim', 'hint', 'enter'].includes(kind)) return input(st, kind)
      return
    case 'chickens':
      if (st.phase === 'feed') return input(st, 'scatter', (x / w) * FW, y / h)
      if (kind === 'prev' || kind === 'next') return input(st, 'page', kind === 'next' ? 1 : -1)
      if (kind === 'who' || kind === 'coop') return input(st, kind, arg)
      if (kind === 'hint' || kind === 'accuse') return input(st, kind)
      if (kind === 'card') return input(st, 'page', x > w / 2 ? 1 : -1)
      return
    case 'rite':
      if (kind !== 'act') return
      holds.set(pid, arg)
      return input(st, 'press', arg)
  }
}
function pen(st, x, y, w, h) {
  const a = layouts.copy(st, w, h).find((r) => r.id === 'trace')
  if (x < a.x || y < a.y - 20 || x > a.x + a.w || y > a.y + a.h + 20) return
  input(st, 'pen', (x - a.ox) / a.k, (y - a.oy) / a.k)
}
function move(st, x, y, w, h) {
  if (st.id === 'copy') pen(st, x, y, w, h)
}
function up(st, pid) {
  if (st.id !== 'rite' || !holds.has(pid)) return
  input(st, 'release', holds.get(pid))
  holds.delete(pid)
}
const dirs = { arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0], arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1] }
const held = new Set()
function key(st, k, isDown, repeat) {
  if (st.id === 'posting' && dirs[k]) {
    isDown ? held.add(k) : held.delete(k)
    const v = [...held].reduce((a, j) => [a[0] + dirs[j][0], a[1] + dirs[j][1]], [0, 0])
    return input(st, 'dir', v[0], v[1])
  }
  if (st.id === 'rite') {
    const a = { a: 'bean', 1: 'bean', s: 'bronze', 2: 'bronze', d: 'words', 3: 'words', ' ': 'words' }[k]
    if (a && !repeat) input(st, isDown ? 'press' : 'release', a)
    return
  }
  if (!isDown || repeat) return
  const n = '123456789'.indexOf(k)
  switch (st.id) {
    case 'salutatio':
      if (st.phase === 'self') return n >= 0 && input(st, 'choose', n)
      if (n >= 0) input(st, 'inspect', n)
      else if ('qwert'.includes(k) && st.groups['qwert'.indexOf(k)]) input(st, 'assign', st.groups['qwert'.indexOf(k)].id)
      else if (k === 'h') input(st, 'hint')
      return
    case 'copy':
      if (n >= 0) input(st, 'notice', n)
      return
    case 'posting':
      if (n >= 0) input(st, 'board', n)
      else if (k === '0' || k === 'f') input(st, 'desk')
      return
    case 'count':
      if (st.phase !== 'pile') return n >= 0 && input(st, st.phase === 'check' ? 'confirm' : 'open', n)
      if (k === 't') input(st, 'trim')
      else if (k === 'h') input(st, 'hint')
      else if (k === 'enter') input(st, 'enter')
      else if (k === 'b' || k === 'backspace') input(st, 'back')
      return
    case 'chickens':
      if (st.phase === 'feed') {
        if (k === ' ' || k === 'enter') {
          const c = st.hens.reduce((a, q) => ({ x: a.x + q.x / st.hens.length, y: a.y + q.y / st.hens.length }), { x: 0, y: 0 })
          input(st, 'scatter', c.x, c.y)
        }
        return
      }
      if (k === 'arrowleft' || k === 'arrowright') input(st, 'page', k === 'arrowright' ? 1 : -1)
      else if (n >= 0 && st.suspects[n]) input(st, 'who', st.suspects[n].id)
      else if (st.coops.some((c) => c.id.toLowerCase() === k)) input(st, 'coop', st.coops.find((c) => c.id.toLowerCase() === k).id)
      else if (k === 'h') input(st, 'hint')
      else if (k === 'enter') input(st, 'accuse')
  }
}

export const engine = {
  info,
  tick,
  cap: 0.66,
  maxHeight: 560,
  height,
  regions: (st, w, h) => layouts[st.id](st, w, h),
  draw: (ctx, st, w, h, opts) => draws[st.id](ctx, st, w, h, opts),
  end,
  hud,
  down,
  move,
  up,
  key,
}
export const regions = engine.regions
// Mount a slice game: play(create(id, {...}), { mount, sound, onEnd(status, st) }).
export function play(st, opts) {
  held.clear()
  holds.clear()
  return panel(st, { ...opts, engine })
}
