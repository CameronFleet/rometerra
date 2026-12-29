// The chariot race in the Circus Maximus: its rules. Pure: no DOM, no three.js, a fixed step and a seeded dice, so that Node
// can run a race in a few milliseconds and bots can drive it (chariot-bots.js, tests/chariot-sim.js). Drawn by chariot-view.js.
//
// The idea: you don't steer a car, you hold four horses that want to run. The track turns by itself; a team has a place along the
// lap (`s`, metres on the inside line) and one across it (`d`, metres from the middle of the barrier or of the turning post).
// Leaning moves it across; in a turn the lean says how close to the post they go (gapOf). Too fast, and they skid wide. Hold them
// in before the post, lean, let them go as it opens: the closer it was, the harder they are flung out of it. `s` counts the same metres in every lane, so going wide in a turn is slower by itself.
import { lane, lap as lapOf, size, race as course, murcia } from '../../tools/street/plan/circus.js'
const { min, max, abs, PI, sqrt, sin } = Math
const clamp = (v, a = 0, b = 1) => min(b, max(a, v))
export const DT = 1 / 60, LEVEL = 0.835 // LEVEL: the rivals' pace for somebody new (chariot-record.js: his record makes it quicker)
export const INSIDE = 8.6, LAP = lapOf(0), TURN = PI * INSIDE, STRAIGHT = LAP / 2 - TURN
const WEST = size.barrier.x0 - size.barrier.gap // where s = 0 lies: beside the turning post near the gates, on the Aventine side
export const START = -88, FINISH = course.finish.x - WEST // the start before the gates; the judges' line, in metres of a lap
export const COLOURS = course.colours
// How far in and out a team may run at s. Before the barrier there is none, and the Aventine wall comes in towards the gates.
const kink = (x) => (x < size.kink ? (size.kink - x) * 0.0819 : 0)
export function edges(s) {
  if (s < 0) return [s < -14 ? max(-9, FEEL.rail - (-14 - s) * 0.32) : FEEL.rail, FEEL.wall - 0.3 - kink(WEST + s)]
  const p = part(s)
  return [FEEL.rail, FEEL.wall - (p.far ? 0 : kink(WEST + p.u)) - (!p.far && abs(WEST + p.u - murcia.x) < 7 ? 1.6 * clamp((7 - abs(WEST + p.u - murcia.x)) / 4) : 0)] // (Murcia's little shrine stands out from the wall)
}

// Where the lens may stand (the Circus's own axes): never in the wall round the track, nor behind it.
export function inside(x, z, room = 1) {
  const most = size.R - room - (z > 0 ? kink(x) : 0), u = x > size.bend ? x - size.bend : 0, l = sqrt(u * u + z * z)
  return l > most ? [x - u + (u * most) / l, (z * most) / l] : [x, z]
}

// Everything that may be tuned, in one place. Metres, seconds.
export const FEEL = {
  easy: 18.2, fast: 22.4, // speeds: an easy gallop, given their heads, held in
  calm: 15.6, sees: 26, bent: 13.6, gathers: 8, thrown: 5.5, // speed they carry into a turn by themselves, and from how far before it; held in; how early they come down when held (asked early, they still arrive at the right pace); metres an unheld team is thrown wide
  up: 5.2, gentle: 3.6, brake: 11, coast: 4.2,
  late: 6, lateRein: 5, // steps until a hand is felt
  lean: 0.13, across: 6.4, // seconds until a lean bites; metres a second at full lean
  grip: 13.5, gripHeld: 5.5, swing: 0.34, own: 2.6, scrub: 0.9, // pull outwards they take without swinging; more when held in; how much of the rest they give way to; how much of that they answer themselves; what a skid costs
  star: 1.034, rest3: 0.98, opens: 0.06, // the rival on form, the others, and how far apart their first straights are
  wind: 10, windUp: 2.8, windTakes: 0.07, // the last lap's second wind: seconds of it, metres a second, breath a second
  gains: 0.015, waits4: 0.04, // the pull towards him, at most (pack)
  spend: 0.066, sprint: 1.6, rest: 0.03, restHeld: 0.05, shelter: 0.06, blown: 0.08, tired: 13, slump: 3, spurt: 5, theirs: 1, // spurt: what saved breath adds on the last straight
  touch: 6.2, // nearer than this to the middle of the post, the inside wheel is on the stone (4.5 of stone, 1.7 of team)
  shaved: 0.45, close: 1.2, fair: 3.2, // metres to spare
  wall: 22.1, rail: 6.2, wide: 3.9, long: 6.4, // outer wall; along the barrier; what a team fills
  fling: 3, flingBy: 5.4, flingUp: 9, flung: 2.4, shaveBreath: 0.18, // out of a turn: seconds, metres a second, how hard, and from what gap on
  scrapes: 2.2, wheel: 1.7, soft: 4, // a loose wheel on the sand; what freshly raked sand takes
  drag: 15.6, alone: 13.6,
  waits: [34, 130, 262, 358], mounts: 0.8, // where in a lap the grooms wait with a spare chariot; seconds until he is in it
  rolls: 5.2, reach: 2.6, line: 10.4, // dragged: how fast he rolls, how far off the middle; the line the horses keep
}
const F = FEEL
// In a turn: how far from the post a lean takes them. The middle of the thumb's way is a decent turn; the last of it is for the brave.
const GAPS = [[-1, -0.25], [-0.94, 0.14], [-0.86, 0.42], [-0.6, 1.15], [-0.3, 2.1], [-0.12, 4], [0, 6], [1, 13]]
const between = (list, v, i, o) => { for (let k = 1; k < list.length; k++) if (v <= list[k][i] || k === list.length - 1) { const a = list[k - 1], b = list[k]; return a[o] + ((b[o] - a[o]) * clamp((v - a[i]) / (b[i] - a[i]))) } }
export const gapOf = (lean) => between(GAPS, lean, 0, 1)
export const leanFor = (gap) => between(GAPS, gap, 1, 0)
// Metres they need to come down from v to what a post allows.
export const slowing = (v) => max(0, (v * v - F.bent * F.bent) / (2 * F.brake))
// Red shoves, White is clean, Blue saves himself for the last lap, Green is too tight.
// spare: metres he leaves at a post; hand: how far he misses that by; nerve: speed he brings into a turn; spends: from which part of
// the race on, and how freely, he gives them their heads. quick, grows: so tuned that each of them wins about a third of the races the player
// doesn't, at every pace (measured).
export const DRIVERS = {
  red: { name: 'Red', spare: 1.5, hand: 0.35, nerve: 12.2, shoves: 1, plan: [0.5, 0.45, 0.6], quick: 1.036, grows: 0.1 },
  white: { name: 'White', spare: 0.95, hand: 0.17, nerve: 11.7, shoves: 0, plan: [0.45, 0.45, 0.65], quick: 0.997, grows: 0 },
  blue: { name: 'Blue', spare: 1.3, hand: 0.25, nerve: 11.8, shoves: 0, plan: [0.12, 0.2, 1], quick: 0.986, grows: -0.16, tucks: 1 },
  green: { name: 'Green', spare: 0.42, hand: 0.3, nerve: 12.6, shoves: 0, plan: [0.75, 0.45, 0.4], quick: 0.973, grows: 0.08 },
}

