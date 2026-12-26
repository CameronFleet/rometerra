// Who looks like what in the stories played in the real city: every look named by a street script exists where looks are defined
// (folk-cast.js, folk-roles.js), nobody has the face of somebody else who matters, and a man fights as he stood there before.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
await import('../art.js')
const { DESIGNS, ROLES } = await import('../folk.js'), { sites } = await import('../world.js')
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
  const { readFileSync } = await import('node:fs'), read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8')
  assert.match(read('stories/street.js'), /dress\(fig, i\)/)
  assert.match(read('arena-view.js'), /opts\.dress\?\.\(r, e\.i\)/)
})
