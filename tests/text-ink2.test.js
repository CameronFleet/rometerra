import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { text, cast, BANNED } from '../quests/text-ink2.js'
import { text as m1, BANNED as BANNED_M1 } from '../quests/text-slice.js'
import { facts } from '../src/game/facts.js'

const isLine = (v) => Array.isArray(v) && v.length === 2 && typeof v[0] === 'string' && typeof v[1] === 'string' && v[0] in cast
// Journal pages (commentarii, entries, the History note) are read in the Journal, not the speech panel.
const PAGE = new Set(['commentarii', 'entry', 'history'])
function walk(v, out = { strings: [], pages: [], lines: [], exchanges: [] }, key) {
  if (typeof v === 'string') (PAGE.has(key) ? out.pages : out.strings).push(v)
  else if (isLine(v)) out.lines.push(v), out.strings.push(v[1])
  else if (Array.isArray(v)) {
    if (v.length && v.every(isLine)) out.exchanges.push(v)
    v.forEach((x) => walk(x, out))
  } else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => walk(x, out, k))
  return out
}
const all = walk(text)
const beats = ['formiae', 'vesta', 'mola', 'bearers', 'auction', 'doors', 'lepidus']

test('M2 text: every line fits a phone speech panel and exchanges stay short', () => {
  for (const s of all.strings) assert.ok(s.length <= 180, s)
  for (const s of all.pages) assert.ok(s.length <= 480, s)
  for (const e of all.exchanges) assert.ok(e.length <= 8, e[0][1])
  for (const id of beats)
    for (const [k, v] of Object.entries(text[id].steps || {}))
      if (Array.isArray(v) && v.every(isLine)) assert.ok(v.length >= 3 || /(Wrong|Lose|spilt|burnt|deadlock)$/.test(k), id + '.' + k)
})

test('M2 text: no banned phrases, no emojis, every speaker is in the cast, M1 list kept', () => {
  for (const w of BANNED_M1) assert.ok(BANNED.includes(w), w)
  const body = [...all.strings, ...all.pages].join('\n').toLowerCase()
  for (const w of BANNED) assert.ok(!new RegExp('(^|[^a-z])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-z])').test(body), w)
  assert.ok(!/\p{Extended_Pictographic}/u.test(body))
  for (const [sp] of all.lines) assert.ok(cast[sp], sp)
  for (const c of Object.values(cast)) assert.ok(c.name !== undefined && c.who && c.voice !== undefined)
})

test('M2 text: every cited fact is in facts.js and FACTS.md; at most two retrospective lines in M2', () => {
  const doc = readFileSync(new URL('../FACTS.md', import.meta.url), 'utf8')
  for (const [id, beat] of Object.entries(text))
    for (const f of beat.facts || []) {
      assert.ok(facts[f], id + ' ' + f)
      assert.ok(doc.includes('| ' + f + ' | ' + facts[f][0] + ' | ' + facts[f][1] + ' |'), f)
    }
  const retro = Object.values(text).reduce((n, b) => n + (b.retrospective || 0), 0)
  assert.ok(retro <= 2)
  assert.equal(([...all.strings, ...all.pages].join('\n').match(/I did not know then/g) || []).length, retro)
})

test('M2 text: every beat has a title, date, card, close and journal page; closes vary', () => {
  for (const id of beats) {
    const b = text[id]
    assert.ok(b.title && b.date && b.card && b.close && b.commentarii, id)
    assert.ok(text.commentarii.order.includes(id), id)
    for (const p of b.papers || []) assert.ok(text.papers[p], p)
  }
  const closes = beats.map((id) => text[id].close)
  assert.equal(new Set(closes).size, closes.length)
  assert.equal(closes.filter((c) => /I did not know then/.test(c)).length, 0)
  for (const id of text.commentarii.order) assert.ok(!(id in m1), 'M1 id reused: ' + id)
})

test('M2 puzzles: the Formiae cipher decodes to its plain text', () => {
  const { latin, greek, shift, lines, plain } = text.formiae.cipher
  assert.equal(latin.length, greek.length)
  const decode = (l) => [...l].map((c) => (c === '·' ? ' ' : latin[(greek.indexOf(c) - shift + greek.length) % greek.length])).join('')
  assert.deepEqual(lines.map(decode), plain)
  for (const l of lines) for (const c of l) assert.ok(c === '·' || greek.includes(c), c)
  assert.deepEqual(text.papers.greekCopy.text.slice(1), lines)
})

test('M2 puzzles: the road has three events, each with talk, bribe and outrun', () => {
  const { events, stages } = text.formiae.road
  assert.deepEqual(events.map((e) => e.id), ['patrol', 'scout', 'toll'])
  for (const e of events) {
    assert.ok(e.talk.win && e.talk.lose && e.bribe.win && e.bribe.cost > 0 && e.outrun.win && e.outrun.lose, e.id)
    assert.ok(e.outcome.lose, e.id)
  }
  assert.equal(stages.at(-1).id, 'formiae')
})

