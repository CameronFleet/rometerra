import { box, c, group, hen, coop, basket, someone, arm, arms, grains, heap, ball, pot, seal, tag, at, handAt, V, person, brighten } from './props.js'
import { acts, ease, frame, mix, part } from './set.js'

// Job 1. A hen on his sandal, and barley where there should be none.
export function feeder(ctx,place) {
  const view = frame(ctx,place), { root } = view
  const hero = person(root,'hero',-.62,.5)
  const cage = coop(root,.55,-.55,{ wide:1.9,birds:3 }), cursor = someone(root,'cursor',1.02,-1.2,-.3)
  const zoilus = someone(root,'zoilus',-1.6,-1.5,-2), loot = basket(zoilus.g,-.1,.72,-.42)
  const trough = group(root,.5,.03,.32)
  box(trough,c.oak,0,.13,.0,1.15,.07,.34)
  for (const z of [-.17,.17]) box(trough,c.pale,0,.23,z,1.2,.2,.05)
  for (const x of [-.6,.6]) box(trough,c.pale,x,.23,0,.05,.2,.38)
  const below = grains(root,46,.36,c.barley,.03,1,.06); below.position.set(.42,0,.36)
  const handful = heap(root,c.barley,0,0,0,.1,.6), white = hen(root,0,0,c.white,1.05)
  const crumbs = grains(root,14,.5,c.barley,.03,4)
  return acts(ctx,'feeder',view,[
    { name:'hen',pin:()=>at(white.body,V(0,.05,.15)),line:'There’s a hen on your foot. Lift her off.',time:.9,sound:'miss',
      say:['Lucius','Could you ask her to use her own feet?'] },
    { name:'rim',pin:()=>at(trough,V(-.35,.3,.2)),line:'Lift the rim of the feeder.',time:.8,sound:'tap',
      say:['Cursor','Loose barley. They’ve eaten already!'] },
    { name:'barley',pin:()=>at(below,V(-.1,.08,.12)),line:'Feel what’s lying underneath.',time:.8,sound:'tap' }
  ],{ opening:['Cursor','Don’t touch the seals. And that’s a sacred bird.'],who:'Cursor',draw(n,t) {
      const off = part(n,1), up = part(n,2), feel = part(n,3)
      hero.g.position.set(mix(-.62,-.38,up),0,mix(.55,.62,up))
      hero.g.rotation.y = mix(.55,1.5,up)
      hero.rig.rotation.x = .3*Math.sin(Math.PI*off)+.42*up
      arm(hero,0,-.35-.9*Math.max(Math.sin(Math.PI*off),up),-.35)
      arm(hero,2,-.35-.7*Math.sin(Math.PI*off)-.95*feel,-.35)
      const hop = Math.sin(Math.PI*off)
      white.g.position.set(mix(-.44,-1.15,off),mix(.12,0,off)+.75*hop,mix(.95,1.1,off))
      white.g.rotation.y = mix(-.4,-1.9,off)
      white.pose(t,{ flap:hop,peck:n<.1||off===1?Math.max(0,Math.sin(t*2.6)):0 })
      cage.hens.forEach((h,i)=>h.pose(t,{ peck:.15*Math.max(0,Math.sin(t*1.4+i)) }))
      trough.rotation.x = -.75*up
      trough.position.set(.5,.03+.1*up,.32-.12*up)
      const h = handAt(hero,2)
      handful.visible = feel>.35
      handful.position.set(h[0],h[1]+.05,h[2])
      cursor.head.rotation.x = .15
      arm(cursor,0,mix(-1.7,-.9,off)+.1*Math.sin(t*5)*(1-off),-.2,.1)
      // Zoilus, on his way out with something that leaks.
      const go = ease(Math.min(1,n/1.6))
      zoilus.g.position.set(mix(-.98,-1.75,go),0,mix(-1.25,-2.6,go))
      zoilus.move(t,.03,go>0 && go<1)
      loot.rotation.z = .3
      crumbs.position.set(-1.05,0,-1)
      crumbs.visible = true
      view.shot(.1,1,.1,2.95,3.6,V(-.15,2.3,5.2))
    },
    ending:()=>({ seconds:5.6,lines:[{ at:0,who:'Cursor',text:'If they won’t eat when we ask, there’s no sign and no hearing.' },
      { at:3.2,who:'Cursor',text:'And there she goes. Walk her home for me!' }] })
  })
}

