// Pure. A jar with a foot too narrow to stand on, full to the lip. A tap near by
// is a steady step, a tap far off is a hurry, and a hurry rocks the water.
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v))
const gap = (a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
// SIDE: the step shown to him never lies further to one side, or it would be outside a phone's picture.
export const STEADY = 1.6, HURRY = 2.8, FAR = 3.4, half = 2.1, SIDE = 1.2
// Three stretches of real street. Whoever crosses keeps to his own line.
export const stretches = {
  arch:{ long:20,things:[{ kind:'trough',x:-1.2,z:5.2,r:.75 },{ kind:'dog',x:.95,z:.6,r:.6 }],
    walkers:[{ kind:'porter',z:-4.6,x0:-1.7,x1:1.7,speed:.95,at:.1,r:.5 }] },
  foot:{ long:20,things:[{ kind:'crates',x:1.25,z:-1.2,r:.7 }],
    walkers:[{ kind:'fuller',z:4.4,x0:-1.7,x1:1.7,speed:1.05,at:.6,r:.5 },{ kind:'runner',z:-5.4,x0:-1.8,x1:1.8,speed:1.5,at:.2,r:.45 }] },
  lip:{ long:14,things:[{ kind:'basket',x:-1.15,z:3.1,r:.6 }],
    walkers:[{ kind:'vendor',z:-1.2,x0:-1.6,x1:1.6,speed:.8,at:.5,r:.5 }] }
}
// To and fro, with a moment's rest at either side.
export function walker(w,t) {
  const wide = w.x1-w.x0, leg = wide/w.speed+.9, u = ((t/leg+w.at)%2+2)%2, back = u>1
  const k = clamp((u%1)*leg/(leg-.9),0,1)
  return { x:back?w.x1-wide*k:w.x0+wide*k,z:w.z,yaw:back?-Math.PI/2:Math.PI/2,moving:k<1 }
}
export function start(id,spills=0) {
  const s = stretches[id]
  return { id,s,t:0,x:0,z:s.long/2-1,vx:0,vz:0,yaw:Math.PI,lean:0,slosh:0,dest:null,hurry:false,bump:0,still:0,spills,spilt:false,arrived:false }
}
export function send(j,x,z) {
  if (j.spilt || j.arrived) return
  const p = { x:clamp(x,-half+.3,half-.3),z:clamp(z,-j.s.long/2+.9,j.s.long/2-.4) }
  j.hurry = gap(j,p)>FAR
  j.dest = p
  j.held = 0
}
// After two wet feet somebody steadies the jar for him.
export const lip = j=>j.spills>1 ? 1.6 : 1
export function tick(j,dt) {
  const events = []
  for (let left=dt; left>1e-6; left-=.05) for (const e of step(j,Math.min(.05,left))) if (!events.includes(e)) events.push(e)
  return events
}
function step(j,dt) {
  const events = []
  if (j.spilt || j.arrived) return events
  j.t += dt
  j.bump = Math.max(0,j.bump-dt)
  let vx = 0, vz = 0
  if (j.dest) {
    const d = gap(j,j.dest), v = Math.min(j.hurry?HURRY:STEADY,d*4)
    if (d<.06) j.dest = null
    else { vx = (j.dest.x-j.x)/d*v; vz = (j.dest.z-j.z)/d*v }
    // Step round what stands still, on the side with more room.
    for (const o of j.s.things) {
      const ox = o.x-j.x, oz = o.z-j.z, near = Math.hypot(ox,oz)||1, into = (ox*vx+oz*vz)/near
      if (near>o.r+.6 || into<=0) continue
      const s = Math.abs(ox)>.25 ? -Math.sign(ox) : -Math.sign(o.x)
      vx += -ox/near*into+s*Math.abs(oz/near)*into
      vz -= oz/near*into*.8
    }
  }
  // Legs answer at once, water does not.
  const k = 1-Math.exp(-dt*7), ax = (vx-j.vx)*k, az = (vz-j.vz)*k
  j.vx += ax
  j.vz += az
  let x = clamp(j.x+j.vx*dt,-half+.25,half-.25), z = clamp(j.z+j.vz*dt,-j.s.long/2+.8,j.s.long/2-.3)
  for (const o of j.s.things) {
    const d = Math.hypot(x-o.x,z-o.z)||1, r = o.r+.28
    if (d<r) { x = clamp(o.x+(x-o.x)/d*r,-half+.25,half-.25); z = o.z+(z-o.z)/d*r }
  }
  const speed = Math.hypot(j.vx,j.vz)
  j.x = x
  j.z = z
  if (speed>.2) { j.yaw += turn(Math.atan2(j.vx,j.vz)-j.yaw)*(1-Math.exp(-dt*9)); j.still = 0 }
  else j.still += dt
  j.moving = speed>.2
  j.slosh += Math.hypot(ax,az)*.13+(speed>2 ? .66*dt : 0)
  j.slosh *= Math.exp(-dt*(speed>.4 ? .8 : 2))
  for (const w of j.s.walkers) {
    const p = walker(w,j.t), d = gap(p,j)
    if (d<w.r+.3 && !j.bump) {
      j.bump = 1.3
      j.slosh += .55
      j.vx = (j.x-p.x)/(d||1)*1.6
      j.vz = (j.z-p.z)/(d||1)*1.6
      j.dest = null
      events.push('bump')
    }
  }
  j.lean = clamp(j.lean+(j.vx*.1-j.lean)*(1-Math.exp(-dt*4)),-.4,.4)
  if (j.slosh>lip(j)) { j.spilt = true; j.spills++; events.push('spill') }
  else if (j.slosh>.62*lip(j)) events.push('wobble')
  if (j.z<-j.s.long/2+1.35 && !j.spilt) { j.arrived = true; events.push('arrived') }
  return events
}
const turn = a=>Math.atan2(Math.sin(a),Math.cos(a))
// How far it still is from every spot, round whatever stands still: worked out once for each stretch.
const ways = new Map()
function way(s) {
  if (ways.has(s)) return ways.get(s)
  const d = .3, cols = 13, end = -s.long/2+.95, rows = Math.ceil((s.long/2-.3-end)/d)+1, far = new Float64Array(cols*rows).fill(Infinity)
  const tight = (i,k)=>s.things.some(o=>Math.hypot(o.x-(i-6)*d,o.z-end-k*d)<o.r+.36) ? 6 : 1
  const open = new Set()
  for (let i=0;i<cols;i++) { far[i] = Math.abs(i-6)*.05; open.add(i) }
  while (open.size) {
    let at = -1
    for (const n of open) if (at<0 || far[n]<far[at]) at = n
    open.delete(at)
    const i = at%cols, k = (at-i)/cols
    for (let a=-1;a<=1;a++) for (let b=-1;b<=1;b++) {
      const x = i+a, z = k+b, n = z*cols+x
      if (!a && !b || x<0 || x>=cols || z<0 || z>=rows) continue
      const cost = far[at]+Math.hypot(a,b)*d*Math.max(tight(i,k),tight(x,z))
      if (cost<far[n]-1e-9) { far[n] = cost; open.add(n) }
    }
  }
  const read = (x,z)=>far[Math.round(clamp((z-end)/d,0,rows-1))*cols+Math.round(clamp(x/d+6,0,cols-1))]
  ways.set(s,read)
  return read
}
// The next steady step with nobody in it, or null: wait for him to pass.
export function next(j) {
  const end = -j.s.long/2+.95
  if (j.slosh>.5*lip(j)) return null
  const left = way(j.s), here = left(j.x,j.z)
  let best = null, least = Infinity
  for (const dz of [2.5,1.5,.7,0,-.7]) for (let i=-6;i<=6;i++) {
    const p = { x:i*.3,z:clamp(j.z-dz,end,j.s.long/2-.5) }, far = left(p.x,p.z)
    if (gap(p,j)>FAR-.2 || Math.abs(p.x-j.x)>SIDE || gap(p,j)<.45 && p.z>end || far>here-.25 && p.z>end) continue
    let free = true
    for (let n=1;n<=10 && free;n++) {
      const k = n/10, x = j.x+(p.x-j.x)*k, z = j.z+(p.z-j.z)*k, t = j.t+k*gap(p,j)/STEADY
      for (const o of j.s.things) { const d = Math.hypot(o.x-x,o.z-z); if (d<o.r+.34 && d<gap(o,j)-.02) free = false } // (away from it is fine)
      for (const w of j.s.walkers) for (const more of [0,.35,.7]) { const q = walker(w,t+more); if (Math.hypot(q.x-x,q.z-z)<w.r+.55) free = false }
    }
    const cost = far+Math.abs(p.x)*.12+Math.abs(p.x-j.x)*.2
    if (free && cost<least) { least = cost; best = p }
  }
  return best
}
