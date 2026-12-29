import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { ambient, barLine, jukebox, lapMusic, musicOn, musicVolume, nextPass, piecesFor, singable, songLength, pieces, warm } from '../src/audio/music.js'
import { nearWord, placeWords, storyWords } from '../src/audio/music-place.js'
import { musicPage } from '../src/audio/music-view.js'
import { sandPlaces } from '../quests/sand.js'
import { racePlaces } from '../quests/races.js'
import { fresh, replaceSave, restore } from '../src/game/game.js'
import { publicFiles } from '../files.js'

const json = JSON.parse(readFileSync(new URL('../music/music.json', import.meta.url)))
const list = pieces(json)
const piece = (list, where) => piecesFor(list, where)[0] || null
const settle = async () => { for (let i = 0; i < 20; i++) await null }

test('music.json: every piece can be read, and every file is there and served', () => {
  assert.equal(list.length, json.pieces.length)
  for (const q of list) {
    assert.ok(q.title && q.line && (q.once || (q.song.file && (q.laps || ambient(q) || !q.where))), q.id)
    for (const f of [q.song?.file, q.once?.file, q.answer?.file, q.ready, q.gear, q.finish, ...(q.laps || []).map((l) => l.file), ...(q.passes || []), ...(q.layers || []).map((l) => l.file), q.roll].filter(Boolean)) {
      assert.ok(existsSync(new URL('../music/' + f, import.meta.url)), f)
      assert.ok(publicFiles.has('music/' + f), f)
    }
  }
})
test('entries this build does not know are left out, and unknown places are silent', () => {
  assert.deepEqual(pieces({ pieces: [{ id: 'win', title: 'x', twice: 'win.mp3' }, null, 3] }), [])
  assert.deepEqual(pieces(null), [])
  assert.equal(piece(list, ['elsewhere']), null)
  assert.equal(piece(list, ['nowhere', 'street']).id, 'street')
})
test('the words of a place', () => {
  assert.equal(piece(list, placeWords({ quarter: 'Esquiliae' })).id, 'street')
  assert.equal(piece(list, placeWords({ quarter: 'Subura' })).id, 'subura')
  assert.equal(piece(list, placeWords({ bout: true, quarter: 'Subura' })).id, 'bout')
  assert.equal(piece(list, placeWords({ region: true, quarter: 'Ostia · The river quay', light: 'dusk' })).id, 'harbour')
  assert.equal(piece(list, placeWords({ quarter: 'Subura', inside: 'Curia' })).id, 'echo')
  assert.equal(piece(list, placeWords({ race: true })), null)
})
test('passes never repeat, layers come in on a bar, the crowd does not flicker', () => {
  assert.equal(nextPass(4, null), 0)
  for (let last = 0; last < 4; last++) for (const r of [0, 0.3, 0.7, 0.999]) assert.notEqual(nextPass(4, last, () => r), last)
  assert.ok(Math.abs(barLine(10, 2, 13.1, 0.5) - 14) < 1e-9)
  assert.equal(barLine(10, 2, 5, 0), 10)
  assert.equal(warm(false, 0.5), false)
  assert.equal(warm(true, 0.5), true)
})
test('the settings: absent in old saves, kept by a restore, and nonsense is dropped', () => {
  const s = fresh()
  assert.ok(!('music' in s) && !('musicVolume' in s))
  assert.ok(musicOn(s)); assert.equal(musicVolume(s), s.volume)
  const t = restore(JSON.stringify({ ...s, music: false, musicVolume: 20 }))
  assert.equal(t.music, false); assert.equal(t.musicVolume, 20)
  const into = fresh(); replaceSave(into, t); assert.equal(into.musicVolume, 20)
  const u = restore(JSON.stringify({ ...s, music: 'loud', musicVolume: 900 }))
  assert.ok(!('music' in u) && !('musicVolume' in u))
})

