// The multiplayer server has a copy of the bigger city's opponents, Cacus's pit and the city's edge. This fails when the game
// has moved one of them and the copy wasn't made again.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('..', import.meta.url))
const read = (f) => readFileSync(root + f, 'utf8')

test('the server’s copy of the bigger city’s opponents is this game’s', () => {
  const now = execFileSync(process.execPath, ['tools/export-map.js'], { cwd: root, encoding: 'utf8', env: { ...process.env, ROME_MAP: '2' } })
  const key = (m) => new Map(JSON.parse(m).turf.map((r) => [r[0], JSON.stringify(r)]))
  const a = key(read('tools/rome-mp2/map2.json')), b = key(now)
  const moved = [...new Set([...a.keys(), ...b.keys()])].filter((k) => a.get(k) !== b.get(k)).map((k) => (a.get(k) || 'none') + ' is now ' + (b.get(k) || 'gone'))
  const how = 'ROME_MAP=2 node tools/export-map.js > tools/rome-mp2/map2.json, and the same file to server/rome-mp/map2.json in the server’s folder, sent with this game'
  assert.deepEqual(moved, [], how)
  assert.equal(now, read('tools/rome-mp2/map2.json'), how)
})
