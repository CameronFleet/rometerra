import * as wages from './wages.js'
import { sites, nearest, objects } from '../../src/city/world.js'
import { great, without } from '../../src/landmarks/great.js'
import { convert, legacy } from './convert.js'
import { street } from '../switch.js'
import { script } from './street.js'
import { routes, needs, outcomes } from './rules.js'

const point = (site, dz = 0) => ({ name:site.name, ...nearest({ x:site.x, z:site.z + dz }) })
// The smaller city keeps its amphitheatre in the ordinary lot list.
// Use its own south edge and turn, so neither gate lands on the sand.
const lot = !great.colosseum && objects.find(o=>o.kind==='colosseum')
export const arena = great.colosseum || (lot && {...lot,c:Math.cos(lot.yaw),s:Math.sin(lot.yaw)})
export const southEdge = lot ? lot.depth/2 : 54.8
const south = (u,v) => arena ? point({ name:'Colosseum', ...without(arena,u,v) }) : point(sites.colosseum || sites.gaius)
export const places = {
  boards: point(sites.eastshields,19), painter: point(sites.eastshields,10),
  forge: point(sites.forge,3), school: point(sites.ludus || sites.gaius,5),
  gate: south(5,southEdge+8.4), passage: south(0,24), sand: south(0,3)
}
const steps = [
  ['boards','Undo the shield strap.'],
  ['painter','Turn the rim to the light.'],
  ['painter','Paint the thunderbolt.'],
  ['school','Borrow a shield or set rivets.',['loan','rivets']],
  ['school','Pin Pontia’s bill.'],
  ['school','Tap Segomar. Tap yourself to stop.',outcomes],
  ['school','Take the sword or shield.',['blade','shield']],
  ['school','Tap a partner or take your cloak.',['none','rusticus','bis','both']],
  ['gate','Sign below Ferox.'],
  ['gate','Raise your open hand.'],
  ['gate','Find the lowered hand.'],
  ['passage','Light the passage lamp.'],
  ['passage','Look through the bars.'],
  ['sand','Tap Segomar. Tap yourself to stop.',outcomes],
  ['gate','Walk out and share the fees.'],
  ['gate','Brace the slipping foot.'],
  ['gate','Lift the bill or turn it over.',['ferox','both']],
  ['gate','Choose your side of the ladder.',['left','right']],
  ['school','Hang the new bill at school.']
]
const awards = {
  paint: { key:'materials', ...wages.materials },
  fees: { key:'fees', denarii:20, xp:{ Brawling:500 }, unlocks:['wall:february-rent','wall:free-bouts','wall:segomar-paid'] }
}
export const actions = Object.keys(routes).map((id,i) => {
  const [place,text,options] = steps[i]
  const type = options ? 'choose' : routes[id] === 'film' ? 'scene' : 'object'
  return { id, at:i*10, type, safe:true, goal:{ place, text, verb:'Look' }, needs:needs(id),
    ...(options && { options }), ...(awards[id] && { award:awards[id] }) }
})
export function skip({flags,paid,data}) {
  const end={...flags}
  if (['lesson','bout'].includes(data.step) && outcomes.includes(data.judged)) end[data.step]=data.judged
  if (data.rusticus) end.rusticus=true
  if (data.bis) end.bis=true
  return {at:actions.at(-1).at, flags:end, awards:Object.values(awards).filter(a=>!paid.includes(a.key))}
}
export const story = {
  id:'wall', v:1, cuts:{ shield:'Fresh paint, and a shield to give back' }, name:'A Name on the Wall', start:{ contact:'gaius',place:'boards',tease:'Three men called Ferox, one shield.',line:'How can three men called Ferox all own the same shield?' },
  actors:{ gaius:{ name:'Gaius',label:'Gaius at the shield painter’s',model:'gaius' } }, places, actions, replaces:[legacy], convert, wages, skip,
  world:() => import('./world.js'),
  ...(street.wall && { street:script }),
  files:['story','street','rules','convert','wages','props','effect','fights/segomar','fights/sand','dialogue','work','letters','scenes/gate','scenes/fresh','world'].map(k => 'stories/wall/'+k+'.js')
}
