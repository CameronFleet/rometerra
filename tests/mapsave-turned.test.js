// The Forum turned (plan v3.4.2) under saves of the bigger city as it went live on 22 Dec 2026 (132e38c, plan v3.3.2): there, back,
// and there again, with that build itself (out of git) writing and reading.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
process.env.ROME_MAP = '2'
const { restore } = await import('../src/game/game.js')
const { saveFile, keepBefore } = await import('../src/map/mapsave.js')
const { walkable, nearest, route, landmarkLots } = await import('../src/city/world.js')
const { turned, turns, unturned } = await import('../src/city/city-turn.js')
const { toLocal } = await import('../src/city/streetplan.js')
const { greatAt } = await import('../src/landmarks/great.js')
const root = new URL('..', import.meta.url).pathname, dir = mkdtempSync(join(tmpdir(), 'rome-live2-'))
test.after(() => rmSync(dir, { recursive: true, force: true }))
execFileSync('sh', ['-c', 'git archive 132e38c -- "*.js" package.json | tar -x -C "$0"', dir], { cwd: root })
const older = (jobs) => JSON.parse(execFileSync(process.execPath, ['tests/older-build.js', dir], { cwd: root, input: JSON.stringify(jobs), encoding: 'utf8', maxBuffer: 1e9, timeout: 60e3, env: { ...process.env, ROME_MAP: '2' } }))
const open = (text) => restore(text, null), write = (s) => JSON.stringify(saveFile(s)), apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const moved = (p) => ['curia', 'aemilia', 'arch-severus'].includes(greatAt(p.x, p.z)?.id)
const parked = older([{ park: [-120, 110, -140, 90, 23] }, { park: [-1500, 1500, -1100, 1100, 9973] }]) // all over the Forum, and here and there in the city
const here = parked.map((q) => { const s = open(q.text); return { ...q, s, now: s && { x: s.x, z: s.z }, back: s && write(s) } })

test('every save of the live build opens, on free ground with a way on, where the turn has put that spot', () => {
  let inIt = 0, exact = 0
  const off = []
  for (const q of here) {
    assert.ok(q.s, `refused: ${q.x}, ${q.z}`)
    assert.equal(q.s.gold, 77)
    assert.ok(walkable(q.now.x, q.now.z), [q.x, q.z, q.now.x, q.now.z].join())
    assert.ok(route(q.now, { x: 0, z: 3 })?.length || apart(q.now, { x: 0, z: 3 }) < 2, `no way on from ${q.now.x}, ${q.now.z}`)
    const [x, z] = turned(q.x, q.z)
    if (!turns(q.x, q.z)) { if (walkable(q.x, q.z) && !moved(q)) assert.deepEqual(q.now, { x: q.x, z: q.z }); continue }
    inIt++
    if (walkable(Math.round(x), Math.round(z)) && !moved({ x: Math.round(x), z: Math.round(z) })) { assert.ok(apart(q.now, { x, z }) < 1, [q.x, q.z].join()); exact++ }
    else if (apart(q.now, { x, z }) > 26) off.push([q.x, q.z, q.now.x, q.now.z]) // (26, not 25: the Vestals' house closes the hillside strip behind it, so three come out by the next street, 25.1 to 25.9 m off)
  }
  assert.ok(parked.length > 600 && inIt > 200 && exact > inIt * 0.7, [parked.length, inIt, exact].join())
  assert.deepEqual(off, [])
})
test('back in the live build he stands exactly where he had parked, and in the turned Forum again after it', () => {
  const back = older(here.map((q) => ({ text: q.back })))
  const far = []
  for (const [i, q] of here.entries()) {
    assert.deepEqual(Object.keys(JSON.parse(q.back).maps).sort(), ['rome2', 'rome3'])
    assert.ok(back[i]?.free, [q.x, q.z].join())
    assert.equal(JSON.parse(back[i].text).gold, 77)
    const again = open(back[i].text)
    assert.ok(walkable(again.x, again.z))
    if (apart(back[i], q) || apart(again, q.now)) far.push([q.x, q.z, 'back', back[i].x, back[i].z, 'turned', q.now.x, q.now.z, 'again', again.x, again.z])
  }
  assert.deepEqual(far, [])
})
test('a step taken in either build counts in the other', () => {
  const there = older(here.map((q) => ({ text: q.back, step: [7, -4] })))
  let n = 0
  const off = []
  for (const q of there) {
    const s = open(q.text), [x, z] = turned(q.x, q.z)
    assert.ok(walkable(s.x, s.z))
    if (walkable(Math.round(x), Math.round(z)) && !moved({ x: Math.round(x), z: Math.round(z) })) apart(s, { x, z }) < 1 ? n++ : off.push([q.x, q.z, s.x, s.z])
  }
  assert.deepEqual(off, [])
  assert.ok(n > 400, String(n))
  const walked = here.map((q) => { const s = open(q.back); Object.assign(s, nearest({ x: s.x - 6, z: s.z + 5 })); return { x: s.x, z: s.z, text: write(s) } })
  const far = [], by = ['curia', 'aemilia', 'works', 'castor', 'saturn', 'publica', 'atrium'].map((k) => landmarkLots.find((o) => o.kind === k)).filter(Boolean)
  older(walked.map(({ text }) => ({ text }))).forEach((b, i) => {
    assert.ok(b?.free, [walked[i].x, walked[i].z].join())
    const [x, z] = unturned(walked[i].x, walked[i].z)
    if (by.some((o) => toLocal(o, walked[i].x, walked[i].z).every((n, j) => Math.abs(n) <= [o.w, o.d][j] / 2 + 3))) return // (the building itself has moved; he with it)
    // The lot of the Baths of Diocletian lay a quarter turn round in that build (yaw 0.646): who stands on it or beside it goes with it.
    const lot = landmarkLots.find((o) => o.kind === 'diocletian'), t = lot.yaw - 0.646, dx = walked[i].x - lot.x, dz = walked[i].z - lot.z
    if (toLocal(lot, walked[i].x, walked[i].z).every((n, j) => Math.abs(n) <= [lot.w, lot.d][j] / 2 + 25) && apart(b, { x: lot.x + dx * Math.cos(t) - dz * Math.sin(t), z: lot.z + dx * Math.sin(t) + dz * Math.cos(t) }) < 20) return
    if (apart(b, { x, z }) > 20) far.push([walked[i].x, walked[i].z, b.x, b.z])
  })
  // (By the hillside, or between two houses that stand otherwise in map 1.)
  assert.ok(far.length < walked.length * 0.01 && far.every(([a, b, c, d]) => Math.hypot(a - c, b - d) < 50), JSON.stringify(far))
})
test('the save of the live build is kept aside too, before the first opening after the turn', () => {
  const m = new Map(), store = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) }
  store.setItem('k.before-new-city', 'the copy from map 1')
  assert.ok(keepBefore(store, 'k', parked[0].text) && keepBefore(store, 'k', here[0].back))
  assert.deepEqual([...m], [['k.before-new-city', 'the copy from map 1'], ['k.before-new-city2', parked[0].text]])
})
