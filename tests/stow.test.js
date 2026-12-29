// M3: saves holding things the build before this one does not know. The old build here is the real one, f629f9c, taken
// out of git, so this checks what it does and not what we think it does.
import test from 'node:test'
import assert from 'node:assert/strict'
import { smaller } from './old-map.js'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { fresh, restore, replaceSave, items } from '../src/game/game.js'
import { equipment } from '../src/player/kit.js'
import { packRegions } from '../src/map/regions.js'
import { savable } from '../src/player/savespot.js'
import { shrines } from '../src/city/compita.js'
import { walkable } from '../src/city/world.js'
import { OLD, stow } from '../src/streaming/stow.js'
const dir = mkdtempSync(join(tmpdir(), 'rome-old-'))
execFileSync('sh', ['-c', 'git archive f629f9c -- "*.js" package.json | tar -x -C "$0"', dir], { cwd: new URL('..', import.meta.url).pathname })
const old = await import(pathToFileURL(join(dir, 'game.js')))
const oldKit = (await import(pathToFileURL(join(dir, 'kit.js')))).equipment
const oldJobs = (await import(pathToFileURL(join(dir, 'jobs.js')))).jobs
const oldWorld = await import(pathToFileURL(join(dir, 'world.js')))
test.after(() => rmSync(dir, { recursive: true, force: true }))
const json = (x) => JSON.parse(JSON.stringify(x))
// Things M3 might add, for the length of one test.
function withM3(fn) {
  items.modius = ['Modius', 3]
  equipment.noric = { name: 'Noric blade', slot: 'weapon', hit: 5 }
  try {
    return fn()
  } finally {
    delete items.modius
    delete equipment.noric
  }
}
function rich() {
  const s = { ...fresh(), gold: 77, serial: 9, played: 50, pin: 'modius' }
  s.bag = { bread: 2, modius: 3 }
  s.bank = { modius: 1, oil: 4 }
  s.kit = { ...s.kit, owned: ['linen', 'tunic', 'noric', 'noric'], stored: ['noric'], dents: ['noric'], weapon: 'noric' }
  s.kit.fallen = { 2: { coins: 3, rarity: 'Rare', item: 'noric' }, 3: { rest: 5 } }
  s.ground = [{ id: 1, k: 'bread', n: 1, x: 0, z: 3, at: 1 }, { id: 2, k: 'modius', n: 2, x: 0, z: 4, at: 2 }, { id: 3, k: 'modius', n: 1, x: 2350, z: 0, at: 3 }]
  return s
}
test('the lists are exactly what the old build knows', () => {
  const same = (set, keys) => assert.deepEqual([...set].sort(), keys.sort())
  same(OLD.item, Object.keys(old.items))
  same(OLD.upgrade, Object.keys(old.upgrades))
  same(OLD.kit, Object.keys(oldKit))
  same(OLD.job, Object.keys(oldJobs))
  same(OLD.voice, Object.keys(oldWorld.residents))
  same(OLD.ward, Object.keys(oldWorld.sites).filter((k) => oldWorld.sites[k].ward))
  assert.equal(OLD.rivals, oldWorld.turf.length)
})
test('one unknown item used to cost the old build the whole save', () => {
  assert.equal(old.restore(JSON.stringify({ ...fresh(), bag: { modius: 1 } }), null), null)
  assert.equal(old.restore(JSON.stringify({ ...fresh(), kit: { ...fresh().kit, owned: ['linen', 'tunic', 'noric'] } }), null), null)
})
test('the old build opens a save full of new things, plays on, and nothing is lost on the way back', smaller, () =>
  withM3(() => {
    const s = rich(),
      before = json(s)
    const file = JSON.stringify(savable(packRegions(s)))
    assert.deepEqual(json(s), before, 'the live save is not changed')
    const o = old.restore(file, null)
    assert.ok(o, 'the old build opens it')
    assert.deepEqual([o.gold, o.bag, o.bank, o.pin, o.kit.owned, o.kit.weapon, o.ground.length], [77, { bread: 2 }, { oil: 4 }, '', ['linen', 'tunic'], '', 1])
    assert.deepEqual(restore(file, null), s, 'straight back: as it was')
    // He plays there: sells the bread, finds a sling and wears it, picks up a coin.
    o.bag = { clay: 1 }
    o.kit.owned.push('sling')
    o.kit.weapon = 'sling'
    o.played += 60
    const back = restore(JSON.stringify(o), null)
    assert.deepEqual([back.bag, back.bank, back.pin], [{ clay: 1, modius: 3 }, { oil: 4, modius: 1 }, 'modius'])
    assert.deepEqual([back.kit.weapon, back.kit.owned.filter((k) => k === 'noric').length, back.kit.stored], ['sling', 2, ['noric']])
    assert.deepEqual(back.ground.map((q) => q.id), [1, 2, 3])
    assert.equal(back.later, undefined)
    // Saved, loaded and saved again: never doubled.
    assert.deepEqual(restore(JSON.stringify(packRegions(back)), null), back)
  }))
