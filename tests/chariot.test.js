import test from 'node:test'
import assert from 'node:assert/strict'
import { slide, inside, create, step, go, place, edges, dice, FEEL, LAP, START, COLOURS, LEVEL, tutor, part, reason, keyLean, KEYED, HITS } from '../src/racing/chariot.js'
import * as bots from '../src/racing/chariot-bots.js'
import { floor, hands } from '../tools/street/plan/circus.js'
import { run } from './chariot-sim.js'
import { text } from '../quests/text-races.js'
const race = (seed, make, more) => { const r = create({ seed, you: 'white', ...more }), hand = make(dice(seed)); go(r); return { r, on: () => step(r, hand(r, r.you)) } }
test('the same seed and the same hands give the same race', () => {
  const [a, b] = [0, 1].map(() => { const q = race(4, bots.thumb); while (!q.r.over && q.r.t < 200) q.on(); return JSON.stringify([q.r.t, q.r.teams.map((t) => [t.s, t.d, t.done])]) })
  assert.equal(a, b)
})
test('every team stays on the sand of the real Circus, and nothing ever becomes no number', () => {
  for (let seed = 1; seed < 9; seed++) {
    const { r, on } = race(seed, seed % 2 ? bots.thumb : bots.reckless)
    for (let i = 0; !r.over && r.t < 200; i++) { on(); if (i % 5) continue
      for (const q of r.teams) { assert.ok([q.s, q.d, q.v, q.w, q.breath, q.trust].every(Number.isFinite)); const [x, z] = place(q.s, q.d); if (hands.every(([a, b]) => Math.hypot(a - x, b - z) > 1)) assert.notEqual(floor(x, z), null, // (the men with rakes jump clear)
        `seed ${seed} ${q.colour} at ${q.s.toFixed(1)}, ${q.d.toFixed(2)}`) } }
  }
})
test('the line across the lap has no jump at the turns', () => {
  for (const d of [6.2, 9, 14, 21]) for (let s = START; s < 2 * LAP; s += 0.5) { const [a, b, y] = place(s, d), [c, e, z] = place(s + 0.5, d); assert.ok(Math.hypot(a - c, b - e) < 1.6 && Math.abs(y - z) < 0.12, `s ${s} d ${d}`) }
})
test('two touches throw him; he is back in within seconds; after the last turn he finishes on his stomach', () => {
  const back = []; let belly = 0
  for (let seed = 1; seed < 25; seed++) {
    const { r, on } = race(seed, bots.reckless); let fell = 0, cracked = 0
    while (!r.over && r.t < 200) { on(); for (const e of r.events.splice(0)) if (e.you) { if (e.type === 'crack') cracked++; if (e.type === 'crash') assert.ok(cracked), (fell = r.t); if (e.type === 'remount') back.push(r.t - fell) } }
    if (r.you.state === 'drag') belly++, assert.notEqual(r.you.done, null)
  }
  back.sort((a, b) => a - b); assert.ok(back.length > 15 && back[back.length >> 1] < 7, 'half of them within ' + back[back.length >> 1]); assert.ok(belly > 0)
})
// What the driving must be worth (the PM's numbers, 24 Dec), for hands that have only the screen; the full table: node tests/chariot-sim.js 400.
// A driver of one gesture, for the tests: what he does where. Returns the race and all that was said.
const drives = (seed, f, more = {}) => { const r = create({ seed, you: 'white' }), said = []; Object.assign(r, more); go(r); while (!r.over && r.t < 200) { const m = tutor(r, r.you); step(r, f(r, r.you, m)); for (const e of r.events.splice(0)) said.push(e) } return { r, said } }
test('a thumb left down after the post holds nobody back, and the pill asks for a run until it comes', () => {
  for (const knows of [false, true]) { let slow = 0, silent = 0
    drives(5, (r, q, m) => { const p = part(q.s); if (q.s > 60 && !p.arc && p.to > 70 && p.to < 170 && q.turn > 0 && q.state === 'drive') { if (q.gait === -1 || q.v < 13) slow++; if (!['free', 'round'].includes(m.say)) silent++ } return { lean: p.arc ? -0.5 : 0, pull: -1, on: true } }, { knows })
    assert.ok(slow < 30, 'held for ' + slow); assert.ok(silent < 60, 'silent for ' + silent) }
})
test('who does what the pills say never wears or breaks a wheel, however hard he leans', () => {
  for (let seed = 1; seed < 40; seed++) for (const knows of [false, true]) { const { said } = drives(seed, (r, q, m) => (m.say === 'hold' ? { lean: 0, pull: -1, on: true } : ['lean', 'in'].includes(m.say) ? { lean: -1, pull: 0, on: true } : { lean: 0, pull: m.say === 'free' || m.say === 'now' ? 1 : 0, on: true }), { knows }); assert.ok(!said.some((e) => e.you && (e.type === 'crack' || e.type === 'crash') && !['clip', 'wreck', 'shove'].includes(e.why)), 'seed ' + seed) }
})
test('the thumb in the middle rests them like a lifted one', () => {
  const at = (hand) => { const r = create({ seed: 3, you: 'white' }); go(r); r.you.breath = 0.5; r.things = []; r.strips = []; for (let i = 0; i < 60; i++) step(r, { lean: 0, pull: 1, on: true }); r.you.s = 20; r.you.breath = 0.5; for (let i = 0; i < 180; i++) step(r, hand); return r.you.breath }
  const mid = at({ lean: 0, pull: 0, on: true }), off = at({ lean: 0, pull: 0, on: false }); assert.ok(mid > 0.5 && Math.abs(mid - off) < 0.03, mid + ' ' + off)
})
test('nobody shoves him without a warning of half a second, in sight, after the first seconds; steering away dodges it', () => {
  let shoves = 0, warned = 0, dodged = 0, races = 0
  for (let seed = 1; seed < 80; seed++) { const { r, said } = drives(seed, (r, q, m) => { const T = seed % 2 && r.threat, p = part(q.s); return T ? { lean: -T.side, pull: 1, on: true } : (q.hand1 ||= bots.read450(dice(seed)))(r, q) }); races++
    let at = -9
    for (const e of said) { if (e.type === 'leaning') (at = e.t), warned++; if (e.type === 'dodged') dodged++; if (e.type === 'shove' && e.you) shoves++, assert.ok(e.t - at >= 0.5 && e.t - at < 2.5 && e.t - r.t0 > 5, 'seed ' + seed) } }
  assert.ok(warned > 10 && shoves > 0 && dodged > 0 && warned / races < 2, [warned, shoves, dodged].join())
})
test('each reason on the card is true of the race it is said of', () => {
  const card = (you, more = {}, them = {}) => { const r = create({ seed: 2, you: 'white' }), q = r.you; go(r); r.teams.filter((o) => o !== q).forEach((o, i) => Object.assign(o, { done: 50 + i, kept: 0.1, shaves: 0 }, them)); Object.assign(q, { done: 55, place: 4, kept: 0.1, held: 1, passes: 4, spares1: 2 }, you); return { ...reason(r, q), r } }
  const cost = (k, s = 1, n = 1) => ({ costs: { [k]: { s, n } } }), says = (want, ...a) => assert.equal(card(...a).say, want), took = [{ by: 'red', why: '', s: LAP * 2 }]
  says('neverHeld', { held: 0 }); says('won', { place: 1 }); says('wonPosts', { place: 1, shaves: 2 }); says('wonLate', { place: 1, took })
  const keys = ['wide', 'late', 'unheld', 'stone', 'closer', 'tired', 'held', 'soft', 'clip', 'shoved', 'scrape', 'wheel']
  for (const k of keys) says(k, cost(k)); says('kept', { kept: 0.5 }); says('clean', {}); says('clean', { ...cost('wide', 0.04), shaves: 3 })
  says('soft', { costs: { wide: { s: 0.4, n: 2 }, soft: { s: 0.9, n: 0 } } }); assert.deepEqual([card(cost('wide', 1.4, 2)).n, card(cost('wide', 1.4, 2)).s], [2, 1.4])
  for (const k of [...keys, 'kept', 'clean', 'won', 'wonPosts', 'wonLate', 'neverHeld', 'wide1', 'late1', 'unheld1']) assert.ok(text.result.why[k], k)
})
test('while he is still learning, all three pills come at every post, in order, one at a time', () => {
  for (let seed = 1; seed < 20; seed++) { let q0, seen = [], turn = 0
    drives(seed, (r, q, m) => { q.good = 0; if (q.turn !== turn) { if (q.state === 'drive' && !q.spares && q.s < r.end - 10) assert.deepEqual(seen.filter((k) => ['hold', 'lean'].includes(k)), ['hold', 'lean'], 'seed ' + seed + ' post ' + turn + ' ' + seen); seen = []; turn = q.turn } if (m.say && m.say !== seen.at(-1)) seen.push(m.say)
      return { lean: ['lean', 'in'].includes(m.say) ? -0.5 : m.say === 'round' ? m.side * 0.7 : 0, pull: m.say === 'hold' ? -1 : ['free', 'now'].includes(m.say) ? 1 : 0, on: m.say !== 'ease' } }) }
})
test('the pills are worth following, practice more, and hands off nothing', () => {
  const n = 150, all = (make) => Array.from({ length: n }, (_, i) => run(i + 1, make, { level: LEVEL, you: 'white' })), share = (list, f) => list.filter(f).length / n, won = (o) => o.place === 1, mean = (l) => l.reduce((a, b) => a + b, 0) / l.length
  const still = all(bots.still), slow = all(bots.read450), quick = all(bots.read250), able = all(bots.practised)
  assert.ok(share(still, (o) => o.place === 4) >= 0.97 && /* (now and then a rival is wrecked) */ still.every((o) => o.home && !o.crash)); assert.ok(mean(still.map((o) => o.behind)) > 12)
  assert.ok(share(slow, (o) => o.place === 4) < 0.3, 'last ' + share(slow, (o) => o.place === 4)); assert.ok(share(quick, won) > 0.2 && share(quick, won) < 0.6, 'quick ' + share(quick, won)); assert.ok(share(quick, (o) => o.place < 3) > 0.5)
  assert.ok(share(able, won) > 0.85, 'practised, against beginners’ rivals ' + share(able, won))
  for (const o of [...slow, ...quick]) assert.ok(o.pills <= 26, 'pills ' + o.pills)
  for (const k of ['up', 'down', 'left', 'halfleft', 'wall', 'bursts']) assert.ok(share(all(bots[k]), won) <= 0.05, k)
})
test('a pill stands for a second and does not come back within two', () => {
  for (let i = 1; i < 60; i++) { const { r, on } = race(i, bots.read250); while (!r.over && r.t < 200) on(); const a = r.tutor.all
    a.forEach(([t, say, side], k) => { const next = a[k + 1]; if (next && ![say, next[1]].some((q) => ['spare', 'round'].includes(q))) assert.ok(next[0] - t > 0.85, `race ${i}: ${say} at ${t}, ${next[1]} at ${next[0]}`); const back = a.slice(k + 1).find((q) => q[1] === say); if (back && !['spare', 'round'].includes(say) && !a.some(([u, x]) => x === 'round' && u >= t && u <= back[0])) assert.ok(back[0] - t > 1.9, `race ${i}: ${say} at ${t} and ${back[0]}`) }) }
})
void FEEL, edges, COLOURS
test('the thumb back in the middle always rests them: every push from 30 to 120 px, every way, slow and quick, however often', () => {
  for (const back of [4, 12, 40]) for (let far = 30; far <= 120; far += 5) for (let a = 0; a < 12; a++) {
    const r = create({ seed: 5, you: 'white' }), q = r.you, x0 = 200, y0 = 500, t = { x: x0, y: y0, x0, y0 }, ux = Math.cos((a * Math.PI) / 6), uy = Math.sin((a * Math.PI) / 6)
    go(r); r.teams.splice(0, 4, q); r.things = []; r.strips = []; Object.assign(q, { s: 40, d: 12, v: 18 })
    const drive = (k, n) => { for (let i = 0; i < n; i++) step(r, { on: true, ...slide(t, x0 + ux * k, y0 + uy * k) }) }
    for (let n = 0; n < 2; n++) {
      for (let i = 1; i <= back; i++) drive((far * i) / back, 1)
      drive(far, 40)
      for (let i = back; i--; ) drive((far * i) / back, 1)
      drive([0, 6, -6][a % 3], 20)
      const had = q.breath
      assert.equal(q.gait, 0, `${far} px, way ${a}, back in ${back}`); assert.ok(t.rest); assert.ok(Math.abs(slide(t, x0, y0).lean) < 0.05)
      drive(0, 30); assert.ok(q.breath >= had, 'and their breath comes back')
    }
  }
})
test('the lens stays inside the wall', () => {
  for (let x = -130; x < 175; x += 3) for (const z of [-40, -25, -10, 0, 10, 25, 40]) { const [u, v] = inside(x, z); assert.ok(Math.hypot(Math.max(0, u - 139), v) <= 23.01, `${x} ${z}`) }
  assert.deepEqual(inside(20, 12), [20, 12])
})
test('out by the wall he is told to come back in, also when he knows the race; a spare is only promised when there is one', () => {
  const r = create({ seed: 3, you: 'white' }), q = r.you; r.knows = true; go(r); r.teams.splice(0, 4, q); r.things = []; r.strips = []; Object.assign(q, { s: 480, d: 21, v: 20, turn: 2 })
  let said = ''; for (let i = 0; i < 90; i++) step(r, { lean: 0, pull: 1, on: true }), (said ||= tutor(r, q).say)
  assert.equal(said, 'back')
  for (let seed = 1; seed < 40; seed++) {
    const r = create({ seed, you: 'white' }), q = r.you; go(r); Object.assign(q, { s: 500 + seed * 8, d: 9, v: 20, turn: 2, wheel: 1, cracked: -9 }); r.wrecks.push({ s: q.s + 12, d: 9, colour: 'none', t: -9 })
    for (let i = 0; i < 3600 && !r.over; i++) { step(r, { lean: 1, pull: 0, on: true }); for (const e of r.events.splice(0)) if (e.type === 'missed' && e.you) assert.equal(e.more, q.goal != null) }
  }
})
test('the second wind: only the best placed rival behind a leading player, once, with an end, and out of his own breath', () => {
  let seen = 0
  for (let seed = 1; seed < 40; seed++) {
    const { r, on } = race(seed, bots.practised); let winds = 0, spent = 0, whose = null, paid = 0
    while (!r.over && r.t < 200) {
      const before = r.teams.map((q) => q.breath), order = [...r.teams].sort((a, b) => b.s - a.s); on()
      for (const e of r.events.splice(0)) if (e.type === 'wind') { winds++; whose = e.colour; assert.ok(order[0].you, 'he leads'); assert.ok(r.you.s > LAP) }
      r.teams.forEach((q, i) => { if (!q.winds) return; assert.equal(q.colour, whose); assert.ok(!q.you); paid += before[i] - q.breath; assert.ok(!part(q.s).arc); spent += 1 / 60 })
    }
    assert.ok(winds <= 1); assert.ok(spent <= FEEL.wind + 0.1); if (spent > 3) assert.ok(paid > 0, 'it costs breath: ' + paid); seen += winds
  }
  assert.ok(seen > 15, 'it comes: ' + seen)
})
test('breath kept for the last lap holds him off far oftener than breath spent', () => {
  const kept = (keep) => { let n = 0, won = 0; for (let i = 0; i < 90; i++) { let led = null; const o = run(i + 700, (roll) => { const f = bots.good(roll, { keep, spare: 0.62, late: 13, hand: 0.3 }); return (r, q) => { if (led === null && r.winded) led = r.winded.who && r.winded !== q && r.winded.s < q.s; return f(r, q) } }, { level: 0.95, you: 'white' }); if (led) n++, (won += o.place === 1) } return won / n }
  const a = kept(1), b = kept(0); assert.ok(a > b + 0.15, `${a.toFixed(2)} against ${b.toFixed(2)}`)
})
test('what lies in his way is named before every other word, in good time, as often as it lies there, and never on the closed side', () => {
  let met = 0, early = 0
  for (let seed = 1; seed < 60; seed++) {
    const { r, on } = race(seed, bots.read450), named = new Map()
    while (!r.over && r.t < 200) {
      on(); const q = r.you, m = tutor(r, q)
      if (q.state !== 'drive' || q.s < 0 || part(q.s).arc) continue
      for (const w of r.things) { const gap = w.s - q.s; if (gap > 0 && gap < 30 && Math.abs(w.d - q.d) < w.wide + 0.6 && !(q.fling > 0)) { if (!named.has(w)) named.set(w, m.say === 'round'); if (m.say === 'round' && w.d - w.wide - 2 <= FEEL.touch + 0.6) assert.equal(m.side, 1, 'nothing is open inside') } }
    }
    for (const ok of named.values()) met++, (early += ok)
  }
  assert.ok(met > 10, 'met ' + met); assert.ok(early / met > 0.9, `named 30 m before it: ${early} of ${met}`)
})
test('a held key never touches a post; a second press leans all the way; a driver with keys stays on his wheels', () => {
  const k = { way: 0, up: -9 }
  assert.equal(keyLean(k, -1, 1, true), -KEYED.safe); assert.equal(k.soft, true); assert.equal(keyLean(k, -1, 2.3, true), -KEYED.more); assert.equal(keyLean(k, 0, 2.4, true), 0); assert.equal(keyLean(k, -1, 2.6, true), -1); assert.equal(keyLean(k, 0, 3, true), 0); assert.equal(keyLean(k, -1, 4, true), -KEYED.safe)
  let cracks = 0, crash = 0; for (let i = 1; i <= 60; i++) { const o = run(i, bots.keyed(bots.practised), { you: 'white' }); cracks += o.crack; crash += o.crash }
  assert.ok(crash <= 6, `crashed ${crash} in 60 races, cracked ${cracks}`)
})
test('dragged behind them, one word leads him to the spare: it changes only when the spare does', () => {
  let drags = 0, got = 0
  for (let seed = 1; seed < 60; seed++) for (const late of [0.25, 0.7]) {
    const r = create({ seed, you: 'white', level: LEVEL }), f = bots.thumb(dice(seed)); go(r); const q = r.you
    let was = '', goal = null, queue = [], lean = 0, fell = false
    while (!r.over && r.t < 200) {
      if (!fell && q.state === 'drive' && q.s > 300) q.wheel = 1, (q.cracked = r.t - 9)
      if (q.state === 'drag') {
        if (!fell) fell = true, drags++
        const m = tutor(r, q), now = m.say === 'spare' ? 'spare' + m.side : ''
        if (now && was && goal === q.goal) assert.equal(now, was, `race ${seed}`)
        if (now) { if (now !== was) queue.push([r.t + late, m.side]); assert.notEqual(m.side, 0) }
        was = now; goal = q.goal
        while (queue.length && r.t >= queue[0][0]) lean = queue.shift()[1]
        step(r, { lean, pull: 0, on: true })
      } else { was = ''; queue = []; lean = 0; step(r, fell ? f(r, q) : q.s > 300 ? { lean: -1, pull: 0, on: true } : f(r, q)) }
      for (const e of r.events.splice(0)) if (e.you && e.type === 'spare') got++
    }
  }
  assert.ok(drags > 80, 'drags ' + drags); assert.ok(got / drags > 0.9, `${got} spares in ${drags}`)
})
test('a loose wheel is named as far out as it hits', () => {
  for (const [kind, wide] of [['wheel', 1.7], ['soft', 2.5]]) for (const off of [0, 0.5, 1, 1.5]) {
    const reach = wide + (HITS[kind] || HITS.other); if (off > reach - wide) continue
    const r = create({ seed: 3, you: 'white', level: LEVEL }); go(r); r.things = [{ kind, s: 540, d: 13, wide, long: 1 }]; r.wrecks = []; const q = r.you
    for (const o of r.teams) Object.assign(o, o === q ? { s: 500, d: 13 + wide + off - 0.01, v: 18, turn: 2 } : { s: 300, d: 12, turn: 1 })
    r.t += 5; assert.equal(tutor(r, q).say, 'round', `${kind}, ${off} m beside it`)
  }
})
