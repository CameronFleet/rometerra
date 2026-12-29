// Today's map writes and reads saves exactly as it did, and carries a bigger map's places along unread (mapsave.js).
import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, restore, saveKey } from '../src/game/game.js'
import { LIVE } from '../src/map/extent.js'
import { saveFile, openFile } from '../src/map/mapsave.js'
import { packRegions } from '../src/map/regions.js'
import { savable } from '../src/player/savespot.js'
import { MAP, SCALE, city, spots, settle } from '../src/map/extent.js'
// (On the bigger map the scale is 1.25 and the saves have a key of their own: tests/mapsave.test.js and its neighbours ask what holds there.)
test('at scale 1 nothing changes', { skip: MAP.version !== 1 && 'is about the smaller map itself, whose scale is 1' }, () => {
  assert.deepEqual([MAP.version, SCALE, city(-87.1), saveKey], [1, 1, -87.1, LIVE === 1 ? 'via-sacra-1' : 'via-sacra-1:trial-map1'])
  const list = [[1, 2, 3]],
    o = { x: 1.5, z: 2 }
  assert.equal(spots(list), list)
  assert.deepEqual(settle(o), { x: 1.5, z: 2 })
  const s = { ...fresh(), x: 0, z: 3 }
  assert.deepEqual(saveFile(s), savable(packRegions(s)))
  assert.equal(openFile(s), s)
  const maps = { rome2: { at: [12, 6, 0, 3] } }
  const got = restore(JSON.stringify({ ...s, maps }), null)
  assert.deepEqual([got.x, got.z, saveFile(got).maps], [0, 3, maps])
})
