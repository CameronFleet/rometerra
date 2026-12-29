import { FOES } from '../../../src/arena/arena.js'
// One hauling team, one pressure bar and one warning at a time.
export const gang = {
  title:'The Rope Gang', fair:true, bite:0.2, slow:1.42,
  foes:[{ ...FOES.big, name:'End man', max:180, acc:14, def:18, hit:3, walk:3.4, first:2100,
    moves:['grab','sweep'], every:[3300,3950] }],
  phases:[
    { at:0.63, moves:['stone','sweep','grab'], pace:0.96, say:'Two crews split round the stack.' },
    { at:0.33, moves:['club','grab','stone'], pace:0.88, say:'Cross the slack by the red float.' }
  ],
  crew:['porter','clodian','fuller','milonian'],
  calls:{ grab:'Step across', sweep:'Back away', stone:'Leave the circle', club:'Through the gap' }
}
