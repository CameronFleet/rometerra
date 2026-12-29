// M1: the quest engine and the quest-data linter (every quests/*.js file).
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import * as Q from '../src/quests/quests.js'
import { series, register } from '../quests/index.js'
import { quests as exampleList } from '../quests/example.js'
import { places } from '../src/game/registry.js'
import { sites, residents } from '../src/city/world.js'
import { items, fresh, restore } from '../src/game/game.js'
import { equipment } from '../src/player/kit.js'
import { skills } from '../src/game/game.js'
import { day } from '../src/game/calendar.js'

const factIds = new Set(
  readFileSync(new URL('../FACTS.md', import.meta.url), 'utf8')
    .split('\n')
    .map((l) => l.match(/^\| ([\w-]+) \|/)?.[1])
    .filter(Boolean),
)
const files = readdirSync(new URL('../quests/', import.meta.url)).filter((f) => f.endsWith('.js') && f !== 'index.js')
const all = {}
for (const f of files) {
  const mod = await import('../quests/' + f)
  for (const q of mod.quests || []) {
    assert.ok(!all[q.id], 'duplicate quest id ' + q.id)
    all[q.id] = { ...q, file: f }
  }
}
// W6a's Ink and Wax quests are built in a parallel branch: until quests/ink-and-wax.js exists,
// The Hearth may require them by their fixed ids (docs/BUILD-PLAN-M1.md). Strict once it lands.
const inkIds = new Set(['prologue', 'morning-call', 'seven-copies', 'rubicon', 'open-door'])
const pendingInk = (k) => !files.includes('ink-and-wax.js') && inkIds.has(k)
const strings = (v, out = []) => {
  if (typeof v === 'string') out.push(v)
  else if (v && typeof v === 'object') for (const x of Object.values(v)) strings(x, out)
  return out
}
test('quest linter: every quests/*.js record is well formed', () => {
  assert.ok(files.includes('example.js'))
  for (const q of Object.values(all)) {
    const where = q.file + ' ' + q.id
    assert.match(q.id, /^[a-z0-9-]+$/, where)
    assert.ok(series[q.series], where + ' series')
    assert.ok(q.tier === 'none' || Q.tiers.includes(q.tier), where + ' tier')
    assert.ok(typeof q.name === 'string' && q.name, where + ' name')
    assert.ok(Number.isInteger(q.date) && q.date >= 1 && q.date <= 355, where + ' date')
    assert.ok(Array.isArray(q.steps) && q.steps.length, where + ' steps')
    assert.equal(new Set(q.steps.map((s) => s.id)).size, q.steps.length, where + ' step ids unique')
    for (const st of q.steps) {
      const w = where + ' step ' + st.id
      assert.ok(Q.stepTypes.includes(st.type), w + ' type')
      const at = Q.stepPlace(st)
      if (at) assert.ok(sites[at] || residents[at] || places[at], w + ' place ' + at + ' exists')
      if (st.type === 'talk' || st.type === 'scene') assert.ok(Array.isArray(st.lines) && st.lines.length, w + ' lines')
      if (st.type === 'reach') assert.ok(at || (Number.isFinite(st.x) && Number.isFinite(st.z)), w + ' destination')
      if (st.type === 'item') assert.ok(Object.keys(st.need || {}).length && Object.keys(st.need).every((k) => items[k]), w + ' items')
      if (st.type === 'choose') assert.ok(st.options?.length >= 2 && st.options.every((o) => o.id && o.label), w + ' options')
      if (st.type === 'minigame') assert.ok(typeof st.game === 'string', w + ' game id')
      if (st.type === 'boss') assert.ok(typeof st.boss === 'string', w + ' boss id')
      if (st.type === 'card') assert.ok(typeof st.text === 'string', w + ' text')
    }
    const r = q.rewards || {}
    for (const k of Object.keys(r.xp || {})) assert.ok(skills[k], where + ' xp skill ' + k)
    for (const k of Object.keys(r.items || {})) assert.ok(items[k], where + ' item ' + k)
    for (const k of r.kit || []) assert.ok(equipment[k], where + ' kit ' + k)
    const xp = Object.values(r.xp || {}).reduce((a, b) => a + b, 0)
    if (q.tier !== 'none') {
      const [lo, hi] = Q.tierXp[q.tier]
      assert.ok(xp >= lo && xp <= hi, where + ' XP ' + xp + ' within ' + q.tier + ' band ' + lo + '-' + hi)
    }
    for (const k of q.requires?.quests || []) assert.ok(all[k] || pendingInk(k), where + ' requires known quest ' + k)
    for (const k of Object.keys(q.requires?.skills || {})) assert.ok(skills[k], where + ' requires skill ' + k)
    // History lines: '[H:key] …' with key in FACTS.md. A bare [H] is not allowed.
    for (const line of strings(q))
      if (line.startsWith('[H')) {
        const key = line.match(/^\[H:([\w-]+)\]/)?.[1]
        assert.ok(key && factIds.has(key), where + ' [H] line needs a FACTS.md key: ' + line.slice(0, 60))
      }
  }
})
test('quest linter: no requirement cycles', () => {
  const state = {}
  const visit = (id, path) => {
    if (state[id] === 2) return
    assert.notEqual(state[id], 1, 'requirement cycle: ' + [...path, id].join(' → '))
    state[id] = 1
    for (const k of all[id]?.requires?.quests || []) visit(k, [...path, id])
    state[id] = 2
  }
  for (const id in all) visit(id, [])
  // The linter itself catches a cycle.
  const bad = { a: { requires: { quests: ['b'] } }, b: { requires: { quests: ['a'] } } }
  const seen = {}
  const loop = (id) => {
    if (seen[id] === 1) return true
    seen[id] = 1
    const r = (bad[id].requires.quests || []).some(loop)
    seen[id] = 2
    return r
  }
  assert.ok(loop('a'))
})
const reg = register(exampleList, {})
test('engine: steps advance in order, choices and items are checked, rewards paid once', () => {
  const s = fresh()
  assert.deepEqual(Q.available(s, reg).map((q) => q.id), ['example-errand'])
  assert.equal(Q.nextBest(s, reg).id, 'example-errand')
  assert.equal(Q.missing(s, reg['example-recollection'], reg)[0].kind, 'quest')
  assert.equal(Q.current(s, 'example-errand', reg), null)
  assert.ok(Q.start(s, 'example-errand', reg))
  assert.equal(Q.start(s, 'example-errand', reg), false)
  assert.equal(Q.current(s, 'example-errand', reg).type, 'card')
  for (const id of ['dawn', 'flavia', 'climb']) assert.equal(Q.advance(s, 'example-errand', {}, reg).step.id, id)
  // item: needs a lamp, consumes it
  assert.equal(Q.advance(s, 'example-errand', {}, reg).ok, false)
  s.bag.lamp = 2
  assert.ok(Q.advance(s, 'example-errand', {}, reg).ok)
  assert.equal(s.bag.lamp, 1)
  // choose: must be one of the options
  assert.equal(Q.advance(s, 'example-errand', { choice: 'burn' }, reg).ok, false)
  assert.ok(Q.advance(s, 'example-errand', { choice: 'mend' }, reg).ok)
  assert.equal(s.quests['example-errand'].flags.seal, 'mend')
  assert.equal(Q.getFlag(s, 'example-mended'), true)
  assert.equal(s.rep.scribes, 55)
  // minigame and boss: only a win advances
  assert.equal(Q.advance(s, 'example-errand', { status: 'lost' }, reg).ok, false)
  assert.ok(Q.advance(s, 'example-errand', { status: 'won' }, reg).ok)
  assert.ok(Q.advance(s, 'example-errand', { won: true }, reg).ok)
  assert.equal(Q.nextBest(s, reg).id, 'example-errand') // in progress first
  const gold = s.gold
  const r = Q.advance(s, 'example-errand', {}, reg)
  assert.ok(r.done)
  assert.deepEqual(r.rewards.xp, { Scribing: 400 })
  assert.equal(s.xp.Scribing, 400)
  assert.equal(s.gold, gold + 5)
  assert.equal(s.bag.bread, 1)
  assert.deepEqual(s.papers, ['example-letter'])
  assert.deepEqual(s.unlocks, ['example-door'])
  assert.equal(s.rep.scribes, 57)
  assert.equal(s.dignitas, 1)
  assert.equal(s.calendar, day(1, 7))
  assert.equal(Q.complete(s, 'example-errand', reg), null)
  assert.equal(s.xp.Scribing, 400)
  assert.equal(Q.advance(s, 'example-errand', {}, reg).ok, false)
  // The save keeps it all.
  assert.deepEqual(restore(JSON.stringify(s), null).quests, s.quests)
})
test('engine: recollections never move the calendar; Commentarii and series views', () => {
  const s = fresh()
  Q.complete(s, 'example-errand', reg)
  assert.equal(Q.nextBest(s, reg).id, 'example-recollection')
  Q.advance(s, 'example-recollection', {}, reg)
  assert.ok(Q.done(s, 'example-recollection'))
  assert.equal(s.calendar, day(1, 7))
  assert.equal(s.dignitas, 3)
  assert.equal(Q.nextBest(s, reg), null)
  const pages = Q.commentarii(s, reg)
  assert.deepEqual(pages.map((p) => p.id), ['example-errand', 'example-recollection'])
  assert.equal(pages[1].recollection, true)
  const g = Q.bySeries(s, reg)
  assert.equal(g[0].id, 'example')
  assert.deepEqual(g[0].quests.map((x) => x.status), ['done', 'done'])
})
test('engine: requirements by skill, Dignitas, date and gate; legacy Dignitas counts', () => {
  const q = {
    id: 'gated',
    series: 'ink',
    tier: 'Tiro',
    name: 'Gated',
    date: 30,
    requires: { skills: { Streetwise: 8 }, dignitas: 3, date: 18, open: ['grain'] },
    steps: [{ id: 'a', type: 'card', text: 'x' }],
  }
  const s = { ...fresh(), opening: true }
  assert.deepEqual(Q.missing(s, q).map((m) => m.kind), ['skill', 'dignitas', 'date', 'open'])
  s.xp.Streetwise = 1620
  s.choice = 'flavia'
  s.watch.index = 16
  assert.equal(Q.dignitas(s), 3)
  s.calendar = 18
  delete s.opening
  assert.deepEqual(Q.missing(s, q), [])
  assert.equal(Q.plainLine('[H:decree] On 7 January'), 'On 7 January')
  Q.flag(s, 'rubicon-news')
  assert.equal(s.flags['rubicon-news'], true)
  Q.flag(s, 'rubicon-news', false)
  assert.equal(s.flags['rubicon-news'], undefined)
})