// A mixer without sound: what is started, and when.
function desk(songs = json.pieces) {
  const nodes = [], ctx = { currentTime: 0 }, asked = []
  const param = (v = 0) => ({ value: v, cancelScheduledValues() {}, setTargetAtTime(x) { this.value = x } })
  ctx.createGain = () => ({ gain: param(1), connect: (to) => to, disconnect() {} })
  ctx.createBufferSource = () => { const n = { connect(to) { n.to = to }, start(at, from) { n.at = at; n.from = from; nodes.push(n) }, stop(at) { n.stopped = true; n.until = at } }; return n }
  ctx.decodeAudioData = async (b) => ({ file: b })
  ctx.createBiquadFilter = () => ({ frequency: param(), connect: (to) => to, disconnect() {} })
  const audio = { on: true, music: () => (audio.on ? { ctx, out: {} } : null), duck(k) { audio.low = k }, speaking: () => audio.talks }
  const get = async (u) => { asked.push(u); return { ok: true, arrayBuffer: async () => u } }
  const box = jukebox({ audio, s: {}, load: async () => ({ pieces: songs }), get, random: () => 0.5 })
  const run = async (secs, at) => { for (const end = ctx.currentTime + secs; ctx.currentTime < end; ctx.currentTime += 0.25) { box.frame(at); await settle() } }
  return { nodes, ctx, asked, audio, box, run }
}
test('Ambient: three passes of the street, a rest, and never more than two unpacked', async () => {
  const d = desk()
  let most = 0
  for (let i = 0; i < 200; i++) { await d.run(1, { where: ['street'] }); most = Math.max(most, d.box.unpacked.length) }
  assert.ok(d.nodes.length === 3, d.nodes.length + ' passes')
  assert.equal(d.nodes[0].buffer.file, 'street-1.mp3')
  for (let i = 1; i < 3; i++) assert.ok(Math.abs(d.nodes[i].at - d.nodes[i - 1].at - 55.383333) < 1e-6), assert.notEqual(d.nodes[i].buffer.file, d.nodes[i - 1].buffer.file)
  assert.equal(d.box.playing, '')
  assert.ok(most <= 2, most + ' unpacked')
  await d.run(70, { where: ['street'] })
  assert.equal(d.box.playing, 'street2', 'then the other tune of the street')
})
test('Ambient: a doorway changes nothing, a bout does at once, and the crowd comes in on a bar', async () => {
  const d = desk()
  await d.run(10, { where: ['street'] })
  await d.run(3, { where: ['inside'] })
  assert.equal(d.box.playing, 'street')
  await d.run(3, { where: ['street'] })
  await d.run(2, { where: ['bout'], heat: 0.1 })
  assert.equal(d.box.playing, 'bout')
  const [calm, crowd] = d.nodes.slice(-2)
  assert.equal(calm.at, crowd.at); assert.equal(calm.from, 0.5); assert.ok(calm.loop)
  await d.run(4, { where: ['bout'], heat: 0.8 })
  const roll = d.nodes.at(-1), bar = 1.415167
  assert.equal(roll.buffer.file, 'bout-roll.mp3')
  assert.ok(Math.abs(((roll.at - calm.at) / bar) % 1) < 1e-3 || Math.abs((((roll.at - calm.at) / bar) % 1) - 1) < 1e-3)
  await d.run(12, { where: ['elsewhere'] })
  assert.equal(d.box.playing, ''); assert.deepEqual(d.box.unpacked, [])
})
test('quieter while somebody speaks, out in a film, gone while the page is hidden; without the files the game goes on', async () => {
  const d = desk()
  await d.run(4, { where: ['street'], talk: true }); assert.equal(d.audio.low, 0.3)
  await d.run(1, { where: ['street'], hush: true }); assert.equal(d.audio.low, 0)
  d.audio.talks = true; await d.run(1, { where: ['street'] }); assert.equal(d.audio.low, 0.22)
  d.audio.on = false; await d.run(1, { where: ['street'] }); assert.equal(d.box.playing, ''); assert.ok(d.nodes.every((n) => n.stopped))
  const e = jukebox({ audio: d.audio, s: {}, load: async () => { throw Error('offline') } })
  d.audio.on = true
  for (let i = 0; i < 5; i++) { e.frame({ where: ['street'] }); await settle() }
  assert.equal(e.list, null)
  const g = jukebox({ audio: d.audio, s: {}, load: async () => json, get: async () => ({ ok: false, status: 404 }) })
  for (let i = 0; i < 9; i++) { d.ctx.currentTime += 1; g.frame({ where: ['street'] }); await settle() }
  assert.equal(g.playing, ''); assert.deepEqual(g.unpacked, [])
})
test('nothing is fetched while the music is off, and an imported save is cleaned like any other', async () => {
  const d = desk(); d.audio.on = false
  await d.run(5, { where: ['street'] }); assert.deepEqual(d.asked, []); assert.equal(d.box.list, null)
  const s = restore(JSON.stringify({ ...fresh(), music: 'x', musicVolume: 400 }), null)
  assert.ok(s && !('music' in s) && !('musicVolume' in s))
})
test('the tab says what is on without colour', () => {
  const s = fresh(), box = { list, picked: '', playing: 'street', trouble: '' }
  const html = musicPage(s, box)
  assert.match(html, /music ambient" aria-pressed="true"/); assert.match(html, /Now: Nobody Home/)
  const two = musicPage(s, { ...box, picked: 'bout', playing: 'bout' })
  assert.ok(!/play (win|lose|quest|letter)"/.test(two), 'the short ones are no songs')
  assert.match(two, /music play bout" aria-pressed="true"/); assert.match(two, /Playing/); assert.match(two, /music ambient" aria-pressed="false"/)
})
test('a short one plays over the place, and without one the game keeps its own sound', async () => {
  const d = desk()
  assert.equal(d.box.tell('win'), false)
  await d.run(4, { where: ['street'] })
  assert.equal(d.box.tell('nothing'), false)
  assert.equal(d.box.tell('win'), true); await settle()
  assert.equal(d.nodes.at(-1).buffer.file, 'win-v2.mp3')
  assert.equal(d.box.playing, 'street', 'the street goes on under it')
})
test('the race: gates, laps on the bar and never two at once, the finish', async () => {
  assert.deepEqual([1, 2, 3].map((n) => lapMusic(n, 3)), [0, 1, 2]); assert.deepEqual([1, 2].map((n) => lapMusic(n, 2)), [0, 2])
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7].map((n) => lapMusic(n, 7)), [0, 0, 1, 1, 1, 2, 2])
  const race = { id: 'race', title: 'r', laps: ['l1', 'l2', 'l3'], loop: [0.5, 24.5], bar: 0.75, lead: 0.3, ready: 'ready', readyBeats: 3, gear: 'gear', finish: 'fin' }, win = { id: 'win', title: 'w', where: ['win'], once: { file: 'win', seconds: 5 } }
  const d = desk([race, win]), of = 3
  await d.run(3, { where: ['nowhere'] })
  const t0 = d.ctx.currentTime, go = (t) => 6 - (t - t0)
  const drive = async (secs, st) => { for (const end = d.ctx.currentTime + secs; d.ctx.currentTime < end; d.ctx.currentTime += 0.05) { d.box.racing({ go: go(d.ctx.currentTime), of, ...st }); d.box.frame({ where: ['street'] }); await settle() } }
  await drive(20, { lap: 1 }); await drive(20, { lap: 2 }); await drive(20, { lap: 3 }); await drive(1, { lap: 3, done: true, won: true })
  const n = d.nodes.map((q) => [q.buffer.file, q.at])
  assert.deepEqual(n.map((q) => q[0]), ['ready', 'l1', 'gear', 'l2', 'gear', 'l3', 'fin'])
  const G = t0 + 6, at = Object.fromEntries(n)
  assert.ok(Math.abs(at.ready - (G - 3)) < 1e-6 && Math.abs(at.l1 - G) < 1e-6)
  for (const [a, b, bar] of [['l1', 'l2', 0.75], ['l2', 'l3', 0.75], ['l3', 'fin', 0.375]]) { const k = (at[b] - at[a]) / bar; assert.ok(Math.abs(k - Math.round(k)) < 1e-6, b) }
  assert.ok(d.nodes[1].until <= at.l2 + 0.31 && d.nodes[3].until <= at.l3 + 0.31)
  assert.ok(d.box.unpacked.length <= 6)
  // Our own race has two laps: the second has the last lap's music, and what is never played is never asked for.
  const e = desk([race, win]), two = async (secs, st) => { const u = e.ctx.currentTime; for (; e.ctx.currentTime < u + secs; e.ctx.currentTime += 0.05) { e.box.racing({ go: 6 - (e.ctx.currentTime - e0), of: 2, ...st }); e.box.frame({ where: ['street'] }); assert.ok(!e.box.unpacked.includes('l2'), 'l2'); await settle() } }
  await e.run(3, { where: ['nowhere'] }); const e0 = e.ctx.currentTime
  await two(20, { lap: 1 }); assert.ok(e.box.unpacked.includes('l3'), 'the last lap is ready before it is needed'); await two(20, { lap: 2 })
  assert.deepEqual(e.nodes.map((q) => q.buffer.file), ['ready', 'l1', 'gear', 'l3'])
})
test('two pieces of one place take turns, and rest together', async () => {
  const loop = (id) => ({ id, title: id, where: ['subura'], loop: [0.5, 20.5], plays: 1, rest: [10, 10], layers: [{ id: 'base', file: id }] })
  const d = desk([loop('a'), loop('b'), { ...loop('c'), where: ['street'] }])
  await d.run(140, { where: placeWords({ quarter: 'Subura' }) })
  assert.deepEqual(d.nodes.slice(0, 4).map((n) => n.buffer.file), ['a', 'b', 'a', 'b'])
  assert.ok(d.nodes[1].at - d.nodes[0].at > 29)
  assert.deepEqual(placeWords({ quarter: 'Subura', light: 'night' }), ['subura-night', 'street-night', 'night'])
  assert.deepEqual(placeWords({ quarter: 'Subura', light: 'dusk' }), ['subura-dusk', 'street-dusk', 'dusk', 'subura', 'street'])
  assert.deepEqual(placeWords({ region: true, quarter: 'Ostia · The river quay' }), ['ostia-the-river-quay', 'ostia'])
})
test('a temple or a house has a word of its own; Cacus gets a layer more for each phase, and goes at once', async () => {
  assert.deepEqual(placeWords({ inside: 'Temple of Saturn' }), ['temple-of-saturn', 'temple', 'inside'])
  assert.deepEqual(placeWords({ inside: 'Domus Augusti' }), ['domus-augusti', 'palatine', 'inside'])
  assert.deepEqual(placeWords({ inside: 'Curia' }), ['curia', 'inside'])
  const d = desk([{ id: 'cacus', title: 'c', where: ['cacus'], phases: [{ file: '1' }, { file: '2' }, { file: '3' }], loop: [0.5, 20.5], bar: 2 }]), at = { where: ['cacus'] }
  await d.run(4, { ...at, phase: 1 })
  assert.deepEqual(d.nodes.map((n) => n.buffer.file), ['1', '2', '3']); assert.equal(new Set(d.nodes.map((n) => n.at)).size, 1)
  assert.deepEqual(d.nodes.map((n) => n.to.gain.value), [1, 0, 0])
  await d.run(3, { ...at, phase: 2 }); assert.deepEqual(d.nodes.map((n) => n.to.gain.value), [1, 1, 0])
  await d.run(3, { ...at, phase: 3 }); assert.deepEqual(d.nodes.map((n) => n.to.gain.value), [1, 1, 1])
  await d.run(3, { where: ['aventinus', 'street'] }); assert.equal(d.box.playing, '')
})
test('a song from its passes: in order, then the ending, then again; two unpacked at most; it goes on after the page was hidden', async () => {
  const q = { id: 'x', title: 'x', passes: ['p1', 'p2', 'p3'], every: 40, song: { passes: [0, 2], end: { file: 'end', seconds: 6 } } }
  assert.equal(songLength(q), 86); assert.ok(!singable({ ...q, song: { passes: [0, 7], end: { file: 'end' } } }))
  const d = desk([q]); await d.run(2, { where: ['nowhere'] })
  d.box.pick('x'); let most = 0
  for (let i = 0; i < 130; i++) { await d.run(1, {}); most = Math.max(most, d.box.unpacked.length) }
  assert.deepEqual(d.nodes.map((n) => n.buffer.file), ['p1', 'p3', 'end', 'p1', 'p3'].slice(0, d.nodes.length)); assert.equal(d.nodes.length, 5)
  assert.deepEqual(d.nodes.slice(1).map((n, i) => Math.round(n.at - d.nodes[i].at)), [40, 40, 6, 40])
  assert.ok(most <= 2, most + ' unpacked'); assert.equal(d.box.playing, 'x')
  d.audio.on = false; await d.run(2, {}); assert.equal(d.box.playing, ''); assert.equal(d.box.picked, 'x')
  d.audio.on = true; await d.run(2, {}); assert.equal(d.nodes.at(-1).buffer.file, 'p3'); assert.equal(d.nodes.length, 6)
  d.box.pick('x'); await d.run(1, { where: ['nowhere'] }); assert.equal(d.box.playing, ''); assert.deepEqual(d.box.unpacked, [])
})
test('Pontia and the stables come before the quarter, within 25 m of them', () => {
  const g = sandPlaces['sand-gate'], r = racePlaces['race-stables']
  assert.equal(nearWord({ x: g.x + 20, z: g.z }), 'arena-gate'); assert.equal(nearWord({ x: r.x, z: r.z - 20 }), 'stable'); assert.equal(nearWord({ x: g.x + 26, z: g.z }), undefined)
  assert.deepEqual(placeWords({ near: 'stable', quarter: 'Circus Maximus' }), ['stable', 'circus-maximus', 'street'])
})
test('gardens, tombs, the school, and what the story says', async () => {
  const { gardens } = await import('../src/terrain/gardens.js'), { great } = await import('../src/landmarks/great.js'), school = sandPlaces['sand-school']
  for (const k of Object.keys(gardens)) assert.equal(nearWord(great[k]), 'gardens', k)
  assert.equal(nearWord({ x: 419, z: 690 }), 'tombs'); assert.equal(nearWord(school), 'training'); assert.equal(nearWord({ x: 0, z: 12 }), undefined)
  const s = fresh()
  assert.equal(storyWords(s).mood, undefined)
  assert.equal(storyWords({ ...s, flags: { 'rubicon-news': true } }).mood, 'flight')
  assert.equal(storyWords({ ...s, quests: { doors: { at: 1 } } }).mood, 'legions')
  assert.deepEqual(placeWords({ mood: 'flight', near: 'tombs', feud: true, quarter: 'Aventinus' }), ['flight', 'tombs', 'aventinus', 'feud', 'street'])
  assert.deepEqual(placeWords({ mood: 'flight', feud: true, inside: 'Curia' }), ['curia', 'inside'])
  assert.deepEqual(placeWords({ feud: true, quarter: 'Capitoline' }), ['capitoline', 'temple'])
  assert.deepEqual(placeWords({ spar: true }), ['training']); assert.deepEqual(placeWords({ drill: true }), ['legions'])
})
test('a quest game has a word ahead of the place; in a small room the street is still heard', () => {
  assert.deepEqual(placeWords({ game: 'auction', quarter: 'Forum Romanum' }), ['auction', 'forum-romanum', 'forum'])
  assert.deepEqual(placeWords({ small: true, inside: 'Bakery', quarter: 'Subura' }), ['bakery', 'shop', 'subura', 'street'])
  assert.deepEqual(placeWords({ small: true, inside: 'Insula', quarter: 'Subura' }), ['insula', 'subura', 'street']) // (nobody haggles in a flat)
  assert.equal(piece(list, placeWords({ small: true, inside: 'Tavern', quarter: 'Subura' })).id, 'tavern')
  assert.deepEqual(placeWords({ inside: 'Baths of Caracalla' }), ['baths-of-caracalla', 'baths', 'inside'])
})
test('what has played lets go of its music: every player is played to its end before it is cut off from the speakers', async () => {
  const race = { id: 'race', title: 'r', laps: ['l1', 'l2', 'l3'], loop: [0.5, 24.5], bar: 0.75, lead: 0.3, ready: 'ready', readyBeats: 3, gear: 'gear', finish: 'fin' }
  const d = desk([...json.pieces.filter((q) => ['street', 'bout', 'win'].includes(q.id)), race]), cut = new Set()
  const gain = (more) => { const g = { ...more, gain: { value: 1, cancelScheduledValues() {}, setTargetAtTime() {} }, connect: (to) => ((g.to = to), to), disconnect: () => cut.add(g) }; return g }
  d.ctx.createGain = () => gain(); d.ctx.createBiquadFilter = () => gain({ frequency: { cancelScheduledValues() {}, setTargetAtTime() {} } })
  // As a browser does it: a node ends only while it can still be heard.
  const turn = () => { for (const n of d.nodes) { let g = n.to; while (g && !cut.has(g) && g.to) g = g.to; if (n.stopped && !n.gone && !cut.has(g) && d.ctx.currentTime >= (n.until || 0)) (n.gone = true), (n.disconnect = () => {}), n.onended() } }
  const live = async (secs, at) => { for (let i = 0; i < secs * 4; i++) { await d.run(0.25, at); turn() } }
  for (let i = 0; i < 4; i++) { await live(12, { where: ['street'] }); await live(12, { where: ['bout'], heat: 1 }) }
  await live(12, { where: ['street'] })
  for (const f of ['bout-calm.mp3', 'bout-crowd.mp3', 'street-1.mp3']) assert.equal(d.asked.filter((u) => u === f).length, 1, f + ' is unpacked once for all four')
  const held = () => d.nodes.filter((n) => n.stopped && n.buffer).length
  assert.ok(d.nodes.length > 12, d.nodes.length + ' players'); assert.equal(held(), 0, 'held after four bouts')
  const t0 = d.ctx.currentTime
  for (let i = 0; i < 400; i++) { d.box.racing({ go: 6 - (d.ctx.currentTime - t0), of: 2, lap: i > 200 ? 2 : 1 }); d.box.frame({ where: ['race'] }); await settle(); d.ctx.currentTime += 0.1; turn() }
  await new Promise((r) => setTimeout(r, 1100)); await live(2, { where: ['nowhere'] }) // (nobody tells of the race any more: it is over)
  assert.ok(d.nodes.some((n) => n.at > t0 && n.gone)); assert.equal(held(), 0, 'held after a race')
  assert.ok(d.nodes.every((n) => n.gone || n.buffer.file !== 'l3'), 'the last lap too')
})
test('no more than 72 MB stays unpacked, the ones heard last, and none when the music is off', async () => {
  const songs = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({ id, title: id, where: [id], passes: [id], every: 50, lead: 0 })), d = desk(songs)
  d.ctx.decodeAudioData = async (b) => ({ file: b, length: 2.5e6, numberOfChannels: 2 }) // 20 MB each
  for (const id of ['a', 'b', 'c', 'd', 'e', 'f', 'e']) { await d.run(14, { where: [id] }); assert.ok(d.box.kept.length <= 4 && d.box.unpacked.join() === id, id + ' ' + d.box.kept) }
  assert.deepEqual(d.box.kept, ['d', 'f', 'e'])
  d.audio.on = false; await d.run(1, { where: ['a'] }); assert.equal(d.box.kept.length, 0)
})
test('a folder that is not there is asked a few times and then left alone; what comes after a failure still plays', async () => {
  const d = desk(), real = Date.now
  let now = real(), there = false
  const asked = [], box = jukebox({ audio: d.audio, s: {}, load: async () => ({ pieces: json.pieces.filter((q) => ['street', 'win'].includes(q.id)) }), get: async (f) => { asked.push(f); if (!there) throw Error('offline'); return { ok: true, arrayBuffer: async () => f } } })
  const run = async (secs) => { for (let i = 0; i < secs; i++) { d.ctx.currentTime++; now += 1000; box.frame({ where: ['street'] }); await settle() } }
  Date.now = () => now
  try {
    await run(20)
    assert.equal(box.tell('win'), true); await settle(); assert.equal(box.tell('win'), false, 'the second time the game makes its own sound')
    await run(4000)
    assert.equal(asked.filter((f) => f === 'street-1.mp3').length, 5); assert.equal(box.playing, '')
    there = true
    const again = jukebox({ audio: d.audio, s: {}, load: async () => json, get: async (f) => { if (asked.push(f) && !again.once) { again.once = 1; throw Error('once') } return { ok: true, arrayBuffer: async () => f } } })
    for (let i = 0; i < 70; i++) { d.ctx.currentTime++; now += 1000; again.frame({ where: ['street'] }); await settle() }
    assert.match(again.playing, /^street/)
  } finally { Date.now = real }
})
test('a song he picks says Loading till it is heard, then Playing', async () => {
  const d = desk([{ id: 'x', title: 'X', song: { file: 'x.mp3', seconds: 60 } }]), was = globalThis.Audio
  let begin
  d.ctx.createMediaElementSource = () => ({ connect: (to) => to, disconnect() {} })
  // (As browsers do: not paused from the moment play() is called, long before the first sound.)
  globalThis.Audio = class { paused = true; addEventListener() {} play() { this.paused = false; return new Promise((r) => (begin = r)) } pause() { this.paused = true } load() {} removeAttribute() {} }
  try {
    await d.run(1, { where: ['nowhere'] }); d.box.pick('x'); await settle()
    const s = { ...fresh(), sound: true }
    assert.equal(d.box.playing, ''); assert.match(musicPage(s, d.box), /Loading/)
    begin(); await settle(); await settle()
    assert.equal(d.box.playing, 'x'); assert.match(musicPage(s, d.box), /Playing/)
    d.box.pick('x')
  } finally { globalThis.Audio = was }
})
