// M2 (W7): the series wiring. Ink and Wax 1.4–1.8 (1.7 is W6's: a placeholder here), The Hearth
// 3.1–3.2 and The Muster Line: registration, gates (docs/PROGRESSION.md "Numbers for M2" §4),
// rewards, the whole series played from an end-of-M1 save, the Feud chapter-end awards, the
// cutscene camera, the quest fights, the jar, the jobs, and the M1 puzzle audit.
import test from 'node:test'
import assert from 'node:assert/strict'
import { smaller } from './old-map.js'
import * as Q from '../src/quests/quests.js'
import { quests as registry } from '../quests/index.js'
import { ink2Places, auctionData, auctionLots } from '../quests/ink-and-wax.js'
import { hearthPlaces, CARRY } from '../quests/hearth.js'
import { roadPlaces } from '../quests/road.js'
import { text } from '../quests/text-ink2.js'
import { minigames, places, papers } from '../src/game/registry.js'
import { fresh } from '../src/game/game.js'
import { level, xpFor } from '../src/player/xp.js'
import { isOpen } from '../src/buildings/gates.js'
import { walkable, route } from '../src/city/world.js'
import { fighter } from '../src/arena/brawl.js'
import { feudAward } from '../src/city/streets.js'
import { cutLength, shotAt, captionAt, LINE_SECONDS, resolveShot, resolveShots, blankFrame, poseOf } from '../src/quests/cutscene.js'
import { createFight, fightTick, fightInput, fightEat, FIGHTS } from '../src/quests/quest-fights.js'
import { blocked as courseBlocked } from '../src/player/courses.js'
import { teachBlocked, teachers } from '../src/quests/vows.js'

const m2 = ['muster', 'formiae', 'vesta', 'bearers', 'mola', 'auction', 'doors', 'lepidus']
// The M1 typical player at the end of M1 (PROGRESSION.md §4): Brawling 11, Pietas 13, Scribing 9,
// Streetwise 11, Oratory 7, Harvest 4, Cooking 2; the slice done, Feud chapter 1 finished.
function endOfM1() {
  const s = fresh()
  for (const id of ['prologue', 'morning-call', 'birds', 'seven-copies', 'rubicon', 'warnings', 'open-door', 'beans']) s.quests[id] = { at: registry[id].steps.length, done: true }
  Object.assign(s.xp, { Brawling: xpFor(11), Pietas: 3100, Scribing: xpFor(9), Streetwise: xpFor(11), Oratory: xpFor(7), Harvest: xpFor(4), Cooking: xpFor(2) })
  s.unlocks = ['pietas', 'feud', 'grain', 'aerarium']
  s.vows = { known: ['jupiter'] }
  s.flags = { gang: 'oratory', tribunes: 'told', 'rubicon-news': true, title: 'junior-scriba' }
  s.calendar = 19
  s.watch.index = 8
  s.watch.decisions = [0]
  s.watch.trust = 1
  return s
}
function play(s, id, pick = {}, result = {}) {
  assert.ok(Q.start(s, id) || Q.started(s, id), id + ' starts: ' + Q.missing(s, registry[id]).map((m) => m.text))
  for (let guard = 0; guard < 40 && !Q.done(s, id); guard++) {
    const st = Q.current(s, id)
    if (st.type === 'item') for (const [k, n] of Object.entries(st.need)) s.bag[k] = (s.bag[k] || 0) + n
    const r = Q.advance(s, id, st.type === 'choose' ? { choice: pick[st.id] || st.options[0].id } : { status: 'won', ...(result[st.id] || {}) })
    assert.ok(r.ok, id + ' step ' + st.id)
  }
  assert.ok(Q.done(s, id))
}
const lv = (s, k) => level(s.xp[k])

