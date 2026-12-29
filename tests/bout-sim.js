// Plays bouts (bout.js) by the hundred with players of several kinds, and prints what it says about the game:
//   node tests/bout-sim.js [bouts for each line]      tests/bout.test.js holds the numbers that must stay true.
import { createBout, paceOf, boutTick, boutSend, decide, bothMay, foeOf, isRound, man, STYLES, wayBack, match, mood, CROWD, onSand, deeds, worn, WORTH } from '../src/arena/bout.js'
import { shapesOf, gap, CLEAR, safeSpot, safeBack, stepOut, stroll, isOpen, OPEN } from '../src/arena/arena.js'
import { inShape } from '../src/arena/foes.js'
import { over } from '../src/arena/bout-types.js'
import { purse } from '../src/arena/bout-record.js'

// react: ms before he sees the red. blind: how often he doesn't. nerve: he waits in the red if there is time. round: he
// goes for the side of a shield. salute(b): what he does with an opening. calls: he does what they shout for.
const last = (b, k) => b.recent.at(-1) === k
export const THREE = ['samnite', 'gaul', 'thracian'] // the men of the first bouts
export const BOTS = {
  // shield: how often he tries the shield instead of a step, timing: how often it is up in time; net: how often he throws it.
  good: {
    shield: 0.6, timing: 0.92, net: 0.8, charge: 0.85, shove: 0.85, give: 0.85, react: 550, blind: 0.06, nerve: 0.5, round: 0.6, calls: true,
    // Bread when he needs it and it is near; else a change from the last thing; a blow when his man is nearly done.
    salute: (b) => {
      const hurt = b.q.you.hp < b.q.you.max * 0.55, near = CROWD.bread.some((at, i) => b.armed[i] && at > b.crowd && at - b.crowd < 13)
      if (b.recent.filter((k) => k === 'salute').length > 1) return false
      if (hurt && near) return true
      return !last(b, 'salute') && b.crowd < 80
    },
  },
  hitter: { charge: 0.85, shove: 0.85, give: 0.85, shield: 0.6, timing: 0.92, net: 1, react: 550, blind: 0.06, nerve: 0.5, round: 0.6, calls: false, salute: () => false },
  waver: { react: 550, blind: 0.06, nerve: 0.5, round: 0.6, calls: false, salute: () => true },
  // Out of the red to the nearest clear spot, then right up against him again; no waving, no going round.
  'stays close': { react: 650, blind: 0.1, nerve: 0, round: 0, calls: false, salute: () => false, close: 1.1 },
  fair: { shield: 0.4, timing: 0.8, net: 0.6, charge: 0.55, shove: 0.5, give: 0.5, react: 750, blind: 0.2, nerve: 0.25, round: 0.3, calls: false, salute: (b) => !last(b, 'salute') && b.q.random() < 0.4 },
  'fair, never salutes': { react: 750, blind: 0.2, nerve: 0.25, round: 0.3, calls: false, salute: () => false },
  'fair, always salutes': { react: 750, blind: 0.2, nerve: 0.25, round: 0.3, calls: false, salute: () => true },
  'fair, salutes for bread': { react: 750, blind: 0.2, nerve: 0.25, round: 0.3, calls: false, salute: (b) => !last(b, 'salute') && b.q.you.hp < b.q.you.max * 0.75 && CROWD.bread.some((at, i) => b.armed[i] && at > b.crowd && at - b.crowd < 10) },
  // A clumsy thumb: quick enough, but one red in five goes wrong, and no head start on the net.
  thumbs: { shield: 0.4, timing: 0.8, net: 0.6, charge: 0.6, shove: 0.55, give: 0.35, fidget: 0.12, react: 400, blind: 0.2, nerve: 0, round: 0.1, calls: false, salute: (b) => b.q.random() < 0.3, lock: 1 },
  poor: { shield: 0.2, timing: 0.5, net: 0.3, charge: 0.25, shove: 0.2, give: 0.15, fidget: 0.2, react: 1000, blind: 0.4, nerve: 0, round: 0, calls: false, salute: (b) => b.q.random() < 0.15 },
  statue: { react: 1e9, blind: 1, nerve: 0, round: 0, calls: false, salute: () => false },
}
// Players who don't look: a tap every so often, whatever is on the ground. As in the game (bout-view.js): a tap on the sand
// walks him there and he stops fighting; a tap on the stands is a wave, if his man is off balance, and nothing else;
// standing still for a third of a second he goes back to his man by himself.
const ring = (t, r, k = 1) => ({ x: r * k * Math.sin(t), z: r * Math.cos(t) })
export const BLIND = {
  'stands, every 0.5 s': { every: 500, tap: () => 'stands' },
  'stands, every 1.5 s': { every: 1500, tap: () => 'stands' },
  'one spot, madly': { every: 250, tap: () => ({ x: 3, z: 3 }) },
  'one spot, now and then': { every: 2500, tap: () => ({ x: 3, z: 3 }) },
  'a random spot every second': { every: 1000, tap: (b, me, rnd) => ({ x: me.x + (rnd() - 0.5) * 9, z: me.z + (rnd() - 0.5) * 9 }) },
  'random steps, 1.8 s': { every: 1800, tap: (b, me, rnd) => ({ x: me.x + (rnd() - 0.5) * 7, z: me.z + (rnd() - 0.5) * 7 }) },
  'to and fro, 1.5 s': { every: 1500, tap: (b, me, rnd, n) => ({ x: n % 2 ? 4 : -4, z: 0 }) },
  'circles': { every: 400, tap: (b, me, rnd, n) => ring(n * 0.35, 6) },
  'circles, with rests': { every: 1100, tap: (b, me, rnd, n) => ring(n * 0.9, 5) },
  'at the wall': { every: 1e9, tap: () => ({ x: 0, z: 17 }) },
  'does nothing': { every: 1e9, tap: () => null },
  'throw, every 0.5 s': { every: 500, tap: () => 'throw' },
  'taps only his man': { every: 500, tap: () => 'him' }, // a blow, never a step: he stands in all the red
  'taps only his man, slowly': { every: 1700, tap: () => 'him' },
  'taps only his man, 0.9 s': { every: 900, tap: () => 'him' },
  'taps only his man, 2.3 s': { every: 2300, tap: () => 'him' },
}
export function mash(name, { style = 'samnite', foe = 'gaul', seed = 1, speed = 6, ...opts } = {}) {
  const B = BLIND[name]
  let sd = (seed * 7919 + 13) % 2147483647, n = 0, next = 700, goal = null, still = 0
  const random = () => (sd = (sd * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 5; i++) random()
  const me = { x: 0, z: 4 }, dt = 50, S = STYLES[style], stride = speed * (S.pace || 1)
  const b = createBout({ man: man('x', 'X', foe, opts.grade ? { grade: opts.grade } : {}), style, centre: { x: 0, z: 0 }, open: (x, z) => onSand(x, z), spot: { x: 0, z: -4 }, random, ...opts })
  const { q } = b, f = foeOf(b)
  for (let i = 0; i < 480000 / dt && !b.result; i++) {
    if (q.t >= next) {
      next += B.every
      const to = B.tap(b, me, random, n++)
      if (to === 'stands') boutSend(b, { t: 'salute' })
      else if (to === 'throw') boutSend(b, { t: 'throw' })
      else if (to === 'him') {
        const red = shapesOf(q), inRed = red.some((s) => gap(s, me.x, me.z) < CLEAR)
        if (inRed) boutSend(b, { t: 'brace' })
        else if (boutSend(b, { t: 'shove', me }) || boutSend(b, { t: 'charge', me })) continue
        if (!inRed) q.you.fight < 0 && (Math.hypot(f.x - me.x, f.z - me.z) <= S.reach + 0.35 ? boutSend(b, { t: 'fight', k: f.id }) : (goal = { x: f.x, z: f.z })) // (in the red a tap on him is a blow and nothing else)
      }
      else if (to) {
        const k = Math.hypot(to.x / 29, to.z / 17)
        goal = k > 0.97 ? { x: (to.x * 0.97) / k, z: (to.z * 0.97) / k } : to
        goal.mine = true
        boutSend(b, { t: 'flee' })
        still = 0
      }
    }
    if (!goal && (still += dt) > 300 && q.you.fight < 0 && safeBack(q, me, f, S.reach)) {
      if (Math.hypot(f.x - me.x, f.z - me.z) <= S.reach + 0.35) boutSend(b, { t: 'fight', k: f.id })
      else goal = wayBack(b, me)
    }
    if (b.hunt?.till) goal = { ...b.hunt.to, mine: true }
    if (goal) {
      const d = Math.hypot(goal.x - me.x, goal.z - me.z), sp = Math.min(d, (speed * paceOf(b) * dt) / 1000)
      if (d > 0.01) (me.x += ((goal.x - me.x) / d) * sp), (me.z += ((goal.z - me.z) / d) * sp)
      if (d - sp < 0.05 || (!goal.mine && Math.hypot(f.x - me.x, f.z - me.z) <= (goal.near ?? S.reach))) (goal = null), (still = 300)
    }
    b.mine = !!goal?.mine
    b.going = goal
    boutTick(b, dt, me)
    if (q.status === 'finger') decide(b, true)
  }
  return { b, q, secs: q.t / 1000, crowd: b.crowd, pay: purse({ result: b.result, crowd: b.crowd, base: 16, match: match(style, foe), worth: WORTH[foe], deeds: deeds(b), share: worn(b) }) }
}
// n bouts with each kit against each man. worst: his best chance against any one man (%); pair: with any one kit.
export function blind(name, n = 30, { kits = THREE, foes = THREE, speed = 4.6 } = {}) { // (4.6 m/s: how fast he really walks)
  const t = { worst: 0, at: '', pair: 0, pay: 0, secs: 0, men: {} }
  for (const foe of foes) {
    let all = 0
    for (const style of kits) {
      let w = 0
      for (let seed = 1; seed <= n; seed++) { const r = mash(name, { style, foe, seed, ...(speed && { speed }) }); w += won(r); t.pay += r.pay; t.secs += r.secs + 15 }
      all += w
      t.pair = Math.max(t.pair, (100 * w) / n)
    }
    t.men[foe] = (100 * all) / n / kits.length
    if (t.men[foe] >= t.worst) (t.worst = t.men[foe]), (t.at = foe)
  }
  return { ...t, hour: (t.pay / 16 / t.secs) * 3600, secs: t.secs / n / kits.length / foes.length - 15 }
}
export function fairHour(n = 30, bot = 'fair') {
  let pay = 0, secs = 0
  for (const style of THREE) for (const foe of THREE) { const t = many(bot, { style, foe }, n); (pay += t.pay), (secs += t.secs + 15) }
  return (pay / 16 / secs) * 3600
}
export function play(bot, { style = 'samnite', foe = 'gaul', seed = 1, speed = 6, stand = true, ...opts } = {}) {
  const B = typeof bot === 'string' ? BOTS[bot] : bot
  let sd = (seed * 7919 + 13) % 2147483647
  const random = () => (sd = (sd * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 5; i++) random()
  const me = { x: 0, z: 4 }
  const b = createBout({ man: man('x', 'X', foe, opts.grade ? { grade: opts.grade } : {}), style, centre: { x: 0, z: 0 }, open: (x, z) => onSand(x, z), spot: { x: 0, z: -4 }, random, ...opts })
  const { q } = b, f = foeOf(b), reach = STYLES[style].reach, dt = 50, stride = speed * (STYLES[style].pace || 1), seen = new Map()
  let ran = null, felt = null, giving = null, spot = null, asked = null, goRound = null, half = 0, threw = null, crowdAt = []
  for (let i = 0; i < 480000 / dt && !b.result; i++) {
    let goal = null
    for (const s of shapesOf(q)) if (!seen.has(s)) seen.set(s, { at: q.t + (STYLES[style].dim || 0) + B.react * (0.8 + 0.5 * random()), blind: random() < B.blind, wait: random() < B.nerve || (B.calls && b.call?.kind === 'late'), shield: b.wall && random() < (B.shield || 0) ? (random() < (B.timing || 0) ? 0.2 + 0.6 * random() : 1.4) : 0 })
    // The net: nothing to do until it is in the air, and then he is ready for it.
    for (const s of shapesOf(q)) if (s.key === 'cast') { const k = seen.get(s); if (!s.thrown) k.at = Infinity; else if (k.at === Infinity) k.at = q.t + B.react * (B.lock || 0.6) * (0.8 + 0.5 * random()) }
    const red = shapesOf(q).filter((s) => !seen.get(s).blind && q.t >= seen.get(s).at)
    if (spot && red.some((s) => inShape(s, spot.x, spot.z))) spot = null
    const in_ = red.find((s) => inShape(s, me.x, me.z))
    // The shield: he waits for the moment, and taps (too early, and he takes it).
    const wall = in_ && over(b, me), up = wall && seen.get(wall)?.shield
    if (up && !wall.held && !wall.tried && wall.at - q.t <= b.wall.ms * up) boutSend(b, { t: 'brace' })
    if (in_ && !spot && !up) {
      const to = safeSpot(q, me, { shapes: red, react: 0 }) || stepOut(in_, me, f)
      const need = (Math.hypot(to.x - me.x, to.z - me.z) / stride) * 1000 + 330
      if (!seen.get(in_).wait || in_.at - q.t <= need) spot = to
    }
    if (!in_) spot = null
    goal = spot
    if (isOpen(q, f) && b.cast?.at === 'hand' && threw !== f.open && f.open - q.t < OPEN - 500) threw = f.open, random() < (B.net || 0) && boutSend(b, { t: 'throw' }), threw = f.open
    if (isOpen(q, f) && asked !== f.open) {
      if (f.open - q.t < OPEN - 350) {
        asked = f.open
        const want = B.calls && b.call ? b.call.kind === 'salute' || (!['hit', 'round'].includes(b.call.kind) && B.salute(b)) : B.salute(b)
        if (want) boutSend(b, { t: 'salute' })
      }
    } else if (!isOpen(q, f) && !shapesOf(q).length && !goRound && (foe === 'samnite' || foe === 'murmillo' || (B.calls && b.call?.kind === 'round')) && random() < (B.round * dt) / 1100 && !isRound(f, me)) {
      const a = f.yaw + (random() < 0.5 ? 1 : -1) * 2.2
      goRound = { x: f.x + Math.sin(a) * 1.4, z: f.z + Math.cos(a) * 1.4, till: q.t + 900 }
    }
    if (goRound && (q.t > goRound.till || red.length || Math.hypot(goRound.x - me.x, goRound.z - me.z) < 0.3)) goRound = null
    if (q.you.fight !== 0) boutSend(b, { t: 'fight', k: f.id })
    const loaf = b.bread.find((l) => q.t >= l.at)
    if (!goal && loaf && q.you.hp < q.you.max * 0.85 && !red.length) goal = loaf
    if (!goal) goal = goRound
    // His own net on the sand: he goes for it when nothing is on the ground and his man is not open.
    if (!goal && b.cast?.at === 'sand' && !red.length && !isOpen(q, f) && B.net) goal = { x: b.cast.x, z: b.cast.z }
    // The three hands. The shove: he sees the flash, and is in time or not. The charge: from where the dodge left him. The Gaul: a step back.
    const D = Math.hypot(f.x - me.x, f.z - me.z), quiet = !shapesOf(q).length
    if (b.shove?.till && felt?.till !== b.shove.till) felt = { till: b.shove.till, at: q.t + B.react * (0.7 + 0.6 * random()), go: random() < (B.shove || 0) }
    if (felt?.go && b.shove.till === felt.till && q.t >= felt.at) (felt.go = false), boutSend(b, { t: 'shove', me })
    else if (b.shove && !b.shove.till && random() < ((B.fidget || 0) * dt) / 1000) boutSend(b, { t: 'shove', me })
    if (b.hunt && !b.hunt.till && q.t >= b.hunt.next && !red.length && D >= 2.9 && ran !== q.stats.opens + '/' + Math.floor(b.hunt.next)) (ran = q.stats.opens + '/' + Math.floor(b.hunt.next)), random() < (B.charge || 0) && boutSend(b, { t: 'charge', me })
    if (giving && (red.length || q.t > giving.till || D > 2.75)) giving = null
    if (b.gives && !giving && !isOpen(q, f) && quiet && D < 2.05 && !b.gives.used && b.gave !== b.swung && q.t - (b.swung ?? -1e9) > 200 && (b.gave = b.swung, random() < (B.give || 0))) { const x = me.x + ((me.x - f.x) / (D || 1)) * 1.5, z = me.z + ((me.z - f.z) / (D || 1)) * 1.5; if (q.open(x, z)) giving = { x, z, till: q.t + 700 } }
    if (!goal && giving) goal = giving
    if (b.hunt?.till) (goal = b.hunt.to), (spot = null)
    const back = wayBack(b, me)
    if (!goal && !red.some((s) => inShape(s, me.x, me.z)) && (Math.hypot(f.x - me.x, f.z - me.z) > reach || (back.near < 1 && isOpen(q, f))) && safeBack(q, me, f, reach)) goal = back
    if (!goal && B.close && !red.length && Math.hypot(f.x - me.x, f.z - me.z) > B.close + 0.1) { const d = Math.hypot(me.x - f.x, me.z - f.z) || 1; goal = { x: f.x + ((me.x - f.x) / d) * B.close, z: f.z + ((me.z - f.z) / d) * B.close } }
    b.mine = !!goal && (goal === spot || goal === loaf || goal === goRound || goal === giving || !!b.hunt?.till)
    b.going = goal ? (goal.path?.at(-1) || goal) : null
    if (goal?.path) stroll(me, goal.path, (speed * paceOf(b) * dt) / 1000)
    else if (goal) {
      const d = Math.hypot(goal.x - me.x, goal.z - me.z), sp = Math.min(d, (speed * paceOf(b) * dt) / 1000)
      if (d > 0.01) (me.x += ((goal.x - me.x) / d) * sp), (me.z += ((goal.z - me.z) / d) * sp)
    }
    for (const e of boutTick(b, dt, me)) if (e.type === 'phase') half = q.t / 1000
    if (i % 200 === 0) crowdAt.push(b.crowd)
    if (q.status === 'finger') (b.offered = bothMay(b)), decide(b, stand && b.crowd >= CROWD.side)
  }
  return { b, q, secs: q.t / 1000, half, crowd: b.crowd, crowdAt, pay: purse({ result: b.result, crowd: b.crowd, base: 16, match: match(style, foe), again: 0, worth: WORTH[foe], deeds: deeds(b), share: worn(b) }) }
}
export const won = (r) => ['won', 'stood', 'both'].includes(r.b.result)
export function many(bot, opts, n = 200) {
  const t = { n, won: 0, both: 0, feet: 0, secs: 0, half: 0, crowd: 0, pay: 0, hp: 0, loaves: 0, calls: 0, salute: 0 }
  for (let seed = 1; seed <= n; seed++) {
    const r = play(bot, { seed, ...opts })
    t.won += won(r)
    t.both += r.b.result === 'both'
    t.feet += r.b.result === 'feet'
    t.secs += r.secs
    t.half += r.half
    t.crowd += r.crowd
    t.pay += r.pay
    t.hp += r.q.you.hp
    t.loaves += r.b.tally.loaves
    t.calls += r.b.tally.calls
    t.salute += r.b.tally.salute
  }
  for (const k of ['secs', 'half', 'crowd', 'pay', 'hp', 'loaves', 'calls', 'salute']) t[k] /= n
  for (const k of ['won', 'both', 'feet']) t[k] = (100 * t[k]) / n
  return t
}
const show = (name, t) => console.log(name.padEnd(30), 'won', t.won.toFixed(0).padStart(3) + '%', ' both', t.both.toFixed(0).padStart(2) + '%', ' feet', t.feet.toFixed(0).padStart(2) + '%', ' secs', t.secs.toFixed(0).padStart(3), ' turn at', t.half.toFixed(0).padStart(3), ' crowd', t.crowd.toFixed(0).padStart(3), ' purse', t.pay.toFixed(1).padStart(4), ' hp left', t.hp.toFixed(0).padStart(2), ' bread', t.loaves.toFixed(1), ' calls', t.calls.toFixed(1))
if (import.meta.url === 'file://' + process.argv[1]) {
  const n = Number(process.argv[2]) || 200, names = Object.keys(STYLES)
  for (const bot of ['good', 'fair']) {
    console.log('\n' + bot + ', each style against each')
    const by = { good: [], even: [], bad: [] }
    for (const style of names) for (const foe of names) {
      const t = many(bot, { style, foe }, n)
      by[match(style, foe)].push(t.won)
      show('  ' + style + ' v ' + foe + ' (' + match(style, foe) + ')', t)
    }
    console.log('  won by match:', Object.entries(by).map(([k, l]) => k + ' ' + (l.reduce((a, b) => a + b, 0) / l.length).toFixed(0) + '%').join(', '))
  }
  console.log('\nwhat he does with an opening (over the three even matches)')
  for (const bot of Object.keys(BOTS)) {
    const l = names.map((style) => many(bot, { style, foe: style }, n)), t = {}
    for (const k of Object.keys(l[0])) t[k] = l.reduce((a, x) => a + x[k], 0) / l.length
    show('  ' + bot, t)
  }
  console.log('\npurses an hour, fresh men, no first-win money: fair player', fairHour(n).toFixed(1), 'd')
  console.log('\nplayers who don\u2019t look (all nine pairings)')
  for (const k of Object.keys(BLIND)) { const t = blind(k, n); console.log('  ' + k.padEnd(30), 'best chance', t.worst.toFixed(0).padStart(3) + '%', t.worst ? '(' + t.at + '; one pairing ' + t.pair.toFixed(0) + '%)' : '', ' secs', t.secs.toFixed(0), ' an hour', t.hour.toFixed(1), 'd') }
  console.log('\nthe net man')
  for (const bot of ['good', 'stays close', 'fair', 'poor']) for (const style of names) show('  ' + bot + ', ' + style, many(bot, { style, foe: 'retiarius' }, n))
  console.log('\nthe first quest bout')
  for (const bot of ['good', 'fair', 'poor', 'statue']) for (const steady of [false, true]) show('  ' + bot + (steady ? ', steadier' : ''), many(bot, { style: 'samnite', foe: 'gaul', grade: 0.7, bite: 0.12, slow: 1.2, patient: true, steady }, n))
}
