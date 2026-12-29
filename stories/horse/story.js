import { nearest } from '../../src/city/world.js'
import { great, without } from '../../src/landmarks/great.js'
import { actions, skip } from './rules.js'
import { convert } from './convert.js'
import * as wages from './wages.js'
import { street } from '../switch.js'
import { script } from './street.js'

const house = great['house-cicero']
export const large = !!house
const open = (name,one,two,yaw=0,radius=1.5) => {
  const [x,z] = large ? two : one
  return { name,...nearest({x,z}),yaw,radius }
}
// The Campus scenes share one level field between the drill ground and the river.
export const places = {
  edge:open('Rufus at the drill field',[-290,-632],[-397,-798]),
  field:open('The file on the Campus',[-300,-640],[-407,-806]),
  range:open('The straw men',[-336,-664],[-428,-839]),
  altar:open('Altar of Mars',[-230,-162],[-268,-226]),
  pens:open('The voting pens',[-168,-327],[-205,-394],.297),
  path:open('The river path',[-324,-652],[-452,-785],Math.PI/2),
  bank:open('The swimming course',[-391,-651],[-495,-818],Math.PI/2),
  bay:open('Rufus’s bay',[-375,-679],[-500,-803]),
  hall:large ? { name:'Cicero’s hall',...nearest(without(house,0,12)),yaw:house.yaw+Math.PI/2,radius:1.5 } :
    open('Cicero’s hall',[84,207],[84,207],-.524),
  gate:open('Porta Capena',[150,445],[253,573],.71),
  tombs:open('The Appian tombs',[175,505],[294,620],.71),
  bend:open('The bend in the road',[184,528],[293,646],.71),
  desk:open('Eros’s desk',[-52,-112],[-67,-164])
}
export const story = {
  id:'horse',v:1,name:'The Last Horse South',
  cuts:{
    altar:'Down the Campus with the file, to the altar of Mars', pens:'On to the voting pens',
    prints:'Back to the river, looking at the ground', wax:'Some days later, up on the Palatine',
    gate:'Down to the Appian Way with the letter', receipt:'Several days later, at Eros’s desk'
  },
  start:{ contact:'rufus',place:'edge',tease:'One groom missing, one shield short.',line:'Find my groom and I can give you a fresh horse.' },
  actors:{ rufus:{ name:'Rufus',label:'Rufus at the drill field',model:'rufus' } }, places, actions, skip,
  replaces:wages.replaces,wages,convert,
  ...(street.horse && { street: script }),
  world:()=>import('./world.js'), revisit:{ place:'edge',load:()=>import('./world.js') },
  files:['story','street','rules','convert','wages','world','set','cast','drill','roof','groom','hall','road','fights','bouts','ending'].map(k=>'stories/horse/'+k+'.js')
}
