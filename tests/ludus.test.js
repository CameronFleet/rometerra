import { sourcePath } from '../tools/source.js'
// The Ludus Magnus with its ring of seats (ludus.js): the ground, the saves parked on it, the quest that is played there, and
// the switch that brings the old yard back. Against the real build before it, taken out of git.
import test from 'node:test'
import { opened as opened85, openedDiocletian } from './bath-opened.js'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { within } from '../src/city/home-gate.js'
const root = new URL('..', import.meta.url).pathname, BEFORE = '6451eb29'
const dir = mkdtempSync(join(tmpdir(), 'rome-ludus-'))
test.after(() => rmSync(dir, { recursive: true, force: true }))
execFileSync('sh', ['-c', 'git archive ' + BEFORE + ' -- "*.js" package.json tools/rome-mp2 | tar -x -C "$0"', dir], { cwd: root })
symlinkSync(join(root, 'node_modules'), join(dir, 'node_modules'))
async function build(at) {
  const get = (f) => import(pathToFileURL(join(at, at === root ? sourcePath(f) : f))), game = await get('game.js'), world = await get('world.js')
  return { all: (await get('quests/index.js')).quests, ...game, ...world, ...(await get('mapsave.js')), ...(await get('quests.js')), ...(await get('registry.js')), ...(await get('stream-plan.js')) }
}
const now = await build(root), old = await build(dir)
const { ON, RING, closed } = await import('../src/arena/ludus.js'), { local } = await import('../src/buildings/architecture.js')
const o = now.objects.find((q) => q.kind === 'ludus'), NAME = 'name-on-the-wall', R = 40
const cells = []
for (let x = Math.floor(o.x - R); x <= o.x + R; x++) for (let z = Math.floor(o.z - R); z <= o.z + R; z++) {
  const [u, v] = local(o, x, z)
  if (Math.abs(u) <= o.width / 2 + 3 && Math.abs(v) <= o.depth / 2 + 3) cells.push({ x, z, u, v, was: old.walkable(x, z), is: now.walkable(x, z) })
}
const shut = cells.filter((q) => q.was && !q.is), opened = cells.filter((q) => !q.was && q.is)
const ways = new Map(), way = (b, p, to) => { const k = [b === now, p.x, p.z, to.x, to.z].join(); return ways.get(k) ?? ways.set(k, !!b.route({ x: p.x, z: p.z }, to)?.length || (p.x === to.x && p.z === to.z)).get(k) }
const thing = (id, x, z) => ({ id, k: 'bread', n: 1, x, z, at: 1 })
const file = (b, p, more = {}) => JSON.stringify(b.saveFile({ ...b.fresh(), x: p.x, z: p.z, gold: 41, serial: 9, played: 50, ground: [thing(1, p.x, p.z)], ...more }))

