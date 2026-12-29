import test from 'node:test'
import assert from 'node:assert/strict'
import { Group } from 'three'
import { saveFile } from '../src/map/mapsave.js'
import { fresh as newSave, restore } from '../src/game/game.js'
import { nearest, walkable } from '../src/city/world.js'
import { regionOf } from '../src/map/regions.js'
import { runtime } from '../stories/runtime.js'
import { on, street } from '../stories/switch.js'
import { playable } from '../stories/old.js'
import { registerStories, begin, act, current } from '../stories/engine.js'

// Every story that is played in the real city (stories/switch.js street): from start to finish with every answer, and on from every
// old step. STORY=feud node --test tests/street-stories.test.js plays one of them. (A Dead Man's Post has its own tests as well.)
const ids = Object.keys(street).filter(id => street[id] && id !== 'post' && (!process.env.STORY || process.env.STORY.split(',').includes(id)))
const only = Object.fromEntries(Object.keys(on).map(k => [k, ids.includes(k)]))
const stories = ids.length ? registerStories(await playable(only)) : []
const source = { key: 'tab', raw: null }
const reload = s => restore(JSON.stringify(saveFile(s)))

function start(id) {
  const s = newSave()
  delete s.intro
  assert.ok(begin(s, id, source), id + ' begins')
  s.receipts.stories.slots[id].data.followed = true
  return s
}
const at = (s, id) => current(s, id)?.at

async function play(spec, s, { pick = 0, win = true, stop = Infinity } = {}) {
  const id = spec.id, root = new Group(), p = { x: s.x ?? spec.street.start.x, z: s.z ?? spec.street.start.z }
  const notes = [], said = [], goals = new Set(), ended = []
  let ask = null, asked = null, beaten = null, fights = 0, runs, over = null, cast = null
  const met = [], stayed = []
  const world = { rootAt: () => root, faces: 0, renderer: { domElement: { clientWidth: 390 } }, screen: () => [0, 0, 2], storyCast(q) { cast = q }, get region() { return regionOf(p) ?? null } }
  const host = {
    s, p, hud() {}, save() {}, close() {}, stop() {}, sound() {}, display() {}, btn: () => '', actions: () => '', inHand() {},
    notify: t => notes.push(t), source: () => source,
    finale: (q, paid, words) => { assert.ok(words, q.id + ': closing words'); ended.push(paid) },
    travel(to) { const was = regionOf(p); p.x = to.x; p.z = to.z; if (runs && regionOf(p) !== was) { runs.depart(); runs.arrive() } to.arrival?.() },
    speech(rows, { buttons, done }) {
      // (Whoever has a line and stands there is known to the lens, also with the last words, when no step is on any more: room-shot.js. Not Flavia of the feud: in the Forum she is the city's own.)
      for (const [who] of rows) { const q = cast?.(who.split(' · ')[0]); const own = Object.values(spec.street.people).filter(a => a.name === who); if (q && own.length && own.every(a => !a.city)) assert.ok(cast.all.length, id + ': nobody is there while ' + who + ' speaks') }
      for (const [who, text] of rows) assert.ok(who && text, id + ': an empty line'); said.push(...rows); asked = buttons; ask = done; runs.asks(done) },
    work({ done }) { done() },
    startArena(def, o) {
      const beat = runs.beat ?? spec.street.beats.find(b => b.steps.includes(current(s, id)?.id))
      if (beat?.meet) for (const [i, k] of (beat.foes || [beat.who]).entries()) { // (they have walked to where they fight)
        const to = spec.street.people[k].stays(at(s, id), s.quests['st-' + id].flags || {})
        met.push(Math.hypot(o.spots[i].x - to.x, o.spots[i].z - to.z))
      }
      fights++; const won = win || fights % 2 === 0
      beaten = won && !beat.aloud ? (beat.foes || [beat.who]).map(k => spec.street.people[k].name) : null
      queueMicrotask(() => o.onEnd(won ? 'won' : 'lost', {}, { foes: def.foes.map((_, i) => ({ x: p.x + 1 + i, z: p.z, yaw: 0, hp: 0 })), stats: { taken: 1 }, phase: 0, status: won ? 'won' : 'lost' })); return () => {} },
    // A real game of the city's: a beat's play(ctx, done) gets here through ctx.trial, and the test wins it.
    trial: true, view: world,
  }
  runs = runtime(host, stories, only)
  if (!runs.goal) assert.ok(runs.start(id, true), id + ' starts')
  let turns = 0
  while (current(s, id) && at(s, id) < stop) {
    assert.ok(turns++ < 200, id + ' stuck at ' + current(s, id)?.id + ' · ' + notes.at(-1))
    for (let i = 0; i < 4; i++) runs.people(.05)
    assert.equal(runs.filming, false)
    assert.ok(runs.goal && Number.isFinite(runs.goal.x) && Number.isFinite(runs.goal.z), id + ': a place to go at ' + current(s, id).id)
    assert.ok(runs.line[1], id + ': words for ' + current(s, id).id)
    goals.add(runs.line[1])
    runs.advance()
    await new Promise(r => setTimeout(r))
    // (Whoever has lost a fight and still says something says it where he is: he doesn't walk out of the picture.)
    for (const name of beaten || []) if (ask && said.slice(-4).some(r => r[0] === name) && cast?.(name)) {
      const was = cast(name)
      for (let i = 0; i < 40; i++) runs.people(.05)
      const now = cast(name)
      assert.ok(now && Math.hypot(now.x - was.x, now.z - was.z) < .3, id + ': ' + name + ' stays while he speaks')
      stayed.push(name)
    }
    beaten = null
    for (let n = 0; ask && n < 6; n++) {
      const key = asked[Math.min(pick, asked.length - 1)][1]
      ask = null
      runs.choice(key)
      await new Promise(r => setTimeout(r))
    }
  }
  assert.ok(met.every(d => d < 1.1), id + ': they fight where they walked to, not ' + met.map(d => d.toFixed(1)) + ' m off')
  if (goals.has('Clear the road for the rider')) assert.ok(stayed.includes('Bassus'), 'Bassus has his last word')
  if (process.env.MET) console.log('# met', met.map(d => d.toFixed(1)).join())
  return { s, runs, notes, said, goals, fights, ended, p }
}

