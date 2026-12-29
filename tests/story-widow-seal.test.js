import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { story,places } from '../stories/widow/story.js'
import { at } from '../stories/widow/rules.js'
import { recommended } from './fixtures/stories/parts/bout.js'
import { rehearse } from '../stories/parts/rehearse.js'
import { begin,follow } from '../stories/engine.js'
import { level } from '../src/game/game.js'

globalThis.innerWidth = 390
globalThis.innerHeight = 844
const tapper = trial=>async name=>{
  trial.step(.1)
  await trial.city.ready
  trial.draw(.1)
  const p = trial.world.targets[name]
  assert.ok(p,name+' is not in the picture')
  const up = trial.city.press(p.x,p.y)
  assert.ok(up,name)
  up(p.x,p.y,false,.1)
  for (let i=0;i<4;i++) trial.step(.1)
}
test('hints, prices, turning back and coming back later',async()=>{
  const s = recommended()
  rehearse(story,s).dispose()
  assert.ok(begin(s,'widow'))
  s.quests['st-widow'].at = s.receipts.stories.slots.widow.check = at('seal')
  assert.ok(follow(s,'widow'))
  s.gold = 1
  Object.assign(s,{ x:places.river.x,z:places.river.z })
  const free = level(s.xp.Scribing), trial = rehearse(story,s)
  try {
    await trial.city.ready
    const tap = tapper(trial), board = ()=>trial.world.board
    await tap('spare')
    for (let i=0;i<30;i++) trial.step(.1)
    const slot = ()=>s.receipts.stories.slots.widow.data.seal
    assert.ok(slot())
    const first = slot().tiles
    await tap('p0')
    assert.notEqual(slot().tiles,first)
    await tap('back')
    assert.equal(slot().tiles,first)
    for (let i=0;i<free;i++) await tap('thumb')
    assert.equal(board().hints,free)
    await tap('thumb') // names the price first
    assert.equal(board().hints,free)
    assert.match(trial.city.line[1],/1 denarius/)
    await tap('thumb')
    assert.equal(board().hints,free+1)
    await tap('thumb')
    await tap('thumb')
    assert.equal(board().hints,free+1,'no silver, no hint')
    const kept = JSON.stringify(slot())
    trial.reload()
    await trial.city.ready
    trial.step(.1)
    assert.equal(JSON.stringify(slot()),kept)
    assert.equal(trial.world.board.hints,free+1)
    for (let n=0;n<300 && trial.action?.id==='seal' && !trial.city.filming;n++) await tap(trial.world.expected)
    for (let n=0;n<60 && trial.action?.id==='seal';n++) trial.step(.1)
    assert.equal(trial.action.id,'veil')
    assert.equal(s.gold,0,'one bought hint, one denarius')
    assert.equal(s.quests['st-widow'].flags.seal,true)
  } finally { trial.dispose() }
})
test('an auction finished long ago can be played from the start',async()=>{
  const s = recommended()
  s.quests.auction = { at:9,done:true }
  const trial = rehearse(story,s), before = [s.gold,s.xp.Streetwise,s.xp.Scribing,s.xp.Oratory]
  try {
    assert.ok(trial.city.replayStory('widow',-1))
    for (let n=0;n<9000 && s.receipts.storyReplay;n++) {
      trial.step(.1)
      await trial.city.ready
      const { city,world,action } = trial
      if (city.filming) continue
      if (!action) break
      if (!city.atGoal && !trial.walking || city.presentation==='retry') city.advance()
      if (trial.walking && !city.shot || !world || world.road) continue
      const p = world.game ? world.decision : world.targets?.[world.expected]
      if (!p || p.kind==='wait' || n%2) continue
      trial.draw(.1)
      city.press(p.x,p.y)?.(p.x,p.y,false,.1)
    }
    assert.ok(!s.receipts.storyReplay,'stuck at '+trial.action?.id)
    assert.ok(s.quests['st-widow'].done)
    assert.deepEqual([s.gold,s.xp.Streetwise,s.xp.Scribing,s.xp.Oratory],before)
  } finally { trial.dispose() }
})