export function dice(seed) {
  let a = seed >>> 0
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
// Where along the lap: the turn it is in (how far through, 0 to 1) or the metres to the next.
export function part(s) {
  if (s < 0) return { arc: false, u: s, to: STRAIGHT - s, far: false }
  const m = s % (LAP / 2), far = s % LAP >= LAP / 2
  return m < STRAIGHT ? { arc: false, u: m, to: STRAIGHT - m, far } : { arc: true, u: (m - STRAIGHT) / TURN, to: 0, far }
}
// The point of the track (the Circus's own axes) and the way it runs there: [x, z, yaw].
export function place(s, d) {
  if (s < 0) return [WEST + s, d, PI / 2]
  const p = part(s), n = Math.floor(s / LAP) * 2 * PI, k = (d - INSIDE) / 4.7, L = STRAIGHT
  if (!p.arc) return p.far ? [WEST + L - p.u, -d, 1.5 * PI + n] : [WEST + p.u, d, PI / 2 + n]
  const at = (p.far ? 2 * L + PI * d : L) + p.u * PI * d, [x, z, yaw] = lane(at, k) // (lane() counts the metres of its own lane)
  return [x, z, yaw + n]
}
export const turnsDone = (s) => (s < 0 ? 0 : Math.floor(s / (LAP / 2)))

function team(colour, i, you) {
  return {
    colour, you, lot: i, who: you ? null : DRIVERS[colour], s: START, d: -1.6 + 4.3 * i, v: 0, w: 0, lean: 0, rein: 0, // rein: -1 held in to 1 given their heads
    breath: 1, blown: false, trust: 0.5, wheel: 0, state: 'drive', // wheel: times it touched; state: drive, drag (on his stomach), loose (the horses alone), out
    heard: [], hurt: 0, sheltered: 0, near: 99, spare: 99, wander: 0, done: null, place: i + 1, turn: 0, gap: 0, fell: null, clean: 0, shoved: 0,
  }
}
export function create({ seed = 1, you = 'white', laps = 2, order, level = 1, crowd = COLOURS, star } = {}) {
  const roll = dice(seed), line = [...(order || crowd)]
  if (!order) for (let i = line.length - 1; i > 0; i--) { const j = Math.floor(roll() * (i + 1)); [line[i], line[j]] = [line[j], line[i]] } // lots for the places at the start
  const r = { seed, roll, laps, level, t: 0, end: LAP * laps + FINISH, // (three laps: six turns, and the run home to the judges)
    teams: line.map((c, i) => team(c, i, c === you)), events: [], wrecks: [], going: false, over: false, spareTime: 0 }
  r.you = r.teams.find((q) => q.you) || null
  // Who is on form today (Celsa knows): he is a touch quicker, the others a touch slower. And no two openings are alike: each goes off at a pace of his own.
  const them = r.teams.filter((q) => q.who)
  r.star = them.some((q) => q.colour === star) ? star : them.length ? them[Math.floor(roll() * them.length)].colour : null
  for (const q of them) (q.form = q.colour === r.star ? F.star : F.rest3), (q.opens = 1 + (roll() - 0.5) * F.opens)
  // One thing in the way on most straights: a loose wheel, or sand that has just been raked and runs deep.
  r.things = []
  for (let i = 1; i < 2 * laps; i++) {
    const kind = roll() < 0.5 ? 'wheel' : 'soft', s = (i * LAP) / 2 + 78 + roll() * 30, inside = roll() < 0.6
    if (roll() < 0.85) r.things.push(kind === 'wheel' ? { kind, s, long: 1.4, d: inside ? 8.5 + roll() * 2 : 12 + roll() * 3, wide: F.wheel } : { kind, s, long: 26, d: inside ? 8.8 : 14.5, wide: 3 })
  }
  // In every other race the sand along the barrier is dry and hard on one straight: faster, for who dares to stay there.
  r.strips = roll() < 0.5 ? [1 + Math.floor(roll() * (2 * laps - 1))].map((i) => ({ s: (i * LAP) / 2 + 45, long: 90, d: 7.7, wide: 1.6 })) : []
  for (const s of r.strips) r.things = r.things.filter((w) => w.s > s.s + s.long + 5 || w.s + w.long < s.s - 5 || w.d > 11.5)
  for (const q of r.teams) if (q.who) newLine(r, q)
  return r
}
const say = (r, type, q, more) => r.events.push({ type, colour: q.colour, you: q.you, t: r.t, ...more })
// A rival's mind for the next turn: how close he means to come, and how far his hand is off.
function newLine(r, q) {
  const g = () => r.roll() + r.roll() + r.roll() - 1.5 // about -1.5 to 1.5, mostly near 0
  q.aim = F.touch + max(0.02, q.who.spare + (1 - r.level) * 0.7) + g() * 2 * q.who.hand
  q.late = g() * 2
  q.free = 8.5 + r.roll() * 4.5 // where he likes to run on the next straight
}
// What a rival does with his hands. The same three numbers a player gives: lean, pull, cut.
export function mind(r, q) {
  const p = part(q.s), D = q.who, lapNo = clamp(Math.floor(q.s / LAP), 0, 2), last = r.end - q.s
  let want = q.d, pull = 0
  const brakes = slowing(q.v) * 1.15 + 3 + q.late // metres he needs to come down to what a post allows
  const others = r.teams.filter((o) => o !== q && o.state !== 'out')
  if (p.arc) { want = q.aim + (p.u > 0.72 ? (p.u - 0.72) * 6 : 0); pull = p.u > 0.62 ? 1 : -1 }
  else {
    want = p.to < 75 ? q.aim : q.free
    const share = D.plan[clamp(Math.floor((3 * q.s) / r.end), 0, 2)]
    // Breath is spent out of the turns, and what the plan leaves for this lap.
    const purse = lapNo >= 2 || last < LAP ? 0.03 : 1 - share * (0.45 + 0.55 * clamp((q.s - lapNo * LAP) / LAP)) - lapNo * 0.28
    if (q.breath > purse && !q.blown && p.to > brakes + 6) pull = 1
    if (last < p.to) pull = q.blown ? 0 : 1
    if (p.to < brakes && last > p.to) pull = -1
    // Someone slower ahead: round him, on the side that has more room. Blue rather sits behind him for a while.
    for (const o of others) {
      const ahead = o.s - q.s
      if (ahead < 2 || ahead > 17 || abs(o.d - q.d) > F.wide + 0.4) continue
      if (D.tucks && lapNo < 2 && ahead > 6) { want = o.d; if (ahead < (o.you ? 12.5 : 9)) pull = min(pull, -0.15); continue }
      if (o.v < q.v + 1.2) want = o.d - F.touch > F.wide + 1 && (o.d > q.d || o.d + F.wide > F.wall - 1.5) ? o.d - F.wide - 0.6 : o.d + F.wide + 0.6
    }
    for (const w of r.things) if (w.s + w.long > q.s && w.s - q.s < 42 && abs(w.d - q.d) < w.wide + 2) want = w.d - w.wide - 2.2 < F.touch + 0.5 ? w.d + w.wide + 2.2 : w.d < q.d || w.d - w.wide - 2.2 < F.touch + 0.5 ? w.d + w.wide + 2.2 : w.d - w.wide - 2.2
    for (const w of r.wrecks) if (w.s - q.s > 0 && w.s - q.s < 45 && abs(w.d - q.d) < 3.6) want = w.d > 13 ? w.d - 4.2 : w.d + 4.2
  }
  // The first yards: each keeps his own line and only closes up as the barrier comes.
  if (q.s < -12) want = -1.6 + 4.3 * q.lot + (8.2 - 0.4 * q.lot) * clamp((q.s - START) / 74)
  // Red leans on whoever runs beside him, towards the nearer stone; on him only after a warning (threats), at the place where he was then.
  if (D.shoves && !p.arc && p.to > 30) for (const o of others) if (abs(o.s - q.s) < 4.5 && abs(o.d - q.d) < 7.5) want = !o.you ? (o.d > 14 || o.d > q.d ? q.d + 3 : q.d - 3) : r.threat?.by !== q.colour || r.t - r.threat.t < WARNS ? q.d : r.threat.d - r.threat.side * 2
  const beside = p.arc && others.some((o) => abs(o.s - q.s) < 5 && o.d < q.d && q.d - o.d < F.wide + 0.5)
  if (beside) want = max(want, q.d)
  return { lean: p.arc || p.to < 4 ? leanFor(want - F.touch) : clamp(((want - q.d) * 1.9) / F.across, -1, 1), pull, cut: false }
}
// Nobody shoves him out of the blue: the man leans over first, more than half a second, in plain sight, never in the first seconds. He may
// steer away, or into him.
export const WARNS = 0.65
function threats(r, you) {
  const T = r.threat, p = part(you.s)
  if (T) {
    const o = r.teams.find((o) => o.colour === T.by), off = o.state !== 'drive' || you.state !== 'drive' || p.arc || abs(o.s - you.s) > F.long + 1
    if (T.hit || off || r.t - T.t > WARNS + 1.1) { if (!T.hit && !off) say(r, 'dodged', you, { by: T.by }); r.threat = null; r.rough = r.t + 11 }
    return
  }
  if (r.t - r.t0 < 5 || r.rough > r.t || p.arc || p.to < 60 || r.end - you.s < 70 || you.state !== 'drive' || you.hurt > 0) return
  const o = r.teams.find((o) => o.who?.shoves && o.state === 'drive' && o.s - you.s > -2 && o.s - you.s < 4.5 && abs(o.d - you.d) < F.wide + 2.4)
  if (o) (r.threat = { by: o.colour, t: r.t, d: you.d, side: Math.sign(o.d - you.d) || 1 }), say(r, 'leaning', you, { by: o.colour, side: r.threat.side })
}
const lineUp = (r) => [...r.teams].sort((a, b) => (a.done ?? 1e9) - (b.done ?? 1e9) || b.s - a.s)

function crash(r, q, why) {
  if (q.state !== 'drive') return
  q.state = 'drag'; q.fell = { t: r.t, s: q.s, d: q.d, why }; q.trust = max(0, q.trust - 0.2); q.fling = 0; q.v *= 0.8; q.w = 4.5
  q.grip = 1; q.roll = 0; q.rollW = 0; q.trail = q.you ? things(r, q) : []
  q.goal = q.you ? nextSpare(r, q.s + 34) : null
  if (q.goal !== null && q.spares) { const p = part(q.s + 48); if (!p.arc && p.to > 12) q.goal = min(q.goal, q.s + 48) } // (the second time they are quicker with it)
  q.goalAt = q.goal === null ? 0 : [8.6, 13.4][Math.floor(r.roll() * 2)]
  r.wrecks.push({ s: q.s + 3, d: min(F.wall - 2, q.d + 4.6), colour: q.colour, t: r.t })
  say(r, 'crash', q, { why })
}
// The next place where grooms wait with a spare chariot; after the last turn there is none.
const nextSpare = (r, s) => { for (let k = Math.floor(s / LAP); ; k++) for (const w of F.waits) if (k * LAP + w > s) return k * LAP + w < (r.laps - 0.5) * LAP + STRAIGHT ? k * LAP + w : null }
// What lies in the sand behind the horses: heaps of raked sand and dropped sacks in the middle, lamps beside them, men with rakes farther out.
// Never two in one place, and always a way between.
const LIES = { heap: [[-1.3, 0, 1.3], 0.3], sack: [[-1.3, 0, 1.3], 0.34], lamp: [[-2.3, 2.3], 0.38], rake: [[-3.2, 3.2], 0.42] }
function things(r, q) {
  const list = []
  for (let s = q.s + 24, was = 9; s < r.end + 10; s += 23 + r.roll() * 9) {
    const kind = ['heap', 'sack', 'heap', 'lamp', 'rake'][Math.floor(r.roll() * 5)], [at] = LIES[kind]
    let off = at[Math.floor(r.roll() * at.length)]
    if (kind !== 'lamp' && kind !== 'rake' && off === was) off = off === 0 ? 1.3 : 0
    was = off
    list.push({ s, d: F.line + off, kind, hit: 0 })
  }
  return list
}
// A hard knock breaks a wheel that is already cracked.
const warned = (r, q) => r.t - (q.cracked ?? -99) > 3.5 // (no wheel goes before he has been told that it is cracked, and had time to act on it)
function knock(r, q, why) { if (q.you && q.wheel === 1 && warned(r, q) && !(q.hurt > 0)) crash(r, q, why) }
// One touch of stone: the wheel cracks; the second time it goes.
function touch(r, q, why) {
  if (q.hurt > 0) return
  if (q.you && q.wheel === 1 && !warned(r, q)) return void ((q.hurt = 1.3), (q.v *= 0.85), (q.w = 4), say(r, 'scrape', q, { side: 'barrier' }))
  q.hurt = 1.3; q.wheel++; q.clean = 0
  q.trust = max(0, q.trust - 0.18)
  if (q.wheel > 1) return crash(r, q, why)
  q.v *= 0.74; q.w = 5; q.fling = 0; q.cracked = r.t
  say(r, 'crack', q, { why })
}
// His thumb: where it went down is the middle, and the ring stays with it (it gives a little, so that turning back is felt soon, but
// never so far that the place where he began is no longer the middle). Within REST_IN of the middle they rest, whichever way he came back.
// A key is down or up, a lean is more or less: held down it settles where a post is passed close and never touched; held on in a turn it goes a
// little closer; pressed twice it goes all the way.
export const KEYED = { safe: 0.68, more: 0.9, after: 1.1, twice: 0.35 }
export function keyLean(k, way, t, bend) {
  if (way && way !== k.way) (k.hard = way === k.last && t - k.up < KEYED.twice), (k.since = t)
  if (!way && k.way) (k.last = k.way), (k.up = t)
  k.way = way; k.soft = !!way && !k.hard && !(bend && t - k.since > KEYED.after)
  return way * (k.hard ? 1 : k.soft ? KEYED.safe : KEYED.more)
}
export const REACH = 46, REST_IN = 21
export function slide(t, x, y) {
  const give = (at, from, c, most) => clamp(at > c + REACH ? at - REACH : at < c - REACH ? at + REACH : c, from - most, from + most)
  t.x = give(x, t.x0, t.x, 6); t.y = give(y, t.y0, t.y, 12)
  t.u = clamp(x - t.x, -REACH * 1.15, REACH * 1.15); t.v = clamp(y - t.y, -REACH * 1.15, REACH * 1.15)
  const c = (v) => { const k = abs(v) / REACH; return k < 0.16 ? 0 : Math.sign(v) * min(1, (k - 0.16) / 0.84) ** 1.25 }
  t.rest = abs(x - t.x) < REST_IN && abs(y - t.y) < REST_IN
  return { lean: c(t.u), pull: t.rest ? 0 : -c(t.v), rest: t.rest }
}
// One gesture at a time is enough: what he asked for stays while he leans. Let run, they run until he holds them in or takes his hand
// away; held in before a post, they stay held until he lets them run or the turn opens.
function gait(r, q, hand) {
  let pull = hand.pull || 0
  const p = part(q.s), on = hand.on ?? !!(pull || abs(hand.lean || 0) > 0.05), near = p.arc ? p.u < 0.72 : p.to < 60
  q.idle = on ? 0 : (q.idle || 0) + DT
  // The turn is over: the hold lets go by itself, though his thumb is still down.
  q.hauls = pull < -0.3
  if (q.gait === -1 && p.arc && !near && q.hauls) q.spent = 1
  if (!q.hauls || near) q.spent = 0
  if (q.spent) pull = 0
  // The thumb back in the middle is an easy gallop, as good as lifted: they rest. (Sliding sideways it still lets them run.)
  q.mid = on && (hand.rest ?? (abs(pull) < 0.12 && abs(hand.lean || 0) < 0.12)) ? (q.mid || 0) + DT : 0
  if (pull > 0.3) q.gait = 1
  else if (pull < -0.3) q.gait = -1
  else if (q.gait === -1 ? !near : !on || q.mid > 0.2) q.gait = 0
  return q.gait === -1 ? min(pull, near ? -0.9 : pull) : q.gait === 1 ? max(pull, 0.9) : pull
}
// Why a place was lost: the last thing that went wrong, if it was a moment ago.
const cause = (r, q) => (q.slump > 0 ? 'tired' : q.oops && r.t - q.oops.t < 7 ? q.oops.why : q.idle > 1.2 || q.rein < 0.1 && !part(q.s).arc && part(q.s).to > 50 ? 'rested' : 'faster')
// Was it our own pill he followed? Then it is never called his fault.
const told = (r, secs, ...ks) => !!r.tutor && ks.some((k) => r.tutor.say === k || r.t - (r.tutor.was[k] ?? -99) < secs)
const why = (r, q) => {
  if (q.state !== 'drive' || r.t - (q.back ?? -99) < 6) return 'wheel'
  const w = cause(r, q)
  if ((w === 'rested' && told(r, 6, 'rest', 'ease', 'hold')) || (w === 'tired' && told(r, 8, 'now', 'free')) || (w === 'scrape' && told(r, 4, 'in', 'lean', 'round'))) return 'faster'
  return (w === 'shoved' || w === 'rested') && q.hauls ? 'held' : w
}
const oops = (r, q, w) => (q.oops = { t: r.t, why: w })
function places(r, q) {
  if (q.done !== null || r.t - r.t0 < 5) return void (q.stood = q.place)
  if (q.place === q.stood) return void (q.moving = 0)
  if ((q.moving = (q.moving || 0) + 1) < 20) return
  const lost = q.place > q.stood, him = lineUp(r)[lost ? q.place - 2 : q.place]
  q.stood = q.place; q.moving = 0
  if (him) say(r, lost ? 'lost' : 'took', q, { by: him.colour, why: lost ? why(r, q) : '', post: q.turn, near: abs(him.s - q.s) < 14 }), (lost ? (q.lost ||= []) : (q.took ||= [])).push({ by: him.colour, why: lost ? why(r, q) : '', s: q.s })
}
// What each thing cost him, in seconds: at a post against a close one (PAR), on a straight against a full gallop.
export const PAR = 1.62, KEPT = 2.8 // seconds a close post takes; seconds that a full bar of breath is worth
const cost = (q, k, secs, once = 0) => { const c = ((q.costs ||= {})[k] ||= { s: 0, n: 0 }); c.s += secs; c.n += once }
function costs(r, q, p) {
  if (q.done !== null || q.s < 20) return
  const gone = 1 - min(1, q.v / F.fast), oops = q.oops && r.t - q.oops.t < 2.2 ? q.oops.why : ''
  if (q.state !== 'drive' || q.spares && r.t - q.back < 2) return cost(q, 'wheel', gone * DT)
  if (p.arc) return
  const k = r.t - (q.cracked ?? -9) < 2 ? 'stone' : q.deep > 0 ? 'soft' : q.slump > 0 ? 'tired' : ['clip', 'shoved', 'scrape'].includes(oops) ? oops : q.rubs ? 'scrape' : (q.hauls || q.gait === -1) && p.to > 60 ? 'held' : ''
  if (k) cost(q, k, gone * DT)
}
// The one thing to tell him afterwards: { say, by?, n?, s? }. After a loss it is whatever cost him most.
export function reason(r, q) {
  if (q.place === 1 && !q.spares && q.state === 'drive') { const t = q.took?.at(-1); return t && r.end - t.s < 230 ? { say: 'wonLate', by: t.by } : q.shaves > max(...r.teams.filter((o) => o !== q).map((o) => o.shaves || 0)) ? { say: 'wonPosts', n: q.shaves } : { say: 'won' } }
  if (!q.held && !q.spares && q.state === 'drive') return { say: 'neverHeld' }
  const all = Object.entries({ ...q.costs, kept: { s: max(0, (q.kept || 0) - 0.08) * KEPT, n: 1 } }).sort((a, b) => b[1].s - a[1].s)[0]
  return all && all[1].s >= 0.1 ? { say: all[0], n: all[1].n, s: all[1].s } : { say: 'clean' }
}
export function step(r, hand = {}) {
  r.t += DT
  if (!r.going) return r
  const order = lineUp(r)
  order.forEach((q, i) => (q.place = i + 1))
  // As the leader begins the last lap, and it is the player, the best placed of the rivals has a second wind: once, so many seconds of it, the same in
  // every race however fast he drives, and paid for out of his own breath. He spends it on the straights until he has caught the man ahead.
  if (!r.winded && order[0].s > (r.laps - 1) * LAP + 12) { r.winded = (order[0].you && order.find((q) => q.who && q.state === 'drive')) || order[0]; if (r.winded.who && order[0].you) (r.winded.wind = F.wind), say(r, 'wind', r.winded) }
  for (const q of r.teams) {
    if (q.state === 'out') continue
    const raw = q.done !== null ? { lean: 0, pull: -0.25 } : q.you ? { ...hand, pull: gait(r, q, hand) } : q.state === 'drive' ? mind(r, q) : { lean: 0, pull: 0 }
    if (raw.cut && q.state === 'drag' && r.t - q.fell.t > 0.6) { // the knife: the horses go on alone
      q.state = 'loose'; q.cut = { t: r.t, s: q.s, d: q.d }; q.home = r.roll() < 0.12 + 1.05 * q.trust
      say(r, 'cut', q, { home: q.home })
    }
    if (q.state === 'drag' && q.grip <= 0) (q.state = 'loose'), (q.cut = { t: r.t, s: q.s, d: q.d, slipped: 1 }), (q.home = r.roll() < 0.12 + 1.05 * q.trust), say(r, 'slipped', q, { home: q.home })
    if (!q.you && q.state === 'drag' && r.t - q.fell.t > 1.8) q.state = 'loose', q.cut = { t: r.t, s: q.s, d: q.d }, q.home = r.roll() < 0.3, say(r, 'cut', q, { home: q.home })
    if (q.you) q.keyed = !!hand.soft // (a key held down is no wish to scrape along the stone)
    // Horses answer a moment late.
    q.heard.push([clamp(raw.lean || 0, -1, 1), clamp(raw.pull || 0, -1, 1)])
    if (q.heard.length > 1 + max(F.late, F.lateRein)) q.heard.shift()
    const heard = (n) => q.heard[max(0, q.heard.length - 1 - n)]
    drive(r, q, heard(F.late)[0], heard(F.lateRein)[1])
  }
  meet(r)
  if (r.you) places(r, r.you), trouble(r, r.you), threats(r, r.you)
  for (const q of r.teams) if (q.done === null && q.s >= r.end && q.state !== 'out') {
    q.done = r.t - (q.s - r.end) / max(1, q.v)
    q.place = 1 + r.teams.filter((o) => o !== q && o.done !== null && o.done <= q.done).length
    q.kept = q.breath; if (q.you) { const o = lineUp(r).filter((o) => o !== q); q.gapTo = q.place > 1 ? q.done - Math.min(...o.filter((o) => o.done !== null).map((o) => o.done)) : o.length ? (q.s - o[0].s) / max(8, o[0].v) : 0 }
    say(r, 'home', q, { place: q.place, time: q.done - r.t0 })
  }
  // Over once he is home (or can't come home any more) and a moment has passed.
  const his = r.you
  if (!r.over && (his ? his.done !== null || his.state === 'out' : r.teams.every((q) => q.done !== null || q.state === 'out'))) if ((r.spareTime += DT) > (!his ? 0 : his.done === null ? 2.2 : his.place === 1 && his.state === 'drive' ? 8.5 : 3.6)) r.over = true // (the winner has his lap of honour)
  return r
}
export function go(r) { r.going = true; r.t0 = r.t; r.events.push({ type: 'go', t: r.t }) }

// The rivals drive to the pace of this race (r.level, drawn at the start from his record), not to his: a better race of his is a better
// place. Only a weak pull keeps them together until the last lap's far straight: whoever is behind him gains at most a hundredth and a
// half, whoever is ahead of him waits a little when he is last. From there on nobody waits for anybody.
export const honest = (r) => r.end - FINISH - LAP / 2
// Back in the race on a spare, alone on the sand: the last of them has trouble of his own, and slows until he is in reach.
function trouble(r, you) {
  const him = r.teams.find((o) => o.trouble)
  if (him) return void ((him.s - you.s < 26 || you.state !== 'drive' || you.s > honest(r)) && (him.trouble = 0))
  if (!you.spares || r.eased === you.spares || you.state !== 'drive' || you.s > honest(r) - 60 || part(you.s).arc) return
  const last = r.teams.filter((o) => o !== you && o.state === 'drive').sort((a, b) => a.s - b.s)[0]
  if (last && last.s - you.s > 45) (r.eased = you.spares), (last.trouble = 1), say(r, 'trouble', last)
}
function pack(r, q) {
  const you = r.you
  if (!you || you.state === 'out' || you.done !== null) return 1
  if (you.s > honest(r) || you.idle > 5) return 1
  const off = q.s - you.s
  if (you.spares || you.goal != null) return off > 0 ? 0.92 : 1
  return off < 0 ? 1 + min(F.gains, max(0, -off - 10) * 0.001) : you.place === r.teams.length ? 1 - min(F.waits4, max(0, off - 12) * 0.002) : 1
}
function drive(r, q, lean, pull) {
  const p = part(q.s), before = q.d, driven = q.state === 'drive'
  if (q.you) costs(r, q, p)
  if (q.state === 'drag') dragged(r, q, lean, p)
  if (!driven) (pull = 0), (lean = 0)
  if (q.state === 'mount' && (q.mounts -= DT) <= 0) { // off again: sound wheels, and horses that have had a breather
    Object.assign(q, { state: 'drive', wheel: 0, hurt: 1, goal: null, breath: max(q.breath, 0.5), low: 0, slump: 0, blown: false, v: 7, spares: (q.spares || 0) + 1, heard: [[0, 0]], spare: 99, near: 99 })
    q.was = q.fell; q.fell = null; q.back = r.t
    say(r, 'remount', q)
  }
  q.lean += (lean - q.lean) * min(1, DT / (F.lean * (1.3 - 0.6 * q.trust)))
  q.rein += (pull - q.rein) * min(1, DT / 0.09)
  const heads = max(0, q.rein), held = max(0, -q.rein)
  // Stone fends off a gentle lean, and any lean our own pill has just asked for. Only who leans hard by himself touches it.
  const fends = q.you && driven && (lean > (r.knows ? -0.7 : -0.9) || told(r, 2, 'lean', 'in'))
  if (q.ready > 0 && (q.ready -= DT) > 0 && driven && heads > 0.12) { if (q.flings > 0.05) (q.fling = F.fling * (0.25 + 0.75 * q.flings)), (q.flingHow = q.flings), say(r, 'fling', q, { how: q.flings }); q.ready = 0 }
  // ---- How fast
  const bend = p.arc && !(p.u > 0.86), soon = p.arc || p.to < F.sees, last = r.end - q.s
  const own = soon && last > p.to && !(p.arc && p.u > 0.86) ? F.calm : F.easy // of themselves they go into a turn carefully, and wide
  const fast = F.fast + (q.trust - 0.5) * 1.2 + (last < p.to && q.breath > 0.02 ? F.spurt * (q.who ? F.theirs : 1) * min(1, q.breath * 1.6) : 0)
  let top = q.slump > 0 ? min(F.tired, own) + (own > F.tired ? 0.5 * q.breath : 0) : heads > 0.12 ? own + (fast - own) * heads : own + (min(own, p.arc ? F.bent : max(F.bent, sqrt(F.bent * F.bent + 2 * F.gathers * max(0, p.to - 2)))) - own) * held
  if (q.fling > 0) (q.fling -= DT), (top = max(top, F.easy) + F.flingBy * q.flingHow)
  if (q.sheltered > 0) top += 0.7
  if (q.wheel === 1) top -= 0.35
  if (q.you && driven && r.strips.some((w) => q.s > w.s && q.s < w.s + w.long && abs(w.d - q.d) < w.wide)) { top += 0.7; if (!(q.dry > r.t)) say(r, 'dry', q); q.dry = r.t + 3 }
  if (q.who && q.done === null) top *= (q.who.quick + q.who.grows * (r.level - 0.97) - (1 - r.level) * 0.25) * pack(r, q) * q.form * (q.s < STRAIGHT ? q.opens : 1)
  if (q.wind > 0 && driven && !p.arc && p.to > 24 && q.breath > 0.06 && !r.teams.some((o) => o !== q && o.s - q.s > -2 && o.s - q.s < 7)) (q.wind -= DT), (top += F.windUp), (q.breath -= F.windTakes * DT), (q.winds = 1); else q.winds = 0
  if (q.trouble && driven) top = min(top, 8.5)
  if (last < p.to && driven && q.done === null && heads > 0.12 && !(q.slump > 0)) q.gain = (q.gain || 0) + F.spurt * min(1, q.breath * 1.6) * heads * DT // (metres that saved breath was worth)
  if (q.state === 'drag') top = F.drag - (soon ? 1.2 : 0)
  if (q.goal != null && q.state === 'drag' && caught(q) && q.goal - q.s < (q.v * q.v) / (2 * F.brake) + 1.5) top = 0
  if (q.state === 'mount') top = 0
  if (q.state === 'loose') top = q.home ? F.alone + 3.4 * q.trust - (soon ? 1 : 0) : max(0, 11 - (r.t - q.cut.t) * 1.6)
  if (q.done !== null) top = 9
  if (q.state === 'loose' && !q.home && q.v < 0.4) return void (q.state = 'out', q.v = 0, say(r, 'stray', q))
  if (driven && !p.arc) for (const w of r.things) if (q.s > w.s - 2 && q.s < w.s + w.long + 2 && abs(w.d - q.d) < w.wide + (HITS[w.kind] || HITS.other)) {
    if (w.kind === 'soft') { top -= F.soft; if (!q.deep) say(r, 'soft', q), oops(r, q, 'soft'); q.deep = 0.4 }
    else if (!(q.clip > 0)) (q.clip = 2), (q.v *= 0.7), (q.w += q.d > w.d ? 4 : -4), (w.hit = r.t), say(r, 'clip', q), oops(r, q, 'clip'), knock(r, q, 'clip')
  }
  q.clip = max(0, (q.clip || 0) - DT); q.deep = max(0, (q.deep || 0) - DT)
  const rate = top > q.v ? (q.fling > 0 ? F.flingUp * (0.5 + 0.5 * q.flingHow) : heads > 0.12 ? F.up : F.gentle) : held > 0.12 ? F.brake * held : top === 0 ? F.brake : F.coast
  q.v += clamp(top - q.v, -rate * DT, rate * DT)
  // ---- Breath, one for the four
  if (driven) {
    const lead = q.sheltered > 0 ? F.shelter : 0
    q.slump = max(0, (q.slump || 0) - DT)
    q.breath = clamp(q.breath + DT * (lead + (q.slump > 0 ? F.blown / F.slump : heads <= 0.12 ? (r.lesson === 1 ? 2.5 : 1) * (F.rest + (F.restHeld - F.rest) * held) : -F.spend * (r.lesson === 1 ? 3 : 1) * (last < p.to ? F.sprint : 1) * heads * (q.fling > 0 ? 0.3 : 1))))
    if (q.breath < 0.25 && !q.low) (q.low = 1), say(r, 'low', q); else if (q.breath > 0.45) q.low = 0
    if (q.breath <= 0 && !(q.slump > 0)) (q.blowns = (q.blowns || 0) + 1), (q.slump = F.slump), (q.trust = max(0, q.trust - 0.06)), say(r, 'blown', q)
    q.blown = q.slump > 0
    if (q.sheltered > 0 && !q.tucked) say(r, 'shelter', q)
    q.tucked = q.sheltered > 0 ? 0.8 : max(0, (q.tucked || 0) - DT)
  }
  // ---- Across the track
  let w = q.lean * F.across
  const turning = p.arc && q.done === null || (p.arc && q.v > 8)
  q.out = 0
  if (turning) {
    const out = max(0, F.swing * max(0, (q.v * q.v) / q.d - F.grip - F.gripHeld * held) - F.own)
    q.out = out // (what they skid)
    const to = driven ? F.touch + gapOf(q.lean) + (q.mood || 0) * 0.26 + (q.you && !q.bent ? F.thrown : 0) : F.line
    w = clamp((to - q.d) * 3.4, -F.across, F.across) + out - (q.state === 'loose' ? 9 : 0) * clamp(out)
    q.v -= out * F.scrub * DT // (sliding wheels cost speed)
  } else if (driven && p.to < 12 && q.lean < 0 && last > p.to) w = max(w, (F.touch + max(0.3, gapOf(q.lean)) - q.d) * 3.4) // (he may lean before the post without running onto it)
  if (!p.arc && driven) {
    // Held in before a post, they look for its line by themselves unless he leans them elsewhere.
    if (q.you && q.gait === -1 && lean < 0.2 && q.d > 9 && last > p.to) w = min(w, -min(F.across * 0.9, (q.d - 8.4) * 1.5))
    // They don't like stone: unless he leans on it, they keep their own distance.
    const shy = F.touch + 1.5
    if (q.s < 0) { if (q.d < shy) w = max(w, q.lean < -0.5 ? -1 : 0) }
    else if (q.d < shy && abs(q.lean) < 0.15) w += (shy - q.d) * 1.2
    if (q.s > 0 && lean < 0 && p.to > 16 && q.d < F.rail + 0.9 && q.you && told(r, 2, 'lean', 'in')) w = max(w, (F.rail + 0.9 - q.d) * 3)
  }
  if (!driven) w += ((q.goal != null ? clamp(F.line + q.wants * 6, 7.8, 15) : F.line) - q.d) * (q.goal != null ? 1.6 : 0.9)
  q.w += (w - q.w) * min(1, DT / 0.11)
  q.d += q.w * DT
  // ---- Along it: the same metres are fewer on the inside of a turn
  const along = sqrt(max(0, q.v * q.v - min(q.w * q.w, q.v * q.v * 0.5)))
  q.s += along * DT * (p.arc ? INSIDE / max(F.touch - 0.4, (before + q.d) / 2) : 1)
  const now = part(q.s)
  // ---- Stone
  q.hurt = max(0, q.hurt - DT)
  q.shoved = max(0, q.shoved - DT)
  q.pressed = max(0, (q.pressed || 0) - DT)
  q.near = now.arc || now.to < 1.5 ? q.d - F.touch : 99
  if (now.arc && driven && q.done === null) {
    if (lean < -0.15 || pull < -0.3) q.meant = 1 // (a post passed close by luck is no shave)
    if (held > 0.35) q.bent = q.held = 1
    if (q.came === undefined) q.came = q.v
    q.spare = min(q.spare, q.near); q.ran = (q.ran || 0) + q.d * DT; q.for = (q.for || 0) + DT
    if (q.near < 0 && (q.pressed > 0 || fends)) (q.fended = !(q.pressed > 0)), (q.d = F.touch + 0.02), (q.w = max(0, q.w)), (q.near = 0.02), (q.squeezed = 1)
    else if (q.near < 0) touch(r, q, 'post')
    else if (q.near < F.shaved && !q.told && !q.squeezed && q.meant && q.hurt <= 0 && now.u > 0.12) (q.told = 1), say(r, 'shaving', q, { spare: q.near })
  }
  if (now.arc) q.d = max(q.d, F.touch - 0.25)
  const [rail, wall] = edges(q.s)
  if (now.arc) void 0
  else if (q.d < rail) { if (driven && q.w < -3.4 && !q.hurt) (q.v *= 0.9), (q.hurt = 0.6), say(r, 'scrape', q, { side: 'barrier' }); q.d = rail; q.w = max(0, q.w) }
  if (q.d > wall) { if (driven && q.w > 2 && !q.hurt) (q.v *= 0.8), (q.hurt = 0.8), (q.trust = max(0, q.trust - 0.05)), say(r, 'scrape', q, { side: 'wall' }), oops(r, q, 'scrape'), knock(r, q, 'wall'); else q.v *= 1 - 0.5 * DT; q.d = wall; q.w = min(0, q.w) }
  // Leaning on stone and staying there: sparks, slower, and in the end a wheel.
  const rubs = driven && q.you && !q.keyed && q.done === null && q.s > 0 && ((!now.arc && now.to > 16 && q.d < rail + 0.12 && lean < (r.knows ? -0.5 : -0.7)) || (q.d > wall - 0.12 && lean > 0.25))
  q.rubs = rubs
  if (rubs) { q.rubbed = (q.rubbed || 0) + DT; q.v *= 1 - 0.55 * DT; if (q.rubbed > 0.5) oops(r, q, 'scrape'); if (q.rubbed > F.scrapes) (q.rubbed = 0), touch(r, q, 'scrape') } else q.rubbed = max(0, (q.rubbed || 0) - DT * 0.4)
  // ---- Out of a turn: what he made of it
  if (p.arc && !now.arc) {
    if (driven && q.done === null) {
      const spare = q.spare, mean = q.ran / q.for, boxed = q.boxed > 0.4 && q.bent, grade = q.hurt > 0 ? 'touched' : spare < F.shaved && !q.squeezed && q.meant ? 'shaved' : spare < F.close && !q.squeezed && q.meant ? 'close' : mean < F.touch + F.fair + 1 && spare < F.fair || boxed ? 'fair' : 'wide'
      // Held in, close, and let go: flung out of it, the harder the closer it was.
      if (q.bent && grade !== 'touched') q.flings = clamp(1.12 - max(q.fended ? 0.9 : 0, spare) / F.flung) ** 1.6, q.ready = 0.9
      if (q.bent && grade !== 'touched') q.breath = min(1, q.breath + F.shaveBreath * q.flings)
      if (grade === 'shaved') (q.trust = min(1, q.trust + 0.1)), q.clean++
      else if (grade === 'close') (q.trust = min(1, q.trust + 0.05)), q.clean++
      else if (grade === 'fair') q.trust = min(1, q.trust + 0.02)
      else q.clean = 0
      const slow = grade === 'wide' || grade === 'touched' || !q.bent, late = q.came > F.bent + 2.2
      { const k = grade === 'touched' ? 'stone' : !q.bent ? 'unheld' : late && slow ? 'late' : grade === 'wide' ? 'wide' : 'closer', more = q.for - PAR; if (q.you && !q.squeezed && more > 0.05) cost(q, k, more, 1) }
      q.erred = slow; if (slow && q.bent && grade !== 'touched' && told(r, 4, 'lean')) q.oops = null; else if (slow) (!q.bent ? (q.unhelds = (q.unhelds || 0) + 1) : grade === 'wide' && (q.wides = (q.wides || 0) + 1)), oops(r, q, !q.bent ? 'unheld' : late ? 'late' : 'wide'); else q.oops = null
      if (q.you && q.bent && (grade === 'shaved' || grade === 'close')) q.good = 1
      q.shallow = q.you && q.bent && !q.squeezed && !boxed && (grade === 'fair' || grade === 'wide')
      if (grade === 'shaved') q.shaves = (q.shaves || 0) + 1
      if (q.you && r.knows && q.wheel === 1 && grade !== 'touched' && late && !q.hurt) knock(r, q, 'post')
      say(r, 'turn', q, { grade, spare, mean, late: q.came > F.bent + 2.2, held: !!q.bent, metres: Math.round((10.8 - mean) * PI) })
    }
    q.turn++; q.mood = r.roll() * 2 - 1; q.spare = 99; q.ran = q.for = 0; q.boxed = q.told = q.fended = 0; q.squeezed = q.meant = q.bent = 0; q.came = undefined
    if (q.who) newLine(r, q)
    if (q.turn % 2 === 0) say(r, 'lap', q, { laps: q.turn / 2 })
  }
}
// On his stomach behind them: he rolls from side to side, the turns swing him out, and whatever he hits costs him some of his grip.
const caught = (q) => abs(q.d - q.goalAt) < 2.3
function dragged(r, q, lean, p) {
  const swing = p.arc ? 2.1 : 0
  q.wants = lean
  q.rollW += (lean * F.rolls + swing - q.roll * 0.9 - q.rollW) * min(1, DT / 0.1)
  q.roll = clamp(q.roll + q.rollW * DT, -F.reach, F.reach)
  if (q.v > 5) q.grip = min(1, q.grip + 0.012 * DT)
  const him = q.s - 4.9
  for (const o of q.trail) if (!o.hit && o.s < him && o.s > him - 1) {
    o.hit = abs(o.d - q.d - q.roll) < (o.kind === 'rake' ? 1.05 : 0.85) ? 1 : -1
    if (o.hit > 0) (q.grip -= LIES[o.kind][1]), say(r, 'knock', q, { kind: o.kind, grip: q.grip })
  }
  // The grooms, and a chariot that has all its wheels.
  if (q.goal != null && q.v < 1.2 && q.goal - q.s < 4) (q.state = 'mount'), (q.mounts = F.mounts), say(r, 'spare', q)
  else if (q.goal != null && q.s > q.goal) (q.goal = nextSpare(r, q.s + 20)), (q.goalAt = [8.6, 13.4][Math.floor(r.roll() * 2)]), say(r, 'missed', q, { more: q.goal != null })
}
// Teams side by side push each other; one behind another tucks into his shelter, and into his dust.
function meet(r) {
  const on = r.teams.filter((q) => q.state !== 'out')
  for (const q of on) q.sheltered = max(0, q.sheltered - DT)
  for (const a of on) for (const b of on) {
    if (a === b) continue
    const ds = b.s - a.s, dd = b.d - a.d
    if (a.state === 'mount' || b.state === 'mount') continue // (they swing round the grooms)
    if (ds > 4 && ds < 18 && abs(dd) < 2.6 && a.v > 9 && !part(a.s).arc) a.sheltered = 0.15
    if (ds < 0 || (ds === 0 && a.colour > b.colour)) continue
    if (ds < F.long && abs(dd) < F.wide) {
      const over = F.wide - abs(dd), side = dd === 0 ? 1 : Math.sign(dd)
      if (ds > F.long - 1.6 && over > 0.9) { // he runs up behind: no way through
        const slow = min(a.v, b.v)
        if (a.v > slow + 0.5 && a.you && !(a.bumps > r.t)) (a.bumps = r.t + 3), say(r, 'bump', a, { by: b.colour })
        a.v += (slow - 0.4 - a.v) * 0.25
      } else {
        const hit = max(0, side * (a.w - b.w)), swap = (a.w + b.w) / 2
        const give = side * min(over * 0.2, 0.13); a.d -= give; b.d += give // (pressed apart quickly, never thrown in one step)
        // Pressed against a post by a neighbour is not his own doing: he loses speed there, never a wheel, and the other gives way.
        const inner = side > 0 ? a : b, outer = inner === a ? b : a
        inner.pressed = 0.35; if (part(outer.s).arc) outer.boxed = (outer.boxed || 0) + DT
        if (over > 0.7 && part(inner.s).arc && inner.d < F.touch + F.close) inner.squeezed = 1
        if (inner.d < F.touch + 0.12 && part(inner.s).arc) (inner.v *= 1 - 0.12 * DT), (inner.d = F.touch + 0.12), (outer.d = max(outer.d, inner.d + F.wide - 0.3))
        // Whoever leans harder drives the other off his line.
        const push = clamp(side * (a.lean + b.lean), -1, 1)
        a.w = swap + push * side * 0.8 - side * 0.5; b.w = swap + push * side * 0.8 + side * 0.5
        const loser = push >= 0 ? b : a, by = loser === a ? b : a
        const T = r.threat, menace = T && (a.you || b.you) && T.by === (a.you ? b : a).colour && r.t - T.t >= WARNS
        if (menace) T.hit = 1
        if ((menace || (hit > 1.1 && !loser.you)) && !loser.shoved && !(by.shoves > r.t) && !((loser.you || by.you) && r.rough > r.t) && !part(loser.s).arc && loser.state === 'drive') { const way = Math.sign(loser.d - by.d) || 1; loser.shoved = 1.1; by.shoves = r.t + 9; if (loser.you || by.you) r.rough = r.t + 7; loser.v -= 1.5; loser.w += way * 5; by.w -= way * 1.5; say(r, 'shove', loser, { by: by.colour, yours: by.you && by.lean * way > 0.3, ahead: loser.s - by.s }), oops(r, loser, 'shoved'), knock(r, loser, 'shove') }
      }
    }
  }
  for (const w of r.wrecks) for (const q of on) if (q.state === 'drive' && !w.gone) {
    const ds = (((w.s - q.s - 2) % LAP) + LAP) % LAP
    if ((ds < 1.6 || ds > LAP - 1.6) && abs(w.d - q.d) < 2.3 && r.t - w.t > 1.5) (w.gone = r.t), touch(r, q, 'wreck')
  }
  for (const w of r.wrecks) if (!w.gone && r.t - w.t > 22) w.gone = r.t // the men with rakes have it off the sand before the second time round
}
// The breath a good driver keeps back: a little more every straight, all of it for the last.
export const reserve = (r, q) => (r.end - q.s < 215 ? 0 : 0.1 + 0.22 * clamp(q.s / r.end))
// The pill: what to do now, one gesture at a time. All of a post on the first lap; later only what he misses. Never two turns of mind within
// two seconds, every pill at least one second, some twelve in a race.
export const TUTOR = { hold: 1.8, stands: 1, back: 2, most: 12, extras: 3, opens: 0.7, rests: 2 }
const LASTS = (F.spend * F.sprint) / (F.fast + 2) // breath a metre of the last straight takes
export const holdAt = 36 // metres before a post where the band lies on the sand
export const NEAR = [58, 1.1] // how far ahead a thing in his way is named, metres, and how near its side counts
export const HITS = { wheel: 1.5, other: 0.6 } // how far beside it a team is still hit; it is named a hand's breadth farther out than that
export function tutor(r, q) {
  const m = (r.tutor ||= { say: '', side: 0, since: -9, n: 0, extras: 0, was: {}, all: [] }), T = TUTOR, age = r.t - m.since
  // Held back, or a full bar on an open straight: "Let them run" is said to everybody, however often, until it is done.
  const at = part(q.s), stuck = q.gait !== 1 && !(q.slump > 0) && ((r.t - (m.was.round ?? -9) < 2.5 && q.breath > 0.3 && at.to > 50) || q.hauls || q.gait === -1 || q.breath > 0.9) && (at.arc ? at.u > 0.86 : at.to > 60)
  const give = (say, side = 0) => {
    if (r.knows && !['hold', 'round', 'spare', 'hang', 'ease', 'back', 'deep'].includes(say) && !(say === 'free' && stuck)) say = '', side = 0
    if (say === m.say && side === m.side) return m
    if (m.n >= T.most && say && !['hold', 'lean', 'spare', 'hang', 'now', 'ease', 'back', 'deep', 'round'].includes(say) && !(say === 'free' && !r.knows && !q.good) && !(say === 'free' && stuck)) say = '', side = 0
    if (say === '' && m.say === '') return m
    if (m.say) m.was[m.say] = r.t
    m.say = say; m.side = side; m.since = r.t
    if (say) m.n++, m.all.push([+r.t.toFixed(1), say, side])
    return m
  }
  if (!r.going || q.done !== null) return give('')
  if (q.state === 'drag') return q.goal == null ? give('hang') : m.say === 'spare' && age < 1.3 ? m : give('spare', Math.sign(q.goalAt - F.line)) // (let go, they drift back to their own line: he leans to the spare's side until he has it, and the word changes only when the spare does)
  if (q.state !== 'drive') return give('')
  const p = part(q.s), last = r.end - q.s, post = last > p.to, first = r.teach || (!r.knows && !q.good), held = q.gait === -1, runs = q.gait === 1
  if (q.s < -20) return give(runs && age > 1.4 ? '' : m.say === '' && runs ? '' : 'free')
  // ---- A post
  if (p.arc) {
    if (p.u > T.opens) return runs && (m.say !== 'free' || age > T.stands) ? give('') : first || p.u > 0.97 ? give('free') : give('')
    // Too shy at the last post: this time he is told to lean in properly.
    if (!first && q.shallow && q.bent && (m.say === 'deep' ? age < T.stands || q.lean > -0.8 : m.say !== 'hold' && p.u < 0.4 && q.lean > -0.6)) return give('deep', -1)
    return m.say === 'hold' && age < T.stands ? m : first || m.say === 'lean' || (q.lean > -0.1 && p.u > 0.12) ? give('lean', -1) : give('')
  }
  // What lies in his way comes before every other word, early enough for a slow thumb, as often as it lies there.
  const w = r.things.concat(r.wrecks.filter((w) => !w.gone).map((w) => ({ ...w, wide: 2, long: 2 }))).filter((w) => w.s + w.long > q.s && w.s - q.s < NEAR[0] && abs(w.d - q.d) < w.wide + max(NEAR[1], (HITS[w.kind] || 0) + 0.1)).sort((a, b) => a.s - b.s)[0]
  if (w && q.s > 0 && !(m.say === 'free' && !runs && w.s - q.s > 42)) { const inside = w.d - w.wide - 2 > F.touch + 0.6, side = !inside ? 1 : q.d > 13 || w.d > q.d ? -1 : 1; m.what = w.kind || 'wreck'; return m.say === 'round' ? m : give('round', side) }
  if (m.say === 'free' && !(runs && age > T.stands + 0.3) && !(post && p.to < 60)) return m
  if (post && p.to < q.v * 0.5 && (held || p.to < 5) && (m.say !== 'hold' || age >= T.stands)) return first || m.say === 'lean' ? give('lean', -1) : give('')
  if (m.say === 'lean') return m
  if (post && p.to < (first || q.erred ? max(holdAt + 3, q.v * T.hold) : slowing(q.v) + 12)) return m.say === 'hold' || (!held && (age >= T.stands || !m.say || p.to < 26)) ? (first || q.erred || !held || age < T.stands ? give('hold') : give('')) : held && (first || q.erred) && age >= T.stands ? give('') : m
  if (m.say && age < (m.say === 'round' ? 0.5 : T.stands)) return m
  if (stuck && r.t - (m.was.round ?? -9) < 2.5 && p.to > 50) return give('free') // (past the thing, off they go again)
  // Out by the wall: back in, whoever he is.
  if (post && q.d > (m.say === 'back' ? 15 : 18) && p.to > holdAt + q.v * 0.6 && !r.teams.some((o) => o !== q && o.state === 'drive' && abs(o.s - q.s) < 7.5 && o.d < q.d && q.d - o.d < F.wide + 2) && !r.things.some((w) => w.s + w.long > q.s - 2 && w.s - q.s < 34 && w.d < q.d && q.d - w.d < w.wide + 6)) return give('back', -1)
  // The last straight: the call comes when their breath lasts to the line, not before.
  if (!post) return m.say === 'now' ? (age > 2.5 ? give('') : m) : m.was.now === undefined && !(q.slump > 0) && last > 20 && q.breath > (last - 17 * max(0, q.fling || 0)) * LASTS * 1.06 ? give('now') : give('')
  // They would be out of breath before the next post: ease them now, and until they have recovered. (Never where it doesn't pay.)
  if (m.say === 'ease' && (runs || q.breath < 0.36 || age < T.stands)) return m
  if (r.lesson === 1 && runs && q.breath < 0.34) return give('ease')
  if (runs && q.breath < 0.3 && p.to > 60 && q.breath < ((p.to - holdAt) / 22) * F.spend) return give('ease')
  // ---- The straight: only what is worth a word
  const quiet = r.knows && q.d < 1e9 && m.extras >= 2 || m.n >= T.most || m.extras >= T.extras || (post && p.to < holdAt + q.v * 1.9)
  const fresh = (k) => r.t - (m.was[k] ?? -9) > T.back
  const extra = (say, side) => (say === m.say && side === m.side ? m : quiet || !fresh(say) ? (age > 2.5 ? give('') : m) : (m.extras++, give(say, side)))
  if (q.d > 13.5 && post && !r.teams.some((o) => o !== q && abs(o.s - q.s) < 8 && o.d < q.d) && !r.things.some((w) => w.s + w.long > q.s - 2 && w.s - q.s < 46 && w.d < q.d + 1)) return extra('in', -1)
  const him = r.teams.find((o) => o !== q && o.state === 'drive' && o.s - q.s > 4 && o.s - q.s < 17 && abs(o.d - q.d) < 2.6)
  if (him && q.breath < 0.6 && last < r.end - LAP / 3 && (m.say === 'rest' ? age < T.rests : fresh('rest') && q.sheltered > 0)) return extra('rest')
  const room = (d) => d > F.touch + 1.5 && d < F.wall - 2 && !r.teams.some((o) => o !== q && o !== him && o.state === 'drive' && o.s - q.s > -6 && o.s - q.s < 13 && abs(o.d - d) < F.wide - 0.2) && !r.things.some((w) => w.s + w.long > q.s && w.s - q.s < 60 && abs(w.d - d) < w.wide + 1.7)
  if (him && him.v < q.v + 1.5 && p.to > 80) { const side = room(him.d + 4.3) && q.d < 13 ? 1 : q.d > 13 && room(him.d - 4.3) ? -1 : 0; if (side && m.say !== 'pass') return extra('pass', side) }
  if (m.say === 'rest' && age >= T.rests) return give('free')
  return m.say && age < 1.6 ? m : !runs && (!held || stuck) && !(q.slump > 0) && p.to > 70 ? (m.say === 'free' || fresh('free') ? give('free') : give('')) : give('')
}
