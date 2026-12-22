import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { text, cast, BANNED, newPlaces, voiced } from '../quests/text-bread.js'
import { text as m2, BANNED as BANNED_M2 } from '../quests/text-ink2.js'
import { text as m1 } from '../quests/text-slice.js'
import { facts } from '../facts.js'
import { day, romanDate } from '../calendar.js'
import { PLACES } from '../ostia.js'
import { QUAYS } from '../barge.js'
import { sites } from '../world.js'

const isLine = (v) => Array.isArray(v) && v.length === 2 && typeof v[0] === 'string' && typeof v[1] === 'string' && v[0] in cast
const PAGE = new Set(['commentarii'])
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
const quests = text.commentarii.order
const source = readFileSync(new URL('../quests/text-bread.js', import.meta.url), 'utf8')
// The step list in each quest's comment: [id, type, place words].
const steps = Object.fromEntries(
  quests.map((q) => {
    const block = source.slice(source.lastIndexOf('// 4.', source.indexOf('\n  ' + q + ': {')), source.indexOf('\n  ' + q + ': {'))
    return [q, [...block.matchAll(/^ *\/\/ {2}(\w+) +\| ([^|]+)\| ([^|\n]+)/gm)].map((m) => ({ id: m[1], type: m[2].trim(), at: m[3].trim() }))]
  }),
)

test('Bread text: every line fits a phone, exchanges and captions stay short', () => {
  for (const s of all.strings) assert.ok(s.length <= 180, s)
  for (const s of all.pages) assert.ok(s.length <= 480, s.length + ' ' + s)
  for (const e of all.exchanges) assert.ok(e.length <= 8, e[0][1])
  for (const q of quests) {
    for (const [k, v] of Object.entries(text[q].steps)) assert.ok(v.length >= 3 && v.every(isLine), q + '.' + k)
    for (const [, l] of text[q].cutscene.lines) assert.ok(l.length <= 130, l)
    for (const h of Object.values(text[q].hints)) assert.ok(h.length <= 110, h)
  }
})

