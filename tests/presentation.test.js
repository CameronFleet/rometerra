// M1 fix round (F4, presentation): speaker roles, the narrator, the short purse, gear-level
// wording, and the dusk/night looks (set and restored; which beats ask for them).
// The header at 375 px, the interior two-shot and toasts vs the joystick are checked in
// the browser by tests/m1-present.js.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { speakerOf, purse, roles, narrator } from '../src/ui/presentation.js'
import { cast } from '../quests/text-slice.js'
import { lighting, lightFor, presets } from '../src/graphics/lighting.js'
import { regional } from '../src/graphics/look.js'
import { quests } from '../quests/index.js'
import { tierNote } from '../src/player/gear.js'
import { fresh } from '../src/game/game.js'
import { xpFor } from '../src/player/xp.js'

test('every named speaker shows a role; Ancharius, Corax and Cursor among them', () => {
  assert.deepEqual(speakerOf('Spurius Ancharius'), { name: 'Spurius Ancharius', role: 'keeper of the sacred chickens', kind: 'person' })
  assert.equal(speakerOf('Ancharius').role, 'keeper of the sacred chickens')
  assert.equal(speakerOf('Corax').role, 'freedman of the consul Lentulus')
  assert.equal(speakerOf('Gnaeus Vibius Cursor').role, 'augur of the public college')
  assert.equal(speakerOf('Cursor').role, 'augur of the public college')
  assert.equal(speakerOf('Aquila').role, 'senior clerk of the treasury')
  assert.equal(speakerOf('Murrius').role, 'your landlord in the Subura')
  assert.equal(speakerOf('The carter').role, 'hires out carriages')
  assert.deepEqual(speakerOf('Pylades · porter'), { name: 'Pylades', role: 'porter', kind: 'person' })
  for (const [k, c] of Object.entries(cast)) {
    if (k === 'narrator') continue
    assert.ok(roles[k], k + ' has a role')
    assert.ok(speakerOf(c.name).role, c.name + ' resolves to a role')
  }
})
test('the narrator is one voice, "Lucius, later", whatever a scene calls it; Lucius keeps his own', () => {
  for (const n of ['Commentarii', 'Lucius, later', 'narrator']) {
    const sp = speakerOf(n)
    assert.equal(sp.kind, 'narrator')
    assert.equal(sp.name, narrator)
  }
  assert.equal(speakerOf('Lucius').kind, 'lucius')
  assert.equal(speakerOf('History').kind, 'history')
  assert.equal(speakerOf('Corax').kind, 'person')
})
test('the purse label stays short for a veteran (no wrap at 375 px)', () => {
  const n = (d, a = 0) => d * 16 + a
  assert.equal(purse(n(12)).text, '12 denarii')
  assert.equal(purse(n(24, 3)).text, '24 d 3 as')
  assert.equal(purse(n(250, 9)).text, '250 d')
  assert.equal(purse(n(1800, 15)).text, '1,800 d')
  assert.equal(purse(n(1800, 15)).title, '1800 denarii · 15 asses')
  assert.equal(purse(n(23456)).text, '23k d')
  for (const v of [0, n(9, 15), n(99, 15), n(999, 15), n(9999, 15), n(123456, 15)]) assert.ok(purse(v).text.length <= 10, purse(v).text)
})
test('gear levels read as a recommendation, never a block (spec §8.2)', () => {
  const s = fresh()
  assert.equal(tierNote('parma', s), 'Tier 2 · suits Brawling 10 · you can wear it now')
  s.xp.Brawling = xpFor(10)
  assert.equal(tierNote('parma', s), 'Tier 2 · suits Brawling 10 · your level')
})
const rig = () => {
  const scene = new T.Scene()
  scene.background = new T.Color(0xafd8df)
  scene.fog = new T.Fog(0xf6d8ba, 28, 65)
  return { scene, sun: new T.DirectionalLight(0xffedce, 2.47), hemi: new T.HemisphereLight(0xe1ebff, 0xffccd6, 1.58) }
}
test('dusk and night change only colours and intensities, and the day look comes back', () => {
  const r = rig()
  const lights = lighting(r)
  const day = { sky: r.scene.background.getHex(), fog: r.scene.fog.color.getHex(), sun: r.sun.intensity, hemi: r.hemi.intensity }
  assert.equal(lights.set('night'), true)
  lights.tick(0.3)
  assert.ok(r.sun.intensity < day.sun && r.sun.intensity > presets.night.sunI, 'fades')
  lights.tick(5)
  assert.equal(lights.current, 'night')
  assert.equal(r.scene.background.getHex(), presets.night.sky)
  assert.equal(r.scene.fog.color.getHex(), presets.night.fog)
  assert.equal(r.sun.intensity, presets.night.sunI)
  assert.equal(r.hemi.intensity, presets.night.hemiI)
  assert.equal(r.sun.castShadow, false, 'no new shadows')
  assert.equal(lights.set('night'), false, 'no restart when unchanged')
  lights.set('dusk')
  lights.tick(5)
  assert.equal(r.scene.background.getHex(), presets.dusk.sky)
  lights.set('day')
  lights.tick(5)
  assert.deepEqual({ sky: r.scene.background.getHex(), fog: r.scene.fog.color.getHex(), sun: r.sun.intensity, hemi: r.hemi.intensity }, day)
  lights.set('bogus')
  assert.equal(lights.current, 'day')
})
test('the night beats ask for their look: the gate at last light, the treasury, the midnight rite', () => {
  const step = (q, id) => quests[q].steps.find((s) => s.id === id)
  assert.equal(lightFor(quests['seven-copies'], step('seven-copies', 'gate')), 'dusk')
  assert.equal(lightFor(quests['seven-copies'], step('seven-copies', 'tribunes')), 'dusk')
  assert.equal(lightFor(quests['seven-copies'], step('seven-copies', 'brief')), 'day')
  for (const s of quests['open-door'].steps) assert.equal(lightFor(quests['open-door'], s), 'night', 'open-door ' + s.id)
  assert.equal(lightFor(quests.beans, step('beans', 'ask')), 'dusk')
  for (const id of ['instruct', 'rite', 'lamps', 'lemures']) assert.equal(lightFor(quests.beans, step('beans', id)), 'night', 'beans ' + id)
  assert.equal(lightFor(quests['morning-call'], step('morning-call', 'atrium')), 'day')
  assert.equal(lightFor(null, null), 'day')
})

test('a region keeps its own looks, at once and through dusk and night, and Rome gets hers back', () => {
  const r = rig()
  const lights = lighting(r)
  const home = r.sun.intensity
  lights.place(regional)
  assert.equal(r.scene.background.getHex(), regional.day.sky)
  assert.equal(r.sun.intensity, regional.day.sunI)
  lights.set('dusk')
  lights.tick(5)
  assert.equal(r.scene.fog.color.getHex(), regional.dusk.fog)
  lights.place(null) // home while the quest still wants dusk
  assert.equal(r.scene.fog.color.getHex(), presets.dusk.fog)
  lights.set('day')
  lights.tick(5)
  assert.equal(r.sun.intensity, home)
})
