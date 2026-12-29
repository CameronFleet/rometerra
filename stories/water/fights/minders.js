import { FOES } from '../../../src/arena/arena.js'
export const minders = {
  title:'The minders', fair:true, bite:0.22, slow:1.42,
  foes:[{ ...FOES.ursus, name:'Bowl minder', max:168, acc:14, hit:3, walk:3.1, first:1900, every:[3300,3700] }],
  phases:[
    { at:0.69, moves:['charge','haymaker'], say:'The second minder lowers his shoulder.' },
    { at:0.32, moves:['charge','swing'], pace:0.92, say:'Draw him past the bin.' }
  ],
  crew:['clodian','porter'],
  calls:{ haymaker:'Step back', charge:'Step aside', swing:'Step back' }
}
