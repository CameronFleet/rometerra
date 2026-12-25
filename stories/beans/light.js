// Pure rules for the Ninth Guest, run on the arena's own fight. Only a man
// standing in lamplight can be hit. Under the sheet every blow lands in linen.
export const RADIUS = 1.15   // of a pool of light
export const SHOWN = 4200    // ms he stands uncovered
export const RELIGHT = 5200  // ms until a helper has the lamp burning again
export const PATIENCE = 20000 // ms without a scratch on them, then any blow counts
export const spots = [0,1,2].map(i=>({ x:2.15*Math.sin(.75+i*Math.PI*2/3), z:2.15*Math.cos(.75+i*Math.PI*2/3) }))

const gap = (a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function lamps(q) {
  const lit = spots.map(p=>({ ...p,on:true,back:0 }))
  let shown = 0, crossings = 0, phase = q.phase
  const guest = q.foes[0]
  return {
    lit, easy:false,
    get crossings() { return crossings },
    get shown() { return q.t<shown && guest.hp>0 },
    // Blows by Lucius pass through here. Linen takes them all until he is lit.
    blow(ours,result) { return ours && !this.easy && q.t>=shown ? { dmg:0,kind:'block' } : result() },
    nearest:p=>lit.filter(l=>l.on).sort((a,b)=>gap(a,p)-gap(b,p))[0],
    tick(me) {
      const events = []
      const put = (l,ms)=>{ l.on = false; l.back = q.t+ms }
      for (const l of lit) if (!l.on && q.t>=l.back) { l.on = true; events.push({type:'relight',l}) }
      if (q.phase>phase) {
        phase = q.phase
        const other = lit.find(l=>l.on && gap(l,me)>2)
        if (other && lit.filter(l=>l.on).length>1) { put(other,RELIGHT); events.push({type:'gutter',l:other}) }
      }
      // The shadow runs ahead of the sheet. Lucius has to lead it in, so he
      // must be in or just beyond the pool himself.
      const free = q.t>=shown+500 && !guest.wave && !guest.dash
      const l = free && lit.find(l=>l.on && gap(l,guest)<RADIUS+.5 && gap(l,me)<RADIUS+.2)
      if (l) {
        shown = q.t+SHOWN
        guest.open = Math.max(guest.open,shown)
        guest.next = Math.max(guest.next,shown+700)
        crossings++
        put(l,RELIGHT)
        // Never leave the ground without one light to run to.
        if (!lit.some(l=>l.on)) { const n = lit.find(a=>a!==l); n.on = true; events.push({type:'relight',l:n}) }
        events.push({type:'shown',l})
      }
      return events
    }
  }
}
// Nobody may be stuck here. The bout keeps the last blow back until Lucius has
// stepped out of a red. Leading the guest into the light is proof enough, and
// after twenty seconds without a scratch no proof is asked for at all.
export function relent(q,plain,light) {
  const kept = q.strike, sum = ()=>q.foes.reduce((n,f)=>n+Math.max(0,f.hp),0)
  let low = sum(), since = q.t, easy = false
  q.strike = (...a)=>(easy || light?.shown ? plain : kept)(...a)
  return {
    get easy() { return easy },
    tick() {
      const hp = sum()
      if (hp<low) { low = hp; since = q.t }
      if (!easy && q.t-since>=PATIENCE) { easy = true; if (light) light.easy = true }
    }
  }
}
// What a sensible player does between warnings.
export function lead(q,me,light) {
  if (light.shown || light.easy) return q.you.fight===q.foes[0].i ? null : { attack:q.foes[0] }
  const l = light.nearest(me)
  if (!l || gap(l,me)<.35) return null
  return { walk:{x:l.x,z:l.z} }
}
