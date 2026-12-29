// M2 set-piece mini-games on canvas (Ink and Wax 1.4–1.8): layout (hit
// regions), drawing, and pointer and key input, plugged into minigames-ui.js's
// play() as an engine, the same way slice-games-ui.js does. The rules live in
// ink2-games.js. Phone first: every tap target is at least 44 px, no text is
// drawn under 12 px, and the panel fits a 375x667 screen.
// playJob(kind, opts) runs a repeatable job (ink2-jobs.js) game after game in one mount.
import { play as panel, rr, text, person } from './minigames-ui.js'
import { guide } from './guide-ui.js'
import { nextHint, firstHint, firstWhy, tick, input, info, why, roadOdds, runOdds, roadOpen, roadStage, soldierAt, groupsOf, bearerTiles, YOU, VW, create, result } from './ink2-games.js'
import { jobPlan, jobDone } from '../quests/ink2-jobs.js'
import { create as createSlice, result as resultSlice } from './slice-games.js'
import { play as playSlice } from './slice-games-ui.js'

const gold = '#e9b44c',
  ivory = '#f4ead2',
  dim = '#9fb0b8',
  red = '#d4573b',
  mint = '#8fd0c0',
  ink = '#101b22',
  card = '#24363f',
  wax = '#5a4330',
  pink = '#f0a08c'
const T = 44 // smallest tap target

