// Writes what the multiplayer server needs to know of a map: how far it goes, where Cacus's fire pit is, and where each
// rival stands (rome-mp/map2.json; docs/BIGGER-ROME.md). Run again whenever the bigger city's plan changes:
//   ROME_MAP=2 node tools/export-map.js > tools/rome-mp2/map2.json     then put the same file into server.patch (docs/BIGGER-ROME.md)
import { MAP } from '../src/map/extent.js'
import { foeTable } from '../src/arena/foes.js'
import { arena } from '../src/arena/boss-data.js'
const [minX, maxX, minZ, maxZ] = MAP.bounds
process.stdout.write(JSON.stringify({ bounds: { minX, maxX, minZ, maxZ }, arena: { x: arena.x, z: arena.z }, turf: foeTable() }) + '\n')