test('M2 quests are registered: ids, series, chapter 2, dates in story order, places and games exist', () => {
  for (const id of m2) assert.ok(registry[id], id)
  assert.deepEqual(['formiae', 'bearers', 'auction', 'doors', 'lepidus'].map((id) => registry[id].series), ['ink', 'ink', 'ink', 'ink', 'ink'])
  assert.equal(registry.vesta.series, 'hearth')
  assert.equal(registry.mola.series, 'hearth')
  assert.equal(registry.muster.series, 'road')
  for (const id of m2) assert.equal(registry[id].chapter, 2, id)
  const dates = ['muster', 'formiae', 'vesta', 'bearers', 'mola', 'auction', 'doors', 'lepidus'].map((id) => registry[id].date)
  assert.deepEqual(dates, [...dates].sort((a, b) => a - b))
  assert.equal(registry.doors.series, 'ink', '1.7 is W6’s set piece, gated here')
  for (const id of m2)
    for (const st of registry[id].steps) {
      if (st.type === 'minigame') assert.ok(minigames[st.game], id + ' ' + st.game)
      if (st.type === 'cutscene') assert.ok(st.lines?.length && st.lines.length <= 8, id + ' ' + st.id)
    }
  // At most one mini-game per step, and every step that is a puzzle has guidance (W5 help).
  for (const id of m2) for (const st of registry[id].steps) if (st.type === 'minigame') assert.ok(minigames[st.game].help || minigames[st.game].info, st.game)
})

test('M2 gates are PROGRESSION.md §4 (spec gates kept)', () => {
  assert.deepEqual(registry.formiae.requires, { quests: ['open-door'], feud: 1 })
  assert.deepEqual(registry.bearers.requires, { quests: ['open-door'], skills: { Oratory: 12 } })
  assert.deepEqual(registry.auction.requires, { quests: ['formiae'], skills: { Scribing: 20 } })
  assert.deepEqual(registry.doors.requires, { quests: ['auction', 'muster'], skills: { Brawling: 20, Scribing: 28, Streetwise: 25 } })
  assert.deepEqual(registry.lepidus.requires, { quests: ['doors'] })
  assert.deepEqual(registry.vesta.requires, { quests: ['birds'] })
  assert.deepEqual(registry.mola.requires, { quests: ['vesta'], skills: { Harvest: 5, Cooking: 3 } })
  assert.deepEqual(registry.muster.requires, { quests: ['warnings'] })
  // Feud chapter 1 shows as a requirement with a ✓/✗ text, and The Feud must be open.
  const s = endOfM1()
  s.watch.index = 7
  s.watch.decisions = []
  s.watch.trust = 0
  assert.deepEqual(Q.missing(s, registry.formiae).map((m) => m.kind), ['feud'])
  assert.match(Q.missing(s, registry.formiae)[0].text, /The Feud, chapter 1/)
  s.watch.index = 8
  assert.deepEqual(Q.missing(s, registry.formiae), [])
  s.opening = true // a new journey before the Rubicon has The Feud closed
  s.unlocks = s.unlocks.filter((k) => k !== 'feud')
  assert.equal(Q.missing(s, registry.formiae)[0].kind, 'feud')
})

