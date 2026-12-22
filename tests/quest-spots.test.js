// By calculation, on the bigger map: can every quest be walked? Each step's place in the order the player meets them: it is
// known, he can get there on foot from the step before, he ends up near enough for the step to open and with nothing solid
// between them, not shut inside a building, and the arrow points at the same spot. The same for the older stories, the odd
// jobs, the Feud's stops, courier posts, fights, courses and everybody who teaches.
//   node --test tests/quest-spots.test.js      LIST=1: every quest, its places and how far he walks
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const W = await import('../world.js')
const { quests } = await import('../quests/index.js')
const { places } = await import('../registry.js')
const { questGoal, placeOf, NEAR } = await import('../quests-view.js').catch(() => ({}))
const Q = await import('../quests.js')
const G = await import('../game.js')
const { jobs } = await import('../jobs.js')
const { tales } = await import('../stories.js')
const { mission, count } = await import('../chronicle.js')
const { posts } = await import('../civic.js')
const { courses, GATE } = await import('../courses.js')
const { shortcuts, ends } = await import('../shortcuts.js')
const { teachers, arenaShrines } = await import('../vows.js')
const { crossroads, temples } = await import('../pietas.js')
const { QUAYS } = await import('../barge.js')
const { marsAltar } = await import('../legion.js')
const { arena: cacus } = await import('../boss-data.js')
const lemures = await import('../lemures-data.js')
const { greatNear } = await import('../great.js')
const { landmarkAt } = await import('../landmarks.js')
const { zoneAt, zones, turf } = W
const reachOf = 7 // quests-view.js NEAR: a step at a place opens within this many metres
const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const START = W.nearest({ x: 0, z: 3 })
const spotOf = (id) => W.sites[id] || places[id]
// Is there something solid on the straight line between them? (The last of it is the person himself, or the fountain, the
// oven or the pit, which is worked from its edge.)
function between(a, b, own = 1.6) {
  const d = far(a, b), n = Math.ceil(d * 4)
  for (let i = 1; i <= n; i++) {
    const t = i / n
    if (d * (1 - t) < own) break
    if (!W.walkable(Math.round(a.x + (b.x - a.x) * t), Math.round(a.z + (b.z - a.z) * t))) return true
  }
  return false
}
const indoors = (q) => { const o = greatNear(q.x, q.z, 0) || landmarkAt(q.x, q.z); return o ? o.name || o.id || o.kind || 'a building' : '' }
let walks = 0
// One walk. Returns where he ends, and what is wrong.
function walk(from, to, id) {
  walks++
  const path = W.route(from, to)
  if (!path) return { end: from, wrong: 'no way there on foot' }
  const end = path.at(-1) || from, off = far(end, to), bad = []
  let d = 0
  for (const [i, q] of path.entries()) d += far(i ? path[i - 1] : from, q)
  if (to.within) return { end, d, off, roof: '', wrong: off > to.within ? 'he stops ' + off.toFixed(1) + ' m away, and must pass within ' + to.within : '' }
  const land = to.type === 'land' || to.type === 'mark'
  if (!land && off > Math.max(reachOf, to.radius || 0)) bad.push('he stops ' + off.toFixed(1) + ' m away')
  if (!land && between(end, to, ['gather', 'craft', 'orders', 'boss'].includes(to.type) ? 4 : 1.6)) bad.push('something solid between him and it')
  const roof = indoors(end)
  return { end, d, off, roof, wrong: bad.join(', ') }
}
// A whole errand: a list of [what, place id or spot], from a start.
const all = []
function tour(kind, name, stops, from = START) {
  const row = { kind, name, stops: [], wrong: [] }
  all.push(row)
  let at = from
  for (const [what, where] of stops) {
    const to = typeof where === 'string' ? spotOf(where) : where
    if (!to) { row.wrong.push(what + ': ' + where + ' is not known'); continue }
    const r = walk(at, to)
    row.stops.push({ what, id: typeof where === 'string' ? where : '', x: Math.round(to.x), z: Math.round(to.z), d: Math.round(r.d || 0), straight: Math.round(far(at, to)), roof: r.roof })
    if (r.wrong) row.wrong.push(`${what} (${typeof where === 'string' ? where : 'spot'} ${Math.round(to.x)}, ${Math.round(to.z)}): ${r.wrong}`)
    at = r.end
  }
  return row
}
const wrong = (kind) => all.filter((r) => r.kind === kind).flatMap((r) => r.wrong.map((w) => r.name + ' · ' + w))

