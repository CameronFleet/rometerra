import { test } from 'node:test'
import assert from 'node:assert/strict'
import { stage } from '../stories/parts/stage.js'
import { check } from '../stories/parts/check.mjs'
import { story } from './fixtures/stories/parts/story.js'
import { recommended } from './fixtures/stories/parts/bout.js'

for (const [width,height] of [[390,844],[844,390],[1280,800]]) test('map to door, Leave, reload, defeat, retry and Journal replay at '+width, async () => {
  globalThis.innerWidth = width
  globalThis.innerHeight = height
  const result = await check(story,recommended())
  assert.ok(result.left && result.reloaded && result.lost && result.retried)
  assert.ok(result.retryPhase>0)
  assert.equal(result.earned,80)
  assert.deepEqual(result.paid,{'potter:pots':1})
  assert.equal(result.pictures.length,story.actions.length*2)
  assert.equal(result.memory.length,result.pictures.length)
  assert.ok(result.taps>10)
})

test('stage on a private save can Leave on the road and resume the same find', async () => {
  const trial = await stage(story,recommended())
  try {
    const walk = async () => {
      for (let n=0; n<2000 && trial.walking; n++) trial.step(.1)
      trial.talk()
      await trial.city.ready
      trial.step(.1)
      trial.draw(.1)
    }
    trial.start()
    await walk()
    for (const key of ['left','right']) {
      const { x,y } = trial.world.targets[key]
      trial.city.press(x,y)(x,y,false,.1)
      await trial.city.ready
    }
    trial.city.advance()
    const slot = () => trial.s.receipts.stories.slots.potter
    for (let n=0; n<500 && !slot().data.found; n++) trial.step(.1)
    assert.equal(slot().data.found,1)
    trial.stop()
    trial.city.pause()
    trial.reload()
    trial.start()
    await walk()
    assert.equal(trial.action.id,'carry')
    assert.equal(slot().data.found,1)
  } finally {
    trial.dispose()
    assert.equal(trial.view.rootAt().children.length,0)
  }
})
