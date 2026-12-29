import { fresh } from '../../../../src/game/game.js'
import { xpFor } from '../../../../src/player/xp.js'

export const match = {
  opponents:[{ name:'The potter', look:'porter', max:128, acc:10, def:12, hit:2, every:[2200,2700] }],
  moves:['slash'],
  phases:[
    { at:.69, moves:['sack'], say:'Watch the jar!' },
    { at:.33, moves:['club','slash'], pace:.9, say:'One last push.' }
  ],
  lines:{ slash:'Step out of his reach.', sack:'Get clear of the jar.', club:'Dodge the stick.' }
}
export function recommended() {
  const s = fresh()
  delete s.intro
  s.xp.Brawling = xpFor(12)
  s.bag.bread = 3
  return s
}