for (const spec of stories) {
  const { id, street: script } = spec
  test(id + ': from start to finish with every answer', async () => {
    const most = Math.max(2, ...spec.actions.map(a => a.options?.length || 0))
    for (let pick = 0; pick < most; pick++) {
      const { s, goals, ended, runs } = await play(spec, start(id), { pick })
      assert.ok(s.quests['st-' + id].done)
      assert.equal(ended.length, 1, 'the page of the finished quest')
      console.log('#', id, 'answer', pick, '·', goals.size, 'things to do ·', ended[0].gold, 'denarii', JSON.stringify(ended[0].xp))
      runs.dispose()
    }
  })
  test(id + ': every old step carries on, and paid things stay paid', async () => {
    for (const a of spec.actions) for (const pick of [0, 1]) {
      const { s, runs } = await play(spec, start(id), { pick, stop: a.at })
      runs.dispose()
      if (at(s, id) !== a.at) continue // (in the middle of a beat: the next test puts a save there)
      const back = reload(s), paid = { ...back.receipts.stories.paid }, go = await play(spec, back, { pick })
      assert.ok(go.s.quests['st-' + id].done, 'from ' + a.id)
      for (const k of Object.keys(paid)) assert.equal(go.s.receipts.stories.paid[k], 1)
      go.runs.dispose()
    }
  })
  test(id + ': a save in the middle of a beat carries on', async () => {
    for (const beat of script.beats) for (const step of beat.steps.slice(1)) {
      const { s, runs } = await play(spec, start(id), { stop: spec.actions.find(a => a.id === beat.steps[0]).at })
      runs.dispose()
      const slot = s.receipts.stories.slots[id], quest = s.quests['st-' + id]
      quest.at = spec.actions.find(a => a.id === step).at // (as the old stage left it: that step reached)
      slot.token++
      const go = await play(spec, reload(s))
      assert.ok(go.s.quests['st-' + id].done, 'from ' + step)
      go.runs.dispose()
    }
  })
  test(id + ': a lost fight can be fought again', async () => {
    if (!script.beats.some(b => b.fight)) return
    const { s, runs } = await play(spec, start(id), { win: false })
    assert.ok(s.quests['st-' + id].done)
    runs.dispose()
  })
  test(id + ': every step has one beat, everybody stands on open ground, and what he carries is known', async () => {
    const steps = script.beats.flatMap(b => b.steps)
    assert.deepEqual([...steps].sort(), spec.actions.map(a => a.id).sort())
    assert.deepEqual(steps, spec.actions.map(a => a.id), 'in the order of the story')
    const open = (q, what) => assert.ok(walkable(Math.round(q.x), Math.round(q.z)), id + ' ' + what + ' stands in something: ' + JSON.stringify(q) + ' nearest ' + JSON.stringify((({ x, z }) => ({ x, z }))(nearest(q))))
    open(script.start, 'start')
    for (const a of spec.actions) for (const [key, q] of Object.entries(script.people)) {
      if (q.city) continue
      for (const flags of [{}, ...spec.actions.filter(b => b.options).flatMap(b => b.options.map(o => ({ [b.id]: o.id ?? o })))]) {
        const spot = typeof q.stays === 'function' ? q.stays(a.at, flags) : q.stays
        if (spot && typeof spot === 'object') open(spot, key)
      }
    }
    for (const [key, q] of Object.entries(script.things || {})) open(q.at, key)
    const { icon } = await import('../src/ui/icons.js')
    for (const [key, q] of Object.entries(script.items || {})) {
      assert.ok(q.name && q.about && !icon(q.icon).includes('undefined'), 'item ' + key)
      for (const n of [q.from, q.until]) assert.ok(n === undefined || spec.actions.some(a => a.at === n), 'item ' + key + ' at ' + n)
    }
    for (const b of script.beats) {
      assert.ok(b.goal && (b.who ? script.people[b.who] : script.things[b.thing] || b.first), 'beat ' + b.steps)
      for (const k of [b.item].flat()) assert.ok(k === undefined || script.items[k], 'item of ' + b.steps)
    }
    assert.ok(script.end, 'closing words')
  })
}
if (!stories.length) test('no other story is played in the street yet', () => {})