test('every quest, step after step', () => {
  for (const q of Object.values(quests)) {
    const stops = []
    for (const [i, st] of q.steps.entries()) {
      const id = Q.stepPlace(st)
      if (!id) continue
      stops.push([st.id, id])
      // The arrow: the quest followed, at this step.
      if (!questGoal || st.type === 'card') continue
      const s = G.fresh()
      s.quests = { [q.id]: { at: i } }
      s.focus = 'q:' + q.id
      if (Q.current(s, q.id) !== st) continue // (a step only for some choices)
      const goal = questGoal(s), to = spotOf(id)
      assert.ok(goal && to && far(goal, to) < 0.01, q.id + ' · ' + st.id + ': the arrow points elsewhere')
    }
    tour('quest', q.id + ' · ' + q.name, stops)
  }
  assert.deepEqual(wrong('quest'), [])
})
test('the stories, sides, contracts and tales', () => {
  // What a delivery needs is first gathered and made: the same places the arrow sends him to.
  const supplies = (need) => {
    const s = G.fresh(), out = []
    s.bag = {}
    for (let i = 0; i < 40; i++) {
      const req = G.nextSupply(s, need)
      if (!req) return out
      if (out.at(-1)?.[1] !== req[0]) out.push(['for ' + Object.keys(need).join(' and '), req[0]])
      if (req[2]) { s.xp[G.jobFor(req[1])] = 1e6; continue } // (training for it, at the same workshop)
      if (W.sites[req[0]].type === 'craft') { const cost = G.recipes[G.jobFor(req[1])][req[1]][1]; for (const [k, n] of Object.entries(cost)) s.bag[k] -= n }
      s.bag[req[1]] = (s.bag[req[1]] || 0) + 1
    }
    return out
  }
  const steps = (list) => list.flatMap(([who, , what, , , need]) => [...supplies(need || {}), [what, who]])
  tour('story', 'A City Divided, published', steps(G.story))
  tour('story', 'A City Divided, sold', steps([...G.story.slice(0, -1), G.privateEnding]))
  for (const id of Object.keys(G.sides)) tour('story', G.sides[id][0], [['ask', id], ...supplies(G.sides[id][3]), ['deliver', id]])
  for (let i = 0; i < 5; i++) { const o = G.order({ ...G.fresh(), orders: i }); tour('story', o[1] + ', ' + Object.keys(o[5]), [...supplies(o[5]), ['deliver', 'board']]) }
  for (const [name, parts] of tales) tour('story', name, parts.map(([who], i) => ['part ' + (i + 1), who]))
  tour('story', 'The double toll', [['the baths', 'baths']])
  assert.deepEqual(wrong('story'), [])
})
test('the odd jobs and the first day’s letters', () => {
  for (const [from, j] of Object.entries(jobs)) tour('job', j[0], [['take it', from], ...(j[5] ? [['fetch ' + j[5], j[5]]] : []), ['deliver', j[1]]])
  tour('job', 'The first day’s round', [['Flavia', 'flavia'], ['Subura', 'gaius'], ['the baths', 'baths'], ['the Capitol', 'capitol']])
  assert.deepEqual(wrong('job'), [])
})
test('the Feud: ninety-six stops in order, and the courier posts', () => {
  for (let c = 0; c < count / 8; c++) {
    const row = []
    for (let i = c * 8; i < c * 8 + 8; i++) { const m = mission({ watch: { index: i } }); row.push([m.name, m.site]) }
    tour('feud', 'The Feud ' + (c + 1), row)
  }
  for (const [name, site] of posts) tour('post', name + ' post', [['open it', site]])
  assert.deepEqual([...wrong('feud'), ...wrong('post')], [])
})
test('the fights, and room to fight in', () => {
  for (const [i, q] of turf.entries()) tour('fight', q.name + ' ' + (i + 1), [[q.role || 'rival', { x: q.x, z: q.z }]])
  tour('fight', cacus.name, [['the pit', { x: cacus.x, z: cacus.z, type: 'boss' }]])
  tour('fight', 'The Lemures', [['the gate', lemures.gate], ['the pits', lemures.arena], ['where he wakes', lemures.wake]])
  assert.deepEqual(wrong('fight'), [])
})
test('the courses, the shortcuts, the teachers, shrines and rites, the barge', () => {
  for (const c of Object.values(courses)) {
    const row = [['start', c.start]]
    let at = row
    for (const [i, g] of c.gates.entries()) {
      if (g.swim) { // he goes in at the bank and comes out downstream: on foot to the bank, and on from where he lands
        at.push(['gate ' + (i + 1) + ', the bank', { x: g.swim[0][0], z: g.swim[0][1] }])
        tour('course', c.name + ', before the swim', row)
        const [x, z] = g.swim.at(-1)
        at = [['out of the water', { x, z }]]
      } else at.push(['gate ' + (i + 1), { x: g.x, z: g.z, within: GATE - 0.5 }])
    }
    if (at === row) tour('course', c.name, row)
    else tour('course', c.name + ', after the swim', at.slice(1), W.nearest(at[0][1]))
  }
  for (const c of shortcuts) for (const [i, e] of ends(c).entries()) tour('shortcut', c.name + (i ? ', far end' : ', near end'), [['end', e]])
  for (const t of [...teachers, ...arenaShrines, ...crossroads, ...temples]) tour('teacher', t.name + ' (' + t.id + ')', [['there', { x: t.x, z: t.z }]])
  tour('teacher', 'The altar of Mars', [['there', marsAltar]])
  tour('barge', 'The barge to Ostia', [['the quay', { x: QUAYS.rome.x, z: QUAYS.rome.z }]])
  assert.deepEqual(['course', 'shortcut', 'teacher', 'barge'].flatMap(wrong), [])
})
test('everybody and everything that can be visited', () => {
  for (const id of Object.keys(W.sites)) tour('site', id, [['there', id]])
  assert.deepEqual(wrong('site'), [])
})
test.after(() => {
  if (!process.env.LIST) return
  for (const r of all) if (r.kind !== 'site') console.log(`${r.wrong.length ? 'WRONG' : 'ok   '} ${r.kind.padEnd(8)} ${r.name}: ${r.stops.map((s) => `${s.what} ${s.id} ${s.x},${s.z} ${s.d} m${s.d > 60 && s.d > 2.2 * s.straight ? ' (THE LONG WAY ROUND: ' + s.straight + ')' : ''}${s.roof ? ' [in ' + s.roof + ']' : ''}`).join(' > ')}`)
  console.log(all.length + ' errands, ' + walks + ' walks')
})