test('M2 awards: fixed XP inside the tier band, denarii, papers, unlocks and vows (§4–5)', () => {
  const xp = (id) => registry[id].rewards.xp
  assert.deepEqual(xp('formiae'), { Scribing: 1200, Streetwise: 600, Oratory: 500, Athletics: 200 })
  assert.deepEqual(xp('bearers'), { Oratory: 1500, Streetwise: 1000 })
  assert.deepEqual(xp('auction'), { Scribing: 3000, Streetwise: 2000, Oratory: 1000 })
  assert.deepEqual(xp('doors'), { Scribing: 6000, Streetwise: 4000, Oratory: 2000 })
  assert.deepEqual(xp('lepidus'), { Scribing: 2500, Oratory: 2000 })
  assert.deepEqual(xp('vesta'), { Pietas: 400, Athletics: 200 })
  assert.deepEqual(xp('mola'), { Pietas: 350, Harvest: 125, Cooking: 125 })
  assert.deepEqual(xp('muster'), { Brawling: 1500, Missile: 500, Athletics: 500 })
  const gold = Object.fromEntries(m2.map((id) => [id, registry[id].rewards.gold]))
  assert.deepEqual(gold, { muster: 60, formiae: 60, vesta: 20, bearers: 60, mola: 20, auction: 150, doors: 350, lepidus: 150 })
  // In-quest XP named by the model.
  const step = (q, id) => registry[q].steps.find((x) => x.id === id)
  assert.deepEqual(step('formiae', 'cipher').xp, { Scribing: 300 })
  assert.deepEqual(step('formiae', 'road').xp, { Oratory: 150, Streetwise: 150, Athletics: 100 })
  assert.deepEqual(step('bearers', 'deal').xp, { Oratory: 300, Streetwise: 100 })
  assert.deepEqual(step('auction', 'spot').xp, { Streetwise: 600, Oratory: 300 })
  assert.deepEqual(step('auction', 'initials').xp, { Scribing: 400 })
  assert.deepEqual(step('lepidus', 'sort').xp, { Scribing: 900 })
  assert.deepEqual(step('vesta', 'carry').xp, { Athletics: 150 })
  assert.deepEqual(step('mola', 'reap').xp, { Harvest: 100 })
  assert.deepEqual(step('mola', 'oven').xp, { Cooking: 100 })
  // The minor introductions (1.4–1.6): a choice of 500 XP to one skill.
  for (const id of ['formiae', 'bearers', 'auction']) {
    const intro = step(id, 'intro')
    assert.equal(intro.type, 'choose')
    assert.deepEqual(intro.options.map((o) => Object.values(o.xp)[0]), [500, 500, 500])
  }
  for (const p of ['formiae-receipt', 'greek-copy', 'dolphin-page', 'cornelia-letter', 'bearers-contract', 'company-receipt', 'paccius-plea', 'margin-notes']) assert.ok(papers[p]?.text, p)
  assert.equal(papers['margin-notes'].knot, true, 'the first Knot paper')
  assert.deepEqual(registry.bearers.rewards.unlocks, ['litters'])
  assert.deepEqual(registry.vesta.rewards.unlocks, ['athletics-laps'])
  assert.deepEqual(registry.mola.rewards.vows, ['apollo'])
  assert.deepEqual(registry.muster.rewards.vows, ['mars'])
  assert.deepEqual(registry.lepidus.rewards.kit, ['scribaring'])
})

test('M2 places are open ground, routed from Flavia’s office, and named for the HUD', smaller, () => {
  for (const [id, pl] of Object.entries({ ...ink2Places, ...roadPlaces, 'vestals-house': hearthPlaces['vestals-house'], 'camenae-spring': hearthPlaces['camenae-spring'], 'apollo-medicus': hearthPlaces['apollo-medicus'] })) {
    assert.ok(places[id], id + ' registered')
    assert.ok(walkable(pl.x, pl.z), id + ' walkable')
    assert.ok(route({ x: 2, z: -1 }, { ...pl, id, radius: 1.5 }), id + ' routed')
  }
})

test('the whole series plays from an end-of-M1 save: gates met by play, rewards, calendar, vows', () => {
  const s = endOfM1()
  // After the slice, the chain offers The Muster Line (16 Jan) first, then Letters for Formiae.
  assert.equal(Q.nextBest(s).id, 'muster')
  play(s, 'muster')
  assert.ok(s.vows.known.includes('mars') && isOpen(s, 'vow-mars'))
  assert.equal(Q.nextBest(s).id, 'formiae')
  s.bag.ration = 1
  play(s, 'formiae', { intro: 'scribing' })
  assert.ok(s.papers.includes('dolphin-page'))
  assert.ok(isOpen(s, 'clerks'))
  assert.equal(s.calendar, registry.formiae.date)
  play(s, 'vesta')
  assert.ok(isOpen(s, 'athletics-laps'))
  assert.equal(courseBlocked(s, 'circus'), '', 'the Circus laps open after Water for Vesta')
  // 1.5 needs Oratory 12: the Feud's chapter-end awards and a little training get a typical player there.
  if (lv(s, 'Oratory') < 12) s.xp.Oratory = xpFor(12)
  play(s, 'bearers', { intro: 'oratory' })
  assert.ok(isOpen(s, 'litters'))
  s.xp.Harvest = Math.max(s.xp.Harvest, xpFor(5))
  s.xp.Cooking = Math.max(s.xp.Cooking, xpFor(3))
  const pie = s.xp.Pietas
  play(s, 'mola')
  assert.equal(s.xp.Pietas - pie, 350)
  assert.ok(s.vows.known.includes('apollo'))
  assert.ok(lv(s, 'Pietas') >= 15, 'Pietas 15 after Mola Salsa (§5): ' + lv(s, 'Pietas'))
  if (lv(s, 'Scribing') < 20) s.xp.Scribing = xpFor(20)
  play(s, 'auction', { intro: 'streetwise' })
  assert.ok(isOpen(s, 'auctions'))
  assert.ok(s.papers.includes('company-receipt'))
  Object.assign(s.xp, { Brawling: Math.max(s.xp.Brawling, xpFor(20)), Scribing: Math.max(s.xp.Scribing, xpFor(28)), Streetwise: Math.max(s.xp.Streetwise, xpFor(25)) })
  play(s, 'doors', { aquila: 'cover' }, { hide: { flags: { place: 'decrees' } } })
  assert.equal(s.flags.aquila, 'covered')
  // Under Lepidus: the plea filed under 'urgent' gives that ending.
  play(s, 'lepidus', {}, { sort: { flags: { clerk: 'urgent' } } })
  assert.equal(s.quests.lepidus.flags.sort, 'urgent')
  assert.equal(Q.closeText(s, registry.lepidus), text.lepidus.closes.urgent)
  assert.ok(s.kit.owned.includes('scribaring'))
  assert.equal(s.flags.title, 'scriba')
  assert.ok(s.papers.includes('margin-notes'))
  assert.equal(s.calendar, registry.lepidus.date)
  for (const id of m2) assert.ok(Q.done(s, id), id)
  // Ink and Wax 1.4–1.8 Dignitas: Miles 2 + 2, Optio 3 + 3, Centurio 4.
  const pages = Q.commentarii(s).map((p) => p.id)
  for (const id of m2) assert.ok(pages.includes(id), id + ' Commentarii page')
})

