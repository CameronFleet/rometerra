// One build of the game with a given Rome and a given Ostia, for tests/mapsave-places.test.js. The second Ostia is made
// up: every position 1.2 times as far from its centre.
import { parentPort, workerData } from 'node:worker_threads'
import { regions, registerRegion } from '../src/map/regions.js'
import { ostia } from '../src/ostia/ostia.js'
if (workerData.ostia > 1) {
  const c = { x: 2380, z: 20 },
    k = 1.2
  const out = (p) => ({ x: Math.round(c.x + (p.x - c.x) * k), z: Math.round(c.z + (p.z - c.z) * k) })
  const back = (p) => ({ x: Math.round(c.x + (p.x - c.x) / k), z: Math.round(c.z + (p.z - c.z) / k) })
  const [x0, x1, z0, z1] = ostia.bounds,
    a = out({ x: x0, z: z0 }),
    b = out({ x: x1, z: z1 }),
    land = out(ostia.arrival)
  registerRegion({
    ...ostia,
    bounds: [a.x, b.x, a.z, b.z],
    arrival: { ...ostia.arrival, ...land },
    open: (x, z) => ostia.open(back({ x, z }).x, back({ x, z }).z),
    map: { version: 2, bounds: ostia.bounds, forward: out, back },
  })
}
const { restore } = await import('../src/game/game.js')
const { saveFile } = await import('../src/map/mapsave.js')
const { walkable, nearest } = await import('../src/city/world.js')
const { regionOf } = await import('../src/map/regions.js')
parentPort.on('message', ({ id, op, value }) => {
  const s = op === 'open' ? restore(value, null) : null
  parentPort.postMessage({
    id,
    value:
      op === 'open'
        ? s && { s, where: regionOf(s)?.id || 'rome', free: [s, ...s.ground, ...(s.watch.board?.foes || [])].every((p) => walkable(p.x, p.z)) }
        : op === 'write'
          ? JSON.stringify(saveFile(value))
          : op === 'nearest'
            ? nearest(value)
            : { bounds: regions.ostia.bounds, arrival: regions.ostia.arrival },
  })
})
parentPort.postMessage('ready')
