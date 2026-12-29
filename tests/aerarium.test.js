// M2 (W6): the Aerarium vaults, The Doors of Saturn (1.7) and the 'arrival' city mood. Pure logic only:
// the mood, who is out, the quest's steps (when/keep), the vault plan and beats, the fallback games.
// The 3D scene and the set piece played through are in tests/m2-doors.js (WebKit).
import { on } from '../stories/switch.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { source } from '../tools/source.js'
import { fresh } from '../src/game/game.js'
import * as Q from '../src/quests/quests.js'
import { quests as registry } from '../quests/index.js'
import { text } from '../quests/text-ink2.js'
import { cityMood, moods, busier, scaled, stallOpen } from '../src/city/city-mood.js'
import { onDuty, shopShut, extraLines, moodNotice, moodExtras } from '../src/quests/ink-view.js'
import { shops, sites, walkable } from '../src/city/world.js'
import { places, minigames } from '../src/game/registry.js'
import { PLACE, plan, hidingSpots, inside, bayAt, beat, beats, lineIndex, insideStep, shots, shotFor, THIEF, thiefFight, thiefInput } from '../src/landmarks/aerarium.js'
import { strike } from '../src/arena/brawl.js'
import { create, tick, input, result, calls, stack, registerFallbacks, doorsGames, MAX_WRONG, help, nextHint } from '../src/minigames/doors-games.js'
import { doorsHide, doorsCount, doorsUnsafe } from '../quests/ink-and-wax.js'
import { publicFiles } from '../files.js'
import { xpFor } from '../src/player/xp.js'
import { day } from '../src/game/calendar.js'

const D = text.doors
const done = (s, ids) => ids.forEach((id) => (s.quests[id] = { at: 99, done: true }))
// A save that may begin The Doors of Saturn (W7's gate: 1.6 and The Muster Line, plus the skills).
function ready() {
  const s = fresh()
  done(s, ['open-door', 'auction', 'muster'])
  Object.assign(s.xp, { Brawling: xpFor(20), Scribing: xpFor(28), Streetwise: xpFor(25) })
  s.unlocks = ['aerarium']
  return s
}
const at = (s) => Q.current(s, 'doors')?.id
// Pass steps until `id` (talk, scene, card pass with any result; games and choices need theirs).
function until(s, id, results = {}) {
  for (let i = 0; i < 40 && at(s) && at(s) !== id; i++) {
    const st = Q.current(s, 'doors')
    const r = results[st.id] || (st.type === 'minigame' || st.type === 'boss' ? { status: 'won' } : st.type === 'choose' ? { choice: st.options[0].id } : {})
    assert.ok(Q.advance(s, 'doors', r).ok, 'advance ' + st.id)
  }
  return at(s)
}

// These are the older quests. Dust at Saturn replaces them while it is switched on.
on.saturn = false

test('arrival mood: from the start of The Doors of Saturn until it is done; flight still wins over it', () => {
  const s = ready()
  assert.equal(cityMood(s).id, 'normal')
  assert.ok(Q.start(s, 'doors'))
  const m = cityMood(s)
  assert.equal(m.id, 'arrival')
  assert.equal(m.events, false)
  assert.equal(scaled(40, m.traffic), 20)
  assert.equal(scaled(40, m.crowd), 20)
  const open = Array.from({ length: 30 }, (_, i) => stallOpen(m, i)).filter(Boolean).length
  assert.equal(open, 20, 'one stall in three shut')
  // A save still in flight (never in M2 order, but the rule is clear): flight first.
  s.flags['rubicon-news'] = true
  delete s.quests['open-door']
  assert.equal(cityMood(s).id, 'flight')
  s.quests['open-door'] = { at: 99, done: true }
  assert.equal(cityMood(s).id, 'arrival')
  s.quests.doors.done = true
  assert.equal(cityMood(s).id, 'normal')
  // Multiplayer rule: the busier mood wins (normal over arrival over flight).
  assert.equal(busier(moods.arrival, moods.normal).id, 'normal')
  assert.equal(busier(moods.normal, moods.arrival).id, 'normal')
  assert.equal(busier(moods.flight, moods.arrival).id, 'arrival')
  assert.equal(busier(moods.arrival, moods.flight).id, 'arrival')
})

