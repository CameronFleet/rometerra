// Pure. The hen goes away from Lucius, along the yard's edge. Nobody draws here
// and nobody is ever stuck: she weighs sixteen ways out and takes the best open one.
// Local metres. Lucius comes in at the near end (+z), the run is at the far one.
export const yard = { half:2.3,near:8.6,far:-8.6,
  // The mint's benches lie across the way, each with a gap at one end.
  benches:[{ z:3.2,x0:-2.3,x1:.5 },{ z:-2.4,x0:-.5,x1:2.3 }],
  gate:{ x:1.35,z:-8.6,wide:.75 },
  barley:{ x:-1.55,z:-7.7,r:.8 } }
export const PACE = 2.1, SHY = 2.7, CLOSE = .95
const thick = .32, gaps = yard.benches.map(b=>({ x:b.x0<=-yard.half?(b.x1+yard.half)/2:(b.x0-yard.half)/2,z:b.z }))
export const distance = (a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v))
const finite = v=>Number.isFinite(v)

export function open(x,z,r=.24) {
  if (Math.abs(x)>yard.half-r || z>yard.near-r || z<yard.far+r) return false
  return !yard.benches.some(b=>Math.abs(z-b.z)<thick+r && x>b.x0-r && x<b.x1+r)
}
export function start(old) {
  const at = (p,x,z)=>Array.isArray(p) && p.every(finite) && open(p[0],p[1]) ? { x:p[0],z:p[1] } : { x,z }
  return { me:at(old?.me,.2,8.1),hen:{ ...at(old?.hen,-1.1,5.9),yaw:Math.PI,dir:{ x:0,z:-1 },flap:0,slip:0,corner:0,idle:0,speed:0 },
    dest:null,flaps:old?.flaps||0,home:false,t:0 }
}
// Round the end of a bench, never over it.
export function way(from,to) {
  const between = yard.benches.map((b,i)=>({ b,i })).filter(({b})=>(from.z-b.z)*(to.z-b.z)<0)
    .sort((p,q)=>Math.abs(from.z-p.b.z)-Math.abs(from.z-q.b.z))
  const side = Math.sign(to.z-from.z), out = []
  for (const { b,i } of between) {
    const last = out.at(-1) || from, k = (b.z-last.z)/((to.z-last.z)||1), x = last.x+(to.x-last.x)*k
    if (x>b.x0-.35 && x<b.x1+.35) out.push({ x:gaps[i].x,z:b.z-side*(thick+.3) },{ x:gaps[i].x,z:b.z+side*(thick+.3) })
  }
  return [...out,to]
}
export function send(game,x,z) {
  const p = { x:clamp(x,-yard.half+.3,yard.half-.3),z:clamp(z,yard.far+.3,yard.near-.3) }
  if (!open(p.x,p.z,.28)) {
    // A tap on a bench: the nearer long side of it.
    const b = yard.benches.find(b=>Math.abs(p.z-b.z)<thick+.3)
    p.z = b.z+(game.me.z>b.z?1:-1)*(thick+.32)
  }
  game.dest = way(game.me,p)
}
function choose(hen,me) {
  const d = distance(hen,me)||1, ax = (hen.x-me.x)/d, az = (hen.z-me.z)/d
  const gx = yard.gate.x-hen.x, gz = yard.gate.z-hen.z, g = Math.hypot(gx,gz)||1
  let best = hen.dir, most = -Infinity
  for (let i=0;i<16;i++) {
    const x = Math.sin(i*Math.PI/8), z = Math.cos(i*Math.PI/8)
    if (!open(hen.x+x*.16,hen.z+z*.16)) continue
    let score = 1.5*(x*ax+z*az)+.55*(x*hen.dir.x+z*hen.dir.z)
    if (!open(hen.x+x*.5,hen.z+z*.5)) score -= .9
    // She likes a wall beside her.
    if (!open(hen.x+x*.4+z*.42,hen.z+z*.4-x*.42) || !open(hen.x+x*.4-z*.42,hen.z+z*.4+x*.42)) score += .3
    if (g<2.4) score += .9*(x*gx+z*gz)/g
    if (score>most) { most = score; best = { x,z } }
  }
  return best
}
// The longest open way along a wall.
function out(hen,me) {
  let best = hen.dir, most = -Infinity
  for (let i=0;i<16;i++) {
    const x = Math.sin(i*Math.PI/8), z = Math.cos(i*Math.PI/8)
    let n = 0
    while (n<22 && open(hen.x+x*(n+1)*.1,hen.z+z*(n+1)*.1)) n++
    const score = n*.1+.6*distance({ x:hen.x+x*n*.1,z:hen.z+z*n*.1 },me)
    if (score>most) { most = score; best = { x,z } }
  }
  return best
}
export const onGrain = hen=>distance(hen,yard.barley)<yard.barley.r
// One step. Returns what the picture and the sound need to know.
export function tick(game,dt) {
  const { me,hen } = game, events = []
  if (game.home) return events
  game.t += dt
  let left = PACE*dt
  me.moving = false
  while (game.dest?.length && left>0) {
    const to = game.dest[0], d = distance(me,to)
    if (d>.01) { me.yaw = Math.atan2(to.x-me.x,to.z-me.z); me.moving = true }
    const k = left<d ? left/d : 1
    const x = me.x+(to.x-me.x)*k, z = me.z+(to.z-me.z)*k
    left -= d
    if (k===1) game.dest.shift()
    // Along the bench if a corner of it is in the way.
    if (open(x,z,.12)) { me.x = x; me.z = z }
    else if (open(x,me.z,.12)) me.x = x
    else if (open(me.x,z,.12)) me.z = z
    else game.dest = null
  }
  if (hen.entering) {
    // From here she knows the way herself.
    const to = { x:yard.gate.x,z:hen.z>yard.gate.z+.35 && Math.abs(hen.x-yard.gate.x)>.2 ? hen.z-.25 : yard.gate.z-1.3 }
    const d = distance(hen,to)||1, k = Math.min(1,1.25*dt/d)
    hen.dir = { x:(to.x-hen.x)/d,z:(to.z-hen.z)/d }
    hen.x += (to.x-hen.x)*k
    hen.z += (to.z-hen.z)*k
    hen.speed = 1.25
    if (hen.z<yard.gate.z-1.2) { game.home = true; events.push('home') }
  } else {
    const d = distance(hen,me), fear = onGrain(hen) ? 1.7 : SHY
    if (hen.flap>0) hen.flap -= dt
    else if (d<CLOSE) { hen.flap = .55; game.flaps++; events.push('flap') }
    if (hen.flap>0) hen.speed = 3.2
    else if (d<fear) hen.speed = 1.7-.95*clamp((d-CLOSE)/(fear-CLOSE),0,1)
    else hen.speed = 0
    if (hen.speed) {
      hen.idle = 0
      // Cornered: nothing leads away from him, so she slips out past his feet.
      hen.corner = !hen.slip && hen.stood ? hen.corner+dt : 0
      if (hen.corner>.4) { hen.slip = .8; hen.dir = out(hen,me); events.push('flap'); game.flaps++ }
      if (hen.slip>0) { hen.slip = Math.max(0,hen.slip-dt); hen.speed = 3.2 }
      else hen.dir = choose(hen,me)
    }
    else {
      hen.idle += dt
      const b = distance(hen,yard.barley)
      if (hen.idle>1.2 && b<2.4 && b>.25) { hen.speed = .5; hen.dir = { x:(yard.barley.x-hen.x)/b,z:(yard.barley.z-hen.z)/b } }
    }
    const was = { x:hen.x,z:hen.z }
    for (let go=hen.speed*dt; go>1e-6; go-=.1) {
      const s = Math.min(.1,go), x = hen.x+hen.dir.x*s, z = hen.z+hen.dir.z*s
      if (open(x,z)) { hen.x = x; hen.z = z }
      else if (open(x,hen.z)) hen.x = x
      else if (open(hen.x,z)) hen.z = z
    }
    // Getting somewhere, or only treading on the spot?
    hen.dx = (hen.dx||0)*Math.exp(-dt*4)+hen.x-was.x
    hen.dz = (hen.dz||0)*Math.exp(-dt*4)+hen.z-was.z
    hen.stood = Math.hypot(hen.dx,hen.dz)<.11
    if (hen.flap<=0 && Math.abs(hen.x-yard.gate.x)<yard.gate.wide+.1 && hen.z<yard.gate.z+.85) { hen.entering = true; events.push('gate') }
  }
  const turn = Math.atan2(hen.dir.x,hen.dir.z)-hen.yaw
  hen.yaw += Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*11))
  return events
}
export const stage = hen=>yard.benches.filter(b=>hen.z<b.z-thick).length
// Where she ought to go next, and the spot behind her from which she would.
export function behind({ hen,me }) {
  const i = stage(hen), b = yard.benches[i]
  let to
  if (b) {
    const g = gaps[i]
    to = Math.abs(hen.x-g.x)<.75 ? { x:g.x,z:hen.z-2 } : { x:g.x,z:Math.max(b.z+.62,Math.min(hen.z,b.z+1.2)) }
  } else to = hen.z>yard.far+1.1 && hen.x<yard.gate.x-1 ? { x:hen.x,z:yard.far+.3 } : { x:yard.gate.x,z:Math.min(hen.z,yard.far+.6) }
  const l = distance(hen,to)||1, x = (to.x-hen.x)/l, z = (to.z-hen.z)/l
  const fit = p=>({ x:clamp(p.x,-yard.half+.32,yard.half-.32),z:clamp(p.z,yard.far+.32,yard.near-.32) })
  const at = r=>fit({ x:hen.x-x*r,z:hen.z-z*r })
  // In a corner the wall is behind her. Come at her from the end of it.
  let p = at(onGrain(hen)?1.35:1.5)
  if (distance(p,hen)<1.05) p = fit({ x:hen.x-x*.5+(Math.abs(x)>.5?-Math.sign(x)*.1:(hen.x>0?-1:1)*1.3),z:hen.z+1.35 })
  // Never through her: go round at arm's length.
  const dx = p.x-me.x, dz = p.z-me.z, k = clamp(((hen.x-me.x)*dx+(hen.z-me.z)*dz)/(dx*dx+dz*dz||1),0,1)
  if (k>.05 && k<.95 && Math.hypot(me.x+dx*k-hen.x,me.z+dz*k-hen.z)<1) {
    const sides = [1,-1].map(s=>fit({ x:hen.x+z*s*1.5,z:hen.z-x*s*1.5 }))
    p = sides.sort((a,b)=>distance(b,hen)-distance(a,hen) || distance(a,me)-distance(b,me))[0]
  }
  if (!open(p.x,p.z,.28)) p.z += p.z>(yard.benches.find(b=>Math.abs(p.z-b.z)<thick+.3)?.z??p.z-1) ? .5 : -.5
  return p
}
export const save = ({ me,hen,flaps })=>({ me:[+me.x.toFixed(2),+me.z.toFixed(2)],hen:[+hen.x.toFixed(2),+hen.z.toFixed(2)],flaps })