// Canvas height for each game, in CSS px (the panel caps it to the screen).
const tall = { road: 430, greek: 400, bearers: 430, auction: 410, hide: 0, inventory: 430, petitions: 420 }
const HIDE_TOP = 78
function height(st, w) {
  if (st.id === 'hide') return (HIDE_TOP + w / VW + 56) / w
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
const sizeNow = () => ({ S: 0.9, L: 1.18 })[globalThis.document?.body?.dataset.size] || 1
const fontOf = (px, bold = true) => (bold ? '600 ' : '') + Math.round(px * sizeNow()) + 'px Cinzel, Georgia, serif'
// The biggest font from `fonts` that fits `s` in maxW (the last one if none does).
function fit(ctx, s, maxW, fonts) {
  for (const f of fonts) {
    ctx.font = f
    if (ctx.measureText(s).width <= maxW) return f
  }
  return fonts[fonts.length - 1]
}
// Wrapped text, cut with an ellipsis at `max` lines. Returns the height used.
function para(ctx, s, x, y, maxW, font, color = ivory, lh = 18, max = 9, align = 'left') {
  let lines = wrap(ctx, s, maxW, font)
  if (max < 1) return 0
  if (lines.length > max) {
    lines = lines.slice(0, max)
    lines[max - 1] = lines[max - 1].replace(/\s*\S*$/, '') + '…'
  }
  lines.forEach((l, i) => text(ctx, l, x, y + i * lh, font, color, align))
  return lines.length * lh
}
// Dialogue ({ who, line }) as a paragraph per speaker, until the box is full. Returns the height used.
function talk(ctx, lines, x, y, maxW, maxH, font, lh = 17) {
  let used = 0
  for (const { who, line } of lines || []) {
    const max = Math.floor((maxH - used) / lh)
    if (max < 1) break
    used += para(ctx, (who ? who + ': ' : '') + line, x, y + used, maxW, who ? font : 'italic ' + font, who ? ivory : '#d9c79b', lh, max) + 4
  }
  return used
}
function button(ctx, r, label, font, { on = false, primary = false, off = false, sub = '' } = {}) {
  rr(ctx, r.x, r.y, r.w, r.h, 10)
  ctx.fillStyle = off ? '#ffffff0a' : primary ? gold : on ? '#e9b44c55' : '#ffffff1a'
  ctx.fill()
  if (on && !primary) {
    ctx.strokeStyle = gold
    ctx.lineWidth = 2
    ctx.stroke()
  }
  const c = off ? '#ffffff66' : primary ? ink : ivory
  const f = fit(ctx, label, r.w - 10, [font, fontOf(13), fontOf(12), fontOf(12, false)])
  if (sub) {
    text(ctx, label, r.x + r.w / 2, r.y + r.h / 2 - 8, f, c)
    text(ctx, sub, r.x + r.w / 2, r.y + r.h / 2 + 10, fit(ctx, sub, r.w - 10, [fontOf(12, false)]), off ? '#ffffff55' : primary ? ink : dim)
  } else text(ctx, label, r.x + r.w / 2, r.y + r.h / 2, f, c)
}
const row = (ids, x, y, w, h, gap = 6) => {
  const bw = (w - gap * (ids.length - 1)) / ids.length
  return ids.map((id, i) => ({ id, x: x + i * (bw + gap), y, w: bw, h }))
}
const find = (regions, id) => regions.find((r) => r.id === id)
const money = (n) => n.toLocaleString('en-GB')
// Short labels for the vault map; the full name and text show when a place is picked.
const SHORT = { decrees: 'Old decrees', oil: 'Oil store', sacks: 'Sack gap', dust: 'Dusty shelf', plate: 'Plate chest', tunic: 'Your tunic' }
const shortName = (p) => p.short || SHORT[p.id] || p.name
// Bearers: tiles when every offer is a word or two, else one row per point that cycles its offers.
const tiles = bearerTiles

// Layouts: the same regions feed taps, keys, tests and drawing --------------
const layouts = {
  road(st, w, h) {
    const r = [],
      b = h - 6
    if (st.phase === 'event') {
      const bh = Math.max(T + 8, Math.min(58, (h - 210) / 3))
      ;['outrun', 'bribe', 'talk'].forEach((id, k) => r.push({ id, x: 8, y: b - (k + 1) * bh - k * 6, w: w - 16, h: bh }))
    } else if (st.phase === 'after') r.push({ id: 'next', x: 8, y: b - 52, w: w - 16, h: 52 })
    else r.push({ id: 'ride', x: 8, y: b - 52, w: w - 16, h: 52 })
    return r
  },
  greek(st, w, h) {
    const r = [],
      n = st.lines.length,
      longest = Math.max(...st.lines.map((l) => l.length)),
      bottom = h - 4 - T,
      slideY = bottom - 6 - T,
      area = { x: 2, y: 2, w: w - 4, h: slideY - 8 },
      rowH = Math.max(T + 2, Math.min(54, area.h / n)),
      cw = Math.min(26, (w - 16) / (longest + 1))
    if (st.sel || st.view === 'key') {
      // The keyboard (a Greek letter is picked) or the key table, over the letter.
      const cells = st.sel ? [...st.latin, 'clear'] : [...st.greek],
        cols = 8,
        rows = Math.ceil(cells.length / cols),
        cwid = (w - 4) / cols,
        top = area.y + 30,
        ch = Math.max(T, Math.min(52, (area.h - 30) / rows))
      cells.forEach((c, i) => r.push({ id: c === 'clear' ? 'clear' : (st.sel ? 'let ' : 'sym ') + c, x: 2 + (i % cols) * cwid, y: top + Math.floor(i / cols) * ch, w: cwid, h: ch }))
    } else
      st.words.forEach((wd, j) => {
        const before = st.words.slice(0, j).filter((o) => o.line === wd.line)
        const x = 8 + before.reduce((a, o) => a + (o.cipher.length + 1) * cw, 0)
        r.push({ id: 'word ' + j, x, y: area.y + wd.line * rowH, w: Math.max(wd.cipher.length * cw, T), h: rowH - 2, cw })
      })
    r.push(...row(['slide -1', ...st.known.map((_, k) => 'crib ' + k), 'slide 1'], 6, slideY, w - 12, T))
    r.push(...row(['hint', st.sel ? 'cancel' : 'key', 'check'], 6, bottom, w - 12, T))
    return r
  },
  bearers(st, w, h) {
    const r = [],
      ph = 46,
      ty = 3 * ph + 6,
      th = Math.max(T, Math.min(52, (h - ty - 56) / st.terms.length))
    st.parties.forEach((p, i) => r.push({ id: 'party ' + i, x: 6, y: i * ph, w: w - 12, h: ph - 2 }))
    if (st.heard >= 0) {
      r.push({ id: 'close', x: 6, y: ty, w: w - 12, h: h - ty - 56 })
    } else if (tiles(st)) {
      const lw = 64
      st.terms.forEach((t, k) => {
        r.push({ id: 'label ' + t.id, x: 6, y: ty + k * th, w: lw - 4, h: th - 2 })
        r.push(...row(t.options.map((_, j) => 'opt ' + t.id + ' ' + j), 6 + lw, ty + k * th, w - 12 - lw, th - 2, 4))
      })
    } else st.terms.forEach((t, k) => r.push({ id: 'term ' + t.id, x: 6, y: ty + k * th, w: w - 12, h: th - 2 }))
    r.push({ id: 'propose', x: 6, y: h - 52, w: w - 12, h: 48 })
    return r
  },
  auction(st, w, h) {
    const r = [],
      n = st.bidders.length,
      top = 92,
      bh = Math.max(110, h - top - 34 - 2 * 52),
      bw = (w - 12) / n
    st.bidders.forEach((_, i) => r.push({ id: 'bidder ' + i, x: 6 + i * bw, y: top, w: bw - 3, h: bh }))
    if (st.phase === 'lot') r.push({ id: 'open', x: 6, y: h - 104, w: w - 12, h: 48 })
    else r.push(...row(st.purse0 > 0 ? ['bid', 'pass'] : ['pass'], 6, h - 104, w - 12, 48))
    r.push({ id: 'accuse', x: 6, y: h - 52, w: w - 12, h: 48 })
    return r
  },
  hide(st, w, h) {
    const top = HIDE_TOP,
      mh = h - top - 56,
      s = w / VW,
      r = [{ id: 'map', x: 0, y: top, w, h: mh, s, top }]
    st.places.forEach((p, i) => {
      const bw = 92,
        bh = 46,
        x = Math.max(2, Math.min(w - bw - 2, p.x * s - bw / 2)),
        y = Math.max(top + 2, Math.min(top + mh - bh - 2, top + p.y * mh - bh / 2))
      r.push({ id: 'place ' + i, x, y, w: bw, h: bh })
    })
    r.push({ id: 'go', x: 6, y: h - 50, w: w - 12, h: 48 })
    return r
  },
  inventory(st, w, h) {
    const r = [],
      oy = h - 54,
      vault = { id: 'vault', x: 6, y: 46, w: w - 12, h: oy - 52 }
    r.push(vault)
    const sp = st.spot
    r.push({ id: 'ledger', x: vault.x + sp.x * vault.w - 26, y: vault.y + sp.y * vault.h - 26, w: 52, h: 52 })
    const hw = 64,
      ow = w - 12 - hw - 6
    r.push(...row(['call 0', 'call 1', 'call 2'], 6, oy, ow, 50))
    r.push({ id: 'hint', x: w - 6 - hw, y: oy, w: hw, h: 50 })
    return r
  },
  petitions(st, w, h) {
    const rl = Math.min(4, wrapCount(st.data.rule, w - 20)),
      top = 8 + rl * 15 + 6,
      r = []
    r.push({ id: 'card', x: 6, y: top, w: w - 12, h: h - top - 64 })
    r.push({ id: 'hint', x: w - 84, y: top + 4, w: 74, h: T })
    r.push(...row(st.piles.map((p) => 'pile ' + p.id), 6, h - 58, w - 12, 54))
    return r
  },
}
let mctx = null
function wrapCount(s, maxW) {
  mctx ||= document.createElement('canvas').getContext('2d')
  return wrap(mctx, s || '', maxW, fontOf(12, false)).length
}

// Drawing ---------------------------------------------------------------
function face(ctx, x, y, mood) {
  ctx.strokeStyle = mood > 60 ? mint : mood > 30 ? gold : red
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(x, y, 9, 0, 7)
  ctx.stroke()
  const k = (mood - 50) / 50
  ctx.beginPath()
  ctx.moveTo(x - 4, y + 3)
  ctx.quadraticCurveTo(x, y + 3 + 4 * k, x + 4, y + 3)
  ctx.stroke()
  ctx.fillStyle = ctx.strokeStyle
  ctx.fillRect(x - 4, y - 3, 2, 2)
  ctx.fillRect(x + 2, y - 3, 2, 2)
}
const draws = {
  road(ctx, st, w, h, { font, t, still }) {
    const R = layouts.road(st, w, h),
      stops = st.stages.map((s) => s.name),
      x0 = 22,
      x1 = w - 22,
      ry = 40,
      X = (p) => x0 + (x1 - x0) * p
    // The Appian Way: a paved line with its stages.
    ctx.strokeStyle = '#6b6152'
    ctx.lineWidth = 8
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x0, ry)
    ctx.lineTo(x1, ry)
    ctx.stroke()
    ctx.strokeStyle = '#a99a7f'
    ctx.lineWidth = 2
    ctx.setLineDash([6, 6])
    ctx.beginPath()
    ctx.moveTo(x0, ry)
    ctx.lineTo(x1, ry)
    ctx.stroke()
    ctx.setLineDash([])
    const room = (x1 - x0) / Math.max(1, stops.length - 1)
    stops.forEach((s, i) => {
      const x = X(i / Math.max(1, stops.length - 1)),
        up = i % 2 === 0
      ctx.fillStyle = ivory
      ctx.beginPath()
      ctx.arc(x, ry, 4, 0, 7)
      ctx.fill()
      const al = i === 0 ? 'left' : i === stops.length - 1 ? 'right' : 'center'
      // W10 (the blind review: "PORTA CAPENAARICIA"): labels on the same row sit two stops apart, so a
      // middle one may take 0.95 of that gap each side, and the end ones (aligned outward) only 1.05 stops.
      const end = i === 0 || i === stops.length - 1
      // W8: never under 12 px (the phone text floor); a name too long for its room is cut with an ellipsis.
      const maxW = end ? room * 1.05 + 12 : room * 1.9
      ctx.font = font(12, false)
      let label = s
      while (label.length > 3 && ctx.measureText(label).width > maxW) label = label.slice(0, -2) + '…'
      text(ctx, label, i === 0 ? x - 12 : i === stops.length - 1 ? x + 12 : x, up ? ry - 20 : ry + 20, font(12, false), dim, al)
    })
    st.events.forEach((e, i) => {
      const x = X(e.at),
        done = i < st.ev || (i === st.ev && st.outcome?.pass && st.phase !== 'event')
      ctx.fillStyle = done ? mint : i === st.ev ? red : '#c58a6e'
      ctx.beginPath()
      ctx.moveTo(x, ry - 8)
      ctx.lineTo(x + 6, ry)
      ctx.lineTo(x, ry + 8)
      ctx.lineTo(x - 6, ry)
      ctx.fill()
    })
    const bob = st.phase === 'ride' && !still ? Math.sin(t * 12) * 2 : 0
    ctx.fillStyle = gold
    ctx.beginPath()
    ctx.arc(X(st.pos), ry - 2 + bob, 9, 0, 7)
    ctx.fill()
    text(ctx, 'L', X(st.pos), ry - 2 + bob, font(12), ink)
    const status = 'Purse ' + st.purse + ' d · Horse ' + st.stamina + (st.stamina === 1 ? ' run' : ' runs') + ' · Days lost ' + st.days
    text(ctx, status, w / 2, 80, fit(ctx, status, w - 16, [font(13, false), font(12, false)]), ivory)
    const e = st.events[st.ev],
      cardY = 96
    if (st.phase === 'ride') {
      const stage = roadStage(st),
        next = st.events.find((k, i) => i > st.ev)
      rr(ctx, 6, cardY, w - 12, find(R, 'ride').y - cardY - 8, 12)
      ctx.fillStyle = card
      ctx.fill()
      if (stage) text(ctx, stage.name, 16, cardY + 18, font(15), gold, 'left')
      para(ctx, stage?.line || st.data.help || '', 16, cardY + 42, w - 32, 'italic ' + font(13, false), '#d9c79b', 17, 7)
      button(ctx, find(R, 'ride'), next ? 'Ride on' : 'Ride to ' + (stops.at(-1) || 'the end'), font(15), { primary: true })
      return
    }
    const bottom = st.phase === 'event' ? find(R, 'talk').y - 8 : find(R, 'next').y - 8
    rr(ctx, 6, cardY, w - 12, bottom - cardY, 12)
    ctx.fillStyle = card
    ctx.fill()
    text(ctx, e.name, 16, cardY + 18, fit(ctx, e.name, w - 32, [font(15), font(13)]), gold, 'left')
    const box = { x: 16, y: cardY + 38, w: w - 32, h: bottom - cardY - 42 }
    if (st.phase === 'event') talk(ctx, e.intro, box.x, box.y, box.w, box.h, font(13, false))
    else {
      const used = talk(ctx, st.outcome.lines, box.x, box.y, box.w, box.h, font(13, false))
      if (!st.outcome.pass && st.outcome.after) para(ctx, st.outcome.after, box.x, box.y + used + 2, box.w, font(12), pink, 15, Math.floor((box.h - used) / 15))
    }
    if (st.phase === 'event') {
      const o = roadOpen(st)
      button(ctx, find(R, 'talk'), e.talk.label || 'Talk', font(14), { off: !o.talk, sub: e.talked ? 'They will not listen now' : Math.round(roadOdds(st) * 100) + '% chance' })
      button(ctx, find(R, 'bribe'), e.bribe.label || 'Bribe', font(14), { off: !o.bribe, sub: e.price + (e.price === 1 ? ' denarius' : ' denarii') + ' (you have ' + st.purse + ')' })
      button(ctx, find(R, 'outrun'), e.outrun.label || 'Outrun', font(14), { off: !o.outrun, sub: e.ran ? 'Not again' : st.stamina > 0 ? Math.round(runOdds(st) * 100) + '% chance · a hard run (' + st.stamina + ' left)' : 'The horse is spent' })
    } else button(ctx, find(R, 'next'), st.outcome.pass ? 'Ride on' : 'Choose again', font(15), { primary: true })
  },
  greek(ctx, st, w, h, { font }) {
    const R = layouts.greek(st, w, h)
    if (st.sel || st.view === 'key') {
      const head = st.sel ? 'Which Latin letter is ' + st.sel + '?' : 'The key, in Greek order'
      text(ctx, head, w / 2, 16, font(14), gold)
      const inset = (r) => ({ x: r.x + 2, y: r.y + 2, w: r.w - 4, h: r.h - 4 })
      if (st.sel) {
        for (const L of st.latin) {
          const r = inset(find(R, 'let ' + L)),
            owner = Object.keys(st.key).find((g) => st.key[g] === L)
          button(ctx, r, L, font(16), { on: st.key[st.sel] === L })
          if (owner && owner !== st.sel) text(ctx, owner, r.x + r.w - 5, r.y + 9, font(12, false), dim, 'right')
        }
        button(ctx, inset(find(R, 'clear')), 'Clear', font(13))
      } else
        for (const g of st.greek) {
          const r = inset(find(R, 'sym ' + g)),
            used = st.symbols.includes(g)
          rr(ctx, r.x, r.y, r.w, r.h, 8)
          ctx.fillStyle = used ? '#ffffff1a' : '#ffffff08'
          ctx.fill()
          text(ctx, g, r.x + r.w / 2, r.y + r.h * 0.32, font(15, false), used ? '#f1dcb0' : '#ffffff66')
          text(ctx, st.key[g] || '·', r.x + r.w / 2, r.y + r.h * 0.72, font(st.key[g] ? 14 : 12), st.key[g] ? mint : '#ffffff40')
        }
    } else
      st.words.forEach((wd, j) => {
        const r = find(R, 'word ' + j),
          k = st.crib >= 0 ? st.known[st.crib] : null,
          fits = k && k.word.length === wd.cipher.length
        const ww = wd.cipher.length * r.cw
        rr(ctx, r.x - 3, r.y, ww + 6, r.h, 8)
        ctx.fillStyle = fits ? '#e9b44c26' : wax
        ctx.fill()
        ;[...wd.cipher].forEach((g, i) => {
          const cx = r.x + (i + 0.5) * r.cw,
            L = st.key[g]
          text(ctx, g, cx, r.y + r.h * 0.32, font(16, false), '#f1dcb0')
          text(ctx, L || '·', cx, r.y + r.h * 0.74, font(L ? 14 : 12), L ? mint : '#ffffff55')
        })
      })
    button(ctx, find(R, 'slide -1'), 'Back one', font(14))
    button(ctx, find(R, 'slide 1'), 'On one', font(14))
    st.known.forEach((k, i) => button(ctx, find(R, 'crib ' + i), k.word, font(13), { on: st.crib === i, off: k.used }))
    button(ctx, find(R, 'hint'), 'Hint ' + st.hints, font(14), { off: !st.hints })
    button(ctx, find(R, st.sel ? 'cancel' : 'key'), st.sel ? 'Cancel' : st.view === 'key' ? 'Letter' : 'Key', font(14), { on: st.view === 'key' })
    button(ctx, find(R, 'check'), 'Read it', font(14), { primary: true })
    if (st.slide) text(ctx, 'Back ' + st.slide, w / 2, find(R, 'slide 1').y - 8, font(12), dim)
  },
  bearers(ctx, st, w, h, { font }) {
    const R = layouts.bearers(st, w, h)
    st.parties.forEach((p, i) => {
      const r = find(R, 'party ' + i)
      rr(ctx, r.x, r.y, r.w, r.h, 10)
      ctx.fillStyle = st.heard === i ? '#e9b44c26' : p.ok ? '#8fd0c022' : card
      ctx.fill()
      face(ctx, r.x + 16, r.y + 15, p.mood)
      text(ctx, p.name, r.x + 30, r.y + 15, fit(ctx, p.name, 86, [font(13), font(12), font(12, false)]), gold, 'left')
      ctx.fillStyle = '#ffffff1a'
      ctx.fillRect(r.x + 8, r.y + 31, 92, 6)
      ctx.fillStyle = p.mood > 60 ? mint : p.mood > 30 ? gold : red
      ctx.fillRect(r.x + 8, r.y + 31, 92 * (p.mood / 100), 6)
      const tx = r.x + 124,
        tw = r.w - 130
      if (!st.round) return void para(ctx, 'Tap to hear what ' + (p.speaker || p.name) + ' wants', tx, r.y + 14, tw, font(12, false), dim, 15, 2)
      if (p.ok) return void text(ctx, 'Agreed', tx, r.y + r.h / 2, font(13), mint, 'left')
      const no = p.asks.map((a) => {
        const t = st.terms.find((t) => t.id === a.term)
        return a.dir > 0 ? t.up : a.dir < 0 ? t.down : t.label
      })
      para(ctx, 'No to: ' + no.join(', '), tx, r.y + 14, tw, font(12), pink, 15, 2)
    })
    if (st.heard >= 0) {
      // What the party wants, and what it would accept, point by point.
      const p = st.parties[st.heard],
        r = find(R, 'close')
      rr(ctx, r.x, r.y, r.w, r.h, 10)
      ctx.fillStyle = '#1f2f37'
      ctx.fill()
      ctx.strokeStyle = gold
      ctx.lineWidth = 1.5
      ctx.stroke()
      text(ctx, (p.speaker || p.name) + ' would accept:', r.x + 10, r.y + 14, font(13), gold, 'left')
      let y = r.y + 32
      for (const d of p.demands || []) {
        const label = st.terms.find((t) => t.id === d.issue)?.label || d.issue
        const n = Math.floor((r.y + r.h - 18 - y) / 15)
        if (n < 1) break
        y += para(ctx, label + ': ' + d.accept, r.x + 10, y, r.w - 20, font(12, false), ivory, 15, Math.min(3, n)) + 4
      }
      text(ctx, 'Tap to close', r.x + r.w - 10, r.y + r.h - 10, font(12, false), dim, 'right')
    } else if (tiles(st))
      for (const t of st.terms) {
        const lr = find(R, 'label ' + t.id)
        text(ctx, t.label, lr.x + 2, lr.y + lr.h / 2, fit(ctx, t.label, lr.w - 2, [font(13), font(12)]), gold, 'left')
        t.options.forEach((o, j) => {
          const r = find(R, 'opt ' + t.id + ' ' + j),
            on = st.pick[t.id] === j
          rr(ctx, r.x, r.y, r.w, r.h, 8)
          ctx.fillStyle = on ? gold : '#ffffff14'
          ctx.fill()
          const lines = wrap(ctx, o, r.w - 6, font(12, false)).slice(0, 2)
          lines.forEach((l, k) => text(ctx, l, r.x + r.w / 2, r.y + r.h / 2 + (k - (lines.length - 1) / 2) * 14, font(12, false), on ? ink : ivory))
        })
      }
    else
      for (const t of st.terms) {
        const r = find(R, 'term ' + t.id),
          bad = st.round && st.parties.some((p) => p.asks.some((a) => a.term === t.id))
        rr(ctx, r.x, r.y, r.w, r.h, 8)
        ctx.fillStyle = '#ffffff14'
        ctx.fill()
        if (bad) {
          ctx.strokeStyle = pink
          ctx.lineWidth = 1.5
          ctx.stroke()
        }
        text(ctx, t.label, r.x + 8, r.y + 12, font(12), gold, 'left')
        text(ctx, st.pick[t.id] + 1 + '/' + t.options.length + ' ▸', r.x + r.w - 8, r.y + 12, font(12, false), dim, 'right')
        para(ctx, t.options[st.pick[t.id]], r.x + 8, r.y + 28, r.w - 16, font(12, false), ivory, 14, Math.max(1, Math.floor((r.h - 22) / 14)))
      }
    const left = st.rounds - st.round
    button(ctx, find(R, 'propose'), 'Propose', font(15), { primary: true, sub: left + (left === 1 ? ' round left' : ' rounds left') })
  },
  auction(ctx, st, w, h, { font, still }) {
    const R = layouts.auction(st, w, h),
      l = st.lots[Math.min(st.lot, st.lots.length - 1)],
      ax = w / 2,
      ay = 34
    // The spear of a public sale, and the crier.
    ctx.strokeStyle = '#a99a7f'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(ax + 34, 4)
    ctx.lineTo(ax + 34, 70)
    ctx.stroke()
    ctx.fillStyle = '#cfd6d9'
    ctx.beginPath()
    ctx.moveTo(ax + 34, 0)
    ctx.lineTo(ax + 39, 10)
    ctx.lineTo(ax + 29, 10)
    ctx.fill()
    person(ctx, ax, ay, 0.9, '#7b4a8a', st.phase === 'bid' && st.quiet > 1 ? 'wave' : 'down')
    text(ctx, 'Lot ' + Math.min(st.lot + 1, st.lots.length) + '/' + st.lots.length, 8, 12, font(12, false), dim, 'left')
    para(ctx, l.name, 8, 30, ax - 22, font(12), gold, 15, 3)
    if (st.phase === 'bid') {
      const p = money(st.price)
      text(ctx, p, w - 10, 22, fit(ctx, p, ax - 50, [font(20), font(16)]), ivory, 'right')
      const going = st.quiet > 2 ? 'Twice!' : st.quiet > 1 ? 'Once…' : st.high === YOU ? 'Yours' : st.high >= 0 ? st.bidders[st.high].name : ''
      text(ctx, going, w - 10, 46, fit(ctx, going, ax - 50, [font(12, false)]), st.quiet > 1 ? pink : dim, 'right')
      const g = st.gaze >= 0 && find(R, 'bidder ' + st.gaze)
      if (g) {
        ctx.strokeStyle = '#e9b44c66'
        ctx.lineWidth = 2
        ctx.setLineDash([4, 5])
        ctx.beginPath()
        ctx.moveTo(ax, ay - 10)
        ctx.lineTo(g.x + g.w / 2, g.y + 20)
        ctx.stroke()
        ctx.setLineDash([])
      }
    }
    st.bidders.forEach((b, i) => {
      const r = find(R, 'bidder ' + i),
        cx = r.x + r.w / 2,
        sel = st.sel === i
      rr(ctx, r.x, r.y, r.w, r.h, 10)
      ctx.fillStyle = b.exposed ? '#d4573b22' : sel ? '#e9b44c26' : '#ffffff0a'
      ctx.fill()
      if (sel) {
        ctx.strokeStyle = gold
        ctx.lineWidth = 2
        ctx.stroke()
      }
      ctx.globalAlpha = b.exposed ? 0.45 : 1
      const s = Math.min(1, r.w / 64),
        py = r.y + 44
      person(ctx, cx, py, s, ['#5c7a8a', '#8a5a35', '#4f6b4a', '#7a5a7a', '#6a6a4a', '#4a5a7a'][i % 6], b.arm > 0 ? 'bid' : 'down')
      // Eyes: on the lot (down) or on the crier (up and in). A shill watches the crier.
      const ex = b.shill ? Math.sign(ax - cx) * 2.5 : 0,
        ey = b.shill ? -2.5 : 1.5
      ctx.fillStyle = ink
      ctx.fillRect(cx - 4 * s + ex - 1, py - 13 * s + ey - 1, 2.5, 2.5)
      ctx.fillRect(cx + 3 * s + ex - 1, py - 13 * s + ey - 1, 2.5, 2.5)
      ctx.globalAlpha = 1
      if (b.tell && st.reveal >= 3 && !b.noted && !still) text(ctx, '!', cx + 12, py - 30, font(18), gold)
      text(ctx, b.name, cx, r.y + r.h - 34, fit(ctx, b.name, r.w - 4, [font(13), font(12), font(12, false)]), b.exposed ? red : ivory)
      if (b.exposed) text(ctx, 'Named', cx, r.y + r.h - 14, fit(ctx, 'Named', r.w - 4, [font(12), font(12, false)]), red)
      else {
        for (let k = 0; k < st.needEv; k++) {
          ctx.fillStyle = k < b.ev ? gold : '#ffffff26'
          ctx.beginPath()
          ctx.arc(cx + (k - (st.needEv - 1) / 2) * 13, r.y + r.h - 14, 5, 0, 7)
          ctx.fill()
        }
        if (st.reveal >= 2 && b.shill) text(ctx, 'eyes up', cx, r.y + r.h - 54, fit(ctx, 'eyes up', r.w - 4, [font(12, false)]), pink)
      }
    })
    if (st.log) text(ctx, st.log, w / 2, find(R, 'accuse').y - 66, fit(ctx, st.log, w - 16, [font(12, false)]), dim)
    if (st.phase === 'lot') {
      const o = find(R, 'open')
      para(ctx, l.text || '', w / 2, o.y - 36, w - 24, 'italic ' + font(12, false), '#d9c79b', 14, 2, 'center')
      button(ctx, o, 'Open the bidding', font(15), { primary: true })
    } else {
      if (st.purse0 > 0) {
        const can = st.high !== YOU && st.price + st.step <= st.purse
        button(ctx, find(R, 'bid'), 'Bid ' + money(st.price + st.step), font(15), { off: !can, sub: 'purse ' + money(st.purse) })
      }
      button(ctx, find(R, 'pass'), 'Let it go', font(15))
    }
    const b = st.bidders[st.sel]
    const ready = b && !b.exposed && b.ev >= st.needEv
    button(ctx, find(R, 'accuse'), b && !b.exposed ? 'Accuse ' + b.name + ' (' + b.ev + '/' + st.needEv + ')' : 'Accuse: tap a bidder first', font(14), { primary: ready, off: !ready })
  },
  hide(ctx, st, w, h, { font, t, still }) {
    const R = layouts.hide(st, w, h),
      M = find(R, 'map'),
      P = (p) => [p.x * M.s, M.top + p.y * M.h]
    // The card: the place picked, else the order to hide it.
    rr(ctx, 4, 4, w - 8, HIDE_TOP - 8, 10)
    ctx.fillStyle = card
    ctx.fill()
    const p = st.places[st.sel]
    if (p) {
      text(ctx, p.name, 14, 18, fit(ctx, p.name, w - 28, [font(13), font(12)]), gold, 'left')
      para(ctx, st.phase === 'search' && st.status !== 'play' ? p.why || p.text : p.text, 14, 36, w - 28, font(12, false), ivory, 15, 2)
    } else para(ctx, st.order.call, w / 2, 20, w - 24, 'italic ' + font(13, false), ivory, 17, 3, 'center')
    // The vault floor: stone flags, bars stacked along the walls.
    ctx.fillStyle = '#4a4740'
    rr(ctx, 0, M.top, w, M.h, 12)
    ctx.fill()
    ctx.strokeStyle = '#ffffff10'
    ctx.lineWidth = 1
    for (let x = 0; x < w; x += 28) (ctx.beginPath(), ctx.moveTo(x, M.top), ctx.lineTo(x, M.top + M.h), ctx.stroke())
    for (let y = M.top; y < M.top + M.h; y += 28) (ctx.beginPath(), ctx.moveTo(0, y), ctx.lineTo(w, y), ctx.stroke())
    for (const [bx, by, n] of [[0.34, 0.55, 3], [0.98, 0.42, 3], [0.62, 0.84, 3]])
      for (let k = 0; k < n; k++) {
        ctx.fillStyle = k % 2 ? '#c9a54a' : '#b9bcc0'
        ctx.fillRect(bx * M.s + k * 12 - 18, M.top + by * M.h, 10, 18)
      }
    const [dx, dy] = P(st.door),
      shake = st.phase === 'move' && !still ? Math.sin(t * 40) * (1 - st.time / st.limit) * 3 : 0
    ctx.fillStyle = st.phase === 'search' ? '#2a1a0c' : '#7a5030'
    ctx.fillRect(dx - 40 + shake, dy - 6, 80, 14)
    text(ctx, st.phase === 'search' ? 'Doors broken' : 'Doors', dx, dy + 18, font(12, false), dim)
    st.places.forEach((q, i) => {
      const r = find(R, 'place ' + i),
        marked = st.reveal && st.search.includes(q.id),
        checked = st.checked.includes(q.id),
        on = st.sel === i
      rr(ctx, r.x, r.y, r.w, r.h, 10)
      ctx.fillStyle = checked ? '#d4573b55' : st.goal === i ? '#e9b44c40' : '#00000066'
      ctx.fill()
      ctx.strokeStyle = on ? gold : marked ? pink : '#ffffff30'
      ctx.lineWidth = on ? 2.5 : 1.5
      ctx.stroke()
      const name = shortName(q)
      text(ctx, name, r.x + r.w / 2, r.y + 16, fit(ctx, name, r.w - 6, [font(12), font(12, false)]), ivory)
      text(ctx, checked ? 'searched' : q.hide + ' s to hide', r.x + r.w / 2, r.y + 33, font(12, false), checked ? pink : dim)
    })
    const [lx, ly] = P(st.lucius)
    ctx.fillStyle = gold
    ctx.beginPath()
    ctx.arc(lx, ly, 8, 0, 7)
    ctx.fill()
    if (st.goal >= 0 && st.hiding > 0 && st.phase === 'move') {
      ctx.strokeStyle = mint
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(lx, ly, 13, -Math.PI / 2, -Math.PI / 2 + (st.hiding / st.places[st.goal].hide) * Math.PI * 2)
      ctx.stroke()
    }
    if (st.phase === 'search') {
      const at = st.checked.length ? st.places.find((q) => q.id === st.checked.at(-1)) : st.door
      const [sx, sy] = P(at)
      for (let k = 0; k < 3; k++) {
        ctx.fillStyle = '#9a3b2b'
        ctx.beginPath()
        ctx.arc(sx - 14 + k * 14, sy - 26, 7, 0, 7)
        ctx.fill()
        ctx.fillStyle = '#f0c35a'
        ctx.beginPath()
        ctx.arc(sx - 10 + k * 14, sy - 36, 3 + (still ? 0 : Math.sin(t * 9 + k)), 0, 7)
        ctx.fill()
      }
    }
    const go = find(R, 'go')
    button(ctx, go, st.phase === 'search' ? 'The search' : p ? 'Hide it here' : 'Tap a place to read it', font(15), { primary: !!p && st.phase !== 'search', off: !p || st.phase === 'search' })
  },
  inventory(ctx, st, w, h, { font, t, still }) {
    const R = layouts.inventory(st, w, h),
      V = find(R, 'vault'),
      l = st.lines[Math.min(st.cur, st.lines.length - 1)]
    // The line, the count of lines, and your nerves.
    para(ctx, l.label, 8, 12, w - 128, font(13), gold, 16, 2)
    text(ctx, 'Line ' + Math.min(st.cur + 1, st.lines.length) + ' of ' + st.lines.length, w - 8, 36, font(12, false), dim, 'right')
    text(ctx, 'Nerves', w - 112, 12, font(12), st.near ? pink : dim, 'left')
    ctx.fillStyle = '#ffffff1a'
    ctx.fillRect(w - 112, 22, 104, 7)
    ctx.fillStyle = st.nerves > 0.7 ? red : st.nerves > 0.4 ? gold : mint
    ctx.fillRect(w - 112, 22, 104 * st.nerves, 7)
    rr(ctx, V.x, V.y, V.w, V.h, 12)
    ctx.fillStyle = '#3d3a34'
    ctx.fill()
    // The pile by place value, each group in fives.
    const metal = l.of === 'silver' ? '#c9ced2' : l.of === 'gold' ? '#e2b64a' : '#b08a5a'
    const sizes = [16, 13, 11, 9]
    const g = groupsOf(l.count)
    let y = V.y + 8
    const maxW = V.w * 0.74
    g.forEach((n, k) => {
      if (!n) return
      const size = sizes[k],
        gw = 5 * (size + 2) + 8,
        per = Math.max(1, Math.floor((maxW - 10) / gw))
      text(ctx, n > 0 ? l.units[k] : '', V.x + 10, y + 7, font(12, false), dim, 'left')
      y += 16
      for (let j = 0, q = 0; q * 5 < n; q++) {
        const gx = V.x + 10 + (q % per) * gw,
          gy = y + Math.floor(q / per) * (size + 5)
        for (let m = 0; m < 5 && j < n; m++, j++) {
          ctx.fillStyle = metal
          ctx.fillRect(gx + m * (size + 2), gy, size, size)
          ctx.strokeStyle = '#00000066'
          ctx.lineWidth = 1
          ctx.strokeRect(gx + m * (size + 2) + 0.5, gy + 0.5, size - 1, size - 1)
        }
      }
      y += Math.ceil(Math.ceil(n / 5) / per) * (size + 5) + 4
    })
    // Where the ledger is hidden: it glints when the soldier passes. Don't look.
    const L = find(R, 'ledger')
    ctx.fillStyle = '#2a2622'
    rr(ctx, L.x + 8, L.y + 8, L.w - 16, L.h - 16, 6)
    ctx.fill()
    ctx.strokeStyle = '#6b655a'
    ctx.lineWidth = 2
    for (let k = 1; k < 4; k++) (ctx.beginPath(), ctx.moveTo(L.x + 8 + k * 9, L.y + 10), ctx.lineTo(L.x + 8 + k * 9, L.y + L.h - 10), ctx.stroke())
    if (st.near && !still) {
      ctx.fillStyle = `rgba(240,195,90,${0.25 + 0.2 * Math.sin(t * 5)})`
      ctx.beginPath()
      ctx.arc(L.x + L.w / 2, L.y + L.h / 2, 18, 0, 7)
      ctx.fill()
    }
    const s = soldierAt(st),
      sx = V.x + s.x * V.w,
      sy = V.y + s.y * V.h
    ctx.fillStyle = '#9a3b2b'
    ctx.beginPath()
    ctx.arc(sx, sy, 9, 0, 7)
    ctx.fill()
    ctx.fillStyle = '#cfd6d9'
    ctx.fillRect(sx - 6, sy - 12, 12, 4)
    l.options.forEach((v, i) => button(ctx, find(R, 'call ' + i), money(v), font(16), { off: l.gone.includes(i) }))
    button(ctx, find(R, 'hint'), 'Hint ' + st.hints, font(13), { off: !st.hints })
  },
  petitions(ctx, st, w, h, { font }) {
    const R = layouts.petitions(st, w, h),
      C = find(R, 'card'),
      p = st.items[Math.min(st.cur, st.items.length - 1)]
    para(ctx, st.data.rule, w / 2, 14, w - 20, font(12, false), '#d9c79b', 15, 4, 'center')
    rr(ctx, C.x, C.y, C.w, C.h, 12)
    ctx.fillStyle = '#6b4526'
    ctx.fill()
    rr(ctx, C.x + 6, C.y + 6, C.w - 12, C.h - 12, 8)
    ctx.fillStyle = '#3b2c1e'
    ctx.fill()
    text(ctx, 'Petition ' + Math.min(st.cur + 1, st.items.length) + ' of ' + st.items.length, C.x + 16, C.y + 22, font(12, false), dim, 'left')
    text(ctx, p.from, C.x + 16, C.y + 50, fit(ctx, p.from, C.w - 32, [font(15), font(13), font(12)]), gold, 'left')
    const used = para(ctx, p.text, C.x + 16, C.y + 78, C.w - 32, 'italic ' + font(14, false), '#f1dcb0', 19, Math.floor((C.h - 96) / 19))
    let y = C.y + 84 + used
    for (const c of p.clues || []) {
      if (y > C.y + C.h - 28) break
      ctx.font = font(12)
      const tw = Math.min(C.w - 32, ctx.measureText(c).width + 16)
      rr(ctx, C.x + 16, y, tw, 22, 11)
      ctx.fillStyle = '#8fd0c024'
      ctx.fill()
      text(ctx, c, C.x + 24, y + 11, fit(ctx, c, tw - 12, [font(12), font(12, false)]), mint, 'left')
      y += 28
    }
    button(ctx, find(R, 'hint'), 'Hint ' + st.hints, font(13), { off: !st.hints })
    for (const k of st.piles) {
      const n = st.items.filter((q) => q.filed === k.id).length
      button(ctx, find(R, 'pile ' + k.id), k.label, font(14), { sub: n ? n + ' filed' : 'empty' })
    }
  },
}