test('arrival mood: Caesar’s picket, the rumour-monger and the frightened man are out; levy and looter are not', () => {
  const s = ready()
  const item = shops.filter((q) => q.item)
  assert.ok(!onDuty(s, 'picket') && !onDuty(s, 'gellia') && item.every((q) => !shopShut(s, q)))
  Q.start(s, 'doors')
  for (const id of moodExtras.arrival) assert.ok(onDuty(s, id), id)
  for (const id of ['levy', 'levy-gate', 'looter']) assert.ok(!onDuty(s, id), id)
  assert.ok(onDuty(s, 'hilarus'))
  const shut = item.filter((q) => shopShut(s, q)).length
  assert.ok(Math.abs(shut / item.length - 1 / 3) < 0.05, shut + ' of ' + item.length)
  assert.deepEqual(extraLines('arrival', 'soldier'), [...text.mood.arrival.soldier, ...text.mood.arrival.orders])
  assert.deepEqual(extraLines('arrival', 'caesar'), text.mood.arrival.caesar.lines)
  assert.equal(sites.caesar.name, text.mood.arrival.caesar.name)
  assert.deepEqual(extraLines('arrival', 'rumour'), text.mood.arrival.rumour)
  assert.deepEqual(extraLines('arrival', 'crowd'), text.mood.arrival.crowd)
  assert.equal(moodNotice(s), text.mood.arrival.notice)
  // The picket stands on open ground in the Forum, and his name is the text's.
  assert.equal(sites.picket.name, text.mood.arrival.picket)
  let free = 0
  for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) free += walkable(sites.picket.x + dx, sites.picket.z + dz) ? 1 : 0
  assert.ok(free >= 20, 'room round the picket: ' + free)
  s.quests.doors.done = true
  assert.ok(!onDuty(s, 'picket') && !item.some((q) => shopShut(s, q)))
  // M1's flight is untouched.
  const f = fresh()
  f.flags['rubicon-news'] = true
  assert.ok(onDuty(f, 'levy') && onDuty(f, 'looter') && !onDuty(f, 'picket'))
})

test('The Doors of Saturn: registered with the §4 gates (W7: 1.6 and The Muster Line), Centurio rewards in band', () => {
  const q = registry.doors
  assert.equal(q.tier, 'Centurio')
  assert.equal(q.date, day(4, 3))
  assert.deepEqual(q.requires.skills, { Brawling: 20, Scribing: 28, Streetwise: 25 })
  assert.deepEqual(q.requires.quests, ['auction', 'muster'])
  assert.equal(q.requires.open, undefined)
  const s = fresh()
  done(s, ['open-door'])
  const miss = Q.missing(s, q).map((m) => m.kind + ':' + (m.id || ''))
  assert.deepEqual(miss.sort(), ['quest:auction', 'quest:muster', 'skill:Brawling', 'skill:Scribing', 'skill:Streetwise'])
  assert.deepEqual(Q.missing(ready(), q), [])
  assert.deepEqual(q.rewards.xp, { Scribing: 6000, Streetwise: 4000, Oratory: 2000 })
  assert.equal(q.steps.find((x) => x.id === 'hide').xp.Streetwise, 1000)
  assert.equal(q.steps.find((x) => x.id === 'count').xp.Scribing, 1000)
  // Every beat of text-ink2 doors.steps is played, in its order.
  const order = q.steps.map((x) => x.id)
  const textBeats = ['summons', 'standoff', 'keys', 'threat', 'breach', 'inventory', 'search', 'found', 'drain', 'missed']
  for (const k of textBeats) assert.ok(order.includes(k), k)
  assert.deepEqual(textBeats.map((k) => order.indexOf(k)), textBeats.map((k) => order.indexOf(k)).sort((a, b) => a - b))
  // Inside steps are at the Aerarium, and every inside step is a staged beat.
  // (20 Dec) except the thief's fight: he breaks for the stair and is caught in the Forum (arena.js).
  for (const st of q.steps.slice(2)) {
    if (st.id === 'fight') {
      assert.equal(st.at, 'aerarium-stair')
      continue
    }
    assert.equal(st.at, PLACE.id, st.id)
    assert.ok(beats.includes(st.id), st.id)
  }
  assert.ok(places[PLACE.id], 'place registered')
  // Caesar is never a speaker by name: only the voice beyond the doors.
  const speakers = new Set(q.steps.flatMap((x) => (x.lines || []).map((l) => l[0])))
  assert.ok(speakers.has('A voice beyond the doors') && speakers.has('Metellus'))
  assert.ok(![...speakers].some((n) => /Caesar/.test(n)))
  assert.ok(publicFiles.has('quests/text-ink2.js'))
})

