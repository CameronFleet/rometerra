// One older build in a process of its own (its plan is its own too), for tests/mapsave-turned.test.js:
//   node tests/older-build.js <folder> < jobs.json      jobs: [{ text }, { text, step: [dx, dz] }, { at: [x, z] }, { park: [x0, x1, z0, z1, every] }]
// It opens each save as that build's page would, lets him take the step, and says where he is and what the build writes.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { join } from 'node:path'
const get = (f) => import(pathToFileURL(join(process.argv[2], f)))
const { fresh, restore } = await get('game.js'), { saveFile } = await get('mapsave.js'), { walkable, nearest } = await get('world.js')
const out = []
const say = (s) => out.push({ x: s.x, z: s.z, free: walkable(s.x, s.z), text: JSON.stringify(saveFile(s)) })
for (const job of JSON.parse(readFileSync(0, 'utf8'))) {
  if (job.park) {
    const [x0, x1, z0, z1, every] = job.park
    let n = 0
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) if (walkable(x, z) && n++ % every === 0) say({ ...fresh(), x, z, gold: 77 })
    continue
  }
  const s = job.at ? { ...fresh(), x: job.at[0], z: job.at[1] } : restore(job.text, null)
  if (!s) { out.push(null); continue }
  if (job.step) Object.assign(s, nearest({ x: s.x + job.step[0], z: s.z + job.step[1] }))
  say(s)
}
process.stdout.write(JSON.stringify(out))
