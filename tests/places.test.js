// Every place on the bigger map, against the approved plan (tools/check-places.mjs says what is asked of each). PLAN= for
// another plan folder: a release is tested with the one city-data.js was made from. Without a folder the ground is not
// checked, and the skipped line says so; the rest is.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, rmSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
process.env.ROME_MAP = '2'
// (The city stands on v3.4.2 with the Palatine of v3.5 laid on it: tools/new-city/palatine.mjs makes that folder.)
const plans = homedir() + '/rome-models/plan', own = tmpdir() + '/rome-plan-' + process.pid, plan = process.env.PLAN || own
if (!process.env.PLAN && existsSync(plans + '/v3.5.6/roads.json')) execFileSync(process.execPath, ['tools/new-city/palatine.mjs', plans, 'v3.4.2', own], { cwd: new URL('..', import.meta.url).pathname })
test.after(() => rmSync(own, { recursive: true, force: true }))
const { check, groundOf, listPlaces, questRoom, RULES } = await import('../tools/check-places.mjs')
const { moves } = await import('../src/map/places-2.js')
const { courses, lap } = await import('../src/player/courses.js')
test('every place stands on open ground he can reach, outside every building, by what it belongs to', { skip: !existsSync(plan + '/plots.json') && 'NOT CHECKED: whether the fixed places stand on open ground. There is no plan in ' + plan + '. Run it with PLAN=<the plan folder> before a release' }, () => {
  const g = groundOf(plan)
  const { list, bad } = check(g)
  assert.ok(list.length > 130)
  assert.deepEqual(g.quests.map((q) => q.id).sort(), ['castor-steps', 'drain-mouth', 'grain-table', 'libitina-grove', 'prima-room', 'velabrum-wall'])
  assert.deepEqual(bad.map((b) => b.key + ': ' + b.say), [])
  // And the check can fail: each rule, on a spot that breaks it.
  const P = Object.fromEntries(list.map((p) => [p.key, p]))
  for (const key of Object.keys(RULES)) assert.notEqual(RULES[key]({ ...P, [key]: { ...P[key], x: 900, z: -900 } }, g), '', key)
  for (const q of g.quests) assert.notEqual(questRoom(g, q.plot ? { ...q, plot: 'none' } : { ...q, at: [g.landmarks.circus.x, g.landmarks.circus.z] }), '', q.id)
  const p = moves['site:clay'],
    old = [...p]
  assert.equal(g.why(-264, 40), 'inside marcellus', 'clay at a plain 1.25')
  assert.deepEqual(p, old)
})
test('the laps are as long as they were, within 3%, so times and medals hold', () => {
  const old = JSON.parse(execFileSync(process.execPath, ['-e', "import('./src/player/courses.js').then(({ courses, lap }) => console.log(JSON.stringify(Object.fromEntries(Object.values(courses).map((c) => [c.id, lap(c)])))))"], { cwd: new URL('..', import.meta.url).pathname, env: { ...process.env, ROME_MAP: '1' }, encoding: 'utf8' }))
  for (const c of Object.values(courses)) assert.ok(Math.abs(lap(c) / old[c.id] - 1) <= 0.03, `${c.id}: ${Math.round(old[c.id])} m, now ${Math.round(lap(c))} m`)
})
test('every place has a name of its own', () => {
  const keys = listPlaces().map((p) => p.key)
  assert.equal(new Set(keys).size, keys.length)
})
// So that no quest, job or tale can come to a stop for want of its place: known, and a way there on foot from the start.
test('everywhere a quest step, a job, a tale or a contact sends him is known and can be walked to', async () => {
  const W = await import('../src/city/world.js'), { quests } = await import('../quests/index.js'), R = await import('../src/game/registry.js')
  const { jobs } = await import('../src/quests/jobs.js'), { tales } = await import('../src/quests/stories.js')
  const wanted = new Map(), want = (id, who) => typeof id === 'string' && wanted.set(id, who)
  for (const q of Object.values(quests)) for (const st of q.steps) for (const id of [st.npc, st.at, st.place].flat()) want(id, q.id + ' · ' + st.id)
  for (const [from, [name, to]] of Object.entries(jobs)) want(from, 'job ' + name), want(to, 'job ' + name)
  for (const [name, parts] of tales) for (const [who] of parts) want(who, 'tale ' + name)
  for (const id of Object.keys(W.sites)) wanted.has(id) || wanted.set(id, 'site')
  for (const id of Object.keys(R.places)) wanted.has(id) || wanted.set(id, 'place')
  assert.ok(wanted.size > 150, wanted.size + ' places')
  const start = W.nearest({ x: 0, z: 3 }), bad = []
  for (const [id, who] of wanted) {
    const p = R.places[id] || W.sites[id]
    if (!p) { bad.push(who + ': ' + id + ' is not known'); continue }
    const at = W.nearest(p)
    if (who !== 'site' && Math.hypot(at.x - p.x, at.z - p.z) > 4) bad.push(who + ': ' + id + ' has no open ground')
    else if (Math.hypot(at.x, at.z - 3) > 1 && !W.route(start, at)?.length) bad.push(who + ': no way to ' + id)
  }
  assert.deepEqual(bad, [])
})