test('The Doors of Saturn: a safe hiding place plays the search, an unsafe one the find; the count; the choice', () => {
  for (const [place, show, skip] of [
    ['decrees', 'search', 'found'],
    ['oil', 'search', 'found'],
    ['sacks', 'found', 'search'],
    ['tunic', 'found', 'search'],
  ]) {
    const s = ready()
    s.flags.tribunes = 'told'
    Q.start(s, 'doors')
    assert.equal(cityMood(s).id, 'arrival')
    assert.equal(until(s, 'hide'), 'hide')
    // A game's result.flags.place is kept under the step id (quests.js keep).
    Q.advance(s, 'doors', { status: 'won', flags: { place, searched: ['x'] } })
    assert.equal(s.quests.doors.flags.hide, place)
    assert.equal(until(s, 'inventory'), 'inventory')
    Q.advance(s, 'doors', {})
    assert.equal(at(s), 'told', 'the consequence of 1.2 (tribunes told)')
    Q.advance(s, 'doors', {})
    assert.equal(at(s), 'count', 'silent is passed over')
    assert.ok(!Q.advance(s, 'doors', { status: 'lost' }).ok)
    Q.advance(s, 'doors', { status: 'won' })
    assert.equal(at(s), show, place)
    const seen = []
    for (let i = 0; i < 8 && at(s) !== 'aquila'; i++) seen.push(at(s)), Q.advance(s, 'doors', { status: 'won' })
    assert.ok(!seen.includes(skip), place + ': ' + seen)
    assert.deepEqual(seen.slice(-5), [show, 'thief', 'fight', 'drain', 'missed'])
  }
  // The choice: name him (Caesarian +10) or cover (treasury +10); the History card; rewards; mood restored.
  for (const [choice, flag, rep] of [
    ['name', 'named', 'caesarian'],
    ['cover', 'covered', 'treasury'],
  ]) {
    const s = ready()
    s.flags.tribunes = 'silent'
    Q.start(s, 'doors')
    until(s, 'aquila')
    const gold = s.gold,
      sc = s.xp.Scribing
    assert.ok(Q.advance(s, 'doors', { choice }).ok)
    assert.equal(s.flags.aquila, flag)
    assert.equal(s.rep[rep], 60)
    assert.equal(at(s), 'history')
    const r = Q.advance(s, 'doors', {})
    assert.ok(r.done)
    assert.equal(s.gold - gold, 350)
    assert.equal(s.xp.Scribing - sc, 6000)
    assert.ok(s.papers.includes('centurion-tally'))
    assert.equal(r.rewards.dignitas, 4)
    assert.equal(s.calendar, day(4, 3))
    assert.equal(cityMood(s).id, 'normal')
  }
})

