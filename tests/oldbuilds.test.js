// M3: a save made in Ostia, taken through each build that has been live, and back. The old builds are the real ones,
// out of git. 8dad558 matters most: it already has a bare Ostia with no way home, and must not open there.
import test from 'node:test'
import assert from 'node:assert/strict'
import { smaller } from './old-map.js'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { fresh, restore, provision } from '../src/game/game.js'
import { packRegions } from '../src/map/regions.js'
import { savable } from '../src/player/savespot.js'
import { markRide } from '../src/ostia/barge.js'
import { PLACES } from '../src/ostia/ostia.js'
const root = new URL('..', import.meta.url).pathname,
  made = []
test.after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })))
async function build(commit) {
  const dir = mkdtempSync(join(tmpdir(), 'rome-old-'))
  made.push(dir)
  execFileSync('sh', ['-c', 'git archive ' + commit + ' -- "*.js" package.json | tar -x -C "$0"', dir], { cwd: root })
  const get = (f) => import(pathToFileURL(join(dir, f)))
  const { restore, replaceSave, fresh } = await get('game.js'),
    { savable } = commit === 'f629f9c' ? { savable: (s) => s } : await get('savespot.js'),
    { packSave } = commit === '8dad558' ? await get('regions.js') : { packSave: (s) => s }
  // As its main.js saves: into storage or a file.
  return { restore, replaceSave, fresh, write: (s) => JSON.stringify(savable(packSave(s))) }
}
function inOstia() {
  const s = { ...fresh(), gold: 40, serial: 9, played: 50, x: PLACES.market.x, z: PLACES.market.z }
  markRide(s, 'down')
  provision(s, 'copper')
  s.bank.tin = 2
  s.ground = [{ id: 1, k: 'bread', n: 1, x: 0, z: 3, at: 1 }, { id: 2, k: 'coin', n: 5, x: s.x + 1, z: s.z, at: 2 }]
  return s
}
for (const commit of ['f629f9c', '069587c', '8dad558'])
  // (packed as those builds did it, without mapsave.js: what the bigger map writes for them is asked by mapsave.test.js)
  test('a save from Ostia goes through ' + commit + ' and back', smaller, async () => {
    const old = await build(commit)
    const s = inOstia(),
      file = JSON.stringify(savable(packRegions(s)))
    // It opens at the quay in Rome, with everything he carries.
    const o = old.restore(file, null)
    assert.ok(o)
    assert.deepEqual([o.x, o.z, o.gold, o.bag.copper, o.bank.tin, o.ground.length], [-150, 90, s.gold, 1, 2, 1])
    // Saved there without a step taken: back where he was, with what lay about him.
    const same = restore(old.write(o), null)
    assert.deepEqual([same.x, same.z, same.ground.length, same.flags['barge-down']], [s.x, s.z, 2, true])
    // He walks on there: he stays in Rome, and only what he dropped in Ostia waits there.
    Object.assign(o, { x: 0, z: 3, gold: 90, played: 60 })
    const on = restore(old.write(o), null)
    assert.deepEqual([on.x, on.z, on.gold, on.ground.length], [0, 3, 90, 2])
    // The same file read in by "Restore from file" there. That keeps only the keys it knows, so his place in Ostia and
    // what lay on the ground there are lost: he is at the quay, with all he carries.
    const live = old.fresh()
    old.replaceSave(live, old.restore(file, null))
    const read = restore(old.write(live), null)
    assert.deepEqual([read.x, read.z, read.gold, read.bag.copper, read.bank.tin, read.ground.length], [-150, 90, s.gold, 1, 2, 1])
    // A save of that build, played on and kept in a file there, comes in here.
    const next = fresh()
    next.gold = 12
    assert.equal(restore(old.write(old.restore(JSON.stringify(savable(packRegions(next))), null)), null).gold, 12)
  })
