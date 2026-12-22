// Round 3 (20 Dec, Cameron: "roads should NOT end abruptly"; a rounded cap in open grass is not a fix).
// Every street end must lead somewhere: into another street (a junction), to a gate, a bridge, a building or
// monument it serves, a named place, or off the map. tidyEnds() fixes the plan's street lines in place:
//   1. an end that overshoots a junction by a short stub is trimmed back to the junction;
//   2. an end that stops just short of another street (or that has one a short, clear walk ahead) is
//      extended onto that street's centre line, so the two meet;
//   3. any other end that is not at a destination is trimmed back to its last junction.
// It returns a log of what it did, and endStatus() classifies one end (used by tests/road-ends.test.js).
import { CLASSES } from './streetplan.js'

const ROUND = new Set(['colosseum', 'castrense', 'taurus'])
const half = (st) => {
  const c = CLASSES[st.cls] || CLASSES.street
  return { road: c.carriage / 2 + c.kerb, all: c.carriage / 2 + c.kerb + c.side }
}
const len = (pts) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0)
// The point at distance s along pts, and the pts cut to [0, s].
function pointAt(pts, s) {
  let acc = 0
  for (let i = 1; i < pts.length; i++) {
    const [x, z] = pts[i - 1],
      [X, Z] = pts[i],
      l = Math.hypot(X - x, Z - z)
    if (s <= acc + l || i === pts.length - 1) {
      const f = l ? Math.min(1, Math.max(0, (s - acc) / l)) : 0
      return { x: x + (X - x) * f, z: z + (Z - z) * f, i }
    }
    acc += l
  }
  return { x: pts[0][0], z: pts[0][1], i: 1 }
}
function cut(pts, s) {
  const p = pointAt(pts, s)
  return [...pts.slice(0, p.i), [p.x, p.z]]
}
// Nearest point on a street's centre line, in `at`; returns its distance. (Asked a hundred thousand times as the city
// loads, so nothing is made on the way.)
const at = { x: 0, z: 0 }
function reachOf(st, x, z) {
  const { pts } = st
  let d = Infinity,
    bx = 0,
    bz = 0
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i - 1],
      q = pts[i],
      ex = q[0] - p[0],
      ez = q[1] - p[1],
      l = Math.hypot(ex, ez)
    if (l < 0.01) continue
    const dx = ex / l,
      dz = ez / l,
      t = Math.max(0, Math.min(l, (x - p[0]) * dx + (z - p[1]) * dz)),
      px = p[0] + dx * t,
      pz = p[1] + dz * t,
      e = Math.hypot(px - x, pz - z)
    if (e < d) (d = e), (bx = px), (bz = pz)
  }
  at.x = bx
  at.z = bz
  return d
}
function nearestOn(st, x, z) {
  const d = reachOf(st, x, z)
  return d < Infinity ? { d, x: at.x, z: at.z } : null
}
// Is (x, z) on another street's roadway (or touching its end)?
function onOther(streets, me, x, z, pad = 0) {
  for (const st of streets) {
    if (st === me) continue
    const c = CLASSES[st.cls] || CLASSES.street
    if (reachOf(st, x, z) <= c.carriage / 2 + c.kerb + pad) return st
  }
  return null
}
const ends = (st) => [
  { which: 'start', p: st.pts[0], q: st.pts[1] },
  { which: 'end', p: st.pts.at(-1), q: st.pts.at(-2) },
]
const reversed = (pts) => pts.slice().reverse()

