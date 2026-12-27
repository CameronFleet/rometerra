// Round 14: road traffic. Pedestrians, litters and carts move along the named
// streets (viae.js) with lane keeping, car-following, yielding to Lucius and
// a density that follows the hour in Rome and an adaptive cap.
// Pure logic, no three.js: art.js draws it (traffic-view.js), the tests run it.
import { atOnce } from './turns.js'
import { viae } from './viae.js'
import { walkable } from './world.js'
import { bernerQuota } from './berners.js'
import { sight } from './detail.js'

export const KINDS = {
  citizen: { foot: 1, speed: [1.05, 1.5], len: 0.7, w: 0.7 },
  amphora: { foot: 1, speed: [0.85, 1.15], len: 0.8, w: 0.8 }, // a slave with an amphora on his shoulder
  porter: { foot: 1, speed: [0.9, 1.2], len: 0.8, w: 0.8 },
  soldier: { foot: 1, speed: [1.3, 1.6], len: 0.7, w: 0.8 },
  vendor: { foot: 1, speed: [0.8, 1.1], len: 0.8, w: 0.8 },
  toga: { foot: 1, speed: [0.9, 1.2], len: 0.7, w: 0.8 },
  woman: { foot: 1, speed: [0.95, 1.3], len: 0.7, w: 0.7 },
  litter: { foot: 0, speed: [0.9, 1.1], len: 2.9, w: 1.4 }, // lectica on four bearers, in the roadway
  handcart: { foot: 0, speed: [1, 1.3], len: 2.3, w: 1.1 },
  mulecart: { foot: 0, speed: [1.3, 1.7], len: 4.8, w: 1.7, heavy: 1 },
  oxcart: { foot: 0, speed: [0.75, 0.95], len: 5.8, w: 1.9, heavy: 1 }, // plaustrum, solid wheels
  // Easter egg: a Bernese mountain dog pulling a milk cart. Never in the hourly
  // mix; fill() keeps bernerQuota() of them about in town (berners.js).
  bernercart: { foot: 0, speed: [0.95, 1.25], len: 3, w: 1.1 }, // drawn 1.12x (traffic-view.js)
}
export const FOOT = ['citizen', 'amphora', 'porter', 'soldier', 'vendor', 'toga', 'woman']
export const WHEELED = ['litter', 'handcart', 'mulecart', 'oxcart', 'bernercart']

// Hours in Rome. The Lex Julia Municipalis (c. 45 BC, so a law still to come
// in January 49 BC) kept wagons off the city streets from sunrise to the
// tenth hour, except for temple and public building work. In December that
// is about 07:30 to 15:00. We use it as flavour: by day the town has
// handcarts and litters and only the odd stone or timber wagon; heavy carts
// come in at dusk and work through the night. Outside town the roads carry
// carts at any hour.
export function curfew(hour) {
  return hour >= 7.5 && hour < 15
}
export function mix(hour, urban) {
  const day = hour >= 7 && hour < 18.5
  const night = hour >= 21 || hour < 5.5
  const foot = {
    citizen: 6, amphora: 2.4, porter: 1.6, soldier: night ? 0.3 : 0.7, vendor: day ? 1.8 : 0.3, toga: day ? 1.6 : 0.4, woman: day ? 2 : 0.5,
  }
  let wheeled
  if (!urban) wheeled = { litter: 0.2, handcart: 1, mulecart: 2.4, oxcart: 2 }
  else if (curfew(hour)) wheeled = { litter: 2.2, handcart: 3, mulecart: 0.25, oxcart: 0.35 }
  else wheeled = { litter: night ? 0.1 : 0.8, handcart: 1, mulecart: 3, oxcart: 2.4 }
  return { foot, wheeled }
}
// People per metre of lane near Lucius, and wheels per metre of roadway.
export function density(hour, urban) {
  const night = hour >= 21 || hour < 5.5
  const dusk = !night && (hour < 7 || hour >= 18.5)
  const foot = urban ? (night ? 1 / 30 : dusk ? 1 / 14 : 1 / 7) : night ? 1 / 120 : 1 / 34
  const wheeled = urban ? (curfew(hour) ? 1 / 70 : night ? 1 / 38 : 1 / 50) : night ? 1 / 160 : 1 / 80
  return { foot, wheeled }
}
// Hard caps for what is simulated and drawn at once, by device.
export const CAPS = {
  phone: { foot: 64, wheeled: 9 },
  desktop: { foot: 140, wheeled: 18 },
}
// Adaptive scale on the caps: drops quickly when frames run long, creeps back.
export function governor({ target = 1000 / 50, floor = 0.3 } = {}) {
  let ema = 1000 / 60,
    scale = 1,
    clock = 0
  return {
    get scale() {
      return scale
    },
    get ema() {
      return ema
    },
    frame(dtMs) {
      if (!(dtMs > 0) || dtMs > 250) return scale // tab switches and stalls
      ema += (dtMs - ema) * 0.06
      clock += dtMs
      if (clock < 800) return scale
      clock = 0
      if (ema > target * 1.08) scale = Math.max(floor, scale * 0.82)
      else if (ema < target * 0.8) scale = Math.min(1, scale + 0.05)
      return scale
    },
  }
}

