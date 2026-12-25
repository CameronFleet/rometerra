// The order of touches matters. Each entry names the actual object under the ray.
// A held object can also be moved with a second tap.
export const work = {
  queue: ['prima', 'coat', 'second'],
  seal: ['wax', 'tail', 'tablet'],
  lamps: ['lamp', 'post', 'wick'],
  guide: ['flame','stone','reed','nysa'],
  scales: ['philippus','sample','ship'],
  sack: ['bottom','knot','shoulder'],
  weigh: ['load','pan','pin','spill'],
  copy: ['dry','sill','impression','double'],
  tracks: ['heel','toe','print','rut'],
  board: ['cord','corner','cart'],
  haul: ['red','white','roll'],
  load: ['dry','plank','deck'],
  crane: ['bollard','hook','sling','dry'],
  settle: ['roll','stylus','flavia|rufus']
}
export function accepts(id, path, choice) {
  return Array.isArray(path) && path.length === work[id]?.length &&
    work[id].every((k,i) => k.split('|').includes(path[i])) &&
    (id !== 'settle' || path.at(-1) === choice)
}

const fee = (key, denarii, extra = {}) => ({ key, denarii, xp: { Oratory:20 }, ...extra })
export const privateFee={ key:'private', denarii:30, choice:'rufus' }
function step(at,id,place,text,award,type='object') {
  const needs = type === 'fight' ? { status:'won', dodged:true } :
    type === 'scene' ? { landed:id } : (e,s) =>
      e.credited === true ? ['lamps','guide'].includes(id) && s.quests['st-water'].flags.nia === 2 :
        accepts(id,e.path,e.choice) && Number.isFinite(e.seconds) && e.seconds >= 2
  return { at,id,type,safe:true,goal:{ verb:'Hint',text,place },needs,
    ...(type === 'choose' && { options:['flavia','rufus'] }), ...(Array.isArray(award)?{awards:award}:award && {award}) }
}
export const actions = [
  step(0,'queue','line','Tap Prima in the queue.'),
  step(10,'minders','line','Tap a minder.',null,'fight'),
  step(20,'seal','line','Find the loose wax.',fee('queue',15)),
  step(30,'lamps','bank','Lift the cold lamp.'),
  step(40,'guide','bank','Carry the light upriver.',fee('lamps',48)),
  step(50,'scales','scales','Tap Philippus at the scales.',fee('lights',15)),
  step(60,'sack','ship','Lift the bottom sack.'),
  step(70,'weigh','scales','Weigh the wet sack.',fee('weight',20,{ xp:{ Oratory:20, Harvest:20 } })),
  step(80,'copy','warehouse','Match the warehouse seal.'),
  step(90,'tracks','temples','Follow the wet heels.'),
  step(100,'board','cart','Pull the cart’s red loop.'),
  step(110,'ride','cart','Ride with the empty sacks.',null,'scene'),
  step(120,'gang','cove','Tap the end man.',null,'fight'),
  step(130,'haul','tide','Pull the taut rope.',fee('cargo',25,{ unlocks:['water-buyer'] })),
  step(140,'load','landing','Roll the sack aboard.'),
  step(150,'crane','crane','Step behind the post.'),
  step(160,'settle','quay','Hand over the roll.',[fee('ledger',45,{ unlocks:['grain'] }),privateFee],'choose'),
  step(170,'basket','quay','Watch Prima correct the roll.',{ key:'uncle',denarii:6,xp:{ Oratory:12 } },'scene')
]