// HUD: the line over the canvas, and the note under it ----------------------
const notes = {
  road: { closed: 'Not that way now' },
  greek: { fit: 'It fits', symbol: 'Now tap its Latin letter', crib: 'Now tap a cipher word of the same shape', read: 'It reads.', slide: '' },
  bearers: { counter: 'They counter. Each party says what it refuses', deal: 'Agreed, all three!', set: '', hear: '' },
  auction: {
    open: 'Watch the crier’s eyes. Who bids only after he looks?',
    already: 'Already noted that one',
    nothing: 'Nothing odd just now',
    honest: 'A hand went up first; the crier turned after. Honest',
    grounds: 'The clerk wants more than a hunch: note two tells',
    exposed: 'The clerk’s men lead him away. His bids are struck out',
    poor: 'Your purse won’t stretch to that',
    yours: 'The bid is already yours',
    youbid: 'Your bid',
  },
  hide: { run: 'Running…', hiding: 'Hiding the ledger…', hidden: 'Hidden. The doors give way', searched: 'They search…' },
  inventory: { look: 'You glance at the hiding place. The soldier glances too', hint: 'Aquila shakes his head at one figure' },
  petitions: {},
}
function hud(st) {
  let score = '',
    note = notes[st.id][st.last]
  switch (st.id) {
    case 'road':
      score = 'Stops ' + st.score + '/' + st.need + ' · ' + st.purse + ' d'
      if (st.last === '' && st.data.help) note = st.data.help
      break
    case 'greek':
      score = 'Letters ' + st.score + '/' + st.need + ' · slips ' + st.misses + '/' + st.maxMisses
      if (st.last === '' && st.data.help) note = st.data.help
      if (st.last === 'crib' && st.known[st.crib]) note = st.known[st.crib].clue + '. Tap a cipher word of the same shape'
      if (['nofit', 'gaps', 'wrong', 'hint'].includes(st.last)) note = st.reply
      if (st.last === 'read' && st.data.english?.length) note = st.data.english.join(' ')
      break
    case 'bearers':
      score = 'Round ' + Math.min(st.round + 1, st.rounds) + '/' + st.rounds + ' · agreed ' + st.score + '/' + st.need
      if (st.last === '' && st.data.help) note = st.data.help
      if (st.last === 'counter') {
        const p = st.parties.find((p) => !p.ok)
        if (p) note = p.says
      }
      break
    case 'auction': {
      score = 'Shills named ' + st.score + '/' + st.shills + (st.purse0 > 0 ? ' · purse ' + money(st.purse) : '')
      const pt = st.data.patter
      if (st.last === '' && st.data.help) note = st.data.help
      if (st.last === 'open' && pt?.open?.length) note = pt.open[st.lot % pt.open.length]
      if (st.last === 'bid') note = st.quiet > 2 && pt?.last ? pt.last[1] : st.quiet > 1 && pt?.last ? pt.last[0] : st.log
      if (st.last === 'sold') note = st.log + (pt?.sold ? '. ' + pt.sold : '')
      if (st.last === 'noted') note = 'Noted' + (st.reply ? ': ' + st.reply : ': he bid the moment the crier looked at him')
      if (st.last === 'nothing' && st.reply) note = 'Nothing odd just now. ' + st.reply
      if (st.last === 'wrongful') note = st.data.wrong?.[0] ? st.data.wrong[0].who + ': ' + st.data.wrong[0].line : 'An honest bidder!'
      break
    }
    case 'hide':
      score = st.phase === 'listen' ? 'Read the places, then choose' : st.phase === 'move' ? 'Hide the ledger' : 'The search'
      if (st.last === 'safe') note = st.places[st.hidden]?.why || 'They never looked there'
      break
    case 'inventory':
      score = 'Called ' + st.score + '/' + st.need + ' · wrong ' + st.misses + '/' + st.maxMisses
      note = st.data.help
      if (st.bark && st.barkT > 6) note = st.data.barks ? 'Herennius: ' + st.bark : note
      if (st.last === 'called' || st.last === 'tally') note = st.last === 'tally' && st.data.tallyLine ? st.data.tallyLine : st.reply
      if (st.near) note = 'Hob-nails on the stone. Keep your eyes on the count'
      if (st.last === 'wrong' || st.last === 'look' || st.last === 'hint') note = st.last === 'wrong' ? st.reply : notes.inventory[st.last]
      break
    case 'petitions':
      score = 'Filed ' + st.score + '/' + st.need + ' · slips ' + st.misses + '/' + st.maxMisses
      if (st.reply && st.last === 'wrong') note = st.reply
      if (st.reply && (st.last === 'right' || st.last === 'hint')) note = 'The last one: ' + st.reply
      break
  }
  if (st.status === 'lost') note = why(st)
  return { score, note }
}
function end(st) {
  if (st.status === 'won')
    return { road: 'Formiae', greek: 'It reads', bearers: 'Everyone won', auction: st.gotTarget ? 'It’s yours' : 'The sale is stopped', hide: 'Not found', inventory: 'The tally matches', petitions: 'All filed' }[st.id]
  return { road: 'Packet seized', greek: 'Unreadable', bearers: st.reason === 'walk' ? 'They walked' : 'No deal', auction: st.reason === 'misses' ? 'The clerk gives up' : 'Sold out', hide: st.reason === 'time' ? 'The doors are in' : 'Found', inventory: st.reason === 'nerves' ? 'You looked' : 'Wrong count', petitions: 'Misfiled' }[st.id]
}