const open = (x, z) => walkable(Math.round(x), Math.round(z))
// How far oncoming carts on a one-file roadway pull over to pass.
export const PULL = 0.62
// Which side traffic keeps to: +1 right, -1 left. No Roman rule is known.
// Poehler's study of the kerb and rut wear at Pompeii found carts kept to the
// middle where they could and to the RIGHT where a street had two lanes; a
// left-hand claim from a Roman quarry near Swindon is unverified. So right
// (docs/ROADS.md, "Traffic"). Flip to -1 for keep-left.
export const KEEP = -1
// Build lane runs: every named section, both directions, a footway lane on
// each side and a roadway lane each way, sampled every metre and split where
// a building, monument or the river cuts the line. Wheeled runs also need
// their full width clear.
export const network = (o) => atOnce(networkSteps(o))
export function* networkSteps({ sections = viae, step = 1, check = open } = {}) {
  const runs = []
  for (const v of sections) {
    yield 'pause'
    // Two-way everywhere, keeping to the KEEP side. Offsets are along the
    // traveller's right-hand normal, so a negative offset is on his left.
    // Footways: both directions on each side, each keeping to its KEEP half.
    // A narrow footway (under 1.4 m) is one file each way, and people
    // passing step aside (step()).
    const fw = v.carriage / 2 + v.kerb + v.side / 2
    const tightFoot = v.side < 1.4
    const split = tightFoot ? 0.15 : v.side / 4
    const lanes = []
    for (const s of [1, -1]) for (const dir of [1, -1]) lanes.push([dir, s * dir * fw + KEEP * split, 'foot', s * dir, 'f' + s, tightFoot])
    // Roadway: one lane each way, either side of the crown; a narrow roadway is one
    // shared file, and oncoming wheels pull aside and one waits.
    // (None where there are only people: the bigger city's stairs and its ways up the hills.)
    if (v.carts === false) {
    } else if (v.carriage >= 4) lanes.push([1, (KEEP * v.carriage) / 4, 'wheeled', 0, 'r', false], [-1, (KEEP * v.carriage) / 4, 'wheeled', 0, 'r', false])
    else lanes.push([1, 0, 'narrow', 0, 'r', true], [-1, 0, 'narrow', 0, 'r', true])
    // Sample along the centre line, once for all its lanes: x, z and direction of each point in one row.
    const row = []
    for (const q of v.segs) for (let t = 0; t < q.l; t += step) row.push(q.x + q.dx * t, q.z + q.dz * t, q.dx, q.dz)
    const last = v.segs.at(-1)
    if (last) row.push(last.X, last.Z, last.dx, last.dz)
    for (const [dir, off, type, out, side, tight] of lanes) {
      // In travel direction; offset to the right.
      let cur = null
      const clear = type === 'wheeled' ? 1.1 : 0
      const flush = () => {
        // (Half a million points, kept without the spare room a growing list has. The places to the last digit: a hair off, and
        // one on the border of two metres of ground is on the closed one.)
        if (cur && cur.xs.length * step >= (type === 'foot' ? 10 : 22)) {
          for (const k of ['xs', 'zs']) cur[k] = Float64Array.from(cur[k])
          for (const k of ['hx', 'hz']) cur[k] = Float32Array.from(cur[k])
          runs.push(cur)
        }
        cur = null
      }
      for (let n = 0; n < row.length; n += 4) {
        const at = dir < 0 ? row.length - 4 - n : n,
          x = row[at],
          z = row[at + 1],
          dx = row[at + 2] * dir,
          dz = row[at + 3] * dir
        // Right-hand normal of the travel direction.
        const nx = -dz,
          nz = dx
        const px = x + nx * off,
          pz = z + nz * off
        const ok = check(px, pz) && (!clear || (check(px + nx * clear, pz + nz * clear) && check(px - nx * clear, pz - nz * clear)))
        if (!ok) {
          flush()
          continue
        }
        // out: which way (+1 his right, -1 his left) the shopfronts are; pair: the lanes that share a strip both ways.
        if (!cur) cur = { id: 0, via: v.key, urban: v.urban, type, dir, out, pair: v.key + '|' + side, tight, share: type === 'wheeled' ? 1 : 0.5, xs: [], zs: [], hx: [], hz: [] }
        cur.xs.push(px)
        cur.zs.push(pz)
        cur.hx.push(dx)
        cur.hz.push(dz)
      }
      flush()
    }
  }
  runs.forEach((r, i) => {
    r.id = i
    r.len = (r.xs.length - 1) * step
    r.step = step
    r.next = []
  })
  // Junctions: a run's end leads on to any run of the same use starting near it.
  const starts = new Map()
  const k = (x, z) => Math.floor(x / 12) * 65536 + Math.floor(z / 12)
  for (const r of runs) {
    const key = k(r.xs[0], r.zs[0])
    if (!starts.has(key)) starts.set(key, [])
    starts.get(key).push(r)
  }
  for (const r of runs) {
    const ex = r.xs.at(-1),
      ez = r.zs.at(-1)
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++)
        for (const o of starts.get(k(ex + i * 12, ez + j * 12)) || []) {
          if (o === r || (o.type === 'foot') !== (r.type === 'foot')) continue
          if (Math.hypot(o.xs[0] - ex, o.zs[0] - ez) > 3.5) continue
          if (o.hx[0] * r.hx.at(-1) + o.hz[0] * r.hz.at(-1) < -0.2) continue
          r.next.push(o.id)
        }
  }
  // Spawn index: a point every 4 m in 24 m cells.
  const cells = new Map()
  for (const r of runs)
    for (let i = 0; i < r.xs.length; i += 4) {
      const key = Math.floor(r.xs[i] / 24) * 65536 + Math.floor(r.zs[i] / 24)
      if (!cells.has(key)) cells.set(key, [])
      cells.get(key).push(r.id, i)
    }
  return { runs, cells, step }
}