export function endStatus(streets, st, which, ctx) {
  const pts = which === 'start' ? reversed(st.pts) : st.pts // walk towards this end
  const [x, z] = pts.at(-1),
    [px, pz] = pts.at(-2)
  const l = Math.hypot(x - px, z - pz) || 1
  const fx = (x - px) / l,
    fz = (z - pz) / l
  const h = half(st)
  // Junction: its roadway already overlaps another street's roadway at the end (or just ahead of it).
  if (onOther(streets, st, x, z, h.road) || onOther(streets, st, x + fx * (h.road + 1), z + fz * (h.road + 1), 0.5)) return 'junction'
  const { bounds: B } = ctx
  if (x < B.x0 + 40 || x > B.x1 - 40 || z < B.z0 + 40 || z > B.z1 - 40) return 'edge'
  if (ctx.gates.some(([gx, gz]) => Math.hypot(gx - x, gz - z) < 25)) return 'gate'
  if (ctx.bridgeEnds.some(([bx, bz]) => Math.hypot(bx - x, bz - z) < 15)) return 'bridge'
  for (const o of ctx.lots) {
    const c = Math.cos(o.yaw || 0),
      s = Math.sin(o.yaw || 0)
    const u = (x - o.x) * c - (z - o.z) * s,
      v = (x - o.x) * s + (z - o.z) * c
    if (Math.abs(u) < o.w / 2 + h.all + 10 && Math.abs(v) < o.d / 2 + h.all + 10) return 'building'
  }
  if (ctx.places.some(([qx, qz]) => Math.hypot(qx - x, qz - z) < 15)) return 'place'
  return 'dead'
}

function clear(ctx, ax, az, bx, bz, h, skip = null) {
  const l = Math.hypot(bx - ax, bz - az)
  for (let t = 0; t <= l; t += 1) {
    const x = ax + ((bx - ax) * t) / l,
      z = az + ((bz - az) * t) / l
    for (const o of ctx.lots) {
      if (o === skip) continue
      const c = Math.cos(o.yaw || 0),
        s = Math.sin(o.yaw || 0)
      const u = (x - o.x) * c - (z - o.z) * s,
        v = (x - o.x) * s + (z - o.z) * c
      if (Math.abs(u) < o.w / 2 + h - 0.5 && Math.abs(v) < o.d / 2 + h - 0.5) return false
    }
    if (ctx.wet && ctx.wet(x, z)) return false
  }
  return true
}

