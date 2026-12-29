import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { text, cast, BANNED } from '../quests/text-slice.js'
import { facts } from '../src/game/facts.js'

const isLine = (v) => Array.isArray(v) && v.length === 2 && typeof v[0] === 'string' && typeof v[1] === 'string' && v[0] in cast
// Journal pages (commentarii, the two readings) are read in the Journal, not the speech panel.
const PAGE = new Set(['commentarii', 'entry'])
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

test('slice text: every line fits a phone speech panel and exchanges stay short', () => {
  for (const s of all.strings) assert.ok(s.length <= 180, s)
  for (const s of all.pages) assert.ok(s.length <= 480, s)
  for (const e of all.exchanges) assert.ok(e.length <= 8, e[0][1])
  for (const [id, beat] of Object.entries(text))
    for (const [k, v] of Object.entries(beat.steps || {})) if (Array.isArray(v) && v.every(isLine)) assert.ok(v.length >= 3 || /^(sortLose|countWrong)$/.test(k), id + '.' + k)
})

test('slice text: no banned phrases, no emojis, every speaker is in the cast', () => {
  const body = [...all.strings, ...all.pages].join('\n').toLowerCase()
  for (const w of BANNED) assert.ok(!new RegExp('(^|[^a-z])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-z])').test(body), w)
  assert.ok(!/\p{Extended_Pictographic}/u.test(body))
  for (const [sp] of all.lines) assert.ok(cast[sp], sp)
  for (const c of Object.values(cast)) assert.ok(c.who && c.voice !== undefined)
})

test('slice text: every cited fact is in facts.js and FACTS.md; at most two retrospective lines', () => {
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

test('slice text: puzzles are consistent', () => {
  const { lines, short } = text.openDoor.count
  for (const l of lines) assert.equal(l.ledger - l.shelf, short[l.id] || 0, l.id)
  const rooms = new Set([1, 2, 3, 'back', 'away'])
  const orders = text.morningCall.callers.filter((c) => typeof c.room === 'number').map((c) => c.order)
  for (const c of text.morningCall.callers) assert.ok(rooms.has(c.room), c.id)
  assert.equal(new Set(orders).size, orders.length)
  const { answer, coops, testimonies } = text.birds
  assert.equal(coops.filter((c) => c.cage && !c.fed).map((c) => c.id).join(), answer.birds)
  assert.ok(testimonies.some((t) => t.speaker === answer.culprit && !t.true))
  for (const b of text.commentarii.order) assert.ok(text[b].commentarii, b)
  for (const b of Object.values(text)) for (const p of b.papers || []) if (typeof p === 'string') assert.ok(text.papers[p], p)
})