// Input -------------------------------------------------------------------
function down(st, r) {
  if (!r) return
  const [kind, a, b] = r.id.split(' ')
  switch (st.id) {
    case 'road':
      if (['talk', 'bribe', 'outrun', 'next', 'ride'].includes(kind)) input(st, kind)
      return
    case 'greek':
      if (kind === 'word') input(st, 'word', +a)
      else if (kind === 'crib') input(st, 'crib', +a)
      else if (kind === 'sym') input(st, 'symbol', a)
      else if (kind === 'let') input(st, 'letter', a)
      else if (kind === 'slide') input(st, 'slide', +a)
      else if (kind === 'cancel') input(st, 'symbol', st.sel)
      else if (['clear', 'hint', 'check', 'key'].includes(kind)) input(st, kind === 'key' ? 'view' : kind)
      return
    case 'bearers':
      if (kind === 'opt') input(st, 'set', a, +b)
      else if (kind === 'term') input(st, 'cycle', a)
      else if (kind === 'party') input(st, 'hear', st.heard === +a ? -1 : +a)
      else if (kind === 'close') input(st, 'hear', -1)
      else if (kind === 'propose') input(st, 'propose')
      return
    case 'auction':
      if (kind === 'bidder') input(st, 'note', +a)
      else if (kind === 'accuse') input(st, 'accuse')
      else if (['bid', 'pass', 'open'].includes(kind)) input(st, kind)
      return
    case 'hide':
      if (kind === 'place') input(st, 'pick', +a)
      else if (kind === 'go') input(st, 'go')
      return
    case 'inventory':
      if (kind === 'call') input(st, 'call', +a)
      else if (kind === 'ledger') input(st, 'look')
      else if (kind === 'hint') input(st, 'hint')
      return
    case 'petitions':
      if (kind === 'pile') input(st, 'file', a)
      else if (kind === 'hint') input(st, 'hint')
  }
}
function key(st, k, isDown, repeat) {
  if (!isDown || repeat) return
  const n = '123456789'.indexOf(k)
  switch (st.id) {
    case 'road':
      if (st.phase === 'event') return n >= 0 && n < 3 && input(st, ['talk', 'bribe', 'outrun'][n])
      if (k === ' ' || k === 'enter') input(st, st.phase === 'after' ? 'next' : 'ride')
      return
    case 'greek':
      if (k === 'enter') return input(st, 'check')
      if (k === 'arrowleft') return input(st, 'slide', -1)
      if (k === 'arrowright') return input(st, 'slide', 1)
      if (st.sel && k.length === 1 && st.latin.includes(k.toUpperCase())) return input(st, 'letter', k.toUpperCase())
      if (st.sel && (k === 'backspace' || k === 'delete')) return input(st, 'clear')
      if (!st.sel && n >= 0 && st.known[n]) return input(st, 'crib', n)
      return
    case 'bearers': {
      const q = 'qwert'.indexOf(k)
      if (q >= 0 && st.terms[q]) input(st, 'cycle', st.terms[q].id)
      else if (n >= 0 && n < st.parties.length) input(st, 'hear', st.heard === n ? -1 : n)
      else if (k === 'enter') input(st, 'propose')
      return
    }
    case 'auction':
      if (n >= 0 && st.bidders[n]) input(st, 'note', n)
      else if (k === 'a') input(st, 'accuse')
      else if (k === 'b') input(st, 'bid')
      else if (k === 'p') input(st, 'pass')
      else if (k === 'enter') input(st, 'open')
      return
    case 'hide':
      if (n >= 0 && st.places[n]) input(st, 'pick', n)
      else if (k === 'enter') input(st, 'go')
      return
    case 'inventory':
      if (n >= 0 && n < 3) input(st, 'call', n)
      else if (k === 'h') input(st, 'hint')
      return
    case 'petitions':
      if (n >= 0 && st.piles[n]) input(st, 'file', st.piles[n].id)
      else if (k === 'h') input(st, 'hint')
  }
}

