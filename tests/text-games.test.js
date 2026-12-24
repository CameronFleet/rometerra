// The words of the two games quests: they fit a phone, the speakers exist, the facts are sourced.
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { BANNED } from '../quests/text-slice.js'

const doc = readFileSync(new URL('../FACTS.md', import.meta.url), 'utf8')
for (const name of ['sand', 'races']) {
  const url = new URL('../quests/text-' + name + '.js', import.meta.url)
  if (!existsSync(url)) continue
  const { text, cast } = await import(url)
  const lines = [], strings = []
  const walk = (v, key) => {
    if (typeof v === 'string') strings.push([key, v])
    else if (Array.isArray(v) && v.length === 2 && typeof v[0] === 'string' && v[0] in cast) lines.push(v)
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, Array.isArray(v) ? key : k)
  }
  walk(text)
  test(name + ': spoken lines fit a phone, hints fit one line', () => {
    assert.ok(lines.length > 30)
    for (const [, l] of lines) assert.ok(l.length <= 110, l.length + ' ' + l)
    for (const [k, l] of strings) if (k !== 'commentarii') assert.ok(l.length <= 110, l.length + ' ' + l)
    for (const h of Object.values(text.hints)) assert.ok(h.length <= 40, h)
    assert.ok(text.commentarii.length <= 480)
    for (const s of Object.values(text.steps)) assert.ok(s.length <= 8)
  })
  test(name + ': plain words, every fact in FACTS.md', () => {
    const body = [...lines.map((l) => l[1]), ...strings.map((s) => s[1])].join('\n').toLowerCase()
    for (const w of BANNED) assert.ok(!new RegExp('(^|[^a-z])' + w.replace(/[.]/g, '\\.') + '($|[^a-z])').test(body), w)
    assert.ok(!/\p{Extended_Pictographic}|undefined|—/u.test(body))
    assert.ok(!/[a-z]'[a-z]/.test(body), 'curly apostrophes')
    for (const f of text.facts) assert.ok(doc.includes('| ' + f + ' |'), f)
  })
}
const leaves = (v) => (typeof v === 'string' ? [v] : Object.values(v).flatMap(leaves))
test('races: what is said on the sand stays under 40 characters', async () => {
  const { text } = await import('../quests/text-races.js')
  for (const l of [text.moments, text.race, text.hint, text.thumb].flatMap(leaves)) assert.ok(l.length < 40, l.length + ' ' + l)
  for (const l of Object.values(text.hint)) assert.ok(l.split(' ').length <= 5, l)
})
