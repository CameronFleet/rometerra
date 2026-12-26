import { box, c, group, hen, coop, basket, someone, arm, arms, grains, ball, heap, pot, at, handAt, V } from './props.js'

// Who feeds the birds from now on. The last shot, and every later visit.
export function dressing(root,choice) {
  const row = group(root)
  const keeper = someone(row,choice==='expose'?'girl':'zoilus',-.1,.1,.25)
  const cage = coop(row,.95,-.75,{ wide:1.5,birds:2,color:c.white,sealed:true })
  const loot = basket(keeper.g,.0,.92,.34)
  loot.scale.setScalar(.8)
  // She has found the best place in Rome to stand.
  const lady = hen(row,.12,.5,c.white,1.05), second = hen(row,-.85,.75,c.white,.92)
  grains(row,30,.6,c.barley,.03,2).position.set(-.2,0,.85)
  if (choice!=='expose') { const cloth = heap(row,c.spelt,-1.15,.62,-.55,.28,.5), bag = group(row,-1.15,0,-.55); pot(bag,0xd8b987,0,.3,0,.28,.32,.62); cloth.name = 'full measure' }
  else { box(row,c.oak,-1.15,.55,-.6,.08,1.1,.08); box(row,c.linen,-1.15,1.05,-.55,.6,.42,.03); ball(row,0xa31f1a,-1.15,1.02,-.52,.09).scale.z = .3 }
  function tick(t) {
    lady.g.position.y = .12
    lady.g.rotation.y = 2.6
    lady.pose(t,{ peck:Math.max(0,Math.sin(t*1.1)-.4) })
    second.g.rotation.y = 2
    second.pose(t,{ peck:Math.max(0,Math.sin(t*2.4)) })
    arms(keeper,-.95,-.75,.0)
    arm(keeper,0,-1.1-.2*Math.sin(t*3),-.4,.1)
    keeper.head.rotation.x = .35
    cage.hens.forEach((h,i)=>h.pose(t,{ peck:Math.max(0,Math.sin(t*2+i*1.4)) }))
  }
  tick(0)
  return { row,keeper,tick }
}
