import { box, c, group, jar, tag, drops, someone, arm, arms, ball, pot, shape, at, handAt, V, person } from './props.js'
import { acts, frame, mix, part } from './set.js'
import { TorusGeometry } from 'three'

// Job 3, last part. Cornelia knows the smell before she sees the tag.
export function grille(ctx,place) {
  const view = frame(ctx,place), { root } = view
  // The house wall with its barred window, and a hatch below it.
  for (const s of [-1,1]) box(root,0xd8b58a,s*1.55,1.5,-.75,1.25,3,.3)
  box(root,0xd8b58a,0,.42,-.75,1.9,.84,.3); box(root,0xd8b58a,0,2.75,-.75,1.9,.5,.3)
  box(root,0xa65a35,0,3.05,-.72,4.5,.14,.5); box(root,c.stone,0,.88,-.68,2,.1,.5)
  for (let i=0;i<4;i++) box(root,0x34333a,-.18+i*.32,1.72,-.7,.045,1.6,.045)
  for (const y of [1.25,2.15]) box(root,0x34333a,.3,y,-.7,1.2,.045,.05)
  const cornelia = someone(root,'cornelia',.36,-1.22,0), hero = person(root,'hero',-.5,.32)
  const label = tag(root), vessel = jar(root)
  label.scale.setScalar(1.25)
  return acts(ctx,'tag',view,[
    { name:'tag',pin:()=>at(label,V(0,0,.05)),line:'Hold the tag up to the bars.',time:.9,sound:'tap',
      say:['Cornelia','That’s ours. My spelt smells of hens!',2.6] },
    { name:'jar',pin:()=>at(vessel,V(0,.5,.28)),line:'Take the jar she hands you.',time:1,sound:'tap' }
  ],{ opening:['Cornelia','Whoever you are, we’re out of water and out of spelt.'],who:'Cornelia',draw(n,t) {
      const show = part(n,1), take = part(n,2)
      hero.g.position.set(mix(-.62,-.5,show),0,mix(.45,.2,show)+.18*take)
      hero.g.rotation.y = mix(2.3,2.35,show)
      arm(hero,0,mix(-1,-1.85,show*(1-take))-.15*take,-.4); arm(hero,2,-.4-.8*take,-.5)
      const h = handAt(hero,0)
      label.position.set(mix(h[0],.12,show),mix(h[1]+.18,1.72,show),mix(h[2]+.08,-.55,show))
      label.visible = take<.4
      arm(cornelia,0,-1.35*show*(1-take)-.5,-1.1*show); arm(cornelia,2,-1.1,-.5)
      cornelia.head.rotation.x = .25*show*(1-take)
      // Out through the hatch, foot first.
      const g = handAt(hero,2)
      vessel.position.set(mix(.62,g[0]+.24,take),mix(.93,.72,take),mix(-.62,g[2]+.2,take))
      vessel.rotation.z = .16*Math.sin(t*2.2)*(1-take)+.1*take
      vessel.water.visible = false
      view.shot(.05,1.35,-.2,2.9,3.4,V(-.1,1.5,4.9))
    },
    ending:()=>({ seconds:6.8,lines:[{ at:0,who:'Cornelia',text:'Take this to the spring of the Camenae.' },{ at:2.2,who:'Lucius',text:'It’s got no bottom. Where do I put it down?' },
      { at:4.6,who:'Cornelia',text:'You don’t. That’s the point of it.' }] })
  })
}