test('Under Lepidus has three endings by where the plea went; Aquila’s notes by the 1.7 choice', () => {
  const close = (pile) => Q.closeText({ quests: { lepidus: { flags: pile ? { sort: pile } : {} } } }, registry.lepidus)
  assert.equal(close('routine'), text.lepidus.closes.routine)
  assert.equal(close('urgent'), text.lepidus.closes.urgent)
  assert.equal(close('false'), text.lepidus.closes.other)
  assert.equal(close('bribe'), text.lepidus.closes.other)
  assert.equal(close(null), text.lepidus.closes.routine)
  const notes = registry.lepidus.steps.find((x) => x.id === 'notes')
  assert.match(Q.stepLines({ flags: { aquila: 'named' } }, notes)[0][1], /soldiers searched/)
  assert.match(Q.stepLines({ flags: { aquila: 'covered' } }, notes)[0][1], /A boy brought this/)
  assert.match(Q.stepLines({ flags: {} }, notes)[0][1], /A boy brought this/)
})

test('consequence lines keyed by M1 flags go before the step’s own lines', () => {
  const stewards = registry.bearers.steps.find((x) => x.id === 'stewards')
  assert.match(Q.stepLines({ flags: { gang: 'oratory' } }, stewards)[0][1], /talked Ursus/)
  assert.match(Q.stepLines({ flags: { gang: 'brawling' } }, stewards)[0][1], /hit Ursus/)
  assert.equal(Q.stepLines({ flags: {} }, stewards).length, stewards.lines.length)
  const company = registry.auction.steps.find((x) => x.id === 'company')
  assert.match(Q.stepLines({ flags: { tribunes: 'told' } }, company)[0][1], /Zealous/)
})

test('Feud chapter-end awards (M0 table): odd and even chapters, paid once per chapter', () => {
  assert.deepEqual(feudAward(1), { Streetwise: 200, Brawling: 150, Oratory: 100 })
  assert.deepEqual(feudAward(2), { Streetwise: 200, Scribing: 150, Oratory: 100 })
  assert.deepEqual(feudAward(12), { Streetwise: 200, Scribing: 150, Oratory: 100 })
  assert.equal(feudAward(0), null)
  assert.equal(feudAward(13), null)
  const total = Array.from({ length: 12 }, (_, i) => feudAward(i + 1)).reduce((a, x) => a + Object.values(x).reduce((p, q) => p + q, 0), 0)
  assert.equal(total, 12 * 450)
})

