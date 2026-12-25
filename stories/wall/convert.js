export const legacy = 'name-on-the-wall'
const stops = [0,40,40,50,60,60,80,110,140,140,140,140]
const results = { won:'won', stood:'won', both:'draw', draw:'draw', lost:'lost', door:'lost', feet:'lost' }

// games.sand belongs to all the player's bouts. Only infer an appearance
// from that record at the actual Ferox step. Never call sand(), which writes.
export function convert(s) {
  const q = s.quests?.[legacy], sand = s.games?.sand
  if (!q) return { at:0, paid:[], flags:{} }
  const i = q.done ? 11 : Math.min(11, Math.max(0,q.at))
  const old = q.flags || {}, flags = {}, paid = []
  let at = stops[i]
  if (i >= 4) flags.lesson = 'won'
  if (i >= 5) flags.rusticus = true
  if (i >= 6) flags.bis = true
  const kit = old.kit ?? sand?.type
  if (typeof kit === 'string' && kit) flags.kit = kit
  if (flags.kit && at === 60) at = 70
  const row=sand?.men?.segomar
  const valid=Array.isArray(row) && row.length===4 && row.every(n=>Number.isSafeInteger(n) && n>=0)
  const [win,loss,stood,both] = valid ? row : []
  const result = results[old.bout] || (both ? 'draw' : win || stood ? 'won' : loss ? 'lost' : '')
  if (i >= 8 || i === 7 && (s.flags?.['sand-won'] || result)) {
    flags.bout = result || 'won'
    paid.push('purse')
    at = 140
  }
  if (['both','ferox'].includes(old.wall)) flags.wall = old.wall
  if (i >= 9) flags.wall ??= 'both'
  if (q.done) {
    paid.push('fees')
    flags.rent = flags.free = flags.segomarPaid = true
    at = 180
  }
  const recap = at === 180 ? 'You’ve both been paid. The new bill’s up.' :
    at === 140 ? 'You’ve fought as Ferox. Your fee’s waiting.' :
    at === 110 ? 'Light that lamp and you’ll see the bolt.' :
    at === 80 ? 'You’ve done your training. Sign here under Ferox.' :
    at >= 50 ? 'Bucco’s kept your place in the yard.' : 'You’ve brought the shield. Help me pin up this bill.'
  return { at, flags, paid, ...(i ? { recap } : {}) }
}
