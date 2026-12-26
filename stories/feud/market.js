import { CylinderGeometry, SphereGeometry } from 'three'
import { box, group, person, shape, V } from '../parts/props.js'
import { acts, ease, frame, mix, part } from './set.js'
import { arm, arms, at, blueMan, boy, fishwife, flavia, gold, indigo, linen, oak, pale, paper, porter, receipt, red, redMan, sign, stall, wright } from './cast.js'

// The showdown begins with the whole story in ten seconds: two receipts, one
// sign, one wheel. Whoever comes straight here after old dispatches needs no more.
export function crowd(ctx,place) {
  const view = frame(ctx,place,{ clear:6 }), { root } = view
  const barrel = group(root,.1,0,.32)
  shape(barrel,new CylinderGeometry(.44,.38,.84,16),0x9c6a3c,0,.42,0)
  for (const y of [.14,.7]) shape(barrel,new CylinderGeometry(.45,.45,.06,16),0x4b4a50,0,y,0)
  box(barrel,pale,0,.88,0,1.5,.07,.74)
  const slips = [red,indigo].map(c=>{ const p = receipt(root,c); p.scale.setScalar(1.2); return p }), board = sign(root,1.05)
  const hero = person(root,'hero',-.95,.05), her = flavia(root,1.08,-.05)
  const people = ['vendor:fishwife','fuller','gellia','porter','livia:goodwife'].map((m,i)=>person(root,m,-1.35+.68*i,-1.35-.25*(i%2)))
  const free = !ctx.s.quests?.['st-feud']?.flags?.seat
  return acts(ctx,'crowd',view,[
    { name:'red',pin:()=>at(slips[0],V(0,.12,.05)),line:'Show them the red receipt.',time:.8,sound:'miss',
      say:['Flavia','Red takes your money.',1.7] },
    { name:'indigo',pin:()=>at(slips[1],V(0,.12,.05)),line:'And the indigo one.',time:.8,sound:'miss',
      say:['Flavia','Indigo takes it again.',1.7] },
    { name:'sign',pin:()=>at(board,V(.2,.02,.1)),line:'Now spin their sign.',time:1.7,sound:['miss','door'] }
  ],{ who:'Flavia',opening:free ? ['Flavia','They bill us twice. Tell the market.'] : ['Flavia','Half the market’s here. Tell them.'],draw(n,t) {
      const k = [part(n,1),part(n,2)], c = part(n,3)
      slips.forEach((p,i)=>{ const u = i?1:-1
        p.position.set(mix(u*.4+.16,u*.5+.1,k[i]),mix(1.0,1.72,k[i]),mix(.42,.38,k[i]))
        p.rotation.set(mix(-1.15,-.05,k[i]),0,u*-.12+.05*Math.sin(t*3+i)*k[i]) })
      board.position.set(.1,mix(.5,1.3,Math.min(1,c*2.2)),mix(.84,.6,c))
      board.rotation.y = c*Math.PI*3+.05*Math.sin(t*1.4)
      hero.g.rotation.y = mix(1.1,.75,k[0])
      arm(hero,0,mix(-.35,-2.0,k[0]),-.2,0)
      arm(hero,2,mix(-.3,-1.2-.3*c,k[1]),-.3,.1)
      her.g.rotation.y = -.8
      arm(her,2,mix(-.8,-2.0,k[1]),-.2)
      arm(her,0,-.6,-.7)
      const cross = Math.max(k[0]*.35,k[1]*.65,c)
      people.forEach((p,i)=>{ p.g.rotation.y = .25-.12*i; p.move(t+i,.03,false); arms(p,-.2-2.2*cross*(.6+.4*Math.sin(t*6+i*2)),-.4,.15) })
      view.shot(.05,1.3,0,2.7,3.5,V(.05,1.05,5.1))
    },
    ending:()=>({ seconds:3.6,lines:[{ at:0,who:'Flavia',text:'And the same wheelwright pays them both!' },{ at:2,who:'Wheelwright',text:'New road. New toll.' }] })
  })
}

// Both colours scraped off. A stool for the neighbours, or one price for all.
export function keeper(ctx,place,closing) {
  const view = frame(ctx,place,{ clear:6 }), { root } = view
  const desk = stall(root,.1,-.15,0xe0b04c), board = sign(root,1.05), stool = group(root), sheet = paper(root,.52,.62,5)
  shape(stool,new CylinderGeometry(.24,.24,.07,16),0x9f3a27,0,.5,0)
  for (let i=0;i<3;i++) { const m = shape(stool,new CylinderGeometry(.03,.03,.5,8),oak,.15*Math.cos(i*2.1),.25,.15*Math.sin(i*2.1)); m.rotation.z = -.2*Math.cos(i*2.1) }
  box(sheet,gold,0,.24,.014,.2,.06,.012)
  const hero = person(root,'hero',-1.12,.42), her = flavia(root,.05,-.95), fish = fishwife(root,1.42,-.35), a = redMan(root,-1.5,-1.25), b = blueMan(root,-.95,-1.45)
  const bare = box(root,0xcaa06a,0,0,0,.86,.58,.075)
  return acts(ctx,'keeper',view,[
    { name:'colours',pin:()=>at(board,V(-.2,.12,.09)),line:'Scrape both colours off.',time:1.3,sound:['miss','snap'],
      say:['Flavia','The street needs minding. Stool or price list?',2.4] },
    { name:'stewards',pin:()=>at(stool,V(0,.55,.1)),line:'Stool: the neighbours keep watch. List: one price for all.',time:1.4 },
    { name:'compact',pin:()=>at(sheet,V(0,0,.05)),line:'Stool: the neighbours keep watch. List: one price for all.',time:1.4 }
  ],{ who:'Flavia',draw(n,t) {
      const c = part(n,1), k = part(n,2)
      board.position.set(.1,1.3,.42)
      board.rotation.y = .06*Math.sin(t*1.5)
      board.visible = c<.96
      bare.position.set(.1,1.3,.42)
      bare.visible = c>.05
      bare.scale.x = Math.max(.02,c)
      bare.position.x = .1-.43*(1-c)
      stool.position.set(.92,0,.82)
      stool.scale.setScalar(1+.12*k)
      sheet.position.set(-.38,1.14+.03*Math.sin(t*2),.72)
      sheet.rotation.set(-.15,.1,-.06)
      sheet.visible = stool.visible = n>.6
      hero.g.rotation.y = 1.15
      arm(hero,0,-1.25-.25*Math.sin(c*Math.PI*5),-.3)
      arm(hero,2,-.7,-.5,.1)
      her.g.rotation.y = .1
      arms(her,-.5,-.8,.05)
      fish.g.rotation.y = -.7
      arm(fish,0,-.7,-.9)
      ;[a,b].forEach((p,i)=>{ p.g.rotation.y = .7-.2*i; p.head.rotation.x = .25; arms(p,-.1,-.1) })
      view.shot(.05,1.2,.05,2.8,3.4,V(.05,1.25,5.1))
    },
    ending:k=>closing(view,hero,k)
  })
}