test('quests.js when/keep: generic, and a quest whose first step does not apply starts past it', () => {
  const reg = {
    w: { id: 'w', series: 'example', tier: 'none', name: 'W', date: 5, requires: {}, steps: [
      { id: 'a', type: 'card', title: '', text: 'x', when: { flag: 'k', in: ['yes'] } },
      { id: 'g', type: 'minigame', game: 'hide', keep: 'place' },
      { id: 'b', type: 'card', title: '', text: 'x', when: { step: 'g', not: ['bad'] } },
      { id: 'c', type: 'card', title: '', text: 'x', when: { flag: 'k' } },
      { id: 'd', type: 'card', title: '', text: 'x' },
    ] },
  }
  const s = fresh()
  assert.ok(Q.start(s, 'w', reg))
  assert.equal(Q.current(s, 'w', reg).id, 'g')
  Q.advance(s, 'w', { status: 'won', flags: { place: 'bad', other: [1] } }, reg)
  assert.deepEqual(s.quests.w.flags, { g: 'bad' })
  assert.equal(Q.current(s, 'w', reg).id, 'd', 'b and c passed over')
  assert.equal(Q.applies(s, 'w', { when: { flag: 'k' } }), false)
  s.flags.k = 'yes'
  assert.equal(Q.applies(s, 'w', { when: { flag: 'k' } }), true)
  // A non-scalar result is not kept.
  const t = fresh()
  Q.start(t, 'w', reg)
  Q.advance(t, 'w', { status: 'won', flags: { place: { x: 1 } } }, reg)
  assert.equal(t.quests.w.flags, undefined)
})

test('the vault plan: every hiding place and the drain sit in their rooms; three bays as M1 said', () => {
  assert.equal(plan.bays.length, 3)
  assert.deepEqual(Object.keys(hidingSpots).sort(), D.hiding.map((h) => h.id).sort())
  const rooms = [plan.vestibule, plan.corridor, ...plan.bays, plan.decrees, plan.oil]
  for (const [id, h] of Object.entries(hidingSpots)) assert.ok(rooms.some((r) => inside(h.x, h.z, r)), id)
  assert.ok(inside(hidingSpots.decrees.x, hidingSpots.decrees.z, plan.decrees))
  assert.ok(inside(hidingSpots.oil.x, hidingSpots.oil.z, plan.oil))
  assert.equal(bayAt(hidingSpots.sacks.x, hidingSpots.sacks.z).id, 'bay3')
  assert.equal(bayAt(hidingSpots.dust.x, hidingSpots.dust.z).id, 'bay3')
  assert.equal(bayAt(plan.drain.x, plan.drain.z).id, 'bay3', 'the grating is in the floor of the third bay (text: drain)')
  assert.ok(/third bay/.test(D.steps.drain[0][1]))
  for (const k of Object.keys(shots)) assert.ok(shots[k].eye.length === 3 && shots[k].fov.length === 2, k)
  for (const h of Object.keys(hidingSpots)) assert.ok(shotFor('found', h).at[2] === hidingSpots[h].z)
})

