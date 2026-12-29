// Trigon, the ball game of three: one at each corner of a triangle. Pure rules, no DOM (trigon-view.js draws it).
// One thumb: as the ball comes into his hands he taps the side of the man he wants to send it to. That one tap is the catch (its
// moment) and the throw (its side). Nobody counts catches, only drops: fewest when the time is up wins.
//   - Right on the moment, the ball goes off hard: more likely to be dropped.
//   - A man who has just thrown isn't ready yet: straight back to him is the trick, if it's hard.
//   - Near the end there are two balls.
// Players: 0 Lucius, 1 the man on his left, 2 the man on his right.
export const RULES = {
  secs: 70, out: 5, // seconds; so many drops and it's over at once
  sharp: 0.1, fair: 0.27, soon: 0.62, // seconds either side of the moment: hard, caught at all; a tap earlier than `soon` is no try
  fly: 1.32, quick: 0.92, // how long a ball is in the air, at the start and at the end
  hard: 0.74, // times that, when it's thrown hard
  hold: [0.62, 0.34], // how long the others keep it
  unready: 1.15, // seconds after his own throw
  twice: 24, // seconds before the end: the second ball
  pause: 1.1,
}
// How good the other two are, by how many games he has won. drop: their own mistakes; hard: a hard ball; caught: hard and not ready.
export const GRADES = [
  { drop: 0.03, hard: 0.24, caught: 0.62, throws: 0.08, tempo: 1.1, me: 0.6 },
  { drop: 0.025, hard: 0.2, caught: 0.52, throws: 0.18, tempo: 1, me: 0.6 },
  { drop: 0.02, hard: 0.17, caught: 0.45, throws: 0.28, tempo: 0.93, me: 0.64 },
  { drop: 0.015, hard: 0.14, caught: 0.4, throws: 0.36, tempo: 0.87, me: 0.68 },
]
export const gradeOf = (won) => Math.min(GRADES.length - 1, won < 1 ? 0 : won < 3 ? 1 : won < 7 ? 2 : 3)

export function createTrigon({ grade = 0, random = Math.random, secs = RULES.secs } = {}) {
  return { t: 0, secs, grade: GRADES[grade], random, drops: [0, 0, 0], balls: [], serve: 0.9, second: false, threw: [-9, -9, -9], run: 0, best: 0, caught: 0, over: null, ev: [], serial: 0, server: 1 }
}
const say = (g, e) => g.ev.push(e)
const pace = (g) => { const k = Math.min(1, g.t / g.secs); return (RULES.fly + (RULES.quick - RULES.fly) * k) * g.grade.tempo }
function send(g, b, from, to, hard) {
  Object.assign(b, { state: 'air', from, to, at: g.t, till: g.t + pace(g) * (hard ? RULES.hard : 1), hard, early: false })
  g.threw[from] = g.t
  say(g, { type: 'throw', ball: b.id, from, to, hard })
}
function serve(g) {
  const from = 1 + Math.floor(g.random() * 2), b = { id: ++g.serial }
  g.balls.push(b)
  // The first one always comes to him, softly.
  send(g, b, from, g.serial === 1 || g.random() < g.grade.me ? 0 : 3 - from, false)
}
function drop(g, b, who, why) {
  g.drops[who]++
  g.balls.splice(g.balls.indexOf(b), 1)
  if (!who) g.run = 0
  say(g, { type: 'drop', ball: b.id, who, why, from: b.from, hard: b.hard })
  g.serve = Math.max(g.serve, RULES.pause)
  if (g.drops[who] >= RULES.out) finish(g)
}
function finish(g) {
  if (g.over) return
  const [me, a, b] = g.drops, best = Math.min(a, b)
  g.over = me < best ? 'won' : me === best ? 'level' : 'lost'
  say(g, { type: 'over', result: g.over, drops: g.drops.slice(), best: g.best, caught: g.caught })
}
// The ball that comes to him next, and how long it still is in the air.
export const coming = (g) => g.balls.filter((b) => b.state === 'air' && b.to === 0).sort((a, b) => a.till - b.till)[0] || null
// His tap: to is 1 or 2. Returns 'hard', 'fair', 'soon' or '' (nothing was coming).
export function tap(g, to) {
  if (g.over || (to !== 1 && to !== 2)) return ''
  const b = coming(g)
  if (!b || b.early) return ''
  const off = g.t - b.till
  if (off < -RULES.soon) return ''
  if (off < -RULES.fair) { b.early = true; say(g, { type: 'soon', ball: b.id }); return 'soon' }
  const hard = Math.abs(off) <= RULES.sharp
  g.run++
  g.caught++
  g.best = Math.max(g.best, g.run)
  const again = b.from === to
  say(g, { type: 'catch', ball: b.id, who: 0, hard, run: g.run })
  send(g, b, 0, to, hard)
  b.again = again
  return hard ? 'hard' : 'fair'
}
export function tick(g, dt) {
  const step = Math.min(dt, 0.1)
  if (!g.over) {
    g.t += step
    for (const b of g.balls.slice()) {
      if (b.state === 'air') {
        if (b.to === 0) {
          if (g.t >= b.till + RULES.fair || (b.early && g.t >= b.till)) drop(g, b, 0, b.early ? 'soon' : 'late')
        } else if (g.t >= b.till) {
          const G = g.grade, ready = g.t - g.threw[b.to] > RULES.unready, busy = g.balls.some((o) => o !== b && o.state === 'held' && o.by === b.to)
          const p = busy ? 0.4 : b.hard && b.from === 0 ? (ready ? G.hard : G.caught) : ready ? G.drop : G.drop * 3
          if (g.random() < p) { drop(g, b, b.to, busy ? 'two' : ready ? 'hard' : 'back'); continue }
          const [a, z] = RULES.hold
          Object.assign(b, { state: 'held', by: b.to, at: g.t, till: g.t + (a + (z - a) * Math.min(1, g.t / g.secs)) * (0.85 + 0.4 * g.random()) })
          say(g, { type: 'catch', ball: b.id, who: b.to })
          // What he means to do shows in his arm while he holds it.
          b.hard = g.random() < G.throws
          b.aim = g.random() < G.me ? 0 : 3 - b.by
          // (never two into Lucius's hands at one moment)
          const mine = coming(g)
          if (b.aim === 0 && mine && Math.abs(mine.till - (b.till + pace(g))) < 0.62) b.aim = 3 - b.by
        }
      } else if (g.t >= b.till) {
        const mine = b.aim === 0 && coming(g), lands = g.t + pace(g) * (b.hard ? RULES.hard : 1)
        if (mine && Math.abs(mine.till - lands) < 0.55) { b.till += 0.2; continue }
        send(g, b, b.by, b.aim, b.hard)
      }
    }
    if (!g.over) {
      const want = g.second ? 2 : 1
      if (!g.second && g.secs - g.t < RULES.twice) (g.second = true), (g.serve = 0.8), say(g, { type: 'two' })
      if (g.balls.length < want && (g.serve -= step) <= 0) { const mine = coming(g); if (!mine || mine.till - g.t < pace(g) - 0.55) serve(g), (g.serve = RULES.pause) }
      if (g.t >= g.secs) finish(g)
    }
  }
  const out = g.ev
  g.ev = []
  return out
}
