import { group, box, ink, gold, person, gladiator, clamp, release } from '../props.js'
import { mark } from '../letters.js'
import { animate } from '../../../src/graphics/animation.js'

export function grille(root,z) {
  const bars = group(root,0,0,z)
  for (let i=-5;i<=5;i++) box(bars,ink,i*0.49,2.48,0,0.11,5,0.11)
  for (const y of [0.54,2.02,3.5,4.89]) {
    box(bars,ink,0,y,0,5.4,0.16,0.14)
    for (let i=-5;i<=5;i++) box(bars,gold,i*0.49,y,0.09,0.08,0.08,0.05)
  }
  return bars
}
export function gate(ctx) {
  const g = group(ctx.root)
  const bars = grille(g,1)
  const hero=person(g,'hero',-1.34,1.96)
  hero.g.name='Lucius'
  hero.head.name='Lucius head'
  hero.g.rotation.y=2.58
  const p = gladiator(g,'gaul',true)
  // Keep the sword and the turning shield inside the curve of the vault.
  p.g.position.set(-0.07,0,-1)
  const sig = mark(p.board.g,0,0,-0.088,ink)
  sig.g.rotation.y = Math.PI
  return {
    seconds:13, lines:[
      {at:0,who:'Pontia',text:'Yesterday’s Ferox, meet today’s.'},
      {at:9,who:'Segomar',text:'Oh, good. I know where you like to stand.'}
    ],
    run(_,t) {
      const open = clamp(t/4), greet = clamp((t-9)/2)
      bars.position.y = open*5.1
      animate(hero,t,0.04,false)
      hero.head.rotation.x=-0.24
      hero.limbs[0].rotation.x=-1.33+0.57*greet
      animate(p,t,0.04,false)
      p.limbs[2].rotation.x = -0.95
      p.board.g.rotation.y = Math.PI/2 + Math.PI*(1-greet)
      p.weapon.rotation.y = 0
      p.weapon.rotation.x += 0.85*greet
      p.head.rotation.x = 0.26*Math.sin(greet*Math.PI)
      p.board.straps[0].rotation.z = -0.37*greet
      if (t>=4 && t<9) {
        const spot = g.worldToLocal(sig.g.getWorldPosition(p.g.position.clone()))
        ctx.frame(spot.x-0.32,spot.y,spot.z,3.28,0)
      } else ctx.frame(0,1.73,0,5.32,0.09)
    },
    dispose:()=>release(g,p)
  }
}