test('the beats: Metellus at the door, the voice outside, the doors forced on the fifth blow, Aquila down the drain', () => {
  assert.equal(beat('standoff', { speaker: 'Metellus' }).shot, 'doors-out')
  assert.equal(beat('standoff', { speaker: 'A voice beyond the doors' }).shot, 'doors-out')
  assert.equal(beat('standoff', { speaker: 'Aquila' }).shot, 'doors-in')
  assert.equal(beat('standoff').metellus, 'door')
  assert.ok(beat('hide').markers && beat('hide').shot === 'over')
  assert.equal(beat('keys', { speaker: 'Herennius' }).shot, 'doors-out')
  assert.equal(beat('threat', { line: 1 }).metellus, 'door')
  assert.equal(beat('threat', { line: 2 }).metellus, 'leaving')
  assert.equal(beat('breach', { line: 0 }).doors, 'shut')
  assert.equal(beat('breach', { line: 1 }).doors, 'shake')
  const open = beat('breach', { line: 2 })
  assert.ok(open.doors === 'open' && open.soldiersIn && open.metellus === 'gone')
  const inv = beat('inventory')
  assert.ok(inv.doors === 'open' && inv.centurion === 'here' && !inv.soldiersOut)
  assert.ok(beat('count').carriers)
  assert.equal(beat('search').centurion, 'decrees')
  assert.equal(beat('found', { hid: 'sacks' }).centurion, 'sacks')
  assert.equal(beat('drain', { line: 3 }).aquila, 'drain')
  assert.equal(beat('drain', { line: 4 }).aquila, 'sinking')
  assert.equal(beat('missed').aquila, 'gone')
  assert.equal(beat('aquila').aquila, 'gone')
  assert.equal(beat(null, { mode: 'visit', emptied: true }).bars, 'empty')
  assert.equal(beat(null, { mode: 'visit' }).bars, 'full')
  // The panel's partly typed line → its index in the step's lines.
  const lines = registry.doors.steps.find((x) => x.id === 'breach').lines
  assert.equal(lineIndex(lines, 'On the fif'), 2)
  assert.equal(lineIndex(lines, 'The first blow'), 1)
  assert.equal(lineIndex(lines, ''), 0)
  assert.ok(insideStep(registry.doors.steps.find((x) => x.id === 'hide')))
  assert.ok(insideStep(registry.doors.steps.find((x) => x.id === 'summons')), 'the summons is a cutscene at the door')
  assert.ok(!insideStep(registry.doors.steps.find((x) => x.id === 'card')))
  // Cutscenes (Cameron's playtest): summons, standoff and breach are letterboxed, with a moving camera.
  for (const id of ['summons', 'standoff', 'keys', 'threat', 'breach']) assert.ok(beat(id).cut, id)
  for (const id of ['hide', 'count', 'fight', 'drain']) assert.ok(!beat(id).cut, id)
  const sm = beat('summons')
  assert.ok(sm.shot === 'summons' && !sm.soldiersOut && sm.metellus === 'gone' && sm.aquila === 'outside')
  for (const n of ['summons', 'doors-out', 'doors-in']) assert.ok(shots[n].eye2, n)
  assert.equal(beat('fight').thief, 'fight')
  assert.equal(beat('thief').thief, 'bay')
})

test('fallback hide: read a place, hide the ledger there, result names it; no clock; hints', () => {
  const st = create('hide', { level: 25, data: doorsHide })
  assert.equal(st.places.length, D.hiding.length)
  input(st, 'look', 'sacks')
  assert.equal(st.status, 'play')
  input(st, 'hide', st.look)
  assert.equal(st.status, 'won')
  assert.deepEqual(result(st).flags, { place: 'sacks', safe: false })
  assert.ok(doorsUnsafe.includes('sacks') && !doorsUnsafe.includes('decrees'))
  // No clock (Cameron's playtest direction): it waits; the hint points at a safe place, then Hide.
  const slow = create('hide', { data: doorsHide })
  tick(slow, 600)
  assert.equal(slow.status, 'play')
  const h1 = nextHint(slow)
  assert.equal(h1.id, 'look')
  assert.ok(D.hiding.find((h) => h.id === h1.target).safe)
  input(slow, 'look', h1.target)
  assert.deepEqual(nextHint(slow), { id: 'hide', target: 'hide' })
  for (const g of ['hide', 'inventory']) assert.ok(help[g].goal && help[g].touch && help[g].keys, g)
})

test('fallback inventory: Pliny’s count called line by line; the third bay’s ledger is a trap; three wrong and out', () => {
  assert.deepEqual(stack(17910), [1, 7, 9, 1, 0])
  let seed = 1
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  const st = create('inventory', { data: doorsCount, random })
  assert.equal(st.need, D.count.lines.length)
  for (const l of st.lines) {
    assert.equal(l.calls.length, 3, l.id)
    assert.ok(l.calls.includes(l.count) && new Set(l.calls).size === 3, l.id)
  }
  assert.ok(st.lines.find((l) => l.id === 'gold3').calls.includes(48), 'ledger says forty-eight')
  assert.ok(st.lines.find((l) => l.id === 'sacks3').calls.includes(25), 'ledger says twenty-five')
  input(st, 'call', st.lines[0].calls.find((n) => n !== st.lines[0].count))
  assert.equal(st.misses, 1)
  for (const l of st.lines) {
    assert.deepEqual(nextHint(st), { id: 'call', target: l.count })
    input(st, 'call', l.count)
  }
  assert.equal(st.status, 'won')
  assert.equal(st.score, D.count.lines.length)
  const bad = create('inventory', { data: doorsCount })
  for (let i = 0; i < MAX_WRONG; i++) input(bad, 'call', -1)
  assert.equal(bad.status, 'lost')
  assert.ok(calls({ count: 45 }, 48).includes(48))
})

