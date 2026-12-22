// Puts what stands in the game beside the published page: live.js, city-map.js and the map's picture. Nothing else changes, no release is needed.
// node tools/live.mjs <folder> [map folder]      The map is the one painted from the same build of the game, or the folder given.
import { readFileSync, writeFileSync, copyFileSync, existsSync } from 'node:fs'
const from = process.env.LIVE || '/private/tmp/claude-502/s/747421856495/scratchpad', [out, given] = process.argv.slice(2)
const read = (file) => { const t = readFileSync(file, 'utf8'), at = t.indexOf('export default'); return JSON.parse(t.slice(at + 14).trim().replace(/;$/, '')) } // data only: nothing in it is run
const plain = (v) => String(v ?? '').replace(/^v/, '')
let live
try {
  live = read(from + '/live.js')
  if (live.sample || !live.models || !Object.keys(live.models).length) throw new Error('a sample, or empty')
} catch (e) { console.error('live.js:', e.message); process.exit(1) }
const save = (name, q) => writeFileSync(`${out}/${name}`, 'export default ' + JSON.stringify(q) + '\n')
save('live.js', live)
const folder = given || `${from}/map-picture/${live.commit}`, files = ['live.js', 'city-map.js']
try {
  const map = read(folder + '/city-map.js')
  if (plain(map.plan) !== plain(live.plan)) throw new Error(`the map shows plan ${map.plan}, the game has ${live.plan}`)
  if (!/^[\w.-]+$/.test(map.file) || !existsSync(`${folder}/${map.file}`)) throw new Error('no picture')
  copyFileSync(`${folder}/${map.file}`, `${out}/${map.file}`); save('city-map.js', map); files.push(map.file)
} catch (e) { // an older map would mark the wrong spots: rather none, and the page says so
  save('city-map.js', null); console.error(`NOTE: no map for build ${live.commit} (${e.message}). The page says the map is being repainted.`)
}
console.log(`${out}: ${files.join(', ')} (build ${live.commit}, plan ${live.plan}, ${live.updated})`)
