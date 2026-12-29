import test from 'node:test'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { Vector3 } from 'three'
import { doorsSave } from './m2-doors-fixture.js'
import { restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { current, advance } from '../src/quests/quests.js'
import { quests } from '../quests/index.js'
import { counting } from '../stories/count.js'

const ids = 'card summons standoff hide keys threat breach inventory told silent count search found thief fight drain missed aquila history'.split(' ')
const raw = s => JSON.stringify(saveFile(s))
const journey = (id, hide = 'oil') => {
  const s = doorsSave({ focus: 'q:doors' })
  s.quests.doors = { at: ids.indexOf(id), flags: { hide } }
  return restore(raw(s), null)
}

test('the old Doors save positions and the fallback game are intact', () => {
  assert.deepEqual(quests.doors.steps.map(x => x.id), ids)
  for (const id of ids) assert.equal(current(journey(id), 'doors').id, id)
  const count = current(journey('count'), 'doors')
  assert.equal(count.game, 'inventory')
  assert.equal(count.inWorld, true)
  assert.deepEqual(count.xp, { Scribing: 1000 })
})

for (const [w, h, hide] of [[390, 844, 'oil'], [1280, 800, 'sacks']]) {
  test('mark, restore, report once and return to ' + hide + ' branch at ' + w, () => {
    let s = journey('count', hide), text, lost = false, scene
    const renderer = {
      domElement: { clientWidth: w, clientHeight: h },
      getContext: () => ({ isContextLost: () => lost }),
      render(root) { scene = root },
    }
    const enter = () => counting({ s, view: { renderer }, save() { text = raw(s) } })
    const before = s.xp.Scribing
    let game = enter()
    const tap = (x, row) => {
      const v = new Vector3(x, 6.35 - row, 0.42).project(game.world.camera)
      return game.world.tap(game.world.pick((v.x + 1)*w/2, (1 - v.y)*h/2))
    }
    assert.ok(tap(0, 0).ok)
    assert.ok(tap(0, 0).repeat)
    assert.equal(game.report(), false)
    for (let i = 0; i < 20; i++) {
      scene = null
      lost = true
      game.frame(0.1)
      assert.equal(scene, null)
      lost = false
      game.frame(0.1)
      const resources = new Set()
      scene.traverse(m => {
        if (m.geometry) resources.add(m.geometry)
        if (m.material) resources.add(m.material)
        if (m.isInstancedMesh) resources.add(m)
      })
      assert.ok(resources.size > 40)
      for (const r of resources) r.addEventListener('dispose', () => resources.delete(r))
      game.dispose()
      game.dispose()
      assert.equal(resources.size, 0)
      assert.equal(scene.children.length, 0)
      s = restore(text, null)
      game = enter()
      assert.equal(game.world.data.bars, 1)
    }
    for (const kind of ['bars', 'sacks']) {
      for (let row = 0; row < 5; row++) assert.ok(tap(0, row).ok)
      assert.ok(tap(-1.9, 4).wrong)
      assert.equal(tap(1.83, 4).short, kind === 'bars' ? 3 : 1)
      game.dispose()
      s = restore(text, null)
      game = enter()
    }
    assert.equal(s.xp.Scribing, before)
    assert.equal(game.report(), true)
    assert.equal(game.report(), false)
    assert.ok(advance(s, 'doors', { status: 'won' }).ok)
    s = restore(raw(s), null)
    assert.equal(s.xp.Scribing, before + 1000)
    assert.equal(current(s, 'doors').id, hide === 'oil' ? 'search' : 'found')
    assert.deepEqual(s.quests.doors.flags, { hide })
    assert.equal(s.receipts?.stories, undefined)
  })
}

const archive = process.env.OLD_GAME
test('every archived Doors position crosses both readers, including partial marks and a phase retry', { skip: !archive }, async () => {
  const load = path => import(pathToFileURL(resolve(archive, path)))
  const { quests: oldQuests } = await load('quests/index.js')
  const { doorsSave: oldSave } = await load('tests/m2-doors-fixture.js')
  const { saveFile: oldFile } = await load('mapsave.js')
  const { restore: oldRead } = await load('game.js')
  const steps = oldQuests.doors.steps
  assert.deepEqual(steps.map(step => step.id), ids)
  for (const [at, step] of steps.entries()) {
    const previous = oldSave({ focus: 'q:doors' })
    previous.quests.doors = { at, flags: { hide: 'sacks', film: 'seen' } }
    const s = restore(JSON.stringify(oldFile(previous)), null)
    assert.equal(current(s, 'doors').id, step.id)
    assert.deepEqual(s.quests.doors, previous.quests.doors)
    if (step.id === 'count') s.quests.doors.flags.rails = 31
    if (step.id === 'fight') s.quests.doors.flags.sparrow = 5
    const back = oldRead(raw(s), null)
    assert.deepEqual(back.quests.doors, s.quests.doors)
    assert.equal(steps[back.quests.doors.at].id, step.id)
    assert.deepEqual(restore(JSON.stringify(oldFile(back)), null), s)
  }
})
