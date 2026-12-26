// Pure. Two small pieces of work: a sack under a wandering stream, and a pan of
// spelt that wants shaking. Neither can be lost, only done a little longer.
const legs = [-.75,.55,-.15,.9,-.5,.35]
export const LEG = 2.7
// The chute tips before the stream moves, so there is time to follow it.
export function stream(t) {
  const i = Math.floor(t/LEG), u = t/LEG-i, from = legs[i%legs.length], to = legs[(i+1)%legs.length]
  const k = Math.max(0,Math.min(1,(u-.8)/.2))
  return { x:from+(to-from)*k*k*(3-2*k),tip:u>.62 ? Math.sign(to-from) : 0,to:u>.62 ? to : from }
}
export const mill = ()=>({ t:0,x:0,dest:0,fill:0,lost:0 })
export function pour(m,dt) {
  for (let left=dt; left>1e-6; left-=.05) {
    const s = Math.min(.05,left)
    m.t += s
    const d = m.dest-m.x
    m.x += Math.sign(d)*Math.min(Math.abs(d),2.4*s)
    m.in = Math.abs(stream(m.t).x-m.x)<.3
    if (m.in) m.fill = Math.min(1,m.fill+s/8)
    else m.lost += s
  }
  return m.fill>=1
}
// colour: 0 raw, 1 golden, 1.45 smoke. scorch: how long the bottom layer lay still.
export const pan = ()=>({ colour:0,scorch:0,shakes:0,shake:9,burnt:0 })
export function heat(p,dt) {
  p.shake += dt
  p.scorch += dt/2.6
  // Grain that lies still colours unevenly and slowly smokes.
  p.colour += dt*(p.scorch>1 ? .045 : .105)
  if (p.colour<1.45) return
  p.burnt++
  Object.assign(p,{ colour:0,scorch:0,shakes:0,shake:9 })
  return 'smoke'
}
export function shake(p) {
  if (golden(p)) return 'done'
  p.scorch = 0
  p.shake = 0
  p.shakes++
}
export const golden = p=>p.colour>=1 && p.shakes>=2