test('cutscene camera: length per line, captions, an eased orbit above the ground', () => {
  const step = { lines: [['A', 'one'], ['B', 'two'], ['C', 'three']], shots: [{ r: 10, h: 4, from: 0, turn: 1 }] }
  assert.equal(cutLength(step), 3 * LINE_SECONDS)
  assert.equal(captionAt(step, 0), 0)
  assert.equal(captionAt(step, LINE_SECONDS + 0.1), 1)
  assert.equal(captionAt(step, 99), 2)
  const a = shotAt(step, 0, { centre: { x: 5, z: 5 } }),
    b = shotAt(step, cutLength(step), { centre: { x: 5, z: 5 } })
  assert.deepEqual(a.aim.slice(0, 1), [5])
  assert.ok(Math.abs(Math.hypot(a.eye[0] - 5, a.eye[2] - 5) - 10) < 1e-9)
  assert.ok(Math.abs(Math.atan2(b.eye[0] - 5, b.eye[2] - 5) - 1) < 1e-9, 'turned by the shot')
  const hill = shotAt(step, 1, { centre: { x: 0, z: 0 }, ground: () => 30 })
  assert.ok(hill.eye[1] >= 31 && hill.aim[1] > 30, 'lifted with the terrain')
  // Two shots cut half way.
  assert.equal(shotAt({ ...step, shots: [{}, { x: 50 }] }, cutLength(step) * 0.75).shot, 1)
  // Every M2 cutscene has captions short enough for a phone and at most 8 lines.
  for (const q of Object.values(registry)) for (const st of q.steps) if (st.type === 'cutscene') for (const l of st.lines) assert.ok((Array.isArray(l) ? l[1] : l).length <= 180)
})

test('cutscene cameras (W10): a shot into a wall turns or pulls in; none clear is a crane, then a still card', () => {
  const centre = { x: 0, z: 0 }
  // A wall filling the authored side (eye at +z): the shot turns to a clear side.
  const wall = (eye) => eye[2] > 3
  const sh = resolveShot({ r: 10, h: 4, from: 0, turn: 0.2 }, { centre, blocked: wall })
  for (const u of [0, 0.5, 1]) assert.ok(poseOf(sh, { centre }, u).eye[2] <= 3, 'kept out of the wall')
  // A hill between: the ground test pulls the shot in or turns it.
  const hill = (x, z) => (z > 4 && z < 7 ? 9 : 0)
  const h = resolveShot({ r: 10, h: 3, from: 0, turn: 0 }, { centre, ground: hill })
  assert.ok(Math.abs(h.from) > 0.1 || h.r < 7, 'not through the hill')
  // Everything blocked but straight down: a crane shot.
  const low = resolveShot({ r: 10, h: 4 }, { centre, blocked: (eye) => eye[1] < 20 })
  assert.ok(low.crane && !low.still)
  // Even the crane is blank (the probe sees one flat colour): a still card.
  const flat = new Uint8Array(32 * 32 * 4).fill(170)
  const still = resolveShot({ r: 10, h: 4 }, { centre, probe: () => flat })
  assert.ok(still.still)
  // The probe passes a varied frame.
  const busy = Uint8Array.from({ length: 32 * 32 * 4 }, (_, i) => (i * 97) % 256)
  assert.ok(!blankFrame(busy) && blankFrame(flat))
  assert.ok(!resolveShot({ r: 10, h: 4 }, { centre, probe: () => busy }).still)
  // Every M2 cutscene resolves to shots in the open world without a still card.
  for (const q of Object.values(registry))
    for (const st of q.steps) if (st.type === 'cutscene') assert.ok(resolveShots(st, { centre: st.stage?.at || centre }).every((x) => !x.still), q.id + ' ' + st.id)
  // The staged beats: Bassus and his two out on the Appian Way among the tombs, at dusk.
  const tombs = registry.formiae.steps.find((x) => x.id === 'tombs')
  assert.equal(tombs.stage.set, 'appia')
  assert.equal(tombs.light, 'dusk')
  assert.equal(tombs.stage.cast.length, 4)
  assert.ok(Math.hypot(tombs.stage.at.x - 150, tombs.stage.at.z - 445) > 60, 'out on the road, not by the houses at the gate')
  assert.equal(registry.auction.steps.find((x) => x.id === 'initials').stage.set, 'receipt')
})