test('fallbacks register under hide and inventory only when W5’s games are not there', () => {
  const reg = {}
  const put = (id, impl) => (reg[id] = impl)
  assert.deepEqual(registerFallbacks(put, reg), ['hide', 'inventory'])
  assert.equal(reg.hide, doorsGames.hide)
  const w5 = { hide: { create() {} } }
  const reg2 = { ...w5 }
  assert.deepEqual(registerFallbacks((id, impl) => (reg2[id] = impl), reg2), ['inventory'])
  assert.equal(reg2.hide, w5.hide)
  for (const g of Object.values(doorsGames)) assert.ok(g.create && g.tick && g.input && g.info && g.result && g.ui && g.help && g.nextHint)
  assert.ok(!minigames.hide || minigames.hide.create, 'registry shape')
})

test('deploy list: the new modules are public, and every module they import is too', () => {
  const files = ['aerarium.js', 'aerarium-view.js', 'doors-games.js', 'doors-games-ui.js', 'quests/text-ink2.js']
  for (const f of files) assert.ok(publicFiles.has(f), f)
  for (const f of files) {
    const src = source(f).toString()
    const dir = f.includes('/') ? f.split('/').slice(0, -1).join('/') + '/' : ''
    for (const [, dep] of src.matchAll(/^import [^'"]*['"](\.[^'"]+)['"]/gm)) {
      const path = new URL(dep, 'file:///x/' + dir).pathname.slice(3)
      assert.ok(publicFiles.has(path), f + ' imports ' + path)
    }
  }
  assert.ok(source('main.js').toString().includes("import('./aerarium-view.js')"))
})

test('the fight in the third bay: turn by turn, no clock; read the tell, duck the swing, counter; winnable by a 1.7 player', () => {
  let seed = 9
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  const hero = { accuracy: 35, defence: 31, hit: 10, block: 0, max: 38 } // Brawling 20, no kit (brawl.js fighter)
  const f = thiefFight(hero, THIEF, rand)
  assert.equal(f.tell, 'open')
  // Nothing happens between taps: there is no tick.
  for (let i = 0; i < 80 && f.status === 'play'; i++) thiefInput(f, f.tell === 'windup' ? 'duck' : 'strike', strike)
  assert.equal(f.status, 'won')
  assert.equal(f.mine, hero.max, 'reading every tell, he never lands a blow')
  // A duck before a swing earns a sure counter; striking into the swing takes the blow.
  const g = thiefFight(hero, THIEF, () => 0.1)
  g.tell = 'windup'
  thiefInput(g, 'duck', strike)
  assert.equal(g.log, 'ducked')
  assert.equal(g.tell, 'open', 'never two swings running')
  thiefInput(g, 'strike', strike)
  assert.equal(g.log, 'counter')
  assert.ok(g.dealt >= Math.ceil(hero.hit * 0.75) + 2)
  g.tell = 'windup'
  thiefInput(g, 'strike', strike)
  assert.equal(g.log, 'early')
  assert.ok(g.taken >= 1)
  // Mashing Strike still wins most of the time (it is a story fight, not a wall).
  let wins = 0
  for (let k = 0; k < 50; k++) {
    const m = thiefFight(hero, THIEF, rand)
    for (let i = 0; i < 200 && m.status === 'play'; i++) thiefInput(m, 'strike', strike)
    wins += m.status === 'won' ? 1 : 0
  }
  assert.ok(wins >= 30, 'mashing wins ' + wins + '/50')
  const step = registry.doors.steps.find((x) => x.id === 'fight')
  assert.deepEqual([step.type, step.boss], ['boss', 'vault-thief'])
  assert.ok(text.doors.fight.skip && text.doors.fight.win.length && text.doors.fight.lose.length)
})

// ---- M2 (W6, Cameron 20:59): the arrival film, Caesar and his men ------------------------------------------
import * as film from '../src/quests/arrival-film.js'
import { existsSync } from 'node:fs'

test('arrival film: five shots in order, 40 to 60 s, a voiceover clip and a caption for each', () => {
  assert.deepEqual(film.SHOTS.map((x) => x.id), ['news', 'exodus', 'march', 'caesar', 'treasury'])
  assert.ok(film.LENGTH >= 40 && film.LENGTH <= 60, String(film.LENGTH))
  for (const sh of film.SHOTS) {
    assert.ok(film.lines[sh.id], sh.id)
    assert.ok(existsSync(new URL('../' + film.voice(sh.id), import.meta.url)), film.voice(sh.id))
    assert.ok(publicFiles.has(film.voice(sh.id)))
  }
  assert.equal(film.shotAt(0).id, 'news')
  assert.equal(film.shotAt(film.SHOTS[0].dur + 0.1).id, 'exodus')
  assert.equal(film.shotAt(film.LENGTH + 0.1), null)
  for (const k of ['arrival-film.js', 'arrival-film-view.js']) assert.ok(publicFiles.has(k), k)
})

test('arrival film: plays once, at the start of 1.7 only, and is remembered in the save', () => {
  const s = ready()
  assert.equal(film.wanted(s), false) // 1.7 not begun: no arrival mood
  s.quests.doors = { at: 0, flags: {} }
  assert.equal(film.wanted(s), true)
  film.markSeen(s)
  assert.equal(s.quests.doors.flags.film, 'seen')
  assert.equal(film.wanted(s), false)
  const later = ready()
  later.quests.doors = { at: 6, flags: {} } // an old save part-way through is not interrupted
  assert.equal(film.wanted(later), false)
})

test('arrival film: the march is a column four abreast with horsemen, standards and the eagle, coming in', () => {
  const a = film.staging('march', 2),
    b = film.staging('march', 10)
  assert.ok(a.legionary.length >= 120 && a.legionary.length % 4 === 0, a.legionary.length)
  assert.equal(a.rider.length, 4)
  assert.equal(a.aquilifer.length, 1)
  assert.ok(a.signifer.length >= 2)
  // The head moves in from the gate along the road into the city.
  const dist = ([x, z]) => Math.hypot(x - film.GATE.x, z - film.GATE.z)
  const ahead = ([x, z]) => (x - film.GATE.x) * film.ROAD.inward[0] + (z - film.GATE.z) * film.ROAD.inward[1]
  assert.ok(ahead(b.rider[0]) > ahead(a.rider[0]) + 15)
  assert.ok(dist(b.rider[0]) < 40)
  // Caesar on foot with twelve lictors in single file before him and a guard behind.
  const c = film.staging('caesar', 4)
  assert.equal(c.caesar.length, 1)
  assert.equal(c.lictor.length, 12)
  assert.equal(c.guard.length, 3)
  // Every shot has a camera above the ground.
  for (const sh of film.SHOTS)
    for (const k of [0, 0.5, 1]) {
      const cam = film.camera(sh.id, k, k * sh.dur)
      assert.ok(cam.eye[1] > 1 && cam.eye.every(Number.isFinite) && cam.aim.every(Number.isFinite), sh.id + ' ' + k)
    }
  // The music swell rises; the drum keeps a marching pace.
  assert.ok(film.SWELL.every((x, i) => i === 0 || x[0] > film.SWELL[i - 1][0]))
  assert.equal(film.drumBeats(0, 5.1).length, 10)
})

test('Caesar in the city during the arrival mood: a site, talkable, his pickets say Caesar’s orders', () => {
  const s = ready()
  s.quests.doors = { at: 1, flags: {} }
  assert.ok(onDuty(s, 'caesar'))
  assert.ok(onDuty(s, 'picket'))
  s.quests.doors.done = true
  assert.equal(onDuty(s, 'caesar'), false)
  assert.ok(text.mood.arrival.orders.length >= 3 && text.mood.arrival.orders.every((l) => /Caesar|Thirteenth|citizen/.test(l)))
})
