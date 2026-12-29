// Set SATURN_GAME to the read-only Saturn builder's game for the integration run.
import test from 'node:test'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { fresh, restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { complete } from '../src/quests/quests.js'
import { credits } from '../stories/old.js'
import { act, checkpoint, current, follow, playing, registerStory, replay } from '../stories/engine.js'

const id = 'saturn', source = { key: 'tab', raw: null }
const slot = s => s.receipts.stories.slots.saturn
const reload = s => restore(JSON.stringify(saveFile(s)), null)

test('real treasury conversion, evidence and wages, before and after the river',
  { skip: !process.env.SATURN_GAME }, async () => {
    const load = file => import(pathToFileURL(resolve(process.env.SATURN_GAME, 'stories/saturn', file + '.js')))
    const [{ story, progress }, wages, { contact }, { dustLine }] =
      await Promise.all(['story', 'wages', 'hands', 'rules'].map(load))
    registerStory({ ...story, wages: { legacyRegistry: wages.legacyRegistry, reconcile: wages.reconcile } })

    function play(s) {
      const a = current(s, id), view = playing(s, id), { flags } = progress(view)
      const token = slot(view).token
      let evidence
      if (a.type === 'fight') evidence = { status: 'won' }
      else if (a.id === 'rack' || a.id === 'dust') {
        const dust = a.id === 'dust'
        const rails = { bars: 31, sacks: 31, gaps: dust ? 3 : 1, trace: dust ? dustLine.length - 1 : 0 }
        assert.ok(checkpoint(s, id, { rails }))
        const [x, y] = dustLine.at(-1)
        evidence = { last: dust ? { type: 'touch', x, y } : { type: 'point', kind: 'sacks', row: 4, slot: 4 } }
      } else if (a.id === 'aquila' && flags.aquila) evidence = { choice: flags.aquila, filed: true }
      else {
        const touches = []
        let hand
        while (!(hand = contact(a, flags, touches)).complete) touches.push(hand.next[0])
        evidence = { touches, choice: hand.choice, seconds: 3 }
      }
      const result = act(s, id, a.id, token, evidence)
      assert.ok(result.ok, a.id)
      return result
    }
    for (const old of [['doors'], ['open-door', 'doors'], story.replaces]) {
      const all = old.includes('lepidus')
      let s = fresh()
      for (const key of old) assert.ok(complete(s, key))
      s.flags.title = all ? 'scriba' : 'junior-scriba'
      s.flags.aquila = 'covered'
      s.quests.doors.flags = { hide: 'oil', aquila: 'cover' }
      s = reload(s)
      assert.ok(follow(s, id, source))
      const at = all ? 250 : 170
      assert.equal(current(s, id).at, at)
      const baseline = structuredClone(s)
      // The synthetic Doors-only save omits even the normal prerequisite.
      if (old.length === 1) for (const key of ['lamps', 'door', 'count', 'junior'])
        baseline.receipts.stories.paid['saturn:' + key] = 1
      assert.ok(replay(s, id, slot(s).token))
      for (let i = 0; i < at; i += 10) {
        if (i === 120) s = reload(s)
        assert.equal(current(s, id).at, i)
        assert.deepEqual(s.quests, baseline.quests)
        assert.equal(!!play(s).rejoined, i + 10 === at)
      }
      assert.deepEqual(s, baseline)
      const expected = structuredClone(baseline)
      while (current(s, id)) play(s)
      while (current(expected, id)) play(expected)
      assert.deepEqual(s, expected)
      assert.equal(s.gold, baseline.gold + (all ? 0 : 150))
      assert.equal(s.dignitas, baseline.dignitas + (all ? 0 : 3))
      assert.equal(s.xp.Scribing, baseline.xp.Scribing + (all ? 0 : 3400))
      assert.equal(s.xp.Oratory, baseline.xp.Oratory + (all ? 0 : 2000))
      assert.equal(s.kit.owned.filter(k => k === 'scribaring').length, 1)
      assert.equal(s.flags.title, 'scriba')
      assert.equal(s.flags.aquila, 'covered')
      assert.equal(s.quests['st-saturn'].flags.aquila, 'covered')
      assert.ok(replay(s, id, slot(s).token))
      while (current(s, id)) {
        assert.deepEqual([...credits(s)], story.replaces)
        play(s)
      }
      assert.deepEqual(s, expected)
      assert.deepEqual(reload(s), reload(expected))
    }
  })