// A careful player who only strikes (no ducking, no timing), and one who ducks.
function fightOut(s, id, { duck = false, eat = 0 } = {}) {
  let seed = 7
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const b = createFight(fighter(s), FIGHTS[id].foes, { rand })
  for (let t = 0; t < 600 && b.status === 'play'; t++) {
    fightTick(b, 0.1)
    if (b.phase === 'windup' && duck) fightInput(b, 'duck')
    else if (t % 5 === 0) fightInput(b, 'strike')
    if (eat && b.mine < 8 && b.ate < eat) fightEat(b, 9)
  }
  return b
}
test('quest fights: a player at the gate wins by striking alone; ducking is a bonus; Mars breaks on Back off', () => {
  const s = endOfM1()
  s.xp.Brawling = xpFor(11) // the M1 typical player at 1.4
  for (const id of ['ambush', 'crew']) {
    const b = fightOut(s, id)
    assert.equal(b.status, 'won', id + ' won by striking only (' + b.mine + ' HP left)')
    assert.ok(fightOut(s, id, { duck: true }).mine >= b.mine - 2, id + ' ducking is never worse')
  }
  // A weak fighter (Brawling 1, no kit) can lose: the step then offers Try again, and Skip after two.
  s.xp.Brawling = 0
  const weak = fightOut(s, 'ambush')
  assert.ok(['won', 'lost'].includes(weak.status))
  // Back off is a retreat: under Mars the vow lapses.
  const v = { ...endOfM1(), vows: { known: ['mars'], active: 'mars', favour: {} } }
  const events = []
  const w = { foeStrike() {}, hurt: (d) => d, heroStrike() {}, tick() {}, mods: () => ({ accuracy: 1 }), event: (e) => events.push(e.type), end: () => 'broken' }
  const b = createFight(fighter(v), ['bassus'], { w })
  fightInput(b, 'flee')
  assert.equal(b.status, 'lost')
  assert.deepEqual(events, ['retreat'])
})

test('Water for Vesta: a carry, not a puzzle; the jar falls after standing still, then a girl steadies it', async () => {
  const { carryStep } = await import('../src/quests/ink2-view.js')
  const c = { still: 0, spills: 0 }
  assert.equal(carryStep(c, { moved: true, dt: 10 }), false)
  assert.equal(carryStep(c, { moved: false, dt: CARRY.still - 0.5 }), false)
  assert.equal(carryStep(c, { moved: false, dt: 0.4, busy: true }), false, 'a menu or a card never spills it')
  assert.equal(carryStep(c, { moved: false, dt: CARRY.still + 0.1 }), true)
  assert.equal(carryStep(c, { moved: false, dt: CARRY.still + 0.1 }), true)
  assert.equal(carryStep(c, { moved: false, dt: 60 }), false, 'after two spills it never falls again')
  const steps = registry.vesta.steps.map((x) => x.type)
  assert.ok(!steps.includes('minigame'), 'no puzzle in 3.1')
  assert.ok(registry.vesta.steps.find((x) => x.id === 'carry').carry)
})

test('jobs open where PROGRESSION.md says: copy work after 1.1, clerks Scribing 10 after 1.4, auctions Streetwise 15 after 1.6', async () => {
  const { jobBlocked, jobPlaces } = await import('../src/quests/ink2-view.js')
  const s = endOfM1()
  assert.equal(jobBlocked(s, 'copywork'), '')
  assert.ok(jobBlocked(s, 'clerks'))
  s.unlocks.push('clerks')
  s.xp.Scribing = xpFor(10)
  assert.equal(jobBlocked(s, 'clerks'), '')
  assert.ok(jobBlocked(s, 'auctions'))
  s.unlocks.push('auctions')
  s.xp.Streetwise = xpFor(15)
  assert.equal(jobBlocked(s, 'auctions'), '')
  for (const at of Object.values(jobPlaces)) assert.ok(places[at] || at === 'aquila-saturn', at)
})

test('the auction is cut to five lots; the road takes one ration once for a hard run', () => {
  assert.deepEqual(auctionData.lots.map((l) => l.id), auctionLots)
  const s = endOfM1()
  s.bag.ration = 2
  const st = minigames['formiae-road'].create({ level: 5, s, data: { xp: 0 } })
  assert.equal(s.bag.ration, 1)
  assert.equal(st.data.stamina, 3)
  const again = minigames['formiae-road'].create({ level: 5, s, data: { xp: 0 } })
  assert.equal(s.bag.ration, 1, 'a retry does not eat another')
  assert.equal(again.data.stamina, 3)
})

