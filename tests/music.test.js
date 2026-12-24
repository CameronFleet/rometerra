import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { ambient, barLine, jukebox, lapMusic, musicOn, musicVolume, nextPass, piecesFor, pieces, warm } from '../music.js'
import { placeWords } from '../music-place.js'
import { musicPage } from '../music-view.js'
import { fresh, replaceSave, restore } from '../game.js'
import { publicFiles } from '../files.js'

const json = JSON.parse(readFileSync(new URL('../music/music.json', import.meta.url)))
const list = pieces(json)
const piece = (list, where) => piecesFor(list, where)[0] || null
const settle = async () => { for (let i = 0; i < 20; i++) await null }

test('music.json: every piece can be read, and every file is there and served', () => {
  assert.equal(list.length, json.pieces.length)
  for (const q of list) {
    assert.ok(q.title && q.line && (q.once || (q.song.file && (q.laps || ambient(q)))), q.id)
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
  assert.equal(piece(list, placeWords({ quarter: 'Subura' })).id, 'street')
  assert.equal(piece(list, placeWords({ bout: true, quarter: 'Subura' })).id, 'bout')
  assert.equal(piece(list, placeWords({ region: true, quarter: 'Ostia · The river quay', light: 'dusk' })).id, 'harbour')
  for (const at of [{ race: true }, { quarter: 'Subura', light: 'night' }, { quarter: 'Subura', inside: 'Curia' }, { region: true, quarter: 'Via Ostiensis', light: 'dusk' }])
    assert.equal(piece(list, placeWords(at)), null, JSON.stringify(at))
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
  assert.equal(d.box.playing, 'street')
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
test('a temple or a house has a word of its own', () => {
  assert.deepEqual(placeWords({ inside: 'Temple of Saturn' }), ['temple-of-saturn', 'temple', 'inside'])
  assert.deepEqual(placeWords({ inside: 'Domus Augusti' }), ['domus-augusti', 'palatine', 'inside'])
  assert.deepEqual(placeWords({ inside: 'Curia' }), ['curia', 'inside'])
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
