// The chariot race in the Circus Maximus: its rules. Pure: no DOM, no three.js, a fixed step and a seeded dice, so that Node
// can run a race in a few milliseconds and bots can drive it (chariot-bots.js, tests/chariot-sim.js). Drawn by chariot-view.js.
//
// The idea: you don't steer a car, you hold four horses that want to run. The track turns by itself; a team has a place along the
// lap (`s`, metres on the inside line) and one across it (`d`, metres from the middle of the barrier or of the turning post).
// Leaning moves it across; in a turn the lean says how close to the post they go (gapOf). Too fast, and they skid wide. Hold them
// in before the post, lean, let them go as it opens: the closer it was, the harder they are flung out of it. `s` counts the same metres in every lane, so going wide in a turn is slower by itself.
import { lane, lap as lapOf, size, race as course } from './tools/street/plan/circus.js'
const { min, max, abs, PI, sqrt, sin } = Math
const clamp = (v, a = 0, b = 1) => min(b, max(a, v))
export const DT = 1 / 60, LEVEL = 0.97 // LEVEL: how strong the rivals are
export const INSIDE = 8.6, LAP = lapOf(0), TURN = PI * INSIDE, STRAIGHT = LAP / 2 - TURN
const WEST = size.barrier.x0 - size.barrier.gap // where s = 0 lies: beside the turning post near the gates, on the Aventine side
export const START = -88, FINISH = course.finish.x - WEST // the start before the gates; the judges' line, in metres of a lap
export const COLOURS = course.colours
// How far in and out a team may run at s. Before the barrier there is none, and the Aventine wall comes in towards the gates.
const kink = (x) => (x < size.kink ? (size.kink - x) * 0.0819 : 0)
export function edges(s) {
  if (s < 0) return [s < -14 ? max(-9, FEEL.rail - (-14 - s) * 0.32) : FEEL.rail, FEEL.wall - 0.3 - kink(WEST + s)]
  const p = part(s)
  return [FEEL.rail, FEEL.wall - (p.far ? 0 : kink(WEST + p.u))]
}