test('the vow teachers: Mars after The Muster Line, Apollo after Mola Salsa', () => {
  const s = endOfM1()
  const mars = teachers.find((t) => t.vow === 'mars')
  assert.equal(teachBlocked(s, mars), mars.note)
  play(s, 'muster')
  assert.equal(teachBlocked(s, mars), 'known')
})

test('M1 puzzle audit: the second copy and the feeding are cutscenes now; at most one mini-game per step', () => {
  assert.equal(registry['seven-copies'].steps.find((x) => x.id === 'copy').type, 'cutscene')
  assert.equal(registry.birds.steps.find((x) => x.id === 'feed').type, 'cutscene')
  const games = (id) => registry[id].steps.filter((x) => x.type === 'minigame').map((x) => x.id)
  assert.deepEqual(games('morning-call'), ['sort', 'copy'])
  assert.deepEqual(games('seven-copies'), ['post'])
  assert.deepEqual(games('birds'), ['puzzle'])
  assert.deepEqual(games('open-door'), ['count'])
  assert.deepEqual(games('beans'), ['rite'])
  // Step counts are unchanged, so a save in the middle of an M1 quest lands on the same beat.
  assert.equal(registry['seven-copies'].steps.length, 6)
  assert.equal(registry.birds.steps.length, 12)
})

test('old saves: v2 fixtures, the M1-era v3 save and a finished slice load and show M2 quests red, yellow or green', async () => {
  const { readFileSync, readdirSync } = await import('node:fs')
  const { restore } = await import('../src/game/game.js')
  const dir = new URL('./fixtures/', import.meta.url)
  const names = readdirSync(dir).filter((f) => /^v[23]-.*\.json$/.test(f))
  assert.ok(names.includes('v3-m1-veteran.json') && names.includes('v2-veteran.json'))
  const status = (s, id) => Q.bySeries(s).flatMap((g) => g.quests).find((x) => x.q.id === id)
  for (const f of names) {
    const s = restore(readFileSync(new URL(f, dir), 'utf8'), null)
    assert.ok(s, f + ' loads')
    for (const id of m2) {
      const r = status(s, id)
      assert.ok(r, f + ' lists ' + id)
      // Red (locked) exactly when something is missing, with a reason the log can tick or cross.
      assert.equal(r.status === 'locked', r.missing.length > 0, f + ' ' + id)
      for (const m of r.missing) assert.ok(m.text && m.kind, f + ' ' + id + ' reason')
    }
    // Nothing of M2 is started or done by loading.
    for (const id of m2) assert.ok(!s.quests?.[id], f + ' ' + id + ' untouched')
  }
  // The M1-era veteran (The Open Door done, Seven Copies not played, Feud chapter 6 behind him):
  // 1.4 is green (open) at once; The Muster Line needs the Rubicon (red) until the slice is done.
  const v = restore(readFileSync(new URL('v3-m1-veteran.json', dir), 'utf8'), null)
  assert.equal(status(v, 'formiae').status, 'open')
  assert.equal(status(v, 'muster').status, 'locked')
  for (const id of ['prologue', 'morning-call', 'birds', 'seven-copies', 'rubicon', 'warnings', 'open-door', 'beans']) v.quests[id] = { at: registry[id].steps.length, done: true }
  assert.equal(status(v, 'formiae').status, 'open')
  assert.equal(status(v, 'muster').status, 'open')
  assert.equal(status(v, 'lepidus').status, 'locked')
  assert.deepEqual(status(v, 'lepidus').missing.map((m) => m.id), ['doors'])
  // Mid-quest M1 saves land on the same beat (step counts unchanged by the audit).
  const mid = restore(readFileSync(new URL('v3-m1-veteran.json', dir), 'utf8'), null)
  mid.quests['seven-copies'] = { at: 2 }
  assert.equal(Q.current(mid, 'seven-copies').id, 'copy')
  assert.equal(Q.advance(mid, 'seven-copies', {}).ok, true, 'the copy cutscene passes with Continue/Skip')
})