test('M2 puzzles: the bearers’ deal has exactly one offer per issue that all three parties take', () => {
  const { parties, issues } = text.bearers.negotiation
  const names = Object.keys(parties)
  assert.equal(names.length, 3)
  for (const p of Object.values(parties)) {
    assert.ok(p.demands.length >= 3 && p.demands.length <= 4)
    for (const d of p.demands) assert.ok(issues.some((i) => i.id === d.issue) && d.want && d.accept)
  }
  for (const i of issues) {
    const deals = i.offers.filter((o) => names.every((n) => o.accepts[n] === true))
    assert.equal(deals.length, 1, i.id)
    for (const o of i.offers) for (const n of names) assert.equal(typeof o.accepts[n], 'boolean', i.id + '.' + o.id)
  }
  for (const b of ['bithus', 'mazaeus', 'dexter']) assert.ok(text.bearers.litterBarks[b].length >= 3)
})

test('M2 puzzles: the auction has 6–8 lots and 2–3 shills with tells; the estate went at a third', () => {
  const { lots, bidders } = text.auction
  assert.ok(lots.length >= 6 && lots.length <= 8)
  const shills = bidders.filter((b) => b.shill)
  assert.ok(shills.length >= 2 && shills.length <= 3)
  for (const b of bidders) assert.ok(b.tells.length && cast[b.speaker], b.id)
  assert.ok(text.papers.companyReceipt.text.some((t) => t.includes('HS 10,000') && t.includes('HS 30,000')))
  for (const l of lots) assert.ok(l.price >= l.open, l.id)
  assert.ok(text.papers.companyReceipt.text.some((t) => t.includes('Q·F·A')))
})

test('M2 puzzles: the Doors count matches Pliny, hiding places mix safe and unsafe, the choice sets the flag', () => {
  const { lines, totals, sackValue } = text.doors.count
  const sum = (pre) => lines.filter((l) => l.id.startsWith(pre)).reduce((n, l) => n + l.count, 0)
  assert.equal(sum('gold'), 15000)
  assert.equal(sum('silver'), 30000)
  assert.equal(sum('sacks') * sackValue, 30000000)
  assert.deepEqual(totals, { gold: 15000, silver: 30000, sesterces: 30000000 })
  assert.equal(lines.find((l) => l.id === 'sacks3').count, m1.openDoor.count.lines.find((l) => l.id === 'sacks').shelf)
  const safe = text.doors.hiding.filter((h) => h.safe).length
  assert.ok(safe >= 1 && safe < text.doors.hiding.length)
  assert.deepEqual(text.doors.choice.options.map((o) => o.flag.aquila), ['named', 'covered'])
  assert.ok(/Lucan/.test(text.doors.history))
})

test('M2 puzzles: petitions cover all four piles with one plea; closes for every pile', () => {
  const { petitions, closes } = text.lepidus
  assert.ok(petitions.length >= 10 && petitions.length <= 12)
  for (const p of ['urgent', 'false', 'bribe', 'routine']) assert.ok(petitions.some((x) => x.pile === p), p)
  for (const p of petitions) assert.ok(p.from && p.text && p.why, p.id)
  assert.equal(petitions.filter((p) => p.plea).length, 1)
  assert.equal(closes.routine, text.lepidus.close)
  assert.ok(closes.urgent && closes.other)
  assert.ok(text.papers.marginNotes.knot)
})

test('M2 text: seven shortcuts with requirements, arrival mood barks, consequences for M1 flags', () => {
  const sc = Object.entries(text.shortcuts).filter(([k]) => k !== 'facts')
  assert.equal(sc.length, 7)
  for (const [k, s] of sc) assert.ok(s.name && s.req.Athletics && s.line && s.locked, k)
  const levels = sc.map(([, s]) => s.req.Athletics).sort((a, b) => a - b)
  assert.deepEqual(levels, [6, 15, 18, 20, 22, 25, 30]) // W10: the Velabrum gap at 6
  const { arrival, restore } = text.mood
  const barks = [...arrival.soldier, ...arrival.crowd, ...arrival.rumour]
  assert.ok(barks.length >= 8 && barks.length <= 12 && restore.length)
  const flags = { tribunes: ['told', 'silent'], gang: ['oratory', 'brawling'], aquila: ['named', 'covered'] }
  let n = 0
  for (const b of Object.values(text))
    for (const [flag, by] of Object.entries(b.consequences || {})) {
      assert.deepEqual(Object.keys(by).sort(), [...flags[flag]].sort(), flag)
      n++
    }
  assert.ok(n >= 4)
})