// How far (x, z) is from the nearest building (round ones to their stands).
function lotGap(ctx, x, z) {
  let g = Infinity
  for (const o of ctx.lots) {
    const c = Math.cos(o.yaw || 0),
      s = Math.sin(o.yaw || 0)
    const u = (x - o.x) * c - (z - o.z) * s,
      v = (x - o.x) * s + (z - o.z) * c
    const round = ROUND.has(o.kind),
      e = round ? Math.max(1, Math.hypot(u / (o.w * 0.48), v / (o.d * 0.48))) : 1
    const cu = round ? u / e : Math.max(-o.w / 2, Math.min(o.w / 2, u)),
      cv = round ? v / e : Math.max(-o.d / 2, Math.min(o.d / 2, v))
    g = Math.min(g, Math.hypot(u - cu, v - cv))
  }
  return g
}
export function tidyEnds(streets, ctx) {
  const log = []
  const set = (st, which, pts) => (st.pts = which === 'start' ? reversed(pts) : pts)
  // 0. Two streets that stop close to each other, end to end (a jog of a few metres): both run on to the
  //    point between them, so they meet in one place instead of overlapping side by side with two ends.
  const tips = streets.flatMap((st) => ['start', 'end'].map((which) => ({ st, which })))
  const tip = ({ st, which }) => (which === 'start' ? st.pts[0] : st.pts.at(-1))
  // 0a. One street carrying straight on as another (A's end and B's start, same heading) but stopping
  //     beside or past it: A ends exactly where B begins, so the two make one continuous street.
  const flowOut = (t) => {
    const pts = t.which === 'start' ? reversed(t.st.pts) : t.st.pts
    const [x, z] = pts.at(-1),
      [px, pz] = pts.at(-2)
    const l = Math.hypot(x - px, z - pz) || 1
    return [(x - px) / l, (z - pz) / l]
  }
  for (const A of tips)
    for (const B of tips) {
      if (A.st === B.st) continue
      const [ax, az] = tip(A),
        [bx, bz] = tip(B)
      const d = Math.hypot(ax - bx, az - bz)
      if (d < 0.3 || d > 16) continue
      const fa = flowOut(A),
        fb = flowOut(B) // B's outward is against the flow into B
      if (fa[0] * -fb[0] + fa[1] * -fb[1] < 0.9) continue
      // A has reached or passed B's tip (or sits beside it), never a gap ahead of it.
      if ((bx - ax) * fa[0] + (bz - az) * fa[1] > 2) continue
      const pts = A.which === 'start' ? reversed(A.st.pts) : A.st.pts.slice()
      const [px, pz] = pts.at(-2)
      if ((bx - px) * fa[0] + (bz - pz) * fa[1] < 10) continue
      pts[pts.length - 1] = [bx, bz]
      set(A.st, A.which, pts)
      log.push({ key: A.st.key + ' > ' + B.st.key, which: A.which, at: [Math.round(ax), Math.round(az)], fix: 'carries on as ' + B.st.key + ' (was ' + Math.round(d) + ' m off its start)' })
    }
  const root = tips.map((_, i) => i)
  const find = (i) => (root[i] === i ? i : (root[i] = find(root[i])))
  for (let i = 0; i < tips.length; i++)
    for (let j = i + 1; j < tips.length; j++) {
      if (tips[i].st === tips[j].st) continue
      const [ax, az] = tip(tips[i]),
        [bx, bz] = tip(tips[j])
      if (Math.hypot(ax - bx, az - bz) <= 16) root[find(i)] = find(j)
    }
  const groups = new Map()
  tips.forEach((t, i) => (groups.get(find(i)) || groups.set(find(i), []).get(find(i))).push(t))
  for (const g of groups.values()) {
    if (g.length !== 2 || g[0].st === g[1].st) continue // pairs only: where three or more meet, the plan already joins them
    const at = g.map(tip)
    const m = [at.reduce((s, p) => s + p[0], 0) / g.length, at.reduce((s, p) => s + p[1], 0) / g.length]
    const spread = Math.max(...at.map((p) => Math.hypot(p[0] - m[0], p[1] - m[1])))
    if (spread < 0.5 || spread > 8) continue
    // Only where the short legs to the meeting point cross nothing built.
    if (!g.every((t) => {
      const [x, z] = tip(t)
      return clear(ctx, x, z, m[0], m[1], half(t.st).road)
    })) continue
    const dir = (t) => {
      const pts = t.which === 'start' ? reversed(t.st.pts) : t.st.pts
      const [x, z] = pts.at(-1),
        [px, pz] = pts.at(-2)
      const l = Math.hypot(x - px, z - pz) || 1
      return [(x - px) / l, (z - pz) / l]
    }
    const [fa, fb] = g.map(dir)
    if (fa[0] * fb[0] + fa[1] * fb[1] < -0.5) {
      // Head on, side by side (a jog): pull both back and run the first on to the second in one easy S-bend.
      const [A, B] = g
      const pa = A.which === 'start' ? reversed(A.st.pts) : A.st.pts.slice(),
        pb = B.which === 'start' ? reversed(B.st.pts) : B.st.pts.slice()
      const back = Math.min(12, len(pa) - 8, len(pb) - 8)
      if (back < 4) continue
      const ca = cut(pa, len(pa) - back),
        cb = cut(pb, len(pb) - back)
      set(A.st, A.which, [...ca, cb.at(-1)])
      set(B.st, B.which, cb)
    } else {
      // At an angle: both run on to the point between them, if it lies ahead of each.
      if (!g.every((t, i) => {
        const [x, z] = tip(t),
          f = i ? fb : fa
        return (m[0] - x) * f[0] + (m[1] - z) * f[1] > 0
      })) continue
      for (const t of g) {
        const pts = t.which === 'start' ? reversed(t.st.pts) : t.st.pts.slice()
        pts.push(m)
        set(t.st, t.which, pts)
      }
    }
    log.push({ key: g.map((t) => t.st.key).join(' + '), which: '', at: m.map(Math.round), fix: 'met at one point (ends were up to ' + Math.round(2 * spread) + ' m apart)' })
  }
  for (let pass = 0; pass < 2; pass++)
    for (const st of streets)
      for (const which of ['start', 'end']) {
        if (len(st.pts) < 8) continue
        const pts = which === 'start' ? reversed(st.pts) : st.pts.slice()
        const L = len(pts)
        const h = half(st)
        const [x, z] = pts.at(-1)
        const status = endStatus(streets, st, which, ctx)
        // 1. A stub past a junction (up to 40 m): end at the junction.
        let back = null
        for (let s = 2; s <= Math.min(40, L - 8); s += 1) {
          const p = pointAt(pts, L - s)
          const other = onOther(streets, st, p.x, p.z, 0)
          if (other) {
            const n = nearestOn(other, p.x, p.z)
            // Run on to the other street's centre line, so the two roadways overlap fully.
            const m = nearestOn({ pts }, n.x, n.z)
            back = { s, other, end: [m.x, m.z] }
            break
          }
        }
        if (status !== 'junction' && back && (status === 'dead' || back.s <= 30)) {
          const kept = cut(pts, L - back.s)
          kept[kept.length - 1] = back.end
          set(st, which, kept)
          log.push({ key: st.key, which, at: [Math.round(x), Math.round(z)], fix: 'trimmed ' + back.s + ' m stub to ' + back.other.key })
          continue
        }
        if (status === 'junction') continue
        // 2. Another street close by, ahead or beside (and nothing built in between): run on to it.
        const [px, pz] = pts.at(-2)
        const l = Math.hypot(x - px, z - pz) || 1
        const fx = (x - px) / l,
          fz = (z - pz) / l
        let join = null
        for (const other of streets) {
          if (other === st) continue
          const n = nearestOn(other, x, z)
          if (!n) continue
          const reach = status === 'dead' ? 95 : 14
          const ahead = ((n.x - x) * fx + (n.z - z) * fz) / Math.max(0.01, n.d)
          if (n.d < reach && ahead > 0.35 && (!join || n.d < join.d) && clear(ctx, x, z, n.x, n.z, h.road))
            join = { ...n, other }
        }
        if (join) {
          set(st, which, [...pts, [join.x, join.z]])
          log.push({ key: st.key, which, at: [Math.round(x), Math.round(z)], fix: 'extended ' + Math.round(join.d) + ' m to ' + join.other.key })
          continue
        }
        // A street that serves a building runs right up to its front, not to a stop in the grass short of it.
        // Another street's loose end close by (up to 45 m, not back the way it came): link the two.
        if (status === 'dead' || (status === 'building' && lotGap(ctx, x, z) > h.all + 8)) {
          let link = null
          for (const o of streets) {
            if (o === st) continue
            for (const ow of ['start', 'end']) {
              const [ox, oz] = ow === 'start' ? o.pts[0] : o.pts.at(-1)
              const d = Math.hypot(ox - x, oz - z)
              if (d < 16 || d > 45) continue
              if (endStatus(streets, o, ow, ctx) === 'junction') continue
              if (((ox - x) * fx + (oz - z) * fz) / d < -0.2) continue
              if ((!link || d < link.d) && clear(ctx, x, z, ox, oz, h.road)) link = { d, ox, oz, o }
            }
          }
          if (link) {
            set(st, which, [...pts, [link.ox, link.oz]])
            log.push({ key: st.key, which, at: [Math.round(x), Math.round(z)], fix: 'linked ' + Math.round(link.d) + ' m to the end of ' + link.o.key })
            continue
          }
        }
        if (status === 'building') {
          let best = null
          for (const o of ctx.lots) {
            const c = Math.cos(o.yaw || 0),
              s = Math.sin(o.yaw || 0)
            const u = (x - o.x) * c - (z - o.z) * s,
              v = (x - o.x) * s + (z - o.z) * c
            // Round buildings (the amphitheatres) are measured to their ellipse, not their bounding box.
            const round = ROUND.has(o.kind),
              e = round ? Math.max(1, Math.hypot(u / (o.w * 0.48), v / (o.d * 0.48))) : 1 // the stands, not the lot's plaza
            const cu = round ? u / e : Math.max(-o.w / 2, Math.min(o.w / 2, u)),
              cv = round ? v / e : Math.max(-o.d / 2, Math.min(o.d / 2, v))
            const gap = Math.hypot(u - cu, v - cv)
            // Only a building ahead of the end (or touching it): never swing off sideways to one.
            const bx = o.x + cu * c + cv * s,
              bz = o.z - cu * s + cv * c
            const ahead = ((bx - x) * fx + (bz - z) * fz) / Math.max(0.01, gap)
            if (gap > 1 && ahead < 0.5) continue
            if (!best || gap < best.gap) best = { gap, o, cu, cv, u, v, c, s }
          }
          const want = h.all + (ROUND.has(best?.o.kind) ? 4.5 : 1)
          if (best && best.gap > want + 2 && best.gap - want <= 20) {
            const { o, cu, cv, u, v, c, s, gap } = best
            const f = want / gap
            const tu = cu + (u - cu) * f,
              tv = cv + (v - cv) * f
            const tx = o.x + tu * c + tv * s,
              tz = o.z - tu * s + tv * c
            if (clear(ctx, x, z, tx, tz, h.road, ROUND.has(o.kind) ? o : null)) {
              set(st, which, [...pts, [tx, tz]])
              log.push({ key: st.key, which, at: [Math.round(x), Math.round(z)], fix: 'ran on ' + Math.round(gap - want) + ' m up to the ' + o.kind })
            }
          }
          continue
        }
        if (status !== 'dead') continue
        // A country road runs on, straight, off the edge of the map (it leads out of Rome).
        {
          const B = ctx.bounds
          const tx = fx > 0 ? (B.x1 - x) / fx : fx < 0 ? (B.x0 - x) / fx : Infinity,
            tz = fz > 0 ? (B.z1 - z) / fz : fz < 0 ? (B.z0 - z) / fz : Infinity
          const t = Math.min(tx, tz)
          // Straight on, or else square to the nearest edge.
          const edges = [
            [B.x0 - x, -1, 0],
            [x - B.x1, 1, 0],
            [B.z0 - z, 0, -1],
            [z - B.z1, 0, 1],
          ].map(([d, ex, ez]) => [Math.abs(d), ex, ez])
          const [te, ex, ez] = edges.sort((a, b) => a[0] - b[0])[0]
          const tries = [
            [t, fx, fz],
            [te, ex, ez],
          ].filter(([d, ax, az]) => d < (st.cls === 'via' ? 700 : 250) && ax * fx + az * fz > 0.3)
          const go = tries.find(([d, ax, az]) => clear(ctx, x, z, x + ax * d, z + az * d, h.road))
          if (go) {
            const [d, ax, az] = go
            set(st, which, [...pts, [x + ax * d, z + az * d]])
            log.push({ key: st.key, which, at: [Math.round(x), Math.round(z)], fix: 'ran on ' + Math.round(d) + ' m off the map edge' })
            continue
          }
        }
        // A building it can serve, within a short walk: run up to its front.
        {
          let best = null
          for (const o of ctx.lots) {
            const c = Math.cos(o.yaw || 0),
              s = Math.sin(o.yaw || 0)
            const u = (x - o.x) * c - (z - o.z) * s,
              v = (x - o.x) * s + (z - o.z) * c
            const cu = Math.max(-o.w / 2, Math.min(o.w / 2, u)),
              cv = Math.max(-o.d / 2, Math.min(o.d / 2, v))
            const gap = Math.hypot(u - cu, v - cv)
            if (gap < 3 || gap > 220) continue
            const k = (gap - h.all - 2) / gap
            const tu = cu + (u - cu) * (1 - k),
              tv = cv + (v - cv) * (1 - k)
            const tx = o.x + tu * c + tv * s,
              tz = o.z - tu * s + tv * c
            if ((!best || gap < best.gap) && clear(ctx, x, z, tx, tz, h.road)) best = { gap, tx, tz, o }
          }
          if (best) {
            set(st, which, [...pts, [best.tx, best.tz]])
            log.push({ key: st.key, which, at: [Math.round(x), Math.round(z)], fix: 'extended ' + Math.round(best.gap) + ' m to the ' + best.o.kind })
            continue
          }
        }
        // 3. Nowhere to go: back to the last junction.
        let last = null
        for (let s = 2; s <= L - 8; s += 1) {
          const p = pointAt(pts, L - s)
          if (onOther(streets, st, p.x, p.z, 0)) {
            last = s
            break
          }
        }
        if (last !== null && last <= 150) {
          set(st, which, cut(pts, L - last + h.road))
          log.push({ key: st.key, which, at: [Math.round(x), Math.round(z)], fix: 'trimmed ' + last + ' m dead end back to its junction' })
        } else log.push({ key: st.key, which, at: [Math.round(x), Math.round(z)], fix: last === null ? 'none (no junction to trim to)' : 'none (' + last + ' m from its junction: left)' })
      }
  return log
}
export { ends }
// A bridge must lead on to a street at both ends. Where a deck end has no street, add a short approach: on
// along the deck's axis, then to the nearest street (if the way is clear). Returns the approaches added.
// A street that crosses the river beside a bridge (not on it) is put on to the bridge: the stretch over the
// water is replaced by the deck's own line, with the street coming on and off along the deck's axis.
export function onToBridges(streets, ctx, decks) {
  const log = []
  for (const st of streets)
    for (let i = 1; i < st.pts.length; i++) {
      const [ax, az] = st.pts[i - 1],
        [bx, bz] = st.pts[i]
      const l = Math.hypot(bx - ax, bz - az)
      if (l < 1) continue
      const dx = (bx - ax) / l,
        dz = (bz - az) / l
      let wet = false
      for (let t = 0; t <= l && !wet; t += 2) wet = ctx.wet(ax + dx * t, az + dz * t)
      if (!wet) continue
      let best = null
      for (const d of decks) {
        if (Math.abs(d.dx * dx + d.dz * dz) < 0.85) continue
        const t = Math.max(0, Math.min(l, (d.x - ax) * dx + (d.z - az) * dz))
        const off = Math.hypot(ax + dx * t - d.x, az + dz * t - d.z)
        if (off < 40 && (!best || off < best.off)) best = { d, off }
      }
      if (!best) continue
      const d = best.d
      const e1 = [d.x - (d.dx * d.length) / 2, d.z - (d.dz * d.length) / 2],
        e2 = [d.x + (d.dx * d.length) / 2, d.z + (d.dz * d.length) / 2]
      const along = (p) => (p[0] - ax) * dx + (p[1] - az) * dz
      const [n1, n2] = along(e1) < along(e2) ? [e1, e2] : [e2, e1]
      const k = Math.sign(along(n2) - along(n1)) * 6
      const out1 = [n1[0] - (d.dx * k * Math.sign(d.dx * dx + d.dz * dz)), n1[1] - (d.dz * k * Math.sign(d.dx * dx + d.dz * dz))]
      const out2 = [n2[0] + (d.dx * k * Math.sign(d.dx * dx + d.dz * dz)), n2[1] + (d.dz * k * Math.sign(d.dx * dx + d.dz * dz))]
      if (along(out1) < 1 || along(out2) > l - 1) continue
      st.pts.splice(i, 0, out1, n1, n2, out2)
      log.push({ key: st.key, deck: [Math.round(d.x), Math.round(d.z)], was: Math.round(best.off) + ' m beside it' })
      i += 4
    }
  return log
}
export function bridgeApproaches(streets, ctx, decks) {
  const added = []
  let n = 0
  for (const d of decks)
    for (const s of [1, -1]) {
      const ex = d.x + (s * d.dx * d.length) / 2,
        ez = d.z + (s * d.dz * d.length) / 2
      let best = null
      for (const st of streets) {
        const p = nearestOn(st, ex, ez)
        if (p && (!best || p.d < best.d)) best = { ...p, st }
      }
      if (!best || best.d < half(best.st).all + 2) continue // a street already runs on from it
      // Two decks meeting on an island: the decks carry on into each other.
      if (decks.some((o) => o !== d && [1, -1].some((k) => Math.hypot(o.x + (k * o.dx * o.length) / 2 - ex, o.z + (k * o.dz * o.length) / 2 - ez) < 3))) continue
      if (best.d > 100) continue
      const fx = s * d.dx,
        fz = s * d.dz
      // A street that already stops beside the deck end just runs on to it.
      let tipHit = null
      for (const st2 of streets)
        for (const which of ['start', 'end']) {
          const p = which === 'start' ? st2.pts[0] : st2.pts.at(-1)
          const dd = Math.hypot(p[0] - ex, p[1] - ez)
          if (dd < 22 && (!tipHit || dd < tipHit.dd)) tipHit = { dd, st2, which }
        }
      if (tipHit) {
        const { st2, which } = tipHit
        const pts2 = which === 'start' ? reversed(st2.pts) : st2.pts.slice()
        // Come in along the deck's axis for the last few metres.
        const ix = ex + fx * 6,
          iz = ez + fz * 6
        const [lx, lz] = pts2.at(-1)
        if (Math.hypot(lx - ix, lz - iz) > 1.5) pts2.push([ix, iz])
        pts2.push([ex, ez])
        if (clear(ctx, lx, lz, ix, iz, half(st2).road)) {
          st2.pts = which === 'start' ? reversed(pts2) : pts2
          added.push({ key: st2.key, at: [Math.round(ex), Math.round(ez)], to: 'bridge', len: Math.round(tipHit.dd) })
          continue
        }
      }
      // Straight on along the deck's axis to the first street it meets (within 90 m)...
      let hit = null
      for (const st of streets)
        for (let i = 1; i < st.pts.length; i++) {
          const [ax, az] = st.pts[i - 1],
            [bx, bz] = st.pts[i]
          const sx = bx - ax,
            sz = bz - az
          const den = fx * sz - fz * sx
          if (Math.abs(den) < 1e-6) continue
          const t = ((ax - ex) * sz - (az - ez) * sx) / den,
            u = ((ax - ex) * fz - (az - ez) * fx) / den
          if (t > 2 && t < 90 && u >= 0 && u <= 1 && (!hit || t < hit.t)) hit = { t, x: ex + fx * t, z: ez + fz * t, st }
        }
      let pts
      if (hit) pts = [[ex, ez], [hit.x, hit.z]]
      else {
        // ...or on 10 m, then to the nearest street point ahead.
        // ...or straight on a little way, then an easy turn (under 60 degrees) on to the nearest street.
        let go = null
        for (const leg of [10, 16, 24, 32, 44, 60]) {
          const ox = ex + fx * leg,
            oz = ez + fz * leg
          for (const st2 of streets) {
            const tgt = nearestOn(st2, ox, oz)
            if (!tgt || tgt.d > 70) continue
            const cos = ((tgt.x - ox) * fx + (tgt.z - oz) * fz) / Math.max(0.01, tgt.d)
            if (cos < 0.5 && tgt.d > 1) continue
            if (!go || leg + tgt.d < go.cost) go = { cost: leg + tgt.d, pts: [[ex, ez], [ox, oz], [tgt.x, tgt.z]], st: st2 }
          }
          if (go) break
        }
        // ...or on to the loose end of a street near by (a street that stops short of the bridge).
        if (!go)
          for (const st2 of streets)
            for (const p of [st2.pts[0], st2.pts.at(-1)]) {
              const ox = ex + fx * 10,
                oz = ez + fz * 10
              const d = Math.hypot(p[0] - ox, p[1] - oz)
              if (d > 100 || ((p[0] - ox) * fx + (p[1] - oz) * fz) / d < 0) continue
              if (!go || d < go.cost) go = { cost: d, pts: [[ex, ez], [ox, oz], [p[0], p[1]]], st: st2 }
            }
        if (!go) continue
        pts = go.pts
        best.st = go.st
      }
      const st = { key: 'pons-approach-' + n++, cls: 'street', pts }
      if (!pts.every((p, i) => !i || clear(ctx, pts[i - 1][0], pts[i - 1][1], p[0], p[1], half(st).road))) continue
      streets.push(st)
      added.push({ key: st.key, at: [Math.round(ex), Math.round(ez)], to: (hit ? hit.st : best.st).key, len: Math.round(len(pts)) })
    }
  return added
}
