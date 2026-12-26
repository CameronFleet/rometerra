import { along } from '../parts/along.js'
import { distance, free, group, person, V } from '../parts/props.js'
import { acts, frame, mix, part } from './set.js'
import { arms, at, guest, handAt, litter } from './cast.js'

// Palm to the wood first, then everybody up together.
export function lift(ctx,place) {
  const view = frame(ctx,place,{ clear:5 }), { root } = view
  const chair = litter(root), hero = person(root,'hero',-.95,1.15)
  const bithus = guest(root,'bithus',.55,1.25), mate = guest(root,'mate',-.35,-3.0), second = guest(root,'second',.75,-2.9)
  // The litter lies across the picture, its near poles towards us.
  return acts(ctx,'lift',view,[
    { name:'grip',pin:()=>at(chair.poles[0],V(0,1.78,.06)),line:'Your hand goes here. Palm up.',time:.9,sound:'tap',
      say:['Bithus','Knees, not back. You’ve only got the one.',2.2] },
    { name:'pole',pin:()=>at(chair.poles[0],V(0,1.45,.06)),line:'All together. Lift!',time:1.3,sound:'hit' }
  ],{ who:'Bithus',opening:['Bithus','You’re on the front. Leave the gatepost where it is.'],
    draw(n,t) {
      const a = part(n,1), b = part(n,2), sway = ctx.still ? 0 : .02*Math.sin(t*3)*b
      chair.position.set(0,-.18+.5*b+sway,-1.15)
      chair.rotation.set(.05*Math.sin(Math.PI*b),0,.03*Math.sin(Math.PI*b))
      hero.g.position.set(mix(-1.0,-.86,a),-.02,mix(1.0,.72,a))
      hero.g.rotation.y = mix(2.3,1.95,a)
      hero.g.rotation.x = .16*a*(1-b)
      hero.limbs[0].rotation.set(mix(-.5,mix(-.75,-.95,b),a),0,0)
      hero.joints[0].rotation.x = mix(-.3,mix(-.15,-.5,b),a)
      hero.limbs[2].rotation.x = -.3
      bithus.g.position.set(.86,0,.6)
      bithus.g.rotation.y = -1.75
      bithus.g.rotation.x = .16*a*(1-b)
      arms(bithus,mix(-.6,-.95,b),-.4)
      bithus.look(-.6,-.2)
      for (const m of [mate,second]) { arms(m,-.85,-.5); m.g.rotation.y = 0; m.look(0,0) }
      view.shot(0,1.35,-.3,2.7,3.5,V(-.55,1.5,4.9))
    },
    ending:()=>({ seconds:2.4,move:1.2,lines:[{ at:.5,who:'Bithus',text:'Walk. Don’t march. She spills.' }] })
  })
}

// Lucius between the front poles, the box behind him, Bithus and his men round it.
export function carry(ctx,to) {
  const walk = along(ctx,'carry',{ to,spots:['Long steps. Watch the dog.','Left of the puddle. My left.','Down the slope. Hold her back.'] })
  const root = group(ctx.scene), chair = litter(root)
  chair.poles.forEach(p=>{ p.scale.y = 1.12 })
  const men = [['bithus',.42,-2.15],['mate',-.42,-2.25],['second',.95,-.2]].map(([id,x,z])=>guest(chair,id,x,z))
  const stop = ctx.follow({ g:root,move(t,dt,walking) {
    men.forEach((m,i)=>{ m.move(t+i*.4,dt,walking); if (i<2) arms(m,-.75,-.55) })
    chair.position.y = .14+(walking && !ctx.still ? .03*Math.sin(t*9) : 0)
    chair.rotation.z = walking && !ctx.still ? .02*Math.sin(t*4.5) : 0
  } },{ gap:2.35 })
  for (const m of men) m.g.position.y = -.14
  let arrived = false
  return { hands:true,road:true,get find() { return walk.find },tap:hit=>walk.tap(hit),
    // Arriving is enough, however fast he ran and however many rings he missed.
    tick(dt) {
      if (arrived) return
      if (distance(ctx.hero,to)>to.radius+1.5) return walk.tick(dt)
      arrived = !!ctx.commit('carry',{ arrived:true,checkpoint:{} })?.ok
    },
    dispose() { stop?.(); free(root); walk.dispose() } }
}
