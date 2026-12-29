// Writes Cacus's numbers for the multiplayer server (rome-mp/cacus.json). Run after changing boss-data.js `cacus`:
//   node tools/export-boss.js > ~/little-stalling-server/server/rome-mp/cacus.json
// tests/boss.test.js checks the server copy still matches.
import { cacus } from '../src/arena/boss-data.js'
process.stdout.write(JSON.stringify(cacus) + '\n')
