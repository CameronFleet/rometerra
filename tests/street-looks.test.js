import { sourcePath } from '../tools/source.js'
// Who looks like what in the stories played in the real city: every look named by a street script exists where looks are defined
// (folk-cast.js, folk-roles.js), nobody has the face of somebody else who matters, and a man fights as he stood there before.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
await import('../art.js')
const { DESIGNS, ROLES } = await import('../src/people/folk.js'), { sites } = await import('../src/city/world.js')
const { street } = await import('../stories/switch.js'), { playable } = await import('../stories/old.js')
const stories = (await playable(street)).filter((s) => s.street).map((s) => [s.id, s.street])

// Decided on purpose. A name 'base:part' without a figure of its own would silently look like its base (or like nobody in particular):
// whoever is meant to look like that is written with the plain name, or stands here.
const BASE = []
const OLD = ['soldier', 'levy'] // drawn by art.js itself, with helmet and all; no design
// One figure for several people of a story, or hidden under what they wear.
const ALIKE = {
  breakfast: [],
  hands: ['tonsor', 'thunder'], // (the bull covers the man who walks inside it)
  widow: ['widow', 'nose', 'pale', 'runaway', 'actress', 'lady', 'partner', 'actor', 'drinker'], // the actress and her friends in their disguises
  wall: ['segomar', 'rusticus', 'bis', 'rival'], // gladiators in their armour: armed() draws them anew
}
// The people of the city with a name of their own.
const NAMED = ['flavia', 'nia', 'gaius', 'titus', 'livia', 'rufus', 'hilarus', 'rex', 'aquila', 'murrius', 'mettius', 'septimus', 'gellia']
const known = (id) => (String(id).includes(':') ? ROLES[id] || BASE.includes(id) : DESIGNS[id] || OLD.includes(id))
// Every fight, with every answer that changes who fights.
const fights = (script) => [{}, { crew: 'oratory' }].flatMap((flags) => {
  script.flags?.(flags)
  return script.beats.filter((b) => b.fight).map((b) => ({ beat: b, keys: b.foes || [b.who], def: typeof b.fight === 'function' ? b.fight(flags) : b.fight }))
})

test('all twelve stories are here', () => assert.equal(stories.length, 12))
for (const [id, script] of stories) {
  const people = Object.entries(script.people).filter(([, q]) => !q.city)
  test(id + ': every look exists', () => {
    const lost = people.filter(([, q]) => !known(q.look)).map(([k, q]) => k + ': ' + q.look)
    for (const { def } of fights(script)) for (const f of [...def.foes, ...(def.adds || []).flat()]) if (f.look && !known(f.look)) lost.push('fight, ' + f.name + ': ' + f.look)
    assert.deepEqual(lost, [])
    for (const [k, q] of Object.entries(script.people)) for (const s of [q.city, q.instead]) if (s) assert.ok(sites[s] || DESIGNS[s], k + ' is at home at ' + s)
  })
  test(id + ': nobody has somebody else’s face', () => {
    for (const [i, [k, a]] of people.entries()) {
      if (NAMED.includes(a.look)) assert.equal(a.name.toLowerCase(), { nia: 'nysa' }[a.look] || a.look, k + ' looks like ' + a.look)
      for (const [l, b] of people.slice(i + 1))
        if (a.look === b.look && a.name !== b.name && !(ALIKE[id]?.includes(k) && ALIKE[id].includes(l))) assert.fail(`${k} and ${l} are both ${a.look}`)
    }
  })
  test(id + ': he fights as he stood there', () => {
    for (const { beat, keys, def } of fights(script)) for (const [i, f] of def.foes.entries()) {
      assert.equal(f.look, script.people[keys[i]]?.look, beat.steps + ', ' + f.name)
      // (With a helmet, a shield or armour art.js draws the plain old figure instead of his own.)
      for (const part of ['head', 'shield', 'armour']) assert.ok(!f.kit?.[part], f.name + ': ' + part)
    }
  })
}
test('what he carries and his size go with him into the fight', async () => {
  const { person } = await import('../art.js'), parts = (g) => { let n = 0; g.traverse((o) => { if (o.isMesh) n++ }); return n }
  for (const [id, script] of stories) for (const { keys, def } of fights(script)) for (const [i, f] of def.foes.entries()) {
    const q = script.people[keys[i]], fig = person(f.look, false, f.kit || {}), before = parts(fig.g)
    if (!q.wear || q.sheds) continue
    q.wear(fig) // (on the figure arena-view.js draws, which has no move of its own)
    assert.ok(parts(fig.g) > before, id + ', ' + f.name)
  }
  const { readFileSync } = await import('node:fs'), read = (f) => readFileSync(new URL('../' + sourcePath(f), import.meta.url), 'utf8')
  assert.match(read('stories/street.js'), /dress\(fig, i\)/)
  assert.match(read('arena-view.js'), /opts\.dress\?\.\(r, e\.i\)/)
})
test('nothing of a man comes through the sheet he hides under, but he walks on his own feet', async () => {
  const T = await import('three'), { person } = await import('../stories/parts/props.js')
  let sheets = 0
  for (const [id, script] of stories) for (const [key, q] of Object.entries(script.people)) {
    if (!q.sheds) continue
    sheets++
    const fig = person(new T.Group(), q.look, 0, 0), own = [], sheet = [], low = { y: 9, moved: new Set() }
    fig.g.traverse((o) => o.isMesh && own.push(o))
    q.wear(fig)
    fig.g.traverse((o) => { if (o.isMesh && !own.includes(o)) { sheet.push(o); for (const m of [o.material].flat()) m.side = T.DoubleSide } })
    const shown = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true }
    const ray = new T.Raycaster(), p = new T.Vector3(), box = new T.Box3()
    for (let i = 0; i < 60; i++) { // he stands, then he walks
      if (i > 12) fig.g.position.z += 0.09
      fig.move(i * 0.03, 0.03, i > 12)
      if (i % 4) continue
      fig.g.updateMatrixWorld(true)
      box.makeEmpty(); for (const o of sheet) box.expandByObject(o)
      const hem = box.min.y + 0.06 // (its folds hang unevenly)
      for (const o of own.filter(shown)) for (let k = 0, at = o.geometry.attributes.position; k < at.count; k += 5) {
        p.fromBufferAttribute(at, k).applyMatrix4(o.matrixWorld)
        low.y = Math.min(low.y, p.y)
        if (p.y < hem) { low.moved.add((p.z - fig.g.position.z).toFixed(1)); continue }
        const out = new T.Vector3(p.x, 0, p.z - fig.g.position.z).normalize()
        ray.set(p, out); ray.far = 3
        assert.ok(ray.intersectObjects(sheet, false).length, `${id}, ${key}: something comes through the sheet at ${p.toArray().map((n) => n.toFixed(2))}`)
      }
    }
    assert.ok(low.y < 0.1 && low.moved.size > 5, id + ', ' + key + ': no feet under it, or they do not walk')
    fig.move(20, 0.03, false) // after the fight
    assert.ok(own.every(shown) && !sheet.some(shown), id + ', ' + key + ': the sheet is off and the whole man is there again')
  }
  assert.ok(sheets)
})