test('jobs, wards, voices, rivals and upgrades of a later build are put aside too', () => {
  const s = { ...fresh(), errand: 'bargeman', rests: { bargeman: 5, vendor: 3 }, survey: ['castor', 'ostiaquay'], heard: ['fuller', 'boatman'], gear: ['basket', 'oilskin'] }
  s.kit.fallen = { 40: { rest: 5 }, 1: { rest: 2 } }
  const packed = json(packRegions(s))
  const o = old.restore(JSON.stringify(packed), null)
  assert.deepEqual([o.errand, o.rests, o.survey, o.heard, o.gear, Object.keys(o.kit.fallen)], ['', { vendor: 3 }, ['castor'], ['fuller'], ['basket'], ['1']])
  // This build does not know them either: it keeps them aside, through its own saves and through a backup.
  const here = restore(JSON.stringify(packed), null)
  assert.deepEqual(here.later, packed.later)
  const live = fresh()
  replaceSave(live, here)
  assert.deepEqual(json(packRegions(live)).later, packed.later)
})
test('a save with nothing new in it is written as before, and a damaged side key costs nothing', () => {
  const s = { ...fresh(), bag: { bread: 1 } }
  assert.deepEqual(stow(s), s)
  assert.equal('later' in packRegions(s), false)
  for (const later of [null, 5, 'x', [], { bag: 7 }, { bag: { bread: -1, x: 'a' } }, { kit: { owned: [null, {}], worn: 'x', fallen: { 1: 4 } } }, { ground: [null, 3, { id: 1 }] }, { gear: 'x', survey: [4], pin: {} }, { kit: { stored: ['linen', 'linen'] } }]) {
    const got = restore(JSON.stringify({ ...s, gold: 31, later }), null)
    assert.equal(got?.gold, 31, JSON.stringify(later))
    assert.ok(packRegions(got))
  }
})
test('an unknown quest is kept by the old build, which plays on without it', () => {
  const s = { ...fresh(), quests: { 'long-queue': { at: 2 } }, focus: 'q:long-queue', unlocks: ['barge', 'ostia'] }
  const o = old.restore(JSON.stringify(packRegions(s)), null)
  assert.deepEqual([o.quests, o.unlocks], [s.quests, s.unlocks])
})
test('when the kit has no room for one thing more, the rest still comes back and that one waits', () =>
  withM3(() => {
    const s = rich()
    s.kit.dents = ['noric', 'noric']
    const o = old.restore(JSON.stringify(packRegions(s)), null)
    o.kit.dents = Array(11).fill('tunic')
    const back = restore(JSON.stringify(o), null)
    assert.equal(back.kit.dents.length, 12)
    assert.equal(back.kit.owned.filter((k) => k === 'noric').length, 2, 'both blades are back')
    assert.deepEqual(back.later, { kit: { dents: ['noric'] } })
    back.kit.dents = []
    assert.deepEqual(restore(JSON.stringify(packRegions(back)), null).kit.dents, ['noric'])
  }))
test('a dropped thing on ground since built over is moved, not lost', () =>
  withM3(() => {
    const s = rich(),
      file = packRegions(s)
    file.later.ground[0].x = 5000 // nowhere: refused
    assert.equal(restore(JSON.stringify(file), null).ground.some((q) => q.id === 2), false)
    const shut = shrines[0].cells[0]
    Object.assign(file.later.ground[0], { x: shut[0], z: shut[1] })
    file.later.ground[1].z = -230 // out in the sea off Ostia
    const back = restore(JSON.stringify(file), null)
    const [a, b] = [2, 3].map((id) => back.ground.find((q) => q.id === id))
    assert.ok(a && walkable(a.x, a.z) && b && walkable(b.x, b.z))
  }))
