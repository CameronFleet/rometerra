// What Lucius does at the Curia and the theatres of Marcellus and Pompey: see lend.js, which takes these in.
import { FLOOR as HOUSE, PILE, SEAT, SEATED, LOOKS } from './living-halls.js'
export { text } from '../../quests/text-halls.js'
const { sin, cos, abs, min, max, hypot, atan2, floor, PI } = Math
const SOLE = 0.09 // (c.y: over the building's own floor there, landmarks.js deck)
export const stations = [], lookFrom = {}, noise = {}
const parts = []
export const jobs = (kit) => Object.assign({}, ...parts.map((f) => f(kit)))

// ---- The Curia. He is a scribe, no senator: he has no vote. When the house divides he carries the tablets across with those who
// cross, counts heads on both sides, and brings the tablets back with them.
const ACROSS = [2.2, -0.9], TILES = 4
stations.push({ id: 'divide', kind: 'divide', lot: 'curia', u: PILE[0] + 0.86, v: PILE[1], y: SOLE, yaw: -PI / 2, near: (u, v) => abs(u) < 2.65 && v > -3.4 && v < 4.7 })
lookFrom.divide = [1.42, 0.52, 9.5]
noise.curiawax = [1700, 0.05, 0.1, 0]
noise.curiawood = [900, 0.05, 0.25, 240]
parts.push(({ T, REST, to, pace, turnTo, noise, ahead, lotOf, leave, finish, ease, mix }) => {
  const stack = (put, x, y, z, yaw) => { for (let i = 0; i < TILES; i++) put('tablet', x, y + 0.025 + 0.05 * i, z, yaw + 0.12 * sin(i * 2.2), 0, 0.9) }
  return { divide: {
    moves: true,
    start(c) { c.g = lotOf('curia')?.sim.groups.find((g) => g.does === 'divide'); if (!c.g) return leave(); c.g.R.join(c.g); to('take') },
    end(c) { if (c.g) c.g.R.quit(c.g) },
    step(c, dt) {
      const g = c.g, t = c.t, arms = (k = 1) => { T.rx = mix(REST.rx, -0.17, k); T.lx = mix(REST.lx, 0.17, k); T.ry = T.ly = mix(REST.ry, 0.98, k); T.rz = T.lz = mix(REST.rz, 0.42, k) } // the pile before him
      const down = (k, held) => { Object.assign(T, { lean: 0.95 * k, hipR: -0.7 * k, hipL: -0.5 * k, kneeR: 1.05 * k, kneeL: 0.95 * k, nod: 0.12 * k }); arms(1); T.ry = T.ly = mix(0.98, 0.42, k); T.rz = T.lz = mix(0.42, 0.72, k); if (!held) for (const l of ['rx', 'lx', 'ry', 'ly', 'rz', 'lz']) T[l] = mix(REST[l], T[l], ease(k * 1.6)) }
      Object.assign(T, REST); c.quick = 18
      if (c.at === 'take') { // from the edge of the step, with both hands
        const k = ease(t / 0.65) * (1 - ease((t - 0.8) / 0.65))
        turnTo(c.q.yaw, dt)
        if (t > 0.72 && !c.has) (c.has = true), noise('curiawood', 0.7)
        down(k, c.has)
        if (t > 1.5) (g.ready = true), to('wait')
      } else if (c.at === 'wait') { // he turns to the house, and waits for the sign
        arms(); turnTo(PI * 0.82, dt, 4); T.look = 0.45 * sin(t * 1.1)
        if (g.phase === 'cross' && g.u > 2.6) to('over')
        else if (g.phase === 'count') to('over')
      } else if (c.at === 'over' || c.at === 'home') { // over the open floor, in the gap between their lanes
        const end = c.at === 'over' ? ACROSS : [c.q.u, c.q.v]
        const there = pace(end[0], end[1], dt, 1.15); arms(); T.ry = T.ly = 0.98 + 0.015 * sin(c.phase * 2)
        const n = floor(c.phase / PI); if (n !== c.foot) (c.foot = n), noise('step', 0.35)
        if (there) to(c.at === 'over' ? 'count' : 'lay')
      } else if (c.at === 'count') { // those on this side, those on the other, and it goes into the wax
        const S = 2.5, one = t < S, u = one ? t : t - S
        if (g.phase === 'cross') { c.t = min(c.t, 0.05); arms(); turnTo(PI / 2, dt, 5); T.look = 0.6 * sin(g.u * 1.4); return } // (not before the last one sits)
        T.lx = 0.2; T.ly = 0.98; T.lz = 0.4
        if (t < 2 * S) {
          turnTo(one ? PI / 2 : PI * 1.5, dt, 6)
          const k = ease((u - 0.45) / 0.3) * (1 - ease((u - 2.15) / 0.3)), a = mix(-0.75, 0.75, (u - 0.5) / 1.7), b = abs(sin((u - 0.5) * 7.4)) // along the bench, head by head
          T.rx = mix(-0.2, 0.62 * sin(a) - 0.2, k); T.ry = mix(1.08, 1.36 + 0.07 * b, k); T.rz = mix(0.4, 0.6 * cos(a), k); T.look = a * 0.8 * k; T.nod = -0.06 - 0.05 * b * k
          const n = floor(((u - 0.5) * 7.4) / PI) + (one ? 0 : 20); if (k > 0.9 && n !== c.beat) c.beat = n
        } else {
          const w = t - 2 * S, k = ease(w / 0.3) * (1 - ease((w - 1.7) / 0.3))
          T.nod = 0.3 * k; T.rx = mix(-0.2, 0.1 + 0.07 * sin(w * 3), k); T.ry = mix(1.0, 1.16 + 0.012 * sin(w * 24), k); T.rz = 0.42
          const n = 50 + floor(w * 4); if (k > 0.5 && n !== c.beat) (c.beat = n), noise('curiawax')
          if (w > 2) (g.done = true), to('rest')
        }
      } else if (c.at === 'rest') { arms(); T.look = 0.4 * sin(t * 2); if (t > 1.1) to('home') } // (they rise: back with them)
      else if (c.at === 'lay') {
        const k = ease(t / 0.65) * (1 - ease((t - 0.85) / 0.6))
        if (turnTo(c.q.yaw, dt)) c.set = true
        if (!c.set) return void ((c.t = 0), arms())
        if (t > 0.75 && c.has) (c.has = false), noise('curiawood', 0.8)
        down(k, c.has || t < 0.75)
        if (t > 1.5) finish()
      }
    },
    props(c, put) {
      if (!c.has) return
      const low = (c.at === 'take' || c.at === 'lay') ? ease((T.lean || 0) / 0.95) : 0, p = ahead(c.at === 'count' ? 0.14 : 0, HOUSE - SOLE + 0.02 + mix(0.97, 0.36, low), mix(0.46, 0.8, low), c)
      stack(put, p.x, p.y, p.z, c.yaw)
      if (c.at === 'count') { const n = ahead(T.rx, HOUSE - SOLE + T.ry, T.rz + 0.05, c); put('stylus', n.x, n.y, n.z, c.yaw, c.t < 5 ? -0.2 : 0.9, 1.1) }
    },
    scene(put, q, th, c) { if (!c?.has) stack(put, PILE[0], HOUSE + 0.3, PILE[1], PI / 2) },
  } }
})

// ---- The two theatres: he sits down on the bench before the stage, between those who sit there, and claps (lend.js `sit`).
const bench = (lot, b, near) => { const [u, v] = b.place(-1.02), s = sin(b.yaw), c = cos(b.yaw); stations.push({ id: 'sit-' + lot, kind: 'sit', lot, u: u + 0.85 * s, v: v + 0.85 * c, y: SOLE, yaw: b.yaw, on: { u: u + 0.02 * s, v: v + 0.02 * c, y: SEAT }, near }) }
// The Theatre of Marcellus.
bench('marcellus', SEATED, (u, v) => hypot(u - SEATED.x, v - SEATED.z) < 5)
lookFrom.marcellus = [3.2, 0.34, 10] // (over his head to the altar)
// The Theatre of Pompey.
bench('theatre', LOOKS, (u, v) => hypot(u - LOOKS.x, v - LOOKS.z) < 5)
lookFrom.theatre = [3.22, 0.34, 10] // (over his head to the dancers)
