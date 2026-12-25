// Grain's step is the NEXT delivery. Nysa's two-lamp errand and the single
// lamp that bought the ledger were independent, as was Prima's short tale.
export function convert(s) {
  const step = s.step ?? 0, nia = s.side?.nia ?? 0, uncle = s.tales?.[0] ?? 0
  const flags = { loaf1:step>=3, loaf2:step>=4, tablet:step>=5, lamp:step>=6,
    lamps:nia===2, roll:step>=6, uncle, nia, grain:step }
  const paid = ['queue','lights','weight','cargo','ledger'].slice(0,Math.max(0,step-2))
  if (nia === 2) paid.push('lamps')
  if (uncle === 3 || uncle === 2 && s.unclePending !== true) paid.push('uncle')
  if (step === 7) {
    flags.settle = s.choice
    // The two old offers were exclusive. Neither can be reopened.
    paid.push('private')
  }
  const at = [0,0,0,nia===2 ? 50 : 30,nia===2 ? 50 : 30,80,160,170][step]
  const recap = step >= 7 ? 'The grain is back.' : step === 6 ? 'You’ve got the roll. Let’s have it.' :
    step === 5 ? 'We’ve weighed it. Try the warehouse.' :
    ''
  return { at,flags,paid,recap }
}
