import { CylinderGeometry } from 'three'
import { box, group, person, shape, V } from '../parts/props.js'
import { arms, at, bag, bay, handAt, linen, mine, oak, paper, red, shield, soldier } from './cast.js'
import { groom } from './cast.js'

// Used for the last shot and for every later visit to the drill field.
// The groom rode: first in the courier line. Rufus rode: last in the file.
export function dressing(root,rider) {
  const row = group(root)
  let tick
  if (rider==='groom') {
    const post = group(row,-1.25,0,-.5)
    box(post,oak,0,.86,0,.9,.08,.55)
    for (const x of [-.36,.36]) box(post,oak,x,.42,0,.08,.84,.44)
    for (let i=0;i<5;i++) shape(post,new CylinderGeometry(.045,.045,.42,10),linen,-.26+.12*i,.95,0).rotation.x = 1.35
    const clerk = person(row,'scribe:treasury',-1.3,-1.2), lad = groom(row,-.15,.1,{ cloak:true }), horse = bay(row,1.05,-.75)
    lad.g.scale.setScalar(.94)
    horse.g.rotation.y = -.25
    const sack = bag(horse.g)
    sack.position.set(-.5,1.0,.35)
    const queue = ['porter','runner'].map((m,i)=>person(row,m,1.95+.75*i,-1.45-.35*i))
    const fan = group(row), letters = [-1,0,1].map(i=>{ const p = paper(fan,.3,.4,2); p.position.set(i*.14,-.02*Math.abs(i),-.02*i); p.rotation.z = -i*.3; box(p,red,0,-.1,.014,.08,.08,.02); return p })
    tick = t => {
      clerk.g.rotation.y = .5
      arms(clerk,-.95+.12*Math.sin(t*3),-.6)
      lad.g.rotation.y = .1+.06*Math.sin(t*1.2)
      lad.limbs[0].rotation.set(-2.15,0,-.35)
      lad.joints[0].rotation.x = -.35
      lad.limbs[2].rotation.x = -.3
      const h = handAt(lad,0)
      fan.position.set(h[0]-.02,h[1]+.22,h[2]+.08)
      fan.rotation.z = .07*Math.sin(t*4)
      letters.forEach((p,i)=>p.rotation.x = .04*Math.sin(t*5+i))
      horse.walk(0)
      horse.g.rotation.y = -.25+.05*Math.sin(t*.9)
      queue.forEach((p,i)=>{ p.g.rotation.y = -.7; p.move(t+i,.03,false) })
    }
  } else {
    const file = [-1.65,-.8].map((x,i)=>{
      const man = soldier(row,x,-.55-.05*i), cover = shield(row)
      return { man,x,cover }
    })
    const lad = groom(row,.35,.05,{ kit:{ head:'montefortino' } }), cover = shield(row,mine), optio = soldier(row,1.65,-.5,'veteran')
    lad.g.scale.setScalar(.94)
    const sack = bag(lad.g)
    sack.position.set(-.42,1.28,.18)
    const man = { man:lad,x:.35,cover }
    tick = t => {
      for (const [i,f] of [...file,man].entries()) {
        // He is always half a step behind.
        const late = f.man===lad ? .9 : 0
        f.man.move(Math.max(0,t-late)+.01*i,.03,true)
        f.man.limbs[2].rotation.x = -1.1
        const p = at(f.man.g,V(.12,1,.5))
        f.cover.position.set(...p)
        f.cover.position.y += .03*Math.sin((t-late)*7)
      }
      sack.rotation.z = .1*Math.sin(t*7+1)
      optio.g.rotation.y = -1.0
      optio.limbs[0].rotation.set(-1.45+.1*Math.sin(t*3),0,.1)
    }
  }
  tick(0)
  return { row,tick }
}

export function closing(view,hero,rider) {
  let set
  const words = rider==='groom' ? [['Groom','I’ve got three letters today.'],['Groom','All going the same way.']] :
    [['Optio','Whose is that feed bag?'],['Groom','The horse’s, sir. He’ll want it back.']]
  return { seconds:5.6,lines:words.map(([who,text],i)=>({ who,text,at:i*2.4 })),run(s) {
    if (!set) {
      for (const child of view.root.children) if (child!==hero.g) child.visible = false
      set = dressing(view.root,rider)
    }
    hero.g.position.set(-1.1,0,1.55)
    hero.g.rotation.y = 2.6
    hero.limbs[0].rotation.set(-2.3,0,-.3-.2*Math.sin(s*7))
    hero.limbs[2].rotation.x = -.2
    set.tick(s)
    view.shot(0,1.3,.1,3.7,4,V(.3,2.1,5.6))
  } }
}