// One bad frame (a draw error on some odd size or state) must never kill the game: the
// panel's loop calls these every frame, so errors are caught here and logged once.
let warned = false
const safe = (f, fallback) =>
  function (...a) {
    try {
      return f.apply(this, a)
    } catch (e) {
      if (!warned) (warned = true), console.warn('ink2 game frame', e)
      return typeof fallback === 'function' ? fallback(...a) : fallback
    }
  }
export const engine = {
  info,
  tick: safe(tick),
  cap: 0.66,
  maxHeight: 560,
  height,
  // Areas that hold buttons (the map, the vault, the card) go last, so a tap finds the button first.
  regions: safe((st, w, h) => {
    const r = layouts[st.id](st, w, h).filter((r) => r.w > 0),
      big = (x) => ['map', 'vault', 'card'].includes(x.id)
    return [...r.filter((x) => !big(x)), ...r.filter(big)]
  }, []),
  draw: safe((ctx, st, w, h, opts) => {
    ctx.save()
    try {
      draws[st.id](ctx, st, w, h, opts)
    } finally {
      ctx.restore()
    }
  }),
  end,
  hud: safe(hud, { score: '', note: '' }),
  down,
  move: () => {},
  up: () => {},
  key,
}
export const regions = engine.regions
// Mount an ink2 game: play(create(id, {...}), { mount, sound, onEnd(status, st) }).
// Guidance (guide-ui.js, docs/QUESTS.md "Mini-game guidance"): the card from info (goal, touch, keys),
// the ghost and hints from nextHint (tap regions), wrong moves from st.last.
const titles = { road: 'The road', greek: 'The Greek cipher', bearers: 'The bearers’ deal', auction: 'The auction', hide: 'Hide the ledger', inventory: 'The count', petitions: 'The petitions' }
const guideHelp = (st) => {
  const i = info[st.id]
  return i && { key: st.id, title: titles[st.id] || st.id, lines: [i.goal, i.touch].filter(Boolean), picture: 'tap', keys: i.keys }
}
const guideWrongs = () => ['wrong', 'wrongful', 'nofit']
// The ledger's one answer is never pointed at: its hint shows every place again, while he is still choosing.
const shownHint = (st) => (st.id !== 'hide' ? nextHint(st) : st.phase === 'listen' ? firstHint(st) : null)
export function play(st, opts) {
  warned = false
  const g = guide(st, { mount: opts.mount, engine, help: guideHelp, nextHint: shownHint, firstHint, why: firstWhy, wrongs: guideWrongs, idleMs: opts.guide?.idleMs })
  const stop = panel(st, { ...opts, engine: g.engine })
  g.attach()
  const note = opts.mount?.querySelector?.('.mgNote')
  if (note) note.style.minHeight = '2.8em'
  return stop
}

// A repeatable job (ink2-jobs.js): its games one after another in the same mount.
// onEnd(won, reward, results): reward is jobReward(kind, level) when every step was won, else null.
// onStep(st, index) is called as each game starts (W7 can retitle the panel).
export function playJob(kind, { level = 1, random = Math.random, mount, sound, onEnd, onStep }) {
  const plan = jobPlan(kind, { level, random }),
    results = []
  let k = 0,
    stop = null,
    gone = false
  function next() {
    if (gone) return
    if (k >= plan.length) return onEnd?.(true, jobDone(kind, level, results), results)
    const step = plan[k++],
      slice = step.kind === 'slice',
      st = (slice ? createSlice : create)(step.game, { level, random, data: step.data })
    onStep?.(st, k - 1)
    stop = (slice ? playSlice : play)(st, {
      mount,
      sound,
      onEnd(status, s) {
        results.push((slice ? resultSlice : result)(s))
        if (status !== 'won') return onEnd?.(false, null, results)
        next()
      },
    })
  }
  next()
  return () => {
    gone = true
    stop?.()
  }
}
