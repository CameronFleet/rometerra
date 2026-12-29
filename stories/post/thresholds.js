import { great, without } from '../../src/landmarks/great.js'
import { homes } from '../../src/buildings/houses.js'
import { toWorld } from '../../src/city/streetplan.js'
import { nearest, sites, walkable } from '../../src/city/world.js'

// Use the door after the city's own lot stretch, reflection and rotation.
// Put the ring on the open side of the threshold. Prefer a broad, usable
// approach over a closer door facing straight into its neighbour.
function entrance(site, quay) {
  let best, score = Infinity
  for (const home of homes) {
    if (Math.hypot(home.x - site.x, home.z - site.z) > 115) continue
    const [u,v] = home.door
    const point = (a,b) => {
      const [x,z] = toWorld(home, u + a, v + b)
      return { x, z }
    }
    const clear = (x,z) => {
      const p = point(x,z)
      return walkable(Math.round(p.x), Math.round(p.z))
    }
    const distance = quay ? 2.43 : 4.6
    const p = point(0,distance)
    if (!clear(0,distance)) continue
    let cost = Math.hypot(p.x - site.x, p.z - site.z)
    if (cost >= score) continue
    for (const x of [-3,-1,0,1,3]) {
      for (const z of [1,2,3,4,5,6,7,8]) if (!clear(x,z)) cost += 1.2
    }
    for (let i = 9; i < 19; i++) if (!clear(0,i)) cost += 2
    if (home.sign !== 'INSVLA' && home.sign !== 'DOMVS') cost += 7
    if (cost >= score) continue
    score = cost
    const front = { ...point(quay ? 0 : .86, quay ? 2.43 : 1.12), yaw: home.yaw }
    best = { ...nearest(p), front, door: point(0,0), model: home.k }
  }
  return best
}

export const thresholds = { forum: entrance(sites.flavia, false), quay: entrance(sites.nia, true) }

// The snatch takes the fight into the lane, off the raised kerb.
const { forum } = thresholds
forum.court = nearest({ x: forum.x - (great.capitol ? 0 : 5), z: forum.z + 6 })

export function approach(key, site) {
  // The city leaves the contact visible during a film. Flavia approaches
  // from the right, so keep her street marker beyond that edge of frame.
  if (key === 'flavia') {
    const [x, z] = toWorld(forum.front, 10, 4)
    return nearest({ x, z })
  }
  // The temple venue is inside the cella. Muster on the public terrace
  // between the west stair and the altar, facing along the temple axis.
  if (key === 'capitol' && great.capitol) {
    const temple = great.capitol
    return { ...nearest(without(temple, -6, 44)), yaw: temple.yaw }
  }
  // Keep the walk pin on the public route. The tenant comes down
  // beside the real cloth, towards the open lane on its north side.
  if (key === 'loom') return { ...nearest(site), court: { x: site.x - 2.25, z: site.z - 2, yaw: Math.PI } }
  // Leave room for the full stroke of the tongs outside the kiln wall.
  if (key === 'kiln') return nearest({ x: site.x, z: site.z + 4 })
  return thresholds[key] || nearest(site)
}
