// Several people walking to different rooms at once. Pure: no pictures, no city.
// Positions are [u,v] in one frame, open(u,v) says where a man can stand.
const cell = .4
const gap = (a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])

// A straight step or leg, with a hand's breadth to spare on both sides. Where he stands
// now may be tighter than that.
const roomy = (u,v,open)=>open(u+.07,v) && open(u-.07,v) && open(u,v+.07) && open(u,v-.07)
export function clear(a,b,open) {
  const l = gap(a,b), n = Math.ceil(l/.06), tight = !roomy(...a,open)
  for (let i=0;i<=n;i++) {
    const u = a[0]+(b[0]-a[0])*i/(n || 1), v = a[1]+(b[1]-a[1])*i/(n || 1)
    if (!open(u,v)) return false
    if (!roomy(u,v,open) && !(tight && l*i/(n || 1)<.3)) return false
  }
  return true
}
// The shortest way through the doorways, then pulled straight.
export function route(from,to,open) {
  if (clear(from,to,open)) return [to]
  const key = (i,j)=>i*4096+j, base = [from[0]-1024*cell,from[1]-1024*cell]
  const at = (i,j)=>[base[0]+i*cell,base[1]+j*cell], cost = new Map(), back = new Map(), heap = []
  const push = row=>{ let i = heap.push(row)-1; while (i) { const p = (i-1)>>1; if (heap[p][0]<=row[0]) break; heap[i] = heap[p]; i = p } heap[i] = row }
  const pop = ()=>{
    const top = heap[0], last = heap.pop()
    if (heap.length) {
      let i = 0
      for (;;) { let k = 2*i+1; if (k>=heap.length) break; if (k+1<heap.length && heap[k+1][0]<heap[k][0]) k++; if (heap[k][0]>=last[0]) break; heap[i] = heap[k]; i = k }
      heap[i] = last
    }
    return top
  }
  cost.set(key(1024,1024),0)
  push([0,1024,1024,0])
  let end
  for (let n=0;heap.length && n<40000;n++) {
    const [,i,j,c] = pop(), p = at(i,j)
    if (c>cost.get(key(i,j))) continue
    if (gap(p,to)<=cell*1.5 && clear(p,to,open)) { end = [i,j]; break }
    for (let x=-1;x<=1;x++) for (let y=-1;y<=1;y++) if (x || y) {
      const q = at(i+x,j+y)
      if (!open(...q) || !clear(p,q,open)) continue
      const d = c+Math.hypot(x,y)*cell, k = key(i+x,j+y)
      if (d>=(cost.get(k) ?? Infinity)-1e-9) continue
      cost.set(k,d)
      back.set(k,[i,j])
      push([d+gap(q,to),i+x,j+y,d])
    }
  }
  if (!end) return null
  const raw = [to]
  for (let p=end;p;p=back.get(key(...p))) raw.unshift(at(...p))
  raw[0] = from
  const out = []
  for (let i=0;i<raw.length-1;) {
    let j = raw.length-1
    while (j>i+1 && !clear(raw[i],raw[j],open)) j--
    out.push(raw[j])
    i = j
  }
  return out
}

export const room = .85 // two people keep this far apart, shoulder to shoulder
// Who was sent first has the right of way. Everybody else steps aside for him, or waits.
export function flow(open) {
  const people = []
  const find = id=>people.find(p=>p.id===id)
  function add(id,at,speed=2.6) {
    const p = { id,at:[...at],speed,way:[],yaw:null,rank:0,held:0,seated:false,moving:false }
    people.push(p)
    return p
  }
  let rank = 0
  function send(id,to,seat=false) {
    const p = find(id), way = route(p.at,to,open)
    if (!way) return false
    Object.assign(p,{ way,goal:[...to],rank:++rank,held:0,seat,seated:false })
    return true
  }
  // Out of the way of a man coming along d, to whichever side has room.
  function aside(p,from,d,far) {
    const x = p.at[0]-from[0], y = p.at[1]-from[1], side = x*d[1]-y*d[0]>=0 ? 1 : -1
    for (const s of [side,-side]) {
      const q = [p.at[0]+d[1]*s*far,p.at[1]-d[0]*s*far]
      if (!clear(p.at,q,open)) continue
      if (people.some(o=>o!==p && !o.seated && gap(q,o.at)<Math.min(.55,gap(p.at,o.at)))) continue
      p.at = q
      p.aside = true
      return true
    }
    return false
  }
  function step(p,dt) {
    p.moving = false
    if (!p.way.length) return
    // Pushed off his line: go round the corner again, not through it.
    if (p.aside && !clear(p.at,p.way[0],open)) {
      const way = route(p.at,p.goal,open)
      if (!way) return
      p.way = way
    }
    p.aside = false
    const to = p.way[0], l = gap(p.at,to)
    const d = l>1e-6 ? [(to[0]-p.at[0])/l,(to[1]-p.at[1])/l] : [0,0]
    let far = Math.min(l,p.speed*dt)
    const next = [p.at[0]+d[0]*far,p.at[1]+d[1]*far]
    let wait = false
    for (const o of people) {
      if (o===p || o.seated) continue
      const now = gap(p.at,o.at), then = gap(next,o.at)
      if (then>=room || then>=now) continue
      if (o.way.length && o.rank<p.rank) {
        // He goes first. Meet him head-on and step aside as well.
        wait = true
        const t = o.way[0], m = gap(o.at,t) || 1, h = [(t[0]-o.at[0])/m,(t[1]-o.at[1])/m]
        if (h[0]*d[0]+h[1]*d[1]<.3) aside(p,o.at,h,dt*1.9)
      } else if (!aside(o,p.at,d,dt*2.2) || then<.5) far *= .35
    }
    p.held = wait ? p.held+dt : 0
    // Nobody waits for ever: after two seconds he squeezes past.
    if (wait && p.held<2) return
    p.at = [p.at[0]+d[0]*far,p.at[1]+d[1]*far]
    if (far>0) { p.yaw = Math.atan2(d[0],d[1]); p.moving = true }
    if (gap(p.at,to)<.03) {
      p.way.shift()
      if (!p.way.length) p.seated = p.seat
    }
  }
  return { people,find,add,send,
    tick(dt) { for (let t=dt;t>1e-6;t-=.05) for (const p of [...people].sort((a,b)=>a.rank-b.rank)) step(p,Math.min(.05,t)) },
    get walking() { return people.some(p=>p.way.length) } }
}
