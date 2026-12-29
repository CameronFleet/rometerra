import { along } from '../parts/along.js'
import { box, distance, free, group, person, V } from '../parts/props.js'
import { journey } from '../../src/map/roads.js'
import { nearest } from '../../src/city/world.js'
import { acts, frame, mix, part } from './set.js'
import { arms, at, bay, groom, handAt, oak, paper, print, rope, tomb } from './cast.js'

const calls = {
  run:['Stay with the file, lad.','Knees up. Shields off the ground.','Straw men ahead.'],
  track:['Follow the wet prints.','Still running. In those boots.','Down to the swimming course.','That’s where they stop.'],
  lead:['Give him some rope.','He’s listening to the tombs. So am I.','Nearly there. Keep him walking.']
}
// The guide's own marks on the road, wet and evenly spaced, as far as the bank.
function wetline(ctx,to) {
  const root = group(ctx.scene), path = [{ x:ctx.hero.x,z:ctx.hero.z },...journey(ctx.hero,nearest(to)) || []]
  let left = 1.6, side = 1
  for (let i=1;i<path.length;i++) {
    const a = path[i-1], b = path[i], d = distance(a,b) || .01, yaw = Math.atan2(b.x-a.x,b.z-a.z)
    for (;left<d;left+=2.6) {
      const x = a.x+(b.x-a.x)*left/d, z = a.z+(b.z-a.z)*left/d, y = ctx.floor(x,z)
      if (y==null) continue
      const g = print(root,x,z,true,yaw+Math.PI)
      g.position.y = y+.03
      g.children[side>0?0:2].position.z -= .16
      side = -side
    }
    left -= d
  }
  return () => free(root)
}
export function road(ctx,id,to) {
  const part = along(ctx,id,{ to,guide:{ run:'veteran',lead:'rufus' }[id],company:id==='run' ? ['levy','soldier'] : [],spots:calls[id] })
  let extra, clean
  if (id==='track') clean = wetline(ctx,to)
  if (id==='lead') {
    // The bay walks in Lucius's own footsteps, on a loose rope.
    const root = group(ctx.scene), horse = bay(root), line = rope(ctx.scene)
    const stop = ctx.follow({ g:horse.g,move:horse.move },{ gap:2.3 })
    line.userData.stage = true
    extra = ()=>{
      const h = ctx.hero, y = ctx.floor(h.x,h.z) ?? 0, g = horse.g
      const nose = at(horse.g,horse.halter)
      line.visible = distance(h,g.position)<4.2
      if (line.visible) line.set([h.x-.38*Math.cos(h.yaw || 0),y+.95,h.z+.38*Math.sin(h.yaw || 0)],nose,.22)
    }
    clean = () => { stop?.(); free(root); free(line) }
  }
  let arrived = false
  return { hands:true,road:true,get find() { return part.find },tap:hit=>part.tap(hit),
    // Arriving is enough, however fast he ran and however many rings he missed.
    tick(dt) {
      if (arrived) return
      extra?.()
      if (distance(ctx.hero,to)>to.radius+1.5) return part.tick(dt)
      arrived = !!ctx.commit(id,{ arrived:true,checkpoint:{} })?.ok
    },
    dispose() { clean?.(); part.dispose() } }
}

// Porta Capena. The bay does not care for arches.
export function gate(ctx,place) {
  const view = frame(ctx,place,{ clear:5 }), { root } = view
  const hero = person(root,'hero',-1.05,.75), lad = groom(root,1.35,-.35,{ cloak:true }), rufus = person(root,'rufus',-1.35,-1.5)
  const horse = bay(root,.3,-1.1), line = rope(root)
  return acts(ctx,'gate',view,[
    { name:'neck',pin:()=>at(horse.g,horse.nose),line:'He doesn’t like the arch. Hand on his nose.',time:1,sound:'tap',
      say:['Groom','He likes you better than the arch.',2] },
    { name:'reins',pin:()=>handAt(lad,0,-.4),line:'Now take the rope from the groom.',time:.8,sound:'miss' }
  ],{ who:'Rufus',opening:['Rufus','Out by the Appian Way. I’m coming with you.'],draw(n,t) {
      const a = part(n,1), b = part(n,2), fuss = (1-a)*(ctx.still?0:1)
      horse.g.position.set(.22,.05*Math.max(0,Math.sin(t*6))*fuss,-1.25-.12*Math.sin(t*3)*fuss)
      horse.g.rotation.set(-.07*(1-a),-.18+.09*Math.sin(t*4)*fuss,0)
      hero.g.position.set(mix(-1.05,-.62,a),0,mix(.75,.55,a))
      hero.g.rotation.y = mix(2.3,2.2,a)-.55*b
      hero.limbs[0].rotation.x = -1.85*a*(1-b)-1.15*b-.2
      hero.limbs[2].rotation.x = -.35
      lad.g.rotation.y = -1.25
      lad.limbs[0].rotation.x = -1.35*(1-b)-.3
      lad.joints[0].rotation.x = -.2
      rufus.g.rotation.y = .8
      arms(rufus,-.5,-.9)
      const from = handAt(lad,0), to = handAt(hero,0)
      line.set(from.map((v,i)=>mix(v,to[i],b)),at(horse.g,horse.halter),.2)
      view.shot(.05,1.35,-.1,3.5,3.9,V(-.35,2.2,5.6))
    },
    ending:()=>({ seconds:1.6,lines:[{ at:0,who:'Rufus',text:'Walk on. Slowly.' }] })
  })
}