// Everything that may be tuned, in one place. Metres, seconds.
export const FEEL = {
  easy: 18.2, fast: 22.4, held: 10.4, // speeds: an easy gallop, given their heads, held in
  calm: 13.1, sees: 26, bent: 13.6, // what they do of themselves in a turn, and how far before it they begin; held in, they bend and carry more
  up: 5.2, gentle: 3.6, brake: 11, coast: 4.2,
  late: 6, lateRein: 5, // steps until a hand is felt
  lean: 0.13, across: 6.4, // seconds until a lean bites; metres a second at full lean
  grip: 13.5, gripHeld: 5.5, swing: 0.34, own: 2.6, scrub: 0.9, // pull outwards they take without swinging; more when held in; how much of the rest they give way to; how much of that they answer themselves; what a skid costs
  after: 0.008, waitsFor: 0.06, // how much rivals hurry behind him, and ease ahead of him
  spend: 0.115, rest: 0.022, restHeld: 0.035, shelter: 0.085, blown: 0.22, tired: 13, slump: 3, spurt: 1.6, // spurt: what saved breath adds on the last straight
  touch: 6.2, // nearer than this to the middle of the post, the inside wheel is on the stone (4.5 of stone, 1.7 of team)
  shaved: 0.45, close: 1.2, fair: 3.2, // metres to spare
  wall: 22.1, rail: 6.2, wide: 3.9, long: 6.4, // outer wall; along the barrier; what a team fills
  fling: 3, flingBy: 5.4, flingUp: 9, flung: 2.4, shaveBreath: 0.12, // out of a turn: seconds, metres a second, how hard, and from what gap on
  wheel: 1.7, soft: 4, // a loose wheel on the sand; what freshly raked sand takes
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
// the race on, and how freely, he gives them their heads.
export const DRIVERS = {
  red: { name: 'Red', spare: 1.5, hand: 0.35, nerve: 12.2, shoves: 1, plan: [0.5, 0.45, 0.6], quick: 1.012 },
  white: { name: 'White', spare: 0.95, hand: 0.17, nerve: 11.7, shoves: 0, plan: [0.45, 0.45, 0.65], quick: 1.0 },
  blue: { name: 'Blue', spare: 1.3, hand: 0.25, nerve: 11.8, shoves: 0, plan: [0.12, 0.2, 1], quick: 1.0, tucks: 1 },
  green: { name: 'Green', spare: 0.42, hand: 0.3, nerve: 12.6, shoves: 0, plan: [0.75, 0.45, 0.4], quick: 1.001 },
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
export function create({ seed = 1, you = 'white', laps = 3, order, level = 1, crowd = COLOURS } = {}) {
  const roll = dice(seed), line = [...(order || crowd)]
  if (!order) for (let i = line.length - 1; i > 0; i--) { const j = Math.floor(roll() * (i + 1)); [line[i], line[j]] = [line[j], line[i]] } // lots for the places at the start
  const r = { seed, roll, laps, level, t: 0, end: LAP * laps + FINISH, // (three laps: six turns, and the run home to the judges)
    teams: line.map((c, i) => team(c, i, c === you)), events: [], wrecks: [], going: false, over: false, spareTime: 0 }
  r.you = r.teams.find((q) => q.you) || null
  // One thing in the way on most straights: a loose wheel, or sand that has just been raked and runs deep.
  r.things = []
  for (let i = 1; i < 2 * laps; i++) {
    const kind = roll() < 0.5 ? 'wheel' : 'soft', s = (i * LAP) / 2 + 78 + roll() * 30, inside = roll() < 0.6
    if (roll() < 0.85) r.things.push(kind === 'wheel' ? { kind, s, long: 1.4, d: inside ? 8.5 + roll() * 2 : 12 + roll() * 3, wide: F.wheel } : { kind, s, long: 26, d: inside ? 8.8 : 14.5, wide: 3 })
  }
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
    const share = D.plan[min(2, r.laps === 3 ? lapNo : Math.floor((3 * q.s) / r.end))]
    // Breath is spent out of the turns, and what the plan leaves for this lap.
    const purse = lapNo >= 2 || last < LAP ? 0.03 : 1 - share * (0.45 + 0.55 * clamp((q.s - lapNo * LAP) / LAP)) - lapNo * 0.28
    if (q.breath > purse && !q.blown && p.to > brakes + 6) pull = 1
    if (last < 190) pull = q.blown ? 0 : 1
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
  // Red leans on whoever runs beside him, towards the nearer stone.
  if (D.shoves && !p.arc && p.to > 30) for (const o of others) if (abs(o.s - q.s) < 4.5 && abs(o.d - q.d) < 7.5) want = o.d > 14 || o.d > q.d ? q.d + 3 : q.d - 3
  const beside = p.arc && others.some((o) => abs(o.s - q.s) < 5 && o.d < q.d && q.d - o.d < F.wide + 0.5)
  if (beside) want = max(want, q.d)
  return { lean: p.arc || p.to < 4 ? leanFor(want - F.touch) : clamp(((want - q.d) * 1.9) / F.across, -1, 1), pull, cut: false }
}
const lineUp = (r) => [...r.teams].sort((a, b) => (a.done ?? 1e9) - (b.done ?? 1e9) || b.s - a.s)

function crash(r, q, why) {
  if (q.state !== 'drive') return
  q.state = 'drag'; q.fell = { t: r.t, s: q.s, d: q.d, why }; q.trust = max(0, q.trust - 0.2); q.fling = 0; q.v *= 0.8; q.w = 4.5
  q.grip = 1; q.roll = 0; q.rollW = 0; q.trail = q.you ? things(r, q) : []
  q.goal = q.you ? nextSpare(r, q.s + 34) : null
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
// One touch of stone: the wheel cracks; the second time it goes.
function touch(r, q, why) {
  if (q.hurt > 0) return
  q.hurt = 1.3; q.wheel++; q.clean = 0
  q.trust = max(0, q.trust - 0.18)
  if (q.wheel > 1) return crash(r, q, why)
  q.v *= 0.74; q.w = 5; q.fling = 0
  say(r, 'crack', q, { why })
}
export function step(r, hand = {}) {
  r.t += DT
  if (!r.going) return r
  const order = lineUp(r)
  order.forEach((q, i) => (q.place = i + 1))
  for (const q of r.teams) {
    if (q.state === 'out') continue
    const raw = q.done !== null ? { lean: 0, pull: -0.25 } : q.you ? hand : q.state === 'drive' ? mind(r, q) : { lean: 0, pull: 0 }
    if (raw.cut && q.state === 'drag' && r.t - q.fell.t > 0.6) { // the knife: the horses go on alone
      q.state = 'loose'; q.cut = { t: r.t, s: q.s, d: q.d }; q.home = r.roll() < 0.12 + 1.05 * q.trust
      say(r, 'cut', q, { home: q.home })
    }
    if (q.state === 'drag' && q.grip <= 0) (q.state = 'loose'), (q.cut = { t: r.t, s: q.s, d: q.d, slipped: 1 }), (q.home = r.roll() < 0.12 + 1.05 * q.trust), say(r, 'slipped', q, { home: q.home })
    if (!q.you && q.state === 'drag' && r.t - q.fell.t > 1.8) q.state = 'loose', q.cut = { t: r.t, s: q.s, d: q.d }, q.home = r.roll() < 0.3, say(r, 'cut', q, { home: q.home })
    // Horses answer a moment late.
    q.heard.push([clamp(raw.lean || 0, -1, 1), clamp(raw.pull || 0, -1, 1)])
    if (q.heard.length > 1 + max(F.late, F.lateRein)) q.heard.shift()
    const heard = (n) => q.heard[max(0, q.heard.length - 1 - n)]
    drive(r, q, heard(F.late)[0], heard(F.lateRein)[1])
  }
  meet(r)
  for (const q of r.teams) if (q.done === null && q.s >= r.end && q.state !== 'out') {
    q.done = r.t - (q.s - r.end) / max(1, q.v)
    q.place = 1 + r.teams.filter((o) => o !== q && o.done !== null && o.done <= q.done).length
    say(r, 'home', q, { place: q.place, time: q.done - r.t0 })
  }
  // Over once he is home (or can't come home any more) and a moment has passed.
  const his = r.you
  if (!r.over && (his ? his.done !== null || his.state === 'out' : r.teams.every((q) => q.done !== null || q.state === 'out'))) if ((r.spareTime += DT) > (his ? 2.2 : 0)) r.over = true
  return r
}
export function go(r) { r.going = true; r.t0 = r.t; r.events.push({ type: 'go', t: r.t }) }

function drive(r, q, lean, pull) {
  const p = part(q.s), before = q.d, driven = q.state === 'drive'
  if (q.state === 'drag') dragged(r, q, lean, p)
  if (!driven) (pull = 0), (lean = 0)
  if (q.state === 'mount' && (q.mounts -= DT) <= 0) { // off again: sound wheels, and horses that have had a breather
    Object.assign(q, { state: 'drive', wheel: 0, hurt: 1, goal: null, breath: max(q.breath, 0.5), low: 0, slump: 0, blown: false, v: 7, spares: (q.spares || 0) + 1, heard: [[0, 0]], spare: 99, near: 99 })
    q.was = q.fell; q.fell = null
    say(r, 'remount', q)
  }
  q.lean += (lean - q.lean) * min(1, DT / (F.lean * (1.3 - 0.6 * q.trust)))
  q.rein += (pull - q.rein) * min(1, DT / 0.09)
  const heads = max(0, q.rein), held = max(0, -q.rein)
  if (q.ready > 0 && (q.ready -= DT) > 0 && driven && heads > 0.12) { if (q.flings > 0.05) (q.fling = F.fling * (0.25 + 0.75 * q.flings)), (q.flingHow = q.flings), say(r, 'fling', q, { how: q.flings }); q.ready = 0 }
  // ---- How fast
  const bend = p.arc && !(p.u > 0.86), soon = p.arc || p.to < F.sees, last = r.end - q.s
  const own = soon && last > p.to && !(p.arc && p.u > 0.86) ? F.calm : F.easy // of themselves they go into a turn carefully, and wide
  const fast = F.fast + (q.trust - 0.5) * 1.2 + (last < 190 && q.breath > 0.15 ? F.spurt * q.breath + 0.4 : 0)
  let top = q.slump > 0 ? min(F.tired, own) : heads > 0.12 ? own + (fast - own) * heads : own + ((soon ? F.bent : F.held) - own) * held
  if (q.fling > 0) (q.fling -= DT), (top = max(top, F.easy) + F.flingBy * q.flingHow)
  if (q.sheltered > 0) top += 0.7
  if (q.wheel === 1) top -= 0.35
  if (q.who && q.done === null) top *= (q.who.quick - (1 - r.level) * 0.05) * (r.you ? 1 + (r.you.s > q.s ? F.after : r.you.spares || r.you.goal != null ? 0.1 : F.waitsFor) * clamp((r.you.s - q.s) / 55, -1, 1) : 1) // (they drive their own race; far ahead of him they ease a little)
  if (q.state === 'drag') top = F.drag - (soon ? 1.2 : 0)
  if (q.goal != null && q.state === 'drag' && caught(q) && q.goal - q.s < (q.v * q.v) / (2 * F.brake) + 1.5) top = 0
  if (q.state === 'mount') top = 0
  if (q.state === 'loose') top = q.home ? F.alone + 3.4 * q.trust - (soon ? 1 : 0) : max(0, 11 - (r.t - q.cut.t) * 1.6)
  if (q.done !== null) top = 9
  if (q.state === 'loose' && !q.home && q.v < 0.4) return void (q.state = 'out', q.v = 0, say(r, 'stray', q))
  if (driven && !p.arc) for (const w of r.things) if (q.s > w.s - 2 && q.s < w.s + w.long + 2 && abs(w.d - q.d) < w.wide + (w.kind === 'wheel' ? 1.5 : 0.6)) {
    if (w.kind === 'soft') { top -= F.soft; if (!q.deep) say(r, 'soft', q); q.deep = 0.4 }
    else if (!(q.clip > 0)) (q.clip = 2), (q.v *= 0.7), (q.w += q.d > w.d ? 4 : -4), (w.hit = r.t), say(r, 'clip', q)
  }
  q.clip = max(0, (q.clip || 0) - DT); q.deep = max(0, (q.deep || 0) - DT)
  const rate = top > q.v ? (q.fling > 0 ? F.flingUp * (0.5 + 0.5 * q.flingHow) : heads > 0.12 ? F.up : F.gentle) : held > 0.12 ? F.brake * held : top === 0 ? F.brake : F.coast
  q.v += clamp(top - q.v, -rate * DT, rate * DT)
  // ---- Breath, one for the four
  if (driven) {
    const lead = q.sheltered > 0 ? F.shelter : 0
    q.slump = max(0, (q.slump || 0) - DT)
    q.breath = clamp(q.breath + DT * (lead + (q.slump > 0 ? F.blown / F.slump : heads <= 0.12 ? F.rest + (F.restHeld - F.rest) * held : -F.spend * heads * (q.fling > 0 ? 0.3 : 1))))
    if (q.breath < 0.25 && !q.low) (q.low = 1), say(r, 'low', q)
    if (q.breath <= 0 && !(q.slump > 0)) (q.slump = F.slump), (q.trust = max(0, q.trust - 0.06)), say(r, 'blown', q)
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
    const to = driven ? F.touch + gapOf(q.lean) + (q.mood || 0) * 0.26 : F.line
    w = clamp((to - q.d) * 3.4, -F.across, F.across) + out - (q.state === 'loose' ? 9 : 0) * clamp(out)
    q.v -= out * F.scrub * DT // (sliding wheels cost speed)
  } else if (driven && p.to < 12 && q.lean < 0 && last > p.to) w = max(w, (F.touch + max(0.3, gapOf(q.lean)) - q.d) * 3.4) // (he may lean before the post without running onto it)
  if (!p.arc && driven) {
    // They don't like stone: unless he leans on it, they keep their own distance.
    const shy = F.touch + 1.5
    if (q.s < 0) { if (q.d < shy) w = max(w, q.lean < -0.5 ? -1 : 0) }
    else if (q.d < shy && abs(q.lean) < 0.15) w += (shy - q.d) * 1.2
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
    if (held > 0.35) q.bent = 1
    if (q.came === undefined) q.came = q.v
    q.spare = min(q.spare, q.near); q.ran = (q.ran || 0) + q.d * DT; q.for = (q.for || 0) + DT
    if (q.near < 0 && q.pressed > 0) (q.d = F.touch + 0.02), (q.w = max(0, q.w)), (q.near = 0.02), (q.squeezed = 1)
    else if (q.near < 0) touch(r, q, 'post')
    else if (q.near < F.shaved && !q.told && !q.squeezed && q.meant && q.hurt <= 0 && now.u > 0.12) (q.told = 1), say(r, 'shaving', q, { spare: q.near })
  }
  if (now.arc) q.d = max(q.d, F.touch - 0.25)
  const [rail, wall] = edges(q.s)
  if (now.arc) void 0
  else if (q.d < rail) { if (driven && q.w < -3.4 && !q.hurt) (q.v *= 0.9), (q.hurt = 0.6), say(r, 'scrape', q, { side: 'barrier' }); q.d = rail; q.w = max(0, q.w) }
  if (q.d > wall) { if (driven && q.w > 2 && !q.hurt) (q.v *= 0.8), (q.hurt = 0.8), (q.trust = max(0, q.trust - 0.05)), say(r, 'scrape', q, { side: 'wall' }); else q.v *= 1 - 0.5 * DT; q.d = wall; q.w = min(0, q.w) }
  // ---- Out of a turn: what he made of it
  if (p.arc && !now.arc) {
    if (driven && q.done === null) {
      const spare = q.spare, mean = q.ran / q.for, grade = q.hurt > 0 ? 'touched' : spare < F.shaved && !q.squeezed && q.meant ? 'shaved' : spare < F.close && !q.squeezed && q.meant ? 'close' : mean < F.touch + F.fair + 1 && spare < F.fair ? 'fair' : 'wide'
      // Held in, close, and let go: flung out of it, the harder the closer it was.
      if (q.bent && grade !== 'touched') q.flings = clamp(1 - max(0, spare) / F.flung) * (q.who ? 1 : 1), q.ready = 0.9
      if (q.bent && grade !== 'touched') q.breath = min(1, q.breath + F.shaveBreath * q.flings)
      if (grade === 'shaved') (q.trust = min(1, q.trust + 0.1)), q.clean++
      else if (grade === 'close') (q.trust = min(1, q.trust + 0.05)), q.clean++
      else if (grade === 'fair') q.trust = min(1, q.trust + 0.02)
      else q.clean = 0
      say(r, 'turn', q, { grade, spare, mean, late: q.came > F.bent + 2.2, held: !!q.bent, metres: Math.round((10.8 - mean) * PI) })
    }
    q.turn++; q.mood = r.roll() * 2 - 1; q.spare = 99; q.ran = q.for = 0; q.told = 0; q.squeezed = q.meant = q.bent = 0; q.came = undefined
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
  else if (q.goal != null && q.s > q.goal) (q.goal = nextSpare(r, q.s + 20)), (q.goalAt = [8.6, 13.4][Math.floor(r.roll() * 2)]), say(r, 'missed', q)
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
        if (a.v > slow + 0.5 && a.you) say(r, 'bump', a)
        a.v += (slow - 0.4 - a.v) * 0.25
      } else {
        const hit = max(0, side * (a.w - b.w)), swap = (a.w + b.w) / 2
        a.d -= (side * over) / 2 * 0.4; b.d += (side * over) / 2 * 0.4
        // Pressed against a post by a neighbour is not his own doing: he loses speed there, never a wheel, and the other gives way.
        const inner = side > 0 ? a : b, outer = inner === a ? b : a
        inner.pressed = 0.35
        if (over > 0.7 && part(inner.s).arc && inner.d < F.touch + F.close) inner.squeezed = 1
        if (inner.d < F.touch + 0.12 && part(inner.s).arc) (inner.v *= 1 - 0.5 * DT), (inner.d = F.touch + 0.12), (outer.d = max(outer.d, inner.d + F.wide - 0.3))
        // Whoever leans harder drives the other off his line.
        const push = clamp(side * (a.lean + b.lean), -1, 1)
        a.w = swap + push * side * 0.8 - side * 0.5; b.w = swap + push * side * 0.8 + side * 0.5
        const loser = push >= 0 ? b : a, by = loser === a ? b : a
        if (hit > 1.1 && !loser.shoved && !part(loser.s).arc && loser.state === 'drive') { const way = Math.sign(loser.d - by.d) || 1; loser.shoved = 1.1; loser.v -= 1.5; loser.w += way * 5; by.w -= way * 1.5; say(r, 'shove', loser, { by: by.colour, yours: by.you }) }
      }
    }
  }
  for (const w of r.wrecks) for (const q of on) if (q.state === 'drive' && !w.gone) {
    const ds = (((w.s - q.s - 2) % LAP) + LAP) % LAP
    if ((ds < 1.6 || ds > LAP - 1.6) && abs(w.d - q.d) < 2.3 && r.t - w.t > 1.5) (w.gone = r.t), touch(r, q, 'wreck')
  }
  for (const w of r.wrecks) if (!w.gone && r.t - w.t > 22) w.gone = r.t // the men with rakes have it off the sand before the second time round
}
// The breath a good driver keeps back: something for every straight, and the most of it for the last.
export const reserve = (r, q, p = part(q.s)) => (r.end - q.s < 215 ? 0 : 0.18 + 0.3 * (1 - (r.end - q.s) / r.end) + 0.25 * clamp(p.to / 200))
// What a beginner is told, from what can be seen: one thing at a time, at the moment a good driver does it. side: -1 inwards, 1 outwards.
export function hint(r, q) {
  if (!r.going || q.done !== null) return null
  if (q.state === 'drag') return q.goal == null ? { say: 'hang' } : { say: 'spare', side: q.goalAt - q.d > 1 ? 1 : q.goalAt - q.d < -1 ? -1 : 0 }
  if (q.state !== 'drive' || q.s < -40) return q.state === 'drive' && q.v > 6 ? { say: 'free' } : null
  const p = part(q.s), last = r.end - q.s
  if (p.arc) return p.u > 0.55 ? { say: 'free' } : { say: 'lean' }
  if (last > p.to && p.to < 3 + q.v * 0.42) return { say: 'lean' }
  if (last > p.to && p.to < slowing(q.v) + q.v * 0.47 + 2) return { say: 'hold' }
  for (const w of [...r.things, ...r.wrecks.filter((w) => !w.gone && q.s < w.s + 40).map((w) => ({ ...w, wide: 2, long: 2 }))]) if (w.s + w.long > q.s && w.s - q.s < 48 && w.s - q.s > -w.long && abs(w.d - q.d) < w.wide + 1.7) return { say: 'round', side: w.d - w.wide - 2 < F.touch + 0.6 || w.d < q.d ? 1 : -1, what: w.kind || 'wreck' }
  if (last > p.to && p.to < 62 && q.d > 9.2) return { say: 'in', side: -1 }
  if (last < 200) return q.slump > 0 ? null : { say: 'now' }
  const him = r.teams.find((o) => o !== q && o.state === 'drive' && o.s - q.s > 5 && o.s - q.s < 18 && abs(o.d - q.d) < 2.8)
  if (q.slump > 0 || q.breath < reserve(r, q, p) + (q.easing ? 0.1 : 0)) return (q.easing = 1), { say: 'ease' }
  q.easing = 0
  // Past him where there is room; boxed in, he waits in the dust.
  const room = (d) => d > F.touch + 1.5 && d < F.wall - 2 && !r.teams.some((o) => o !== q && o !== him && o.state === 'drive' && o.s - q.s > -6 && o.s - q.s < 13 && abs(o.d - d) < F.wide - 0.2) && !r.things.some((w) => w.s + w.long > q.s && w.s - q.s < 55 && abs(w.d - d) < w.wide + 1.7)
  const side = him && (room(him.d + 4.3) ? 1 : room(him.d - 4.3) ? -1 : 0)
  if (him) return side && q.breath > 0.5 && p.to > 62 ? { say: 'pass', side } : q.breath < 0.7 ? { say: 'rest' } : { say: 'free' }
  return { say: 'free' }
}