// Job 3. The birds that nobody has fed. The state waits on a barley counter.
export function dish(ctx,place) {
  const view = frame(ctx,place), { root } = view
  box(root,c.oak,.12,.42,-.1,2.1,.84,.8); box(root,c.pale,.12,.87,-.1,2.25,.08,.95)
  const cage = group(root,.35,.9,-.2), box3 = coop(cage,0,0,{ wide:1.05,birds:0,sealed:true })
  box3.scale.set(1,.78,.72)
  box3.seal.scale.set(1.35,1.6,1.4)
  const bird = hen(cage,.05,.0,c.white,.92)
  const hero = person(root,'hero',-1.02,.52), cursor = someone(root,'cursor',1.2,-.72,-.5), girl = someone(root,'girl',-.55,-1.05,.35)
  const plate = group(root); pot(plate,0xc4602f,0,.04,0,.2,.13,.08); heap(plate,c.barley,0,.08,0,.16,.3)
  const crumb = heap(root,c.barley,0,0,0,.05,.8), spot = grains(root,5,.07,c.barley,.92,3,.055)
  brighten(root)
  return acts(ctx,'dish',view,[
    { name:'cage',pin:()=>at(box3.seal,V(0,0,.08)),line:'Turn the cage. Is the seal whole?',time:.8,sound:'tap',
      say:['Cursor','Whole. These haven’t had a grain.'] },
    { name:'dish',pin:()=>at(plate,V(0,.12,.1)),line:'Slide the dish under her beak.',time:1,sound:'tap',
      say:['Girl','Has she swallowed it?',1.8] },
    { name:'crumb',pin:()=>at(crumb,V(0,.03,.03)),line:'Something fell. Pick out the crumb.',time:1,sound:'coin' }
  ],{ opening:['Cursor','I’ve brought the right ones down. Quickly, before noon.'],who:'Cursor',draw(n,t) {
      const turn = part(n,1), feed = part(n,2), found = part(n,3)
      cage.rotation.y = mix(-.75,.0,turn)
      hero.g.rotation.y = mix(1.5,1.75,feed)
      arm(hero,2,-.75-.55*Math.max(Math.sin(Math.PI*turn),Math.sin(Math.PI*feed),found),-.45)
      arm(hero,0,-.7-.35*feed,-.5)
      const eat = feed>.9 && found<.5
      bird.g.position.set(.0,.17,mix(-.1,.42,feed))
      bird.g.rotation.y = mix(.5,-.35,feed)
      bird.pose(t,{ peck:eat?.55+.45*Math.sin(t*6):0,walk:feed>0&&feed<1?1:0 })
      plate.position.set(mix(-.42,.22,feed),.91,mix(.22,.3,feed))
      const fall = Math.min(1,Math.max(0,(feed-.6)/.4))
      crumb.visible = feed>.6
      crumb.position.set(.62,mix(1.5,.94,fall*fall),.27)
      spot.visible = fall===1
      spot.position.set(.62,0,.27)
      // Cursor bends so low for the crumb that she tries his hair.
      cursor.g.position.set(mix(1.25,1.12,found),0,mix(-.72,-.35,found))
      cursor.rig.rotation.x = .62*found
      arms(cursor,-.6-.5*found,-.4)
      girl.head.rotation.x = .2*feed
      arms(girl,-.5,-.6)
      view.shot(.1,1.32,-.05,2.85,3.3,V(-.1,1.9,4.7))
    },
    ending:()=>({ seconds:6.6,lines:[{ at:0,who:'Cursor',text:'It fell from her beak. That’s the best sign there is!' },{ at:2.6,who:'Cursor',text:'The hearing’s on. Ow. That’s my hair.' },
      { at:4.6,who:'Girl',text:'And that tag’s from our sack.' }] })
  })
}
export function vow(ctx,place) {
  const view = frame(ctx,place), { root } = view
  // Jupiter's dish on a field altar, turf and stone.
  box(root,c.stone,.78,.42,.1,.75,.84,.62); box(root,0xeadfc6,.78,.88,.1,.9,.1,.76)
  const bowl = group(root,.72,.93,.15); pot(bowl,c.gold,0,.05,0,.25,.13,.1); pot(bowl,0xffd98a,0,.1,0,.21,.21,.01)
  const eagle = group(root,1.02,1.35,-.12); box(eagle,c.gold,0,-.16,0,.05,.5,.05); ball(eagle,c.gold,0,.13,0,.09)
  for (const s of [-1,1]) box(eagle,c.gold,s*.17,.17,0,.3,.09,.04).rotation.z = s*.45
  const hero = person(root,'hero',-.05,-.62), cursor = someone(root,'cursor',-1.02,.3,1.75)
  const grain = heap(root,c.barley,0,0,0,.075,.8), bird = hen(root,.05,.85,c.white,.95)
  brighten(root)
  return acts(ctx,'vow',view,[
    { name:'palm',pin:()=>{ const h = handAt(cursor,0); return [h[0],h[1]+.03,h[2]+.08] },line:'Take the grain out of his palm.',time:.9,sound:'tap',
      say:['Cursor','Tell Jupiter what you’ll give if he grants your wish.',2.6] },
    { name:'offer',pin:()=>at(bowl,V(0,.12,.08)),line:'Into Jupiter’s dish, or back in Cursor’s hand.',sound:'coin' },
    { name:'wait',pin:()=>{ const h = handAt(cursor,0); return [h[0],h[1]+.03,h[2]+.08] },line:'Back in Cursor’s hand.',sound:'tap' }
  ],{ opening:['Cursor','While he’s listening. One grain is enough.'],who:'Cursor',draw(n,t,choice) {
      const take = part(n,1), give = part(n,2), back = choice==='wait'
      hero.g.rotation.y = mix(-.75,mix(.1,back?-.75:.8,give),take)
      const c0 = handAt(cursor,0)
      arm(cursor,0,-1.25,-.35,.05); arm(cursor,2,-.35,-.3)
      arm(hero,0,-.95-.25*Math.sin(Math.PI*take)-.2*give,-.5,.02); arm(hero,2,-.35,-.3)
      const h = handAt(hero,0), bowlAt = at(bowl,V(0,.12,0))
      const to = back ? [c0[0],c0[1]+.05,c0[2]+.05] : bowlAt
      const from = [mix(c0[0],h[0],take),mix(c0[1]+.05,h[1]+.05,take),mix(c0[2]+.05,h[2],take)]
      grain.position.set(...from.map((v,i)=>mix(v,to[i],give)+(i===1?.2*Math.sin(Math.PI*give):0)))
      bird.g.rotation.y = 1.4
      bird.pose(t,{ peck:Math.max(0,Math.sin(t*2)) })
      view.shot(-.05,1.25,.1,2.85,3.35,V(.1,2,4.8))
    },
    ending:choice=>({ seconds:6.4,lines:[choice==='offer' ? { at:0,who:'Lucius',text:'For Jupiter.' } : { at:0,who:'Lucius',text:'I’ll wait till I know what to ask for.' },
      { at:1.9,who:'Cursor',text:'Sixty denarii. The hen walked, the state pays.' },{ at:4.2,who:'Cursor',text:'Take the tag to Cornelia, at the Vestals’ grille.' }] })
  })
}
