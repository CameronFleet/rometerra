import { great, shut, without, within } from '../../src/landmarks/great.js'
import { walkable } from '../../src/city/world.js'

// Clodia's house as it stands on the Palatine. All positions are the plan's own metres: +v is
// the lane, the garden lies at -v. The smaller map has no such house. There the same four
// doorways stand as curtained frames round a garden court by the litters.
const real = great['house-clodia']
export const large = !!real
export const lot = real || { x:15,z:106,yaw:0,c:1,s:0 }
// While its rooms are still on their way the game hangs painted boards where the doors stand open
// (great.js: shut). A scene inside waits for them, or a board stands across its picture.
export const loading = at=>large && shut.has('house-clodia') && (([u,v])=>Math.abs(u)<lot.w/2 && Math.abs(v)<lot.d/2)(within(lot,at.x,at.z))
export const world = (u,v)=>without(lot,u,v)
export const plan = (x,z)=>within(lot,x,z)

// Where the guests stop to be placed, and where the next ones wait for their turn.
export const stop = [0,-3.4]
// (Between the hall and the kitchen, so that they stand in nobody’s doorway.)
export const queue = [[2,.6],[3,1.2]]
export const entry = large ? [0,8] : [0,4.6]
// u, v: the middle of the opening. face: the way it looks (0 is towards the lane).
export const doors = large ? {
  dining:{ u:-6.6,v:-13.4,face:Math.PI/2,w:3.0,h:3.3,seats:[[-8.3,-13.4],[-7.55,-14.4],[-7.55,-12.4]] },
  quiet:{ u:-8.2,v:5.2,face:Math.PI,w:2.4,h:2.9,seats:[[-8.3,8.3],[-10.6,8.9]] },
  hall:{ u:0,v:5.2,face:Math.PI,w:3.7,wide:5.4,h:3.1,seats:[[-4.2,9.4],[4.2,10.2],[-3.3,13.9]] },
  kitchen:{ u:10.1,v:5.2,face:Math.PI,w:2.5,h:2.8,seats:[[10.6,7.0],[8.2,7.3]] }
} : {
  dining:{ u:-4.4,v:-9.4,face:.63,w:2.6,h:3,seats:[[-5.2,-10.6],[-6.3,-9.9],[-4.1,-11.2]] },
  quiet:{ u:-5.4,v:1.8,face:2.33,w:2.4,h:2.9,seats:[[-6.4,2.8],[-7.3,2]] },
  hall:{ u:0,v:3.6,face:Math.PI,w:2.6,h:3.1,seats:[[-1.1,5.6],[1.3,5.7],[-2.4,6.1]] },
  kitchen:{ u:5.6,v:1.8,face:-2.33,w:2.4,h:2.8,seats:[[6.6,2.8],[7.4,2]] }
}
// The way to turn to look at a doorway from where the guest stands.
export const bearing = id=>Math.atan2(doors[id].u-stop[0],doors[id].v-stop[1])

// Can a man stand here? The house's own plan keeps him clear of walls, columns and furniture.
const known = new Map()
export function open(u,v) {
  // Asked thousands of times on every walk: remember each few centimetres.
  const i = Math.round(u*25), j = Math.round(v*25), key = i*4096+j
  if (!known.has(key)) known.set(key,stand(i/25,j/25))
  return known.get(key)
}
function stand(u,v) {
  if (real) return real.plan.inside.floor(u,v)!==null
  for (const d of Object.values(doors)) {
    // Between the posts, or right round the frame and its curtains.
    const x = u-d.u, z = v-d.v, c = Math.cos(d.face), s = Math.sin(d.face), across = x*c-z*s, deep = x*s+z*c
    if (Math.abs(deep)<.4 && Math.abs(across)>d.w/2-.3 && Math.abs(across)<d.w/2+1.35) return false
  }
  const p = world(u,v)
  return walkable(Math.round(p.x),Math.round(p.z))
}
