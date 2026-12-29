// On the bigger map, where buildings keep being added: every place a quest, a course, an offering or a shortcut sends him to
// can be reached on foot from the Forum, the bridges can be crossed, and both boss fights have their whole ground.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
test('what quests, courses and offerings send him to can be reached', () => {
  const bad = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `
    const w = await import('./src/city/world.js'), { decks } = await import('./src/map/geography.js'), { courses } = await import('./src/player/courses.js')
    const { crossroads, temples } = await import('./src/player/pietas.js'), { drillGround } = await import('./src/map/map.js'), { ink2Places } = await import('./quests/ink-and-wax.js')
    const { arena } = await import('./src/arena/lemures-data.js'), { arena: fire } = await import('./src/arena/boss-data.js')
    const at = w.nearest({ x: 0, z: 12 }), key = (x, z) => x + ',' + z, seen = new Set([key(at.x, at.z)]), todo = [[at.x, at.z]], bad = []
    while (todo.length) { const [x, z] = todo.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(x + a, z + b); if (!seen.has(k) && w.walkable(x + a, z + b)) seen.add(k), todo.push([x + a, z + b]) } }
    const near = (p, r) => { const x = Math.round(p.x), z = Math.round(p.z); for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (Math.hypot(i, j) <= r && seen.has(key(x + i, z + j))) return true }
    const ask = (name, p, r) => near(p, r) || bad.push([name, Math.round(p.x), Math.round(p.z)].join(' '))
    ask('drill ground', drillGround, 1)
    for (const [id, p] of Object.entries(ink2Places)) ask(id, p, 1)
    for (const c of Object.values(courses)) { ask(c.id, c.start, 0); c.gates.forEach((g, i) => ask(c.id + ' gate ' + i, g, 2)) }
    for (const p of [...crossroads, ...temples]) ask(p.id, p, 0)
    for (const q of decks) for (let i = Math.ceil(-q.length / 2) + 1; i < q.length / 2; i++) ask('bridge', { x: q.x + i * q.dx, z: q.z + i * q.dz }, 3)
    for (const [name, o] of [['lemures', arena], ['cacus', fire]]) for (let x = -12; x <= 12; x++) for (let z = -12; z <= 12; z++) if (Math.hypot(x, z) < 12) ask(name + ' ground', { x: o.x + x, z: o.z + z }, 0)
    process.stdout.write(JSON.stringify(bad)); process.exit()`], { env: { ...process.env, ROME_MAP: '2' }, cwd: new URL('..', import.meta.url), encoding: 'utf8', maxBuffer: 1e8 }))
  assert.deepEqual(bad, [])
})
