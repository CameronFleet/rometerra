// Today's map writes and reads saves exactly as it did, and carries a bigger map's places along unread (mapsave.js).
import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, restore, saveKey } from '../game.js'
import { saveFile, openFile } from '../mapsave.js'
import { packSave } from '../regions.js'
import { savable } from '../savespot.js'
import { MAP, SCALE, city, spots, settle } from '../extent.js'
test('at scale 1 nothing changes', () => {
  assert.deepEqual([MAP.version, SCALE, city(-87.1), saveKey], [1, 1, -87.1, 'via-sacra-1'])
  const list = [[1, 2, 3]],
    o = { x: 1.5, z: 2 }
  assert.equal(spots(list), list)
  assert.deepEqual(settle(o), { x: 1.5, z: 2 })
  const s = { ...fresh(), x: 0, z: 3 }
  assert.deepEqual(saveFile(s), savable(packSave(s)))
  assert.equal(openFile(s), s)
  const citymap = { v: 2, x: 12, z: 6, was: [0, 3] }
  const got = restore(JSON.stringify({ ...s, citymap }), null)
  assert.deepEqual([got.x, got.z, saveFile(got).citymap], [0, 3, citymap])
})