const pickWeighted = (w, r) => {
  let total = 0
  for (const k in w) total += w[k]
  let x = r() * total
  for (const k in w) if ((x -= w[k]) <= 0) return k
  return Object.keys(w)[0]
}

// The simulation. `rand` is injected so the tests are repeatable.
export function traffic({ net = network(), caps = CAPS.desktop, rand = Math.random, radius = 74 } = {}) {
  const agents = []
  const byRun = new Map()
  const gov = governor()
  let tick = 0,
    seq = 0,
    want = { foot: 0, wheeled: 0 },
    filled = false,
    // M1 city mood: a factor on the caps (flight 0.35). When it drops, the surplus
    // goes indoors at once, near or far (shutters down); when it rises, the
    // street refills from the edge of the fog as usual.
    mood = 1,
    thin = false,
    share = sight.crowd,
    calm = false // a new journey's first moments: no cart is sent out
  const nudge = { x: 0, z: 0 }
  const groups = new Map()
  const at = { x: 0, z: 0, hx: 0, hz: 1 }
  function point(r, s) {
    const f = Math.max(0, Math.min(r.xs.length - 1.0001, s / r.step)),
      i = Math.floor(f),
      u = f - i
    at.x = r.xs[i] + (r.xs[i + 1] - r.xs[i]) * u
    at.z = r.zs[i] + (r.zs[i + 1] - r.zs[i]) * u
    at.hx = r.hx[i]
    at.hz = r.hz[i]
    return at
  }
  // Lane-metres near a point, split into town and country, foot and wheeled.
  function nearby(p) {
    const out = { foot: [0, 0], wheeled: [0, 0], spots: [] }
    const R = radius * sight.folk,
      cx = Math.floor(p.x / 24),
      cz = Math.floor(p.z / 24),
      n = Math.ceil(R / 24)
    for (let i = -n; i <= n; i++)
      for (let j = -n; j <= n; j++) {
        const list = net.cells.get((cx + i) * 65536 + cz + j)
        if (!list) continue
        for (let q = 0; q < list.length; q += 2) {
          const r = net.runs[list[q]],
            idx = list[q + 1]
          const d = Math.hypot(r.xs[idx] - p.x, r.zs[idx] - p.z)
          if (d > R) continue
          const use = r.type === 'foot' ? 'foot' : 'wheeled'
          out[use][r.urban ? 0 : 1] += 4 * r.step * r.share // lanes sharing one strip count once
          out.spots.push(r, idx, d)
        }
      }
    return out
  }
  function crowded(r, s, len) {
    for (const a of byRun.get(r.id) || []) if (Math.abs(a.s - s) < (a.len + len) / 2 + 2) return true
    return false
  }
  function spawn(kind, r, idx) {
    const K = KINDS[kind]
    const s = idx * r.step
    if (s < K.len || s > r.len - K.len || crowded(r, s, K.len)) return null
    // Never appear head-on to someone coming the other way on a shared strip.
    if (r.tight) {
      const { x, z } = point(r, s)
      for (const o of agents) if (o.run.pair === r.pair && Math.hypot(o.x - x, o.z - z) < (o.len + K.len) / 2 + (K.foot ? 2 : 12)) return null
    }
    const a = {
      kind,
      foot: !!K.foot,
      len: K.len,
      w: K.w,
      run: r,
      s,
      vmax: K.speed[0] + rand() * (K.speed[1] - K.speed[0]),
      v: 0,
      side: 0,
      phase: rand() * 6.3,
      variant: Math.floor(rand() * 4),
      x: 0,
      z: 0,
      yaw: 0,
      wait: 0,
      roll: 0,
      seq: seq++,
    }
    a.v = a.vmax
    place(a, 0)
    a.yaw = Math.atan2(a.hx, a.hz)
    agents.push(a)
    join(a)
    return a
  }
  function join(a) {
    if (!byRun.has(a.run.id)) byRun.set(a.run.id, [])
    const list = byRun.get(a.run.id)
    // Keep each lane in order along it, so the one ahead is the next entry.
    let i = list.length
    while (i && list[i - 1].s > a.s) i--
    list.splice(i, 0, a)
  }
  function leave(a) {
    const l = byRun.get(a.run.id)
    if (l) l.splice(l.indexOf(a), 1)
  }
  function remove(i) {
    leave(agents[i])
    agents[i] = agents.at(-1)
    agents.pop()
  }
  function place(a, dt) {
    const { x, z, hx, hz } = point(a.run, a.s)
    a.hx = hx
    a.hz = hz
    // Sidestep along the right-hand normal (negative = towards the left).
    a.x = x - hz * a.side
    a.z = z + hx * a.side
    const yaw = Math.atan2(hx, hz)
    a.yaw += Math.atan2(Math.sin(yaw - a.yaw), Math.cos(yaw - a.yaw)) * Math.min(1, dt * 5)
  }
  function plan(p, hour) {
    const near = nearby(p)
    const scale = gov.scale
    if (sight.crowd < share) thin = true // (the slider went down: fewer at once)
    share = sight.crowd
    const cap = {
      foot: Math.round(caps.foot * scale * mood * sight.crowd),
      wheeled: Math.max(mood < 1 ? 0 : 1, Math.round(caps.wheeled * scale * mood * sight.crowd)),
    }
    const town = density(hour, true),
      country = density(hour, false)
    want = {
      foot: Math.min(cap.foot, Math.round((near.foot[0] * town.foot + near.foot[1] * country.foot) * mood * sight.crowd)),
      wheeled: calm ? 0 : Math.min(cap.wheeled, Math.round((near.wheeled[0] * town.wheeled + near.wheeled[1] * country.wheeled) * mood * sight.crowd)),
    }
    return near
  }
  function fill(p, hour, near, budget) {
    const counts = { foot: 0, wheeled: 0, berner: 0 }
    for (const a of agents) {
      counts[a.foot ? 'foot' : 'wheeled']++
      if (a.kind === 'bernercart') counts.berner++
    }
    const berners = bernerQuota(mood, want.wheeled)
    const spots = near.spots
    if (!spots.length) return
    for (const use of ['foot', 'wheeled']) {
      let tries = 0
      while (counts[use] < want[use] && budget > 0 && tries++ < (filled ? 40 : 1500)) {
        const n = Math.floor(rand() * (spots.length / 3)) * 3
        const r = spots[n],
          idx = spots[n + 1],
          d = spots[n + 2]
        if ((use === 'foot') !== (r.type === 'foot')) continue
        // After the first fill, new arrivals appear out at the edge of the fog.
        if (filled && d < radius * sight.folk * 0.62) continue
        if (d < 5) continue
        const m = mix(hour, r.urban)
        let kind = use === 'foot' ? pickWeighted(m.foot, rand) : pickWeighted(m.wheeled, rand)
        if (r.type === 'narrow' && KINDS[kind].w > 1.2) kind = 'handcart'
        if (use === 'wheeled' && r.urban && counts.berner < berners) kind = 'bernercart'
        if (spawn(kind, r, idx)) {
          counts[use]++
          if (kind === 'bernercart') counts.berner++
          budget--
        }
      }
    }
  }
  // One step. p = Lucius {x, z}; busy = a fight or pickup needing room.
  function step(dt, p, { hour = 12, busy = false, frameMs } = {}) {
    if (frameMs != null) gov.frame(frameMs)
    nudge.x = nudge.z = 0
    tick -= dt
    if (tick <= 0) {
      tick = 0.5
      const near = plan(p, hour)
      // Thin out: anyone well beyond the fog, then the surplus furthest away.
      for (let i = agents.length - 1; i >= 0; i--)
        if (Math.hypot(agents[i].x - p.x, agents[i].z - p.z) > radius * sight.folk + 14) remove(i)
      // Milk carts over the quota (the city went quiet) go home first.
      const carts = agents.filter((a) => a.kind === 'bernercart')
      for (let i = bernerQuota(mood, want.wheeled); i < carts.length; i++)
        if (thin || Math.hypot(carts[i].x - p.x, carts[i].z - p.z) > radius * sight.folk * 0.55) remove(agents.indexOf(carts[i]))
      for (const use of ['foot', 'wheeled']) {
        const mine = agents.filter((a) => a.foot === (use === 'foot'))
        let extra = mine.length - want[use]
        if (extra > 0) {
          mine.sort((a, b) => Math.hypot(b.x - p.x, b.z - p.z) - Math.hypot(a.x - p.x, a.z - p.z))
          for (const a of mine) {
            if (extra <= 0 || (!thin && Math.hypot(a.x - p.x, a.z - p.z) < radius * sight.folk * 0.55)) break
            remove(agents.indexOf(a))
            extra--
          }
        }
      }
      thin = false
      fill(p, hour, near, filled ? 6 : 400)
      filled = true
    }
    // Who shares a strip both ways (a narrow footway or a one-file roadway).
    groups.clear()
    for (const a of agents)
      if (a.run.tight) {
        if (!groups.has(a.run.pair)) groups.set(a.run.pair, [])
        groups.get(a.run.pair).push(a)
      }
    for (let i = agents.length - 1; i >= 0; i--) {
      const a = agents[i]
      const list = byRun.get(a.run.id)
      // Oncoming on a shared strip: both pull over to the KEEP side;
      // on a one-file roadway the newer cart also waits until they are past.
      let pass = 0,
        hold = false
      if (a.run.tight)
        for (const o of groups.get(a.run.pair)) {
          if (o === a || o.hx * a.hx + o.hz * a.hz > -0.3) continue
          const ox = o.x - a.x,
            oz = o.z - a.z
          const f2 = ox * a.hx + oz * a.hz,
            l2 = -ox * a.hz + oz * a.hx
          const both = (a.len + o.len) / 2
          if (f2 < -both || f2 > both + (a.foot ? 2.6 : 11) || Math.abs(l2) > (a.w + o.w) / 2 + 1.4) continue
          // Walkers: only the one with the roadway on his KEEP side steps
          // over (the other has the shopfronts there).
          pass = a.foot ? (KEEP * a.run.out < 0 ? KEEP * 0.6 : 0) : KEEP * PULL
          if (!a.foot && f2 > both + 0.3) {
            const aside = Math.abs(a.side - KEEP * PULL) < 0.06
            // The newer cart waits; neither comes alongside until pulled over.
            if ((a.seq > o.seq && (f2 < both + 6 || !aside)) || (!aside && f2 < both + 1.5)) hold = true
          }
        }
      let ahead = null
      for (const o of list) if (o !== a && o.s > a.s && (!ahead || o.s < ahead.s)) ahead = o
      let target = a.vmax
      if (ahead) {
        const gap = ahead.s - a.s - (ahead.len + a.len) / 2
        target = Math.min(target, Math.max(0, (gap - (a.foot ? 0.4 : 1.2)) / 1.1))
      }
      // Lucius in this agent's frame: forward f, right r.
      const ex = p.x - a.x,
        ez = p.z - a.z
      const f = ex * a.hx + ez * a.hz,
        lat = -ex * a.hz + ez * a.hx
      const dist = Math.hypot(ex, ez)
      if (!a.foot) {
        // Wheels and litters stop for Lucius and wait; they never run him down.
        if (f > -a.len / 2 && f < a.len / 2 + 3.6 && Math.abs(lat) < a.w / 2 + 0.9) target = 0
        if (busy && dist < 9) target = 0
        // If he walks into the side of one it nudges him clear, gently.
        if (Math.abs(f) < a.len / 2 + 0.2 && Math.abs(lat) < a.w / 2 + 0.35 && a.v > 0.05) {
          const push = Math.min(1.4, (a.w / 2 + 0.35 - Math.abs(lat)) * 3) * dt
          const sgn = lat >= 0 ? 1 : -1
          nudge.x += -a.hz * sgn * push
          nudge.z += a.hx * sgn * push
        }
        if (hold) target = 0
        a.side += (pass - a.side) * Math.min(1, dt * 2.4)
        a.wait = target === 0 ? a.wait + dt : 0
      } else {
        // Step aside to pass Lucius (or to clear a fight), then drift back.
        // Stepping towards the shopfronts (run.out) only a little; towards
        // the roadway freely. Oncoming walkers on a narrow footway: pull over.
        let want = pass
        if (dist < (busy ? 5 : 3.4) && f > -0.6) want = (lat > 0 ? -1 : 1) * Math.min(busy ? 2.4 : 1.3, (busy ? 5 : 3.4) - dist + 0.4)
        if (want * a.run.out > 0.4) want = 0.4 * a.run.out
        a.side += (want - a.side) * Math.min(1, dt * 3.2)
        if (a.side * a.run.out > 0.05) {
          const p2 = point(a.run, a.s),
            o2 = a.side + 0.3 * a.run.out
          if (!open(p2.x - p2.hz * o2, p2.z + p2.hx * o2)) a.side = 0
        }
        if (f > 0 && f < 1.4 && Math.abs(lat - a.side) < 0.55) target = Math.min(target, 0.35)
      }
      a.v += Math.max(-4 * dt, Math.min(1.6 * dt, target - a.v))
      if (a.v < 0) a.v = 0
      a.s += a.v * dt
      a.phase += dt * a.v * (a.foot ? 5.2 : 3.4)
      a.roll += (dt * a.v) / 0.55
      if (a.s >= a.run.len - a.len / 2) {
        // Carry on along a joining run, or turn back, or step out of the scene.
        // (Far from Lucius, or after a wait, they leave the scene: through a
        // door, round a corner. Near him they pause at the end instead.)
        const options = a.run.next
        const r = options.length ? net.runs[options[Math.floor(rand() * options.length)]] : null
        if (r && !crowded(r, a.len / 2, a.len)) {
          leave(a)
          a.run = r
          a.s = a.len / 2
          join(a)
        } else {
          a.s = a.run.len - a.len / 2
          a.v = 0
          a.stall = (a.stall || 0) + dt
          if (dist > 46 || a.stall > (a.foot ? 3 : 8)) {
            remove(i)
            continue
          }
        }
      }
      place(a, dt)
    }
    return agents
  }
  return {
    agents,
    step,
    nudge,
    gov,
    get want() {
      return want
    },
    // M1 city mood: 1 normal, 0.35 in flight (city-mood.js).
    get density() {
      return mood
    },
    get calm() {
      return calm
    },
    set calm(on) {
      calm = on
    },
    set density(f) {
      f = Math.max(0, Math.min(1, +f || 0))
      if (f < mood) thin = true
      if (f !== mood) tick = 0 // re-plan on the next step
      mood = f
    },
    stats: () => ({
      foot: agents.filter((a) => a.foot).length,
      wheeled: agents.filter((a) => !a.foot).length,
      want,
      scale: +gov.scale.toFixed(2),
    }),
  }
}
// Rome's hour now, or ?hour=N in the address for testing.
export function trafficHour(now = Date.now(), search = globalThis.location?.search || '') {
  const m = /[?&]hour=(\d+(?:\.\d+)?)/.exec(search)
  if (m) return Number(m[1]) % 24
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(now)
  const h = Number(parts.find((x) => x.type === 'hour').value),
    m2 = Number(parts.find((x) => x.type === 'minute').value)
  return (h % 24) + m2 / 60
}
