// The story's own game, as a pure clock without pictures: a cart that creaks.
// Pulling makes it creak, louder the longer he pulls. A collector who hears
// enough turns his head. While he looks, nothing may move. Being seen costs the
// last few metres, never the job, and every collector passed stays passed.
export const runs = {
  // metres, and how far along each collector stands.
  tail:{ length:12.5, watch:[{ s:2.9 },{ s:6.4 },{ s:9.9 }], brake:7 },
  // Over the hump of the bridge a loaded cart takes a moment to stop.
  crossing:{ length:16, watch:[{ s:3.2 },{ s:6.9 },{ s:10.4 },{ s:13.4 }], brake:2.4, hump:8 }
}
export const PACE = 1.2, LOST = 2.6, PAST = .9
const LOOK = 1.5, BACK = 1.7

export function creep(id,{ done=0,seen=0 } = {}) {
  const run = runs[id], { watch } = run
  const marks = [0,...watch.map(w=>w.s+PAST)]
  const end = () => g.s>=run.length && g.done>=watch.length
  const g = { id,done,seen,miss:0,s:marks[Math.min(done,watch.length)],v:0,creak:0,alarm:0,pulling:false,phase:'away',t:0,events:[] }
  const go = phase => { g.phase = phase; g.t = 0; g.events.push(phase) }
  // The one who can hear the cart now. Behind him, the next takes over.
  Object.defineProperty(g,'who',{ get:()=>watch[g.done] })
  Object.defineProperty(g,'won',{ get:end })
  // Downhill he needs longer to stop, so he is warned longer.
  g.warn = () => (run.hump && g.s>run.hump-1 ? 1.45 : 1.05)+.3*Math.min(3,g.miss)
  g.pull = on => {
    if (g.phase==='back' || g.won) return
    if (on && !g.pulling) g.events.push('pull')
    g.pulling = !!on
  }
  // What a careful player does next: true to pull, false to let go, undefined to leave it.
  g.wise = () => {
    if (g.won || g.phase==='back') return
    const calm = g.phase==='away'
    if (g.pulling) return calm && g.creak<.72 ? undefined : false
    return calm && g.creak<.3 && g.v<.05 ? true : undefined
  }
  g.tick = dt => {
    if (g.won) return
    g.t += dt
    if (g.phase==='back') {
      // The collector walks the cart back himself.
      const to = Math.max(marks[g.done],g.from-LOST)
      g.s = Math.max(to,g.s-dt*LOST/(BACK*.75))
      g.creak = Math.max(0,g.creak-dt)
      if (g.t>=BACK) { g.v = 0; go('away') }
      return
    }
    const want = g.pulling ? PACE : 0, brake = run.hump && g.s>run.hump ? run.brake : 7
    g.v = want>g.v ? Math.min(want,g.v+4*dt) : Math.max(want,g.v-brake*dt)
    g.s = Math.min(run.length,g.s+g.v*dt)
    g.creak = Math.max(0,Math.min(1,g.creak+dt*(g.pulling ? .36 : -.6)))
    // Not while his head is coming round: he still sees the back of the cart.
    while (g.who && g.phase==='away' && g.s>=marks[g.done+1]) { g.done++; g.miss = 0; g.alarm = 0; g.phase = 'away'; g.t = 0; g.events.push('past') }
    if (g.won) { g.v = 0; g.pulling = false; g.events.push('home'); return }
    if (!g.who) return
    if (g.phase==='away') {
      g.alarm += dt*(g.creak>.02 ? .1+.85*g.creak : 0)
      if (g.alarm>=1) go('turn')
    } else if (g.phase==='turn' && g.t>=g.warn()) go('look')
    else if (g.phase==='look') {
      if (g.v>.1) {
        g.seen++
        g.miss++
        g.from = g.s
        g.pulling = false
        g.v = 0
        g.alarm = 0
        go('back')
        g.events.push('seen')
      } else if (g.t>=LOOK) { g.alarm = 0; go('away') }
    }
  }
  return g
}