test('Bread text: no banned phrases, no emojis, no straight quotes, every speaker is in the cast, nothing said by distance', () => {
  for (const w of BANNED_M2) assert.ok(BANNED.includes(w), w)
  const body = [...all.strings, ...all.pages].join('\n').toLowerCase()
  for (const w of BANNED) assert.ok(!new RegExp('(^|[^a-z])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-z])').test(body), w)
  assert.ok(!/\p{Extended_Pictographic}/u.test(body))
  assert.ok(!/['"]/.test(body))
  assert.ok(!/\b(north|south|east|west) of\b|\bto the (north|east|west)\b/.test(body))
  assert.ok(!/i did not know then/.test(body)) // the retrospective line is for the ends of series
  for (const b of Object.values(text)) walk(b).exchanges.flat().forEach(([who]) => assert.ok(cast[who], who))
  for (const c of Object.values(cast)) assert.ok(c.name !== undefined && c.who && c.voice !== undefined)
})

test('Bread text: every quest has a title, date, card, close and journal page; dates are right and in order', () => {
  let last = 0
  for (const q of quests) {
    const b = text[q]
    assert.ok(b.title && b.close && b.commentarii && b.card.length === 2 && b.card[0] === b.title, q)
    assert.ok(!(q in m1) && !(q in m2), 'id reused: ' + q)
    const d = day(b.date.month, b.date.day)
    assert.equal(b.date.roman, romanDate(d), q)
    assert.ok(d > last, q)
    last = d
    for (const p of b.papers) assert.ok(text.papers[p], p)
  }
  assert.equal(new Set(quests.map((q) => text[q].close)).size, quests.length)
  assert.equal(Object.values(text.papers).filter((p) => p.knot).length, 1)
  assert.ok(text.papers.billOfLading.knot)
})

test('Bread text: each step in the comments has a hint, in the same order, at a place that exists or is asked for', () => {
  const known = new Set([...Object.keys(sites), ...Object.keys(PLACES), ...Object.values(QUAYS).map((q) => q.id), ...Object.keys(newPlaces)])
  for (const q of quests) {
    assert.ok(steps[q].length >= 11, q)
    assert.deepEqual(steps[q].map((s) => s.id), Object.keys(text[q].hints), q)
    for (const s of steps[q]) for (const p of s.at.replace(/\(new\)/g, '').split(' to ')) assert.ok(known.has(p.trim()), q + '.' + s.id + ': ' + p)
    assert.equal(steps[q].filter((s) => s.type === 'puzzle').length, q === 'queue' ? 1 : 0, q)
    for (const t of ['fight', 'cutscene']) assert.ok(steps[q].some((s) => s.type.startsWith(t)), q + ' ' + t)
  }
})

test('Bread text: fights have a start, a phase, a win and a loss', () => {
  const fights = [...quests.map((q) => text[q].fight), text.ships.lantern]
  assert.equal(fights.length, 5)
  for (const f of fights) {
    assert.ok(f.title && f.foes.length && f.start && f.phase, f.title)
    assert.ok(f.win.every(isLine) && f.lose.every(isLine), f.title)
  }
})

test('Bread puzzle: the rules on the screen give exactly one answer, and it is the one written down', () => {
  const { roll, register, rules, hints, wrong } = text.queue.puzzle
  // Rules 1 to 3, using only what the player sees: name, father, and whether he joined before the funeral.
  const matches = (r) => register.filter((f) => f.name === r.name && f.father === r.father)
  for (const r of roll) {
    const m = matches(r)
    assert.ok(m.length <= 1, r.id)
    assert.equal(m.some((f) => r.joinedAgo > f.buriedAgo), r.dead, r.id)
    if (r.in) assert.equal(register.find((f) => f.id === r.in).name, r.name, r.id)
    else assert.ok(!register.some((f) => f.name === r.name), r.id)
    assert.ok(r.why && r.signed && r.home && r.since)
  }
  assert.equal(roll.filter((r) => r.dead).length, 4)
  assert.equal(new Set(roll.map((r) => r.name)).size, roll.length)
  assert.equal(rules.length, 3)
  assert.ok(hints.length >= 3 && wrong.living && wrong.missed)
  // Every register entry is about somebody on the roll, and one dead man has moved house.
  for (const f of register) assert.equal(roll.filter((r) => r.in === f.id).length, 1, f.id)
  assert.ok(roll.some((r) => r.dead && register.find((f) => f.id === r.in).home !== r.home))
  // Who signed gives it away afterwards: the dead never signed for themselves.
  for (const r of roll) assert.equal(r.signed === 'his own hand', !r.dead, r.id)
  assert.equal(roll.find((r) => r.id === text.queue.puzzle.guide.first).dead, true)
})

test('Bread text: the two choices are read again in 4.4, both ways', () => {
  assert.deepEqual(text.queue.choice.options.map((o) => o.flag.uncle), ['struck', 'kept'])
  assert.deepEqual(text.ships.choice.options.map((o) => o.flag.faustus), ['told', 'hidden'])
  for (const k of ['roomStruck', 'roomKept', 'motherTold', 'motherHidden']) assert.ok(text.river.steps[k], k)
  for (const k of ['salviaTold', 'salviaHidden']) assert.ok(text.ships.steps[k], k)
})

test('Bread text: every fact is in facts.js and FACTS.md, with how sure it is and the address it was read at', () => {
  const doc = readFileSync(new URL('../FACTS.md', import.meta.url), 'utf8')
  const mine = doc.slice(doc.indexOf('## Bread and Water'))
  for (const q of quests)
    for (const f of text[q].facts) {
      assert.ok(facts[f], q + ' ' + f)
      assert.ok(doc.includes('| ' + f + ' | ' + facts[f][0] + ' | ' + facts[f][1] + ' |'), f)
      assert.match(mine, new RegExp('\\| ' + f + ' \\| (Certain|Probable|Later evidence)[^|]*\\| [^|\\n]*https?://[^|\\n]+\\|'), f)
    }
})

test('Bread text: the narrator’s cutscene lines are listed for recording', () => {
  assert.ok(voiced.length >= 10)
  for (const v of voiced) assert.ok(text[v.quest].cutscene.lines.some(([who, l]) => who === 'narrator' && l === v.line), v.id)
  assert.equal(new Set(voiced.map((v) => v.id)).size, voiced.length)
})