// Who takes the letter? The bay looks at both of them.
export function rider(ctx,place) {
  const view = frame(ctx,place,{ clear:6 }), { root } = view
  const hero = person(root,'hero',-.95,1.05), lad = groom(root,.42,.35,{ cloak:true }), rufus = person(root,'rufus',1.45,.25)
  const horse = bay(root,-.15,-1.9), spare = bay(root,1.9,-2.3), line = rope(root)
  tomb(root,-2.3,-2.6,1.7,.35)
  const letter = group(root)
  paper(letter,.52,.36,0)
  box(letter,0xb3312b,0,-.02,.014,.12,.12,.02)
  box(letter,oak,0,.12,.012,.53,.02,.012)
  let choice, up
  return acts(ctx,'rider',view,[
    { name:'packet',pin:()=>at(letter,V(0,0,.06)),line:'Show them the packet.',time:.8,sound:'miss',
      say:['Groom','I’ll go. They’ll have to catch me to enlist me.',2.6] },
    { name:'groom',pin:()=>at(lad.g,V(0,1.08,.42)),line:'Give it to the groom, or to Rufus?',time:1.4 },
    { name:'rufus',pin:()=>at(rufus.g,V(0,1.08,.42)),line:'Give it to the groom, or to Rufus?',time:1.4 }
  ],{ who:'Lucius',draw(n,t) {
      const a = part(n,1), b = part(n,2), who = choice==='rufus' ? rufus : lad, give = Math.min(1,b*2.2), ride = Math.max(0,b*2-1)
      hero.g.rotation.y = 2.25
      hero.limbs[0].rotation.x = -.95-.5*Math.max(a*(1-give),Math.sin(Math.PI*give))
      hero.joints[0].rotation.x = -.35
      lad.g.rotation.y = -.35
      lad.g.scale.setScalar(.94)
      rufus.g.rotation.y = -.55
      arms(rufus,-.5,-.8)
      arms(lad,-.5,-.7)
      if (choice) { who.limbs[0].rotation.x = -1.35*Math.sin(Math.PI*Math.min(1,give))-.4 }
      const h = handAt(hero,0,-.36), w = choice ? handAt(who,0,-.36) : h
      letter.position.set(...h.map((v,i)=>mix(v,w[i],give)+[.2,.26,.14][i]))
      letter.rotation.y = .1
      letter.scale.setScalar(mix(.8,1.2,a))
      // The one who goes is in the saddle before Lucius has let go of the idea.
      if (ride>0 && !up) {
        up = bay(root,-.15,-1.9,{ rider:g=>choice==='rufus' ? person(g,'rufus',0,0) : groom(g,0,0,{ cloak:true }) })
        horse.g.visible = false
        letter.visible = false
        who.g.visible = false
      }
      horse.walk(0)
      horse.g.rotation.y = .2
      if (up) { up.g.position.set(-.15+1.5*ride*ride,0,-1.9+.5*ride); up.g.rotation.y = .2+.7*ride; up.walk(ctx.still?0:.04) }
      spare.g.rotation.y = -.5
      const keeper = choice==='rufus' ? lad : rufus
      line.set(handAt(keeper,2),at(spare.g,spare.halter),.25)
      view.shot(.15,1.35,-.1,3.55,4,V(-.15,2.1,5.6))
    },
    ending(k) {
      choice = k
      return { seconds:3.6,move:2.2,lines:[k==='rufus' ? { at:.2,who:'Rufus',text:'Let the boy hold your reins. I know the road.' } :
        { at:.2,who:'Groom',text:'He’ll want his stew when we’re back.' }] }
    }
  })
}