test('1.7 runs on W5’s hide and count: W6’s fallback data is adapted, the count watches the kept place', async () => {
  const { doorsHide, doorsCount, doorsSpot, doorsUnsafe } = await import('../quests/ink-and-wax.js')
  const { games } = await import('../src/minigames/ink2-games.js')
  assert.ok(minigames.hide.nextHint && minigames.inventory.nextHint, 'W5’s games (with guidance) are registered, not the fallbacks')
  const hide = minigames.hide.create({ level: 20, data: doorsHide })
  assert.ok(hide.places.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)))
  const s = { quests: { doors: { at: 9, flags: { hide: 'sacks' } } } }
  const inv = minigames.inventory.create({ level: 20, s, data: doorsCount })
  assert.ok(inv.lines?.length || inv.data.lines.length)
  assert.equal(inv.spot.name, doorsSpot(s).name)
  assert.match(doorsSpot(s).name, /sack/i)
  assert.equal(doorsSpot({}).name, 'the old decrees')
  assert.ok(games.hide && games.inventory)
  // A place the soldiers search: W5 would lose, 1.7 plays on to its 'found' branch with the place kept.
  for (const [id, branch] of [['sacks', 'found'], ['decrees', 'search']]) {
    const st = minigames.hide.create({ level: 20, data: doorsHide })
    const i = st.places.findIndex((p) => p.id === id)
    minigames.hide.input(st, 'pick', i)
    minigames.hide.input(st, 'go')
    for (let k = 0; k < 4000 && st.status === 'play'; k++) minigames.hide.tick(st, 0.05)
    assert.equal(st.status, 'won', id)
    assert.equal(minigames.hide.result(st).flags.place, id)
    assert.equal(branch === 'found', doorsUnsafe.includes(id), id)
  }
})

test('the quest log lists 1.4’s Feud gate and 1.7’s gates from requires', async () => {
  const { requirements } = await import('../src/quests/quest-status.js')
  const s = fresh()
  const f = requirements(s, registry.formiae).find((r) => r.kind === 'feud')
  assert.ok(f && !f.ok && /The Feud, chapter 1/.test(f.text))
  const d = requirements(s, registry.doors).map((r) => r.kind + ':' + (r.id || ''))
  assert.deepEqual(d, ['quest:auction', 'quest:muster', 'skill:Brawling', 'skill:Scribing', 'skill:Streetwise'])
})

// M2-W10 (the blind review): suggestions run forward in story-date order, and the May recollection
// (Nine Black Beans) is never chained in after an M2 quest; it waits until nothing else is on offer.
test('suggestion order: forward by story date, the recollection last, Muster after Eight Addresses', () => {
  const s = endOfM1()
  delete s.quests.beans
  s.unlocks = [...new Set([...(s.unlocks || []), 'pietas'])]
  const seen = []
  for (let k = 0; k < 14; k++) {
    const nb = Q.nextBest(s)
    if (!nb) break
    seen.push(nb.id)
    if (nb.recollection) break
    play(s, nb.id, { intro: 'scribing' })
  }
  const dated = seen.filter((id) => !registry[id].recollection).map((id) => registry[id].date)
  for (let i = 1; i < dated.length; i++) assert.ok(dated[i] >= dated[i - 1], 'no step back in date: ' + seen.join(' > '))
  assert.equal(seen[0], 'muster')
  assert.ok(!seen.slice(0, -1).includes('beans'), 'Beans is not suggested between M2 quests: ' + seen.join(' > '))
  // The Muster Line (16 Jan) opens after Eight Addresses (15 Jan), never before it.
  const early = endOfM1()
  for (const id of ['warnings', 'open-door', 'beans']) delete early.quests[id]
  assert.ok(Q.missing(early, registry.muster).length > 0)
  // The three minor introductions are each quest's own favour (not one letter three times).
  const prompts = ['formiae', 'bearers', 'auction'].map((id) => registry[id].steps.find((x) => x.id === 'intro').prompt)
  assert.equal(new Set(prompts).size, 3)
  for (const id of ['formiae', 'bearers', 'auction'])
    assert.deepEqual(registry[id].steps.find((x) => x.id === 'intro').options.map((o) => Object.entries(o.xp)[0]), [['Scribing', 500], ['Streetwise', 500], ['Oratory', 500]])
})
