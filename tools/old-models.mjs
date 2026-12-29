// What in the city of Rome is still an old model? Builds the bigger city without a browser and asks every mesh who made it, and the
// squares of open ground what is written down for them (they are drawn in a worker, so no mesh shows them here).
//   node tools/old-models.mjs           a table: each kind, how many, new or old
//   node tools/old-models.mjs --old     only what is old or unknown
// A kind that no line of the tables below knows comes out as UNKNOWN, and tests/old-models.test.js fails until somebody has looked at it.
// Not looked at: what is made while playing (traffic, quests' and stories' own things, films, games) and Ostia.
import { sourcePath } from './source.js'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
// Things in the squares (stream-plan.js KIND), besides those of yards-models.js, which are new.
const YARDS = {
  garden: ['new', 'beds of the greenery kit behind plain low walls'],
  weeds: ['new', 'sprouts.js'],
  well: ['old', 'a ring of ten sides under a beam; left for now'],
}
// Parts written down one by one for the squares: a shape's name and its colour.
const PARTS = { 'slab 9d7046': ['new', 'the soil of a cornfield, corn of sprouts.js on it'] }
// Meshes. The first line that fits counts: [who made it: the nearest function@file by name, for the long ones with the code line itself; kind, state, note].
const MADE = [
  [/figure@|person@|keeper@|designed@|whole@|passersBy@|@folk-crowd/, 'people', 'new', 'the game\'s own figures'],
  [/@town-batch\.js|buildTerraces@|buildGardens@|footpaths@|strips@hill-view/, 'kits and houses', 'new', 'baked models, drawn in one go'],
  [/buildKits@/, 'what one taps on a kit', 'none', 'never drawn'],
  [/boards@houses-view/, 'painted boards', 'new', ''],
  [/@great-view\.js/, 'great buildings', 'new', 'baked models'],
  [/@landmark-view\.js/, 'landmarks', 'new', 'baked models'],
  [/@home-gate-view\.js/, 'the gate on the way home', 'new', 'baked models'],
  [/spot@|pickable@/, 'soft shadows and taps', 'none', 'no model'],
  [/base@art/, 'stone bases under big buildings', 'new', ''],
  [/taberna@|sign@.*taberna@/, 'rooms of the shops', 'old', 'seen only from inside: counter, shelves, the wall round them'],
  [/monument@/, 'halls of the great baths and the mausoleum', 'old', 'seen only while he is in there'],
  [/publicHall@/, 'the small bath house', 'old', 'its rooms, seen only while he is in there'],
  [/piece@landscape/, 'river, bank stones, foot of the old wall', 'old', 'flat strips and rows of blocks'],
  [/build@.*batch\(scene\)/, 'ground of the squares', 'old', 'flat paving, bed soil; no thing that stands'],
  [/streetLife@.*const puffs/, 'puffs of smoke', 'none', 'no model'],
  [/streetLife@.*instances\(contact/, 'soft shadows and taps', 'none', 'no model'],
  [/streetLife@.*const crowd/, 'people', 'new', 'the game\'s own figures'],
  [/streetLife@.*beasts\.values/, 'dogs, pack asses and their grain carts', 'old', 'the animals are fine, the carts plain boards'],
  [/streetLife@.*flock\[/, 'birds', 'new', ''],
]
const SKIP = /^(batch|top|new|put|part|add|next|Town\.lamps|local|sign|flag|instances|batchOf|mesh|make)$/ // (helpers: who called them?)
const LONG = /^(build|streetLife)$/
const trace = (stack) => stack.split('\n').slice(2).filter((l) => !/node_modules|anonymous/.test(l)).map((l) => l.match(/at (?:async )?(?:([^\s(]+) .*\()?.*\/([^/]+\.js):(\d+):\d+/)).filter(Boolean).map((m) => [(m[1] || 'top').replace(/^Object\./, ''), m[2], +m[3]])
export async function census() {
  if (globalThis.document) throw Error('run it in a process of its own')
  globalThis.location = { hostname: '127.0.0.1', search: '?map=2&stream=1' }
  const any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 1 : any), apply: () => any, set: () => true })
  globalThis.document = { createElement: () => ({ getContext: () => any, width: 1, height: 1 }) }
  const T = await import('three'), { add } = T.Object3D.prototype, limit = Error.stackTraceLimit, from = new WeakMap()
  Error.stackTraceLimit = 40
  T.Object3D.prototype.add = function (...a) { for (const o of a) if (o?.isObject3D && !from.has(o)) from.set(o, new Error().stack); return add.apply(this, a) }
  let scene = new T.Scene(), plan
  try {
    ;(await import('../src/terrain/landscape.js')).relief()
    plan = (await import('../art.js')).city(scene).watch.stream.plan
  } finally { T.Object3D.prototype.add = add; Error.stackTraceLimit = limit }
  const code = new Map(), line = (file, n) => { if (!code.has(file)) { let t = ''; try { t = readFileSync(new URL('../' + sourcePath(file), import.meta.url), 'utf8') } catch { /* (one of a folder's) */ } code.set(file, t.split('\n')) } return (code.get(file)[n - 1] || '').trim() }
  const out = new Map(), count = (where, kind, state, note, shown = true, n = 1) => { const k = where + kind + state, q = out.get(k) || out.set(k, { where, kind, state, note, n: 0, hidden: 0 }).get(k); q.n += n; if (!shown) q.hidden += n }
  scene.traverse((o) => {
    if (!o.isMesh && !o.isPoints && !o.isSprite) return
    let shown = true
    for (let q = o; q && q !== scene; q = q.parent) if (!q.visible) shown = false
    const chain = trace(from.get(o) || ''), maker = chain.find(([f, file]) => !SKIP.test(f) || file === 'town-batch.js'), what = o.isSprite ? 'sprite' : o.isPoints ? 'points' : 'mesh'
    const who = maker ? what + ' ' + maker[0] + '@' + maker[1] + (LONG.test(maker[0]) ? ' ' + line(maker[1], maker[2]) : '') : ''
    const rule = MADE.find(([test]) => test.test(who))
    if (rule) count('drawn one by one', rule[1], rule[2], rule[3], shown)
    else count('drawn one by one', (chain.filter(([f]) => !SKIP.test(f)).slice(0, 3).map(([f, file, n]) => f + '@' + file + ':' + n).join(' < ') || 'nobody known') + (maker && LONG.test(maker[0]) ? ' `' + line(maker[1], maker[2]) + '`' : '') + (o.name ? ' "' + o.name + '"' : ''), 'UNKNOWN', 'look at it, then give it a line in tools/old-models.mjs', shown)
  })
  const { KIND, YARD, OP, SPROUT } = await import('../src/streaming/stream-plan.js'), { STAMPED } = await import('../src/buildings/yards-draw.js'), SHAPE = ['box', 'slab', 'prism', 'rock', 'cylinder']
  for (const a of plan) {
    for (let i = 0; i < a.yards.length; i += YARD) { const k = KIND[a.yards[i]] ?? 'number ' + a.yards[i], [state, note] = STAMPED.includes(k) ? ['new', 'yards-models.js'] : YARDS[k] || ['UNKNOWN', 'look at it, then give it a line in tools/old-models.mjs']; count('in the squares', k, state, note) }
    for (let i = 0; i < a.ops.length; i += OP) { const s = a.ops[i]; if (s >= SPROUT) { count('in the squares', 'small plants', 'new', 'sprouts.js'); continue } const k = SHAPE[s] + ' ' + a.ops[i + 7].toString(16).padStart(6, '0'), [state, note] = PARTS[k] || ['UNKNOWN', 'a loose part: look at who draws it (landscape.js)']; count('in the squares', k, state, note) }
    if (a.trees.length) count('in the squares', 'trees of trunk and ball', 'old', '', true, a.trees.length / 5)
  }
  return [...out.values()].sort((a, b) => a.where.localeCompare(b.where) || a.state.localeCompare(b.state) || b.n - a.n)
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const only = process.argv.includes('--old')
  for (const q of (await census()).filter((q) => !only || q.state === 'old' || q.state === 'UNKNOWN')) console.log([q.where.padEnd(17), q.state.padEnd(8), String(q.n).padStart(6), q.hidden ? ('(' + q.hidden + ' hidden)').padEnd(13) : ''.padEnd(13), q.kind, q.note && '- ' + q.note].join(' '))
  process.exit(0)
}
