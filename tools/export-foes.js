// Writes the rival table the multiplayer server needs (rome-mp/turf.json): where each rival stands,
// its level and whether it attacks on sight. Run after changing world.js `zones`:
//   node tools/export-foes.js > ~/little-stalling-server/server/rome-mp/turf.json
// tests/foes.test.js checks the server copy still matches.
import { foeTable } from '../src/arena/foes.js'
process.stdout.write(JSON.stringify(foeTable()) + '\n')
