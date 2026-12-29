// The quest list / quest log (quest-status.js) and the Testing tools (dev-tools.js).
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fresh, restore } from '../src/game/game.js'
import { newJourney } from '../src/game/tutorial.js'
import { level, combatLevel } from '../src/player/xp.js'
import { isOpen } from '../src/buildings/gates.js'
import * as Q from '../src/quests/quests.js'
import { quests as reg } from '../quests/index.js'
import { questStatus, requirements, questList, questLog, currentQuest, tally, look, unlockedBy, startStep } from '../src/quests/quest-status.js'
import { devComplete, devJump, devSkipTo, devReset, prereqs, isDev } from '../src/game/dev-tools.js'
import { cleanV3 } from '../src/player/save-v3.js'

const journey = () => newJourney()
const fixture = (f) => restore(readFileSync(new URL('./fixtures/' + f, import.meta.url), 'utf8'))

test('a new journey: the prologue is red and startable, the rest red and locked', () => {
  const s = journey()
  assert.equal(questStatus(s, reg.prologue), 'ready')
  assert.equal(questStatus(s, reg['morning-call']), 'locked')
  for (const g of questList(s)) for (const r of g.quests) assert.equal(r.colour, r.status === 'done' ? 'green' : r.status === 'active' ? 'yellow' : 'red')
  // Not colour alone: every status has its own icon and word.
  assert.equal(new Set(Object.values(look).map((l) => l.icon)).size, 4)
  assert.equal(new Set(Object.values(look).map((l) => l.word)).size, 4)
  const t = tally(s)
  assert.equal(t.total, Object.keys(reg).length)
  assert.equal(t.ready + t.locked, t.total)
})

test('statuses mid-slice: green done, yellow in progress, hide drops the locked ones', () => {
  const s = journey()
  devComplete(s, 'prologue')
  devComplete(s, 'morning-call')
  Q.start(s, 'birds')
  assert.equal(questStatus(s, reg.prologue), 'done')
  assert.equal(questStatus(s, reg.birds), 'active')
  assert.equal(questStatus(s, reg['seven-copies']), 'locked')
  const all = questList(s).flatMap((g) => g.quests)
  const shown = questList(s, { hideLocked: true }).flatMap((g) => g.quests)
  assert.ok(shown.length < all.length)
  assert.ok(shown.every((r) => r.status !== 'locked'))
  assert.ok(shown.some((r) => r.q.id === 'birds' && r.colour === 'yellow'))
  assert.equal(currentQuest(s)?.id, 'birds')
})

test('requirements: quests, skills, gates with ✓/✗ and where a gate opens', () => {
  const s = journey()
  const sc = requirements(s, reg['seven-copies'])
  assert.deepEqual(sc.map((r) => [r.kind, r.ok]), [['quest', false], ['skill', level(s.xp.Scribing) >= 5]])
  assert.match(sc[1].text, /Scribing 5 \(you have \d+\)/)
  const beans = requirements(s, reg.beans)
  const gate = beans.find((r) => r.kind === 'open')
  assert.equal(gate.ok, false)
  assert.match(gate.text, /Pietas learned \(from The Birds Will Not Be Hurried\)/)
  const combat = beans.find((r) => r.kind === 'combat')
  assert.ok(combat.advisory)
  assert.equal(combat.need, 8)
  assert.equal(unlockedBy('feud')?.id, 'rubicon')
  assert.ok(startStep(reg.birds))
})

test('the quest log ticks done steps and marks the current one', () => {
  const s = journey()
  const q = reg['morning-call']
  Q.state(s, 'prologue') || devComplete(s, 'prologue')
  Q.start(s, q.id)
  s.quests[q.id].at = 2
  const log = questLog(s, q, (st) => st.id)
  assert.deepEqual(log.slice(0, 3).map((l) => l.state), ['done', 'done', 'current'])
  assert.equal(log.filter((l) => l.state === 'current').length, 1)
  // Same text in a row folds into one line.
  const folded = questLog(s, q, () => 'same')
  assert.equal(folded.length, 2)
  assert.deepEqual(folded.map((l) => l.state), ['current', 'todo'])
})

test('devComplete pays the rewards through the engine and flags the save', () => {
  const s = journey()
  devComplete(s, 'prologue')
  assert.ok(isDev(s))
  assert.equal(s.intro, undefined)
  const xp = s.xp.Pietas
  const r = devComplete(s, 'birds')
  assert.ok(Q.done(s, 'birds'))
  assert.ok(r)
  assert.ok(isOpen(s, 'pietas'))
  assert.ok(s.xp.Pietas >= xp + reg.birds.rewards.xp.Pietas)
  assert.equal(s.calendar, 7)
  assert.equal(devComplete(s, 'birds'), null, 'already done')
  // The dev flag survives save validation.
  cleanV3(s)
  assert.equal(s.flags.dev, true)
})

test('devJump moves to step N, passing the steps before it', () => {
  const s = journey()
  devJump(s, 'morning-call', 3)
  assert.equal(s.quests['morning-call'].at, 2)
  assert.equal(s.focus, 'q:morning-call')
  devJump(s, 'morning-call', 1)
  assert.equal(s.quests['morning-call'].at, 0)
  devComplete(s, 'morning-call')
  devJump(s, 'morning-call', 2)
  assert.ok(Q.started(s, 'morning-call'))
  assert.ok(isDev(s))
})

test('devSkipTo finishes the prerequisites and meets the gates', () => {
  const s = journey()
  assert.deepEqual(prereqs('open-door'), ['prologue', 'morning-call', 'birds', 'seven-copies', 'rubicon', 'warnings'])
  devSkipTo(s, 'beans')
  for (const id of prereqs('beans')) assert.equal(questStatus(s, reg[id]), 'done', id)
  assert.equal(questStatus(s, reg.beans), 'active')
  assert.equal(s.focus, 'q:beans')
  assert.ok(level(s.xp.Scribing) >= 5 && level(s.xp.Streetwise) >= 8)
  assert.ok(combatLevel(s) >= 8)
  assert.ok(isOpen(s, 'feud') && isOpen(s, 'grain'))
  assert.ok(isDev(s))
  assert.equal(currentQuest(s).id, 'beans')
})

test('devSkipTo works on a migrated v2 save', () => {
  const s = fixture('v2-veteran.json')
  devSkipTo(s, 'open-door')
  assert.equal(questStatus(s, reg['open-door']), 'active')
  assert.equal(questStatus(s, reg.warnings), 'done')
})

test('devReset clears quest progress, keeps skills and the dev flag', () => {
  const s = fresh()
  devSkipTo(s, 'seven-copies')
  const xp = { ...s.xp }
  devReset(s)
  assert.deepEqual(s.quests, {})
  assert.deepEqual(s.xp, xp)
  assert.ok(isDev(s))
  assert.equal(questStatus(s, reg.prologue), 'ready')
})