// Job 4. It really does not stand.
export function spring(ctx,place) {
  const view = frame(ctx,place), { root } = view
  // A rock with a bronze spout, and a round basin with a low rim.
  for (const [x,y,z,r] of [[.75,.5,-1.05,.75],[1.35,.35,-.9,.55],[.2,.35,-1.1,.5],[.8,1.1,-1.15,.5]]) ball(root,0x8f8a7c,x,y,z,r).scale.y = 1.05
  for (let i=0;i<7;i++) ball(root,i%2?0x6f8f4d:0x567a3e,.1+i*.25,1.35+.18*Math.sin(i*2),-.95,.17)
  pot(root,c.gold,.72,.98,-.52,.06,.06,.3,10).rotation.x = 1.2
  pot(root,c.stone,.72,.16,-.02,.8,.86,.32,26); const pool = pot(root,c.water,.72,.3,-.02,.68,.68,.06,26)
  pool.material.emissive.setHex(0x0b4a63)
  shape(root,new TorusGeometry(.74,.07,8,30),0xeadfc6,.72,.34,-.02).rotation.x = Math.PI/2
  const fall = pot(root,0x9be4f7,.72,.62,-.36,.045,.065,.66,10)
  const rings = [0,1].map(()=>{ const m = shape(root,new TorusGeometry(.2,.014,6,24),0xc9f3ff,.72,.345,-.1); m.rotation.x = Math.PI/2; return m })
  const hero = person(root,'hero',-.75,.55), tender = someone(root,'tender',-1.05,-.6,.7)
  const vessel = jar(root), splash = drops(root,12)
  return acts(ctx,'dip',view,[
    { name:'set',pin:()=>at(vessel,V(0,.5,.3)),line:'Put the jar down.',time:1.2,sound:'miss',
      say:['Lucius','It falls over! Where do you put it down?',2.6] },
    { name:'dip',pin:()=>[.5,.42,.3],line:'Dip it under the spout.',time:1.3,sound:'water',
      say:['Tender','King Numa came here for advice, they say.',2.4] },
    { name:'lift',pin:()=>at(vessel,V(-.27,.5,.1)),line:'Up on your arm. Both hands.',time:.9,sound:'water' }
  ],{ opening:['Tender','Heavy, isn’t it? Put the jar down for a moment.'],who:'Tender',draw(n,t) {
      const put = part(n,1), dip = part(n,2), lift = part(n,3)
      hero.g.rotation.y = mix(mix(.9,1.2,put),1.75,dip)-.55*lift
      hero.g.position.set(mix(-.75,-.42,dip),0,mix(.55,.42,dip))
      hero.rig.rotation.x = .5*Math.sin(Math.PI*put)+.5*dip*(1-lift)
      arms(hero,-.85-.25*dip+.05*Math.sin(t*2),-.7+.35*dip*(1-lift),.05)
      const a = handAt(hero,0), b = handAt(hero,2), mid = [(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]
      // Down, over it goes, and into the tender's hands before it hits the ground.
      const down = Math.min(1,put*2), tip = Math.max(0,put*2-1), back = Math.max(0,Math.min(1,(n-1)*3))
      const hold = [mid[0]+.12,mid[1]-.5,mid[2]+.1]
      const ground = [mix(hold[0],-.12,down),mix(hold[1],.0,down),mix(hold[2],.95,down)]
      const low = [mix(ground[0],.5,dip),mix(ground[1],.06,dip),mix(ground[2],.12,dip)]
      const p = dip>0 ? low.map((v,i)=>mix(v,hold[i],lift)) : ground
      vessel.position.set(p[0],p[1]+.35*Math.sin(Math.PI*dip)*(1-lift),p[2])
      vessel.rotation.z = -.95*tip*(1-back)+(dip>0 ? -.75*Math.sin(Math.PI*Math.min(1,dip*1.2)*.5)*(1-lift) : 0)
      vessel.water.visible = dip>.85
      tender.g.position.set(mix(-1.05,-.72,tip*(1-back)),0,mix(-.6,-.35,tip*(1-back)))
      tender.g.rotation.y = .7
      arms(tender,-.5-.7*tip*(1-back),-.4)
      fall.scale.x = fall.scale.z = 1+.12*Math.sin(t*17)
      rings.forEach((m,i)=>{ const u = (t*.7+i*.5)%1; m.scale.setScalar(.5+2*u); m.visible = u<.92 })
      splash.fly(.55,.45,.1,dip>0 && dip<1 ? dip : lift>0 && lift<1 ? lift : 0,.55)
      view.shot(.05,.98,-.05,3.05,3.6,V(-.25,2.3,5))
    },
    ending:()=>({ seconds:4.6,lines:[{ at:0,who:'Tender',text:'In somebody else’s hands. Their girls are waiting on the way.' },{ at:2.8,who:'Tender',text:'Mind the dog.' }] })
  })
}
