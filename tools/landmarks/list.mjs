// Which finished landmark models stand in the bigger city, read from the game's own code: name, spot, scale, direction,
// and whether that is where the designer's plan has them.
//   node tools/landmarks/list.mjs <plan folder> <game folder> [more game folders]
// The first game folder is the one that counts as placed for the players; the others are work on its way there (one
// without a great.js only shows which models are finished). A model is
// finished when it is in tools/street/models of any of them with kind `grand`. No browser.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
const landmarkFile = (root, file) => existsSync(root + '/src/landmarks/' + file) ? root + '/src/landmarks/' + file : root + '/' + file
const [dir, ...folders] = process.argv.slice(2)
if (dir === '--read') {
  // In a process of its own, for one game folder.
  const [root, plan] = folders, from = (f) => import(pathToFileURL(landmarkFile(root, f)))
  const { greats, within } = await from('great.js'), { landmarks, inside } = await from('landmarks.js'), wants = JSON.parse(readFileSync(plan + '/landmarks.json')).concat(JSON.parse(readFileSync(plan + '/arches.json')))
  const { meta } = globalThis.ROME_PLAN, out = []
  for (const o of [...landmarks, ...greats]) {
    const lots = [o.id, ...(o.takes || [])].map((id) => wants.find((q) => q.id === id)).filter(Boolean)
    // Each way in on the plan: is there floor a step or two inside it? (Neither a lot's middle nor its turn can say that.)
    const ways = o.great ? lots.flatMap((q) => q.entrances || []).filter((q) => q.at).map(({ at: [x, z], facing }) => [1, 2, 3, 4].some((d) => o.height(...within(o, x - d * Math.sin(facing), z - d * Math.cos(facing))) !== null)) : []
    out.push({ id: o.id, name: o.name, x: o.x, z: o.z, yaw: o.yaw, scale: o.scale, base: o.base ?? null, w: o.w * o.scale, d: o.d * o.scale, own: !!(o.at || o.great), lots: lots.map(({ id, x, z, yaw, w, d, floor, ground }) => ({ id, x, z, yaw, w, d, floor: floor ?? ground })), ways: [ways.filter(Boolean).length, ways.length] })
  }
  const table = readFileSync(root + '/tools/landmarks/great.mjs', 'utf8'), models = {}
  for (const [, id, model] of table.matchAll(/^ {2}'?([\w-]+)'?: \{ model: '(\w+)'/gm)) models[id] = model
  process.stdout.write(JSON.stringify({ version: meta.version, out, models }))
  process.exit(0)
}
const plan = resolve(dir), builds = folders.filter((f) => existsSync(landmarkFile(f, 'great.js'))).map((f) => ({ f: resolve(f), ...JSON.parse(execFileSync(process.execPath, [fileURLToPath(import.meta.url), '--read', resolve(f), plan], { encoding: 'utf8', env: { ...process.env, ROME_MAP: '2' }, maxBuffer: 1 << 26 })) }))
const finished = new Map()
for (const f of folders.map((f) => resolve(f))) for (const k of readdirSync(f + '/tools/street/models')) {
  const m = (await import(pathToFileURL(f + '/tools/street/models/' + k))).default
  if (m?.kind === 'grand') finished.set(m.id, m.name)
}
const version = JSON.parse(readFileSync(plan + '/meta.json')).version, turn = (a) => Math.round((((a * 180) / Math.PI) % 360 + 360) % 360)
// The plan's own zero is south, and it turns towards the east.
const compass = (a) => ['south', 'south-east', 'east', 'north-east', 'north', 'north-west', 'west', 'south-west'][Math.round(turn(a) / 45) % 8]
function against(o) {
  if (!o.lots.length) return 'NOT ON THE PLAN'
  const box = o.lots.length > 1 && o.id === 'theatre' ? ((l) => ({ x: (Math.min(...l.map((q) => q.x - q.half)) + Math.max(...l.map((q) => q.x + q.half))) / 2, z: l[0].z }))(o.lots.map((q) => ({ ...q, half: Math.abs(Math.cos(q.yaw)) * q.w / 2 + Math.abs(Math.sin(q.yaw)) * q.d / 2 }))) : o.lots[0]
  const off = Math.hypot(o.x - box.x, o.z - box.z), t = Math.abs(((turn(o.yaw) - turn(o.lots[0].yaw) + 540) % 360) - 180), said = []
  if (off > 0.5) said.push(off.toFixed(1) + ' m from its spot')
  if (t > 1) said.push(t % 90 <= 1 || t % 90 >= 89 ? `turned ${t} degrees on its lot` : `TURNED ${t} DEGREES`)
  const floor = o.lots[0].floor
  if (o.base !== null && floor !== undefined && Math.abs(o.base - floor) > 0.3) said.push(`floor at ${o.base}, plan ${floor}`)
  if (o.ways[1]) said.push(o.ways[0] === o.ways[1] ? `all ${o.ways[1]} ways in fit` : `ONLY ${o.ways[0]} OF ${o.ways[1]} WAYS IN FIT`)
  return (off <= 0.5 && !(t > 1 && t % 90 > 1 && t % 90 < 89) && o.ways[0] === o.ways[1] ? 'yes' : 'NO') + (said.length ? ': ' + said.join(', ') : '')
}
const line = (o) => console.log(`- ${o.name}: (${o.x.toFixed(1)}, ${o.z.toFixed(1)}), scale ${+o.scale.toFixed(3)}, faces ${compass(o.yaw)} (${turn(o.yaw)} degrees), ${Math.round(o.w)} x ${Math.round(o.d)} m, floor ${o.base ?? 'on the ground'}; matches ${version}: ${against(o)}`)
const seen = new Set(), placed = new Set()
console.log(`Against plan ${version}\n`)
for (const [i, b] of builds.entries()) {
  console.log(`${i ? 'Placed only in' : 'Placed in'} ${basename(b.f)} (its own plan: ${b.version})`)
  let n = 0
  for (const o of b.out) {
    placed.add(b.models[o.id] || o.id)
    if (seen.has(o.id)) continue
    seen.add(o.id), n++, line(o)
  }
  if (!n) console.log('- none')
  console.log('')
}
console.log('Finished, placed nowhere')
const left = [...finished].filter(([id]) => !placed.has(id))
console.log(left.length ? left.map(([, name]) => '- ' + name).join('\n') : '- none')
