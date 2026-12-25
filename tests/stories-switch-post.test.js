// Point POST_ON and POST_OFF at the two b/<build> folders of the same release.
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const { POST_ON, POST_OFF } = process.env
async function build(dir, enabled) {
  const file = path => pathToFileURL(resolve(dir, path)), load = path => import(file(path))
  const { on } = await load('stories/switch.js')
  assert.equal(on.post, enabled)
  for (const name of ['story', 'world']) assert.equal(existsSync(file('stories/post/' + name + '.js')), enabled)
  assert.ok(existsSync(file('stories/post/wages.js')))
  const [game, { saveFile }, bridge, engine, tutorial, quests] = await Promise.all(['game.js', 'mapsave.js', 'stories/old.js', 'stories/engine.js', 'tutorial.js', 'quests.js'].map(load))
  engine.registerStories(await bridge.playable(on))
  return { ...game, bridge, engine, tutorial, quests, write: s => JSON.stringify(saveFile(s)),
    async read(raw) {
      const s = game.restore(raw, null)
      assert.ok(s)
      await bridge.prepare(s)
      return s
    } }
}
const parma = s => s.kit.stored?.filter(k => k === 'parma').length + Object.values(s.kit).filter(k => k === 'parma').length || 0

test('packaged opening on → off → on: brand-new, unfinished, finished and old saves', { skip: !POST_ON && !POST_OFF }, async () => {
  const on = await build(POST_ON, true), off = await build(POST_OFF, false)
  const { act, begin, current, follow, skip } = on.engine, id = 'post'
  const token = s => s.receipts.stories.slots[id].token
  const step = (s, pick = 0) => {
    const a = current(s, id)
    const r = act(s, id, a.id, token(s), { worked: true, ...(a.options && { choice: a.options[pick] }), ...(a.type === 'fight' && { status: 'won', result: 'won', phase: 1, dodged: true }) })
    assert.ok(r.ok, a.id + ' ' + JSON.stringify(r))
  }
  const play = (s, pick) => { if (!s.quests['st-post']?.done) { follow(s, id); while (current(s, id)) step(s, pick) } }
  // The first day as the old game plays it.
  const lessons = (s, n = 99) => { while (n-- > 0 && off.tutorial.lessonFor(s)) assert.ok(off.tutorial.advanceLesson(s, off.tutorial.lessonFor(s)[0])) }
  const letter = s => {
    for (let i = 0; !s.quests.prologue?.done; i++) {
      assert.ok(i < 30, 'stuck in the old letter at ' + JSON.stringify(s.quests.prologue))
      const a = off.quests.current(s, 'prologue'), choice = a?.options?.[0]?.id
      assert.ok(off.quests.advance(s, 'prologue', { choice }).ok, a?.id)
    }
  }
  const once = (s, base, why, open = true) => {
    assert.equal(s.gold, base.gold + 10, 'gold: ' + why)
    const wage = s.xp.Streetwise - (base.xp.Streetwise || 0)
    assert.ok(wage === 150 || wage === 154, 'Streetwise ' + wage + ': ' + why)
    assert.ok(parma(s) <= 1, 'shields: ' + why)
    assert.ok(!off.tutorial.lessonFor(s), 'still in the lessons: ' + why)
    // (the old day opens Rome later, errand by errand)
    if (open) assert.ok(s.unlocks.includes('barge') && s.unlocks.includes('grain'), 'Rome closed: ' + why)
  }
  const fresh = () => on.read(on.write(on.tutorial.newJourney()))
  const base = await fresh()
  let length = 0
  { const s = await fresh(); begin(s, id); follow(s, id); while (current(s, id)) { step(s); length++ } once(s, base, 'straight through') }
  assert.ok(length > 25)
  for (const pick of [0, 1]) for (let n = 0; n <= length; n++) {
    const s = await fresh()
    assert.ok(begin(s, id) && follow(s, id))
    for (let i = 0; i < n && current(s, id); i++) step(s, pick)
    const at = current(s, id)?.id
    // Switched off half way: nothing lost, and the old first day can be finished.
    const away = await off.read(off.write(await off.read(on.write(s))))
    assert.equal(away.gold, s.gold); assert.deepEqual(away.xp, s.xp); assert.deepEqual(away.bag, s.bag)
    // On again: the same step, then the end.
    const back = await on.read(off.write(away))
    if (at) assert.equal(current(back, id)?.id, at)
    play(back, pick)
    once(back, base, 'back on after ' + n)
    // Or the old day is finished while it is off, and then it comes back.
    lessons(away); letter(away)
    once(away, base, 'old end after ' + n, false)
    const again = await on.read(off.write(away))
    play(again, pick)
    once(again, base, 'both after ' + n)
    once(await off.read(on.write(again)), base, 'and home after ' + n)
  }
  // Skipped at once, or half way.
  for (const n of [0, 1, 5, 15]) {
    const s = await fresh()
    begin(s, id); follow(s, id)
    for (let i = 0; i < n; i++) step(s)
    assert.ok(skip(s, id, token(s)).ok)
    once(s, base, 'skipped after ' + n)
    once(await on.read(off.write(await off.read(on.write(s)))), base, 'skipped, off, on after ' + n)
  }
  // Saves from the old first day, at every lesson, then with the letter delivered.
  for (let n = 0; n <= 12; n++) {
    const s = await off.read(off.write(off.tutorial.newJourney()))
    lessons(s, n)
    if (n === 12) letter(s)
    const story = await on.read(off.write(s))
    if (!story.quests['st-post']?.done && !story.quests.prologue?.done) { begin(story, id); play(story) }
    once(story, base, 'old day, lesson ' + n, n < 12)
    once(await off.read(on.write(story)), base, 'old day, home, lesson ' + n, n < 12)
  }
})
