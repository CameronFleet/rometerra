// M1 W7 polish: Skip lands on the ask (History as a footnote), Aquila's household in the
// walk-in domus, the slice's quests chain one into the next, quest-place labels and map
// pins, the step failure lines, and the Hearth props block walking. Pure: no DOM.
import test from 'node:test'
import assert from 'node:assert/strict'
import { known } from './known-faults.js'
import * as Q from '../src/quests/quests.js'
import { quests as registry } from '../quests/index.js'
import { splitFacts } from '../src/quests/conversation.js'
import { facts } from '../src/game/facts.js'
import { sites, shopAt, walkable, aquilaHouse, route, distance } from '../src/city/world.js'
import { places } from '../src/game/registry.js'
import { placeLabel, questPins, propFootprints, blocked } from '../src/quests/quest-places.js'
import { NEAR, stepHint } from '../src/quests/quests-view.js'
import { extras } from '../src/quests/ink-view.js'
import { fresh } from '../src/game/game.js'
import { text } from '../quests/text-slice.js'

test('Skip lands on the ask: trailing History lines become a footnote', () => {
  const fact = Object.values(facts)[0][0]
  const { spoken, notes } = splitFacts(['Hello.', 'Yes?', 'Bring two lamps.', fact])
  assert.deepEqual(spoken, ['Hello.', 'Yes?', 'Bring two lamps.'])
  assert.deepEqual(notes, [fact])
  assert.equal(spoken.at(-1), 'Bring two lamps.', 'the last spoken line is the ask')
  assert.deepEqual(splitFacts(['Only a line.']).notes, [])
  assert.deepEqual(splitFacts([fact]).spoken, [fact], 'a lone fact is still shown')
})

test('Aquila’s household: Hilarus at the domus door, Rex and Aquila inside it', () => {
  assert.equal(aquilaHouse.sign, 'DOMVS')
  for (const id of ['rex', 'aquila']) assert.equal(shopAt(sites[id]), aquilaHouse, id + ' is inside the domus')
  // M2-W11: the house is turned to its street; the door is on its own +v face.
  const yaw = aquilaHouse.yaw || 0
  const door = { x: aquilaHouse.x + Math.sin(yaw) * (aquilaHouse.d / 2), z: aquilaHouse.z + Math.cos(yaw) * (aquilaHouse.d / 2) }
  assert.ok(distance(sites.hilarus, door) < 3, 'Hilarus stands at the door')
  assert.equal(shopAt(sites.hilarus), undefined, 'Hilarus stands outside')
  for (const id of ['hilarus', 'rex', 'aquila']) assert.ok(walkable(Math.round(sites[id].x), Math.round(sites[id].z)), id + ' stands on open ground')
  // The atrium needs a walk through the door: never opened from the street.
  assert.ok(distance(sites.hilarus, sites.rex) > NEAR)
  assert.ok(registry['morning-call'].steps.find((st) => st.id === 'atrium').walkIn)
  assert.ok(route(sites.hilarus, sites.rex).length > 0, 'a route through the door')
})

test('location labels: a quest place’s own name, else nothing (the district stays)', () => {
  assert.equal(placeLabel(sites.rex), 'Domus of Q. Fabius Aquila · Porta Fontinalis')
  const door = placeLabel(sites.hilarus)
  known('place-labels', door === 'Domus of Q. Fabius Aquila · Porta Fontinalis' ? [] : ['Hilarus: ' + door])
  assert.equal(placeLabel(sites.septimus), 'Porta Fontinalis')
  assert.equal(placeLabel(sites.murrius), 'Insula of Murrius · Subura')
  assert.equal(placeLabel(places.auguraculum), places.auguraculum.name)
  assert.equal(placeLabel(places.puticuli), places.puticuli.name)
  assert.equal(placeLabel({ x: 0, z: 0 }), null)
})

test('map pins: every new place of the slice in the Quests filter; mood extras are not pinned', () => {
  const ids = questPins.map((p) => p.id.slice(3))
  for (const id of ['aquila-house', 'aquila-saturn', 'murrius', 'mettius', 'septimus', 'auguraculum', 'coops', 'fuller-house', 'pits-shrine', 'puticuli'])
    assert.ok(ids.includes(id), id + ' pinned')
  for (const p of questPins) {
    assert.equal(p.type, 'quest')
    assert.ok(Number.isFinite(p.x) && Number.isFinite(p.z) && p.name && p.sub)
    for (const id of Object.keys(extras)) assert.ok(!p.sites?.includes(id), 'no pin for the extra ' + id)
  }
})

test('failure lines: lost mini-games speak W3’s lines, not a generic one', () => {
  const lose = (q, id) => registry[q].steps.find((st) => st.id === id).lose
  assert.deepEqual(lose('morning-call', 'sort')[0][1], text.morningCall.steps.sortLose[0][1])
  assert.deepEqual(lose('open-door', 'count')[0][1], text.openDoor.steps.countWrong[0][1])
  assert.equal(lose('morning-call', 'copy'), text.morningCall.steps.copyCold)
  assert.equal(lose('beans', 'rite'), text.beans.steps.riteBarks.miss)
  for (const q of Object.values(registry)) for (const st of q.steps) if (st.type === 'minigame') assert.ok(st.lose, q.id + ' ' + st.id + ' has a failure line')
})

test('the slice chains: each quest’s end makes the next one the next best; Nine Black Beans (a recollection) is never next', () => {
  const s = fresh()
  s.calendar = 5
  const chain = ['prologue', 'morning-call', 'birds', 'seven-copies', 'rubicon', 'warnings', 'open-door', 'beans']
  for (let i = 0; i < chain.length; i++) {
    const id = chain[i]
    // M2-W10: after the slice the suggestions run on by story date into M2 (The Muster Line, 16 Jan);
    // the May recollection waits in the Journal.
    if (id === 'beans') assert.equal(Q.nextBest(s)?.id, 'muster', 'next best after open-door')
    else assert.equal(Q.nextBest(s)?.id, id, 'next best after ' + (chain[i - 1] || 'the start'))
    assert.ok(Q.start(s, id) || Q.started(s, id), id + ' starts: ' + Q.missing(s, registry[id]).map((m) => m.text))
    for (let guard = 0; guard < 40 && !Q.done(s, id); guard++) {
      const st = Q.current(s, id)
      assert.ok(stepHint(st), id + ' ' + st.id + ' gives the strip a next step')
      const r = Q.advance(s, id, st.type === 'choose' ? { choice: st.options.find((o) => !o.vow)?.id || st.options[0].id } : { status: 'won' })
      assert.ok(r.ok, id + ' step ' + st.id)
    }
  }
  assert.equal(registry.beans.steps[0].type, 'card')
  assert.match(registry.beans.steps[0].text, /out of order/)
})

test('the Hearth props block walking; their places stay open and reachable', () => {
  for (const k of ['tent', 'coops', 'stall', 'fuller', 'shrine']) {
    assert.ok(propFootprints[k], k)
    const [x, z] = propFootprints[k]
    assert.equal(walkable(Math.round(x), Math.round(z)), false, k + ' blocks its centre')
    assert.ok(blocked[k].length >= 1)
  }
  for (const id of ['auguraculum', 'coops', 'fuller-house', 'pits-shrine', 'puticuli', 'esquiline-gate', 'treasury-steps']) {
    const q = places[id]
    assert.ok(walkable(Math.round(q.x), Math.round(q.z)), id + ' is open')
  }
  assert.ok(route(places.auguraculum, places.coops).length > 0)
  assert.ok(route(places['esquiline-gate'], places['pits-shrine']).length > 0)
})
