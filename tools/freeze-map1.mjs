// The buildings of map 1, written down before the city grows: node tools/freeze-map1.mjs > map-1.js
// The bigger city no longer knows where the old houses stood, and a save made in one needs it (mapsave.js). Run it on
// the last build of map 1; tests/mapsave.test.js says when it is out of date.
import { shops, landmarkLots } from '../src/city/world.js'
import { landmark, landmarkPlots } from '../src/landmarks/landmarks.js'
import { MAP } from '../src/map/extent.js'
if (MAP.version !== 1) throw Error('run this with map 1')
const row = (o) => [o.x, o.z, o.w, o.d, Math.round((o.yaw || 0) * 10000)].map((n) => +(+n).toFixed(1)).join(',')
const lines = (list) => list.join(' ').replace(/(.{100,118}) /g, '$1\n')
export const frozen = () => `// Map 1's buildings, from tools/freeze-map1.mjs. Do not edit. x, z, width, depth, yaw in ten-thousandths; a building without a
// yaw stands square. Only mapsave.js reads this.
export const LOTS = \`
${lines([...landmarkLots.filter((o) => !landmark[o.kind]), ...landmarkPlots].map((o) => o.kind + ',' + row(o)))}
\`
export const SHOPS = \`
${lines(shops.map(row))}
\`
`
if (process.argv[1]?.endsWith('freeze-map1.mjs')) process.stdout.write(frozen())
