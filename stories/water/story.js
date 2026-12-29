import { nearest, sites } from '../../src/city/world.js'
import { QUAYS, canRide } from '../../src/ostia/barge.js'
import { PLACES } from '../../src/ostia/ostia.js'
import { actions } from './rules.js'
import { trails, legacyRegistry, reconcile, skip } from './wages.js'
import { convert } from './convert.js'
import { street } from '../switch.js'
import { script } from './street.js'

const beside = (p,x,z,name,radius=2) => ({ ...nearest({ x:p.x+x,z:p.z+z }),name,radius })
const port = id => beside(PLACES[id],0,0,PLACES[id].name)
const places = {
  stall:beside(sites.vendor,-2,1,'Prima'),
  line:beside(sites.vendor,5,-4,'Prima’s queue'), bank:beside(QUAYS.rome,1,6,'Below Salt Quay',6),
  scales:port('scales'), ship:port('ship'), warehouse:port('warehouse'),
  temples:beside(PLACES.temples,0,-4,'The four temples',17),
  cart:beside(PLACES.temples,12,-4,'The handcart'),
  cove:beside(PLACES['cove-fight'],1,-1,PLACES['cove-fight'].name), landing:port('landing'),
  tide:port('cove-ship'),
  // Rome loads before the tow film. Leave the landing outside the hands
  // radius so Nonius keeps the screen until the onward walk starts.
  crane:beside(QUAYS.rome,1,3,'The Emporium crane',1.5),
  quay:beside(QUAYS.rome,0,-5,'Prima at the quay')
}

export const story = {
  id:'water', v:1, cuts:{ lamps:'Down to the river, where a lamp has gone cold', gang:'Along the shore with the empty sacks', load:'Back to the landing with the wet sacks' }, name:'The Weight of Water',
  start:{ contact:'prima',place:'stall',tease:'Uncle Aulus wants bread. He was buried.' },
  actors:{ prima:{ name:'Prima',model:'vendor:prima' } },
  places, actions, canStart:canRide, skip,
  convert, wages:{trails,legacyRegistry,reconcile}, replaces:['main','nia','story0'],
  ...(street.water && { street: script }),
  world:() => import('./world.js'),
  files:['story','street','wages','convert','rules','world','safe','kit','props','shore','cargo','scenes/ride','scenes/basket','scenes/passage','fights/round','fights/gang','fights/minders','fights/draw','fights/mount'].map(k => 'stories/water/'+k+'.js')
}