test('the switch is on, and the ground is its own', () => {
  assert.ok(ON)
  assert.ok(shut.length > 500 && opened.length > 50, `${shut.length} closed, ${opened.length} opened`)
  for (const q of cells) if (closed(q.u, q.v) === null) assert.equal(q.is, q.was, `the outer wall at ${q.x},${q.z}`)
  if (process.env.ALL) console.log(shut.length, 'closed', opened.length, 'opened, of', cells.filter((q) => q.was).length, 'open before')
})
test('nothing else of the city has changed: plan, server’s table, and every other metre one can walk on', () => {
  assert.equal(now.planSign(), old.planSign())
  assert.equal(readFileSync(join(root, 'tools/rome-mp2/map2.json'), 'utf8'), readFileSync(join(dir, 'tools/rome-mp2/map2.json'), 'utf8'))
  const [x0, x1, z0, z1] = now.bounds, here = new Set(cells.map((q) => q.x + ',' + q.z)), bad = []
  for (let x = Math.ceil(x0); x <= x1; x++) for (let z = Math.ceil(z0); z <= z1; z++) if (now.walkable(x, z) !== old.walkable(x, z) && !here.has(x + ',' + z)) bad.push([x, z])
  // (but for where the standing figures of Caracalla's baths stood: exactly those metres, and every one of them open now)
  const bath = new Set([...opened85, ...openedDiocletian].map(String))
  // (and the yards of the workshops whose people work, shop-yards.js: open ground now)
  // (and shut now: what stands in the gate on the way home, home-gate.js, and the vegetable cart that made room for it)
  const shutNow = ([x, z]) => { const [u, v] = within(x, z); return (u > -12 && u < 9 && v > -4 && v < 2.1) || Math.hypot(x + 130, z + 112) < 1.5 }
  assert.deepEqual(bad.filter((q) => (now.walkable(...q) ? !(bath.has(String(q)) || now.atWorkshop(...q)) : !shutNow(q))), [])
})
test('all of it can be reached: the sand, the four corner courts and their covered ways', () => {
  for (const q of cells) if (q.is) assert.ok(way(now, q, now.sites.gaius), `${q.x},${q.z}`)
  for (const s of [-1, 1]) for (const t of [-1, 1]) assert.ok(cells.some((q) => q.is && s * q.u > 22 && t * q.v > 14.5 && s * q.u < 26.5 && t * q.v < 17), `corner ${s},${t}`)
})
test('the spars have their whole ring, and those who stand in the yard stand on open ground', () => {
  for (const q of cells) if (Math.hypot(q.x - o.x, q.z - o.z) < 11) assert.ok(q.is, `${q.x},${q.z}`)
  // (quests/sand.js, quest-cast.js, bout-view.js: the school, Bucco and Thallus, where he starts, his man, the two who look on)
  for (const [x, z] of [[0, 5], [1.9, 3.4], [-1.9, 3.1], [0, 6], [0.4, -1], [-5.6, -6.4], [-3.4, -7.4]]) assert.ok(now.walkable(Math.round(o.x + x), Math.round(o.z + z)), `${x},${z}`)
})
test('a save on ground that is closed now opens whole, on open ground close by, with a way into the school', () => {
  const to = {}
  for (const p of shut) {
    const s = now.restore(file(old, p), null), at = `${p.x},${p.z}`
    assert.ok(s, 'refused at ' + at)
    assert.equal(s.gold, 41)
    assert.equal(s.ground.length, 1)
    for (const q of [s, s.ground[0]]) assert.ok(now.walkable(q.x, q.z) && Math.hypot(q.x - p.x, q.z - p.z) < 9, `${at} went to ${q.x},${q.z}`)
    assert.ok(way(now, s, now.places['sand-school']) && way(now, s, now.sites.gaius), at)
    const [u, v] = local(o, s.x, s.z), k = Math.abs(u) > 28 || Math.abs(v) > 18.4 ? 'street' : Math.hypot(u / RING.earth[0], v / RING.earth[1]) < 1.02 ? 'sand and earth' : Math.hypot(u / RING.out[0], v / RING.out[1]) > 1 ? 'corner court' : Math.abs(u) < 4 ? 'way in' : 'covered way'
    to[k] = (to[k] || 0) + 1
  }
  if (process.env.ALL) console.log(to)
})
test('and one on ground that was open and still is stays where it is', () => {
  for (const p of cells) if (p.was && p.is) { const s = now.restore(file(old, p), null); assert.deepEqual([s.x, s.z], [p.x, p.z]) }
})
// What this build opened needs no row in savespot.js: that list is in the first map's metres and is not asked on this one. The
// build before finds his place in `maps`, sees that it is closed there, and settles him beside it.
test('going back a build: a save made on ground opened here loads there, on open ground with a way out, and comes back', () => {
  for (const p of opened) {
    const text = file(now, p), s = old.restore(text, null), at = `${p.x},${p.z}`
    assert.ok(s, 'refused at ' + at)
    assert.equal(s.gold, 41)
    assert.equal(s.ground.length, 1)
    for (const q of [s, s.ground[0]]) assert.ok(old.walkable(q.x, q.z) && Math.hypot(q.x - p.x, q.z - p.z) < 9, `${at} went to ${q.x},${q.z}`)
    assert.ok(way(old, s, old.sites.gaius), at)
    const again = now.restore(JSON.stringify(old.saveFile(s)), null)
    assert.ok(again && now.walkable(again.x, again.z) && Math.hypot(again.x - p.x, again.z - p.z) < 9, at)
  }
})
test('A Name on the Wall: at every step, from every spot that closed, the step and its goal are kept and can be reached', () => {
  const { steps } = now.all[NAME]
  assert.ok(steps.length >= 10 && steps.filter((q) => q.at === 'sand-school').length === 5)
  const done = { prologue: { at: 0, done: true } }
  for (const [at, step] of steps.entries()) {
    const state = { quests: { ...done, [NAME]: { at } }, focus: 'q:' + NAME }
    for (const p of shut) {
      const s = now.restore(file(old, p, state), null), here = `${step.id} from ${p.x},${p.z}`
      assert.ok(s, here)
      assert.equal(s.quests[NAME].at, at, here)
      assert.equal(s.focus, 'q:' + NAME, here)
      const goal = now.places[step.at] || now.sites[step.at]
      assert.ok(goal && way(now, s, goal), here + ' to ' + step.at)
    }
  }
})
test('the sling at the school: a save from before he came, or after, opens as it was, with a way to the gate from every spot', () => {
  for (const survey of [[], ['ludus']]) for (const p of shut) {
    const s = now.restore(file(old, p, { survey, kit: { ...old.fresh().kit } }), null)
    assert.deepEqual([...s.survey], survey)
    assert.equal(s.kit.owned.includes('sling'), false)
    assert.ok(way(now, s, now.sites.ludus), `${p.x},${p.z}`)
  }
  assert.deepEqual(now.route({ x: 0, z: 3 }, now.sites.ludus).at(-1), old.route({ x: 0, z: 3 }, old.sites.ludus).at(-1))
})
test('a street fight parked in the yard keeps all its men, on open ground beside him', () => {
  const foe = (p, dx, dz) => { const q = old.nearest({ x: p.x + dx, z: p.z + dz }); return { x: q.x, z: q.z, hp: 5, max: 9, cooldown: 0, side: dz ? 1 : 0 } }
  for (const p of shut) {
    const watch = { index: 0, turns: 0, trust: 0, decisions: [], board: { turn: 1, hp: 7, max: 10, cooldown: 0, foes: [foe(p, 3, 0), foe(p, 0, 4)] } }
    const s = now.restore(file(old, p, { watch }), null)
    assert.ok(s, `${p.x},${p.z}`)
    assert.equal(s.watch.board.foes.length, 2)
    for (const e of s.watch.board.foes) assert.ok(now.walkable(e.x, e.z) && Math.hypot(e.x - s.x, e.z - s.z) < 25, `${p.x},${p.z}`)
  }
})
const PAGE = "const ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : () => ({ addColorStop() {}, data: [] }), set: (t, k, v) => ((t[k] = v), true) }); globalThis.document = { createElement: () => ({ getContext: () => ctx }), body: { classList: { contains: () => false } } };"
test('the map: the Ludus has a picture of its own, the other arenas keep theirs, and the way is never dotted past it', async () => {
  new Function(PAGE)()
  const { pictureOf, behind } = await import('../src/map/atlas-paint.js'), of = (k) => pictureOf(now.objects.find((q) => q.kind === k))
  assert.deepEqual(['ludus', 'colosseum', 'castrense'].map(of), ['school', 'arena', 'arena'])
  for (const q of cells) assert.notEqual(behind(q.x, q.z), 2, `${q.x},${q.z}`)
})
test('switched off, the old yard is back to the metre, no kit draws it, and the map has its old picture', () => {
  const hook = "import { register } from 'node:module'; register('data:text/javascript,' + encodeURIComponent(" + JSON.stringify(`export async function load(u, c, next) { const r = await next(u, c); if (!u.endsWith('/ludus.js')) return r; const { readFileSync } = await import('node:fs'); const was = readFileSync(new URL(u), 'utf8'), source = was.replace('export const ON = true', 'export const ON = false'); if (source === was) throw Error('no switch'); return { ...r, source, format: 'module', shortCircuit: true } }`) + '))'
  const code = PAGE + `const P = await import(${JSON.stringify(pathToFileURL(join(root, 'src/map/atlas-paint.js')).href)}), W = await import(${JSON.stringify(pathToFileURL(join(root, 'src/city/world.js')).href)}), K = await import(${JSON.stringify(pathToFileURL(join(root, 'src/buildings/kit-arenas.js')).href)}); process.stdout.write(JSON.stringify([K.takes({ id: 'ludus' }), P.pictureOf(W.objects.find((q) => q.kind === 'ludus')), ${JSON.stringify(cells.map((q) => [q.x, q.z]))}.map(([x, z]) => +W.walkable(x, z)).join('')]))`
  const [takes, picture, walk] = JSON.parse(execFileSync(process.execPath, ['--no-warnings', '--import', 'data:text/javascript,' + encodeURIComponent(hook), '--input-type=module', '-e', code], { encoding: 'utf8', env: { ...process.env, ROME_MAP: '2' }, maxBuffer: 1e8 }))
  assert.equal(takes, false)
  assert.equal(picture, 'arena')
  assert.equal(walk, cells.map((q) => +q.was).join(''))
})
