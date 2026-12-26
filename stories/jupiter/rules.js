// Pure. The order of the touches inside each step is its evidence.
export const paths = {
  feeder:'hen rim barley',
  scoop:'handle scoop tag',
  dish:'cage dish crumb',
  vow:'palm',
  tag:'tag jar',
  dip:'set dip lift',
  seal:'sack stamp pinch',
  grind:'one two three four five six salt',
  proof:'barley seal spelt hand',
  answer:'stamp',
  letter:'basin letter'
}
export const options = { vow:['offer','wait'],answer:['expose','replace'] }
export const roads = { trail:3 }
export const carries = ['arch','foot','lip']
// What the three old errands paid, step by step: The Birds Will Not Be
// Hurried, Water for Vesta and Mola Salsa. No vow is ever asked for.
export const awards = {
  scoop:[{ key:'clue',xp:{ Streetwise:100 } }],
  dish:[{ key:'sign',xp:{ Pietas:100 } }],
  vow:[{ key:'birds',denarii:60,xp:{ Pietas:1200,Streetwise:300,Oratory:300 },unlocks:['pietas'],vows:['jupiter'] }],
  lip:[{ key:'carry',xp:{ Athletics:150 } },
    { key:'water',denarii:20,xp:{ Pietas:400,Athletics:200 },unlocks:['athletics-laps'] }],
  sack:[{ key:'grain',xp:{ Harvest:100 } }],
  grind:[{ key:'meal',xp:{ Cooking:100 } }],
  letter:[{ key:'letter',denarii:20,xp:{ Pietas:350,Harvest:125,Cooking:125 },papers:['cornelia-letter'],unlocks:['vow-apollo'],vows:['apollo'] }]
}
const steps = [
  ['feeder','coops','Look under the hens’ feeder.'],
  ['hen','yard','Walk behind the hen. Take her home.'],
  ['trail','stall','Follow the barley down the hill.'],
  ['scoop','stall','Catch Zoilus at the barley stall.'],
  ['snatch','stall','Keep hold of the basket.'],
  ['dish','stall','Offer grain to the right birds.'],
  ['vow','stall','Give Jupiter a grain, or wait.'],
  ['tag','grille','Show Cornelia the tag.'],
  ['dip','spring','Fill the jar at the spring.'],
  ['arch','arch','Carry the jar to the first girl.'],
  ['foot','foot','Carry it on your other arm.'],
  ['lip','lip','Bring the jar to Cornelia.'],
  ['sack','mill','Catch the spelt under the chute.'],
  ['seal','oven','Open the sack at Livia’s oven.'],
  ['roast','oven','Roast the spelt. No smoke.'],
  ['grind','oven','Grind the spelt and salt it.'],
  ['proof','apollo','Lay it out for Cornelia.'],
  ['answer','apollo','Say who answers for the spelt.'],
  ['letter','apollo','Take Cornelia’s letter.']
]
export const at = Object.fromEntries(steps.map(([id],i)=>[id,i*10]))
export const end = at.letter
const needs = id=>id==='snatch' ? { status:'won' } : id==='hen' ? { home:true } : roads[id] ? { arrived:true } :
  carries.includes(id) ? { arrived:true,full:true } : id==='sack' ? { full:true } : id==='roast' ? { golden:true } :
  e=>e.touched===true && Array.isArray(e.path) && e.path.join(' ')===paths[id]+(options[id] ? ' '+e.choice : '')
export const actions = steps.map(([id,place,text])=>({ id,at:at[id],type:options[id] ? 'choose' : id==='snatch' ? 'fight' : 'object',safe:true,
  goal:{ place,text,verb:'Hint' },needs:needs(id),...(options[id] && { options:options[id] }),...(awards[id] && { awards:awards[id] }) }))
export function skip({ flags={},paid=[] }) {
  return { at:end,flags:{ ...flags,vow:flags.vow || 'wait',answer:flags.answer || 'expose' },
    awards:Object.values(awards).flat().filter(a=>!paid.includes(a.key)) }
}
