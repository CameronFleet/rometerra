// Physical evidence follows the same order after a checkpoint or a drag.
export const paths = {
  heels:'red indigo nail',
  pin:'nail left right low',
  receipts:'red indigo wheel',
  shutter:'knock wedge bar boy',
  wheel:'spoke rim plank',
  sign:'peg turn back',
  strap:'red blue over under knot',
  book:'page red indigo',
  answer:'page',
  chock:'saw wedge rope wheel',
  axle:'lift slide pin',
  seat:'step',
  crowd:'red indigo sign',
  keeper:'colours'
}
export const options = { answer:['name','protect'], seat:['family','chest'], keeper:['stewards','compact'] }
export const fights = ['reader','line','toll']
export const hauls = ['tail','crossing']

// The seven dispatches: which step ends each, how many courier posts it opens (tiers of
// the old Feud's twelve chapters), and the training those chapters gave, one for one.
export const ends = ['receipts','shutter','sign','tail','answer','crossing','seat']
const training = n => n%2 ? { Streetwise:200,Brawling:150,Oratory:100 } : { Streetwise:200,Scribing:150,Oratory:100 }
export const tiersOf = n => n<6 ? [2*n-1,2*n] : [n+5]
const dispatch = n => [
  { key:'fee-'+n, denarii:25, xp:{ Streetwise:16,...(n===4 || n===7 ? { Scribing:30 } : { Brawling:10 }) } },
  ...tiersOf(n).map(t=>({ key:'tier-'+t, xp:training(t) })),
  ...(n===1 ? [{ key:'cingulum',kit:['cingulum'] }] : n===2 ? [{ key:'pilum',kit:['pilum'] }] : [])
]
export const awards = {
  ...Object.fromEntries(ends.map((id,i)=>[id,dispatch(i+1)])),
  keeper:[{ key:'show', denarii:100, xp:{ Streetwise:200,Oratory:100 } }]
}
const steps = [
  ['heels','rostra','Look at the two sandals.'],
  ['pin','rostra','Nail the decree up.'],
  ['reader','rostra','Keep them off the decree.'],
  ['receipts','rostra','Compare the two receipts.'],
  ['shutter','house','Find out who is knocking.'],
  ['wheel','street','Get the broken cart out of the rut.'],
  ['sign','street','Turn the toll sign over.'],
  ['strap','street','Bind the cracked wheel.'],
  ['tail','street','Creep the cart past the collectors.'],
  ['book','gate','Look in the gate book.'],
  ['answer','gate','Name the witness, or keep him out of it.'],
  ['line','island','Break the line at the bridge.'],
  ['crossing','bridge','Creep the families over the bridge.'],
  ['chock','sheds','Get the spare wheel off the windlass.'],
  ['axle','stair','Fit the wheel to the last cart.'],
  ['seat','stair','Fill the last seat.'],
  ['crowd','market','Show the market the two receipts.'],
  ['toll','market','Stop the Toll Cart.'],
  ['keeper','market','Choose who keeps watch.']
]
export const at = id => steps.findIndex(row=>row[0]===id)*10
export const end = at('keeper')
// After n finished dispatches he goes on here. Seven and more: straight to the showdown.
export const next = n => n<=0 ? 0 : n>=7 ? at('crowd') : at(ends[n-1])+10
export const actions = steps.map(([id,place,text],i)=>{
  const type = options[id] ? 'choose' : fights.includes(id) ? 'fight' : 'object'
  const needs = type==='fight' ? { status:'won' } : hauls.includes(id) ? { hauled:true } :
    e=>e.touched===true && Array.isArray(e.path) &&
      e.path.join(' ')===paths[id]+(options[id] ? ' '+e.choice : '')
  return { id,at:i*10,type,safe:true,goal:{ place,text,verb:'Hint' },needs,
    ...(options[id] && { options:options[id] }), ...(awards[id] && { awards:awards[id] }) }
})
export function skip({ flags={},paid=[] }) {
  const all = Object.fromEntries(Object.entries(options).map(([k,[first]])=>[k,flags[k] || first]))
  return { at:end,choice:all.keeper,flags:{ ...flags,...all },
    awards:Object.values(awards).flat().filter(a=>!paid.includes(a.key)) }
}
