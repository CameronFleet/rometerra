import { box, c, group, sack, seal, tag, basket, grains, heap, jar, someone, arm, arms, ball, pot, shape, at, handAt, V, person } from './props.js'
import { acts, frame, mix, part } from './set.js'
import { dressing } from './ending.js'

const laurel = (root,x,z)=>{ const g = group(root,x,0,z); pot(g,c.clay,0,.2,0,.24,.17,.4); box(g,c.dark,0,.7,0,.06,.7,.06); for (let i=0;i<9;i++) ball(g,i%2?0x587d3f:0x456a34,.2*Math.sin(i*2.4),1.05+.09*i,.2*Math.cos(i*2.4),.2-.009*i); return g }
function steps(root) {
  box(root,0xe5dac2,0,.09,-1.55,4.2,.18,.9); box(root,0xd9ccb0,0,.27,-1.8,4.2,.18,.5)
  laurel(root,-1.75,-1.05); laurel(root,1.75,-1.05)
  box(root,c.stone,.1,.4,-.12,1.7,.8,.72); box(root,0xeadfc6,.1,.84,-.12,1.85,.09,.88)
  box(root,c.red,.1,.892,-.05,1.25,.02,.9); box(root,c.red,.1,.66,.33,1.25,.46,.02)
}
// Job 6. Barley, wax and spelt on one cloth. The three things say it all.
export function proof(ctx,place) {
  const view = frame(ctx,place), { root } = view
  steps(root)
  const hero = person(root,'hero',-.98,.5), cornelia = someone(root,'cornelia',.05,-.98,0), zoilus = someone(root,'zoilus',1.22,.32,-1.8)
  const things = [heap(root,c.barley,0,0,0,.14,.6),group(root),heap(root,c.spelt,0,0,0,.14,.6)]
  seal(things[1]).scale.setScalar(1.25)
  const purse = group(root)
  const spots = [[-.32,.93,.08],[.1,1.02,.08],[.52,.93,.08]]
  const row = (name,i,line,say)=>({ name,pin:()=>at(things[i],V(0,i===1?0:.06,.1)),line,time:.75,sound:i===1?'snap':'tap',...(say && { say }) })
  return acts(ctx,'proof',view,[
    row('barley',0,'Put the barley on the cloth.',['Cornelia','The birds’ breakfast. Bought by Zoilus.',1.9]),
    row('seal',1,'Now the wax with the hen on it.',['Zoilus','Plenty of people like hens.',1.8]),
    row('spelt',2,'And the pinch of spelt.',['Cornelia','Ours. I’d know it anywhere.',1.6]),
    { name:'hand',pin:()=>{ const h = handAt(zoilus,2); return [h[0],h[1],h[2]+.08] },line:'He’s after the seal! Stop his hand.',time:.7,sound:'hit' }
  ],{ opening:['Cornelia','Show me. All of it.'],who:'Cornelia',draw(n,t) {
      const k = [1,2,3].map(i=>part(n,i)), stop = part(n,4), reach = k[2]*(1-stop)
      hero.g.rotation.y = 1.85
      const busy = Math.max(...k.map(v=>Math.sin(Math.PI*v)))
      arm(hero,0,-.95-.35*busy,-.5); arm(hero,2,-.85-.65*Math.max(0,stop),-.4)
      const h = handAt(hero,0)
      things.forEach((m,i)=>{ const from = [h[0]+(i-1)*.17,h[1]+.12+(i===1?.08:0),h[2]+.07]; m.position.set(...from.map((v,j)=>mix(v,spots[i][j],k[i])+(j===1?.25*Math.sin(Math.PI*k[i]):0))) })
      things[1].rotation.x = -.35*k[1]
      zoilus.g.position.set(mix(1.22,1,reach),0,mix(.4,.3,reach))
      arm(zoilus,2,mix(-.4,-1.25,reach)+.06*Math.sin(t*8)*reach,-.25,-.1); arm(zoilus,0,-.35,-.5)
      zoilus.head.rotation.y = -.3*stop
      arms(cornelia,-.45,-1)
      cornelia.head.rotation.x = .25
      purse.visible = false
      view.shot(.08,1.3,-.05,2.95,3.4,V(-.1,1.9,4.8))
    },
    ending:()=>({ seconds:5.6,lines:[{ at:0,who:'Cornelia',text:'They nearly sent us all home over a hen.' },{ at:2.3,who:'Zoilus',text:'I can put every grain back!' },{ at:4,who:'Cornelia',text:'Lucius? You choose.' }] })
  })
}
export function answer(ctx,place) {
  const view = frame(ctx,place), { root } = view
  steps(root)
  const hero = person(root,'hero',-.15,.85), cornelia = someone(root,'cornelia',-.95,-.05,.9), zoilus = someone(root,'zoilus',1.15,-.02,-1), girl = someone(root,'girl',-1.35,-.85,.5)
  const witness = ['fuller','vendor'].map((k,i)=>someone(root,k,-.25+i*.85,-1.25,0))
  const wax = group(root); seal(wax).scale.setScalar(1.25)
  const bag = sack(root,.68,0,.62,true), store = sack(root,0,0,0,true), pile = heap(root,c.spelt,.68,0,.62,.27,.45), feeder = basket(root), flow = grains(root,18,.12,c.spelt,0,1,.05)
  return acts(ctx,'answer',view,[
    { name:'stamp',pin:()=>at(wax,V(0,0,.1)),line:'Pick up the seal.',time:.8,sound:'snap',say:['Girl','Tell everybody, or make him pour it back?',2.4] },
    { name:'expose',pin:()=>{ const h = handAt(cornelia,0); return [h[0]+.04,h[1]+.08,h[2]+.05] },line:'Seal to Cornelia, or hold the sack for him.',sound:'tap' },
    { name:'replace',pin:()=>at(bag,V(0,.78,.12)),line:'Hold the sack open.',sound:'tap' }
  ],{ opening:['Cornelia','It’s your evidence.'],who:'Cornelia',draw(n,t,choice) {
      const pick = part(n,1), last = part(n,2), told = choice==='expose' ? last : 0, filled = choice==='replace' ? last : 0
      hero.g.rotation.y = mix(3.1,2.75,pick)-1.9*filled
      hero.g.position.set(mix(-.15,.22,filled),0,mix(.85,.88,filled))
      arm(hero,0,-.8-.5*Math.max(Math.sin(Math.PI*pick),pick*(1-last)),-.4); arm(hero,2,-.5-.45*filled,-.4)
      const h = handAt(hero,0), q = handAt(cornelia,0)
      const held = [h[0],h[1]+.12,h[2]-.02], high = [q[0],q[1]+.14,q[2]]
      wax.position.set(...[.1,1.02,.12].map((v,i)=>mix(mix(v,held[i],pick),high[i],told)))
      wax.visible = !filled || filled<.3
      arm(cornelia,0,mix(-1.05,-2.55,told),-.25,.05); arm(cornelia,2,-.4,-.6)
      witness.forEach((p,i)=>{ arms(p,mix(-.3,-2.4+.2*Math.sin(t*9+i),told),-.3,.2) })
      // Either she gets his basket, or he empties his own store.
      zoilus.g.rotation.y = -1
      const z = handAt(zoilus,2), g = handAt(girl,0)
      feeder.position.set(mix(z[0]-.05,g[0]+.15,told),mix(z[1]-.4,g[1]-.35,told)+.5*Math.sin(Math.PI*told),mix(z[2]+.1,g[2]+.1,told))
      feeder.visible = !filled
      arms(girl,-.5-.5*told,-.6)
      arms(zoilus,mix(-.75,-1.5,filled),-.4)
      store.visible = filled>.05
      store.position.set(1,1.5,.42); store.rotation.z = 1.9; store.scale.setScalar(.72)
      flow.visible = filled>.15
      flow.children.forEach((m,i)=>{ const u = (t*1.6+i/18)%1; m.position.set(.68+.05*Math.sin(i*4),1.45-.75*u,.6+.04*Math.cos(i*3)) })
      pile.position.y = .25+.42*filled
      pile.visible = filled>.1
      view.shot(0,1.2,0,3.05,3.5,V(0,2.1,4.9))
    },
    ending:choice=>choice==='expose' ? { seconds:7,move:1,lines:[{ at:0,who:'Lucius',text:'Show them his seal.' },{ at:1.8,who:'Cornelia',text:'A hen! He signed it with a hen!' },{ at:3.8,who:'Girl',text:'Do I get the birds? What time do hens get up?' },{ at:5.7,who:'Zoilus',text:'Before you do.' }] } :
      { seconds:6.4,move:2.4,lines:[{ at:0,who:'Lucius',text:'Fill it. I’ll hold the bottom.' },{ at:2,who:'Zoilus',text:'Right. Another scoop, then.' },{ at:4,who:'Cornelia',text:'And one more for the smell.' }] }
  })
}
export function letter(ctx,place) {
  const view = frame(ctx,place), { root } = view
  steps(root)
  const hero = person(root,'hero',-.72,.5), cornelia = someone(root,'cornelia',.78,-.72,-.5)
  const basin = group(root,-.28,.89,.05); pot(basin,0xd29a3f,0,.08,0,.3,.17,.16,22); const wet = pot(basin,c.water,0,.155,0,.26,.26,.012,22)
  const page = group(root); box(page,c.linen,0,0,0,.46,.3,.02); box(page,0xe2cfa0,0,.075,.012,.46,.012,.01); ball(page,0xa31f1a,0,-.02,.02,.045).scale.z = .4
  const sprig = group(page,.14,.06,.03); box(sprig,0x4c6d33,0,0,0,.02,.24,.02); for (let i=0;i<5;i++) ball(sprig,0x6c9148,(i%2?.05:-.05),-.08+i*.045,0,.035).scale.z = .4
  const choice = ctx.s.quests?.['st-jupiter']?.flags?.answer || 'expose'
  let last
  return acts(ctx,'letter',view,[
    { name:'basin',pin:()=>at(basin,V(0,.2,.12)),line:'Wash your hands first. You smell of hens.',time:1.4,sound:'water',say:['Cornelia','Better. Now you may touch paper.',1.7] },
    { name:'letter',pin:()=>at(page,V(-.05,0,.05)),line:'Take her letter.',time:.8,sound:'tap' }
  ],{ who:'Cornelia',draw(n,t) {
      const wash = part(n,1), take = part(n,2), rub = Math.sin(Math.PI*wash)
      hero.g.rotation.y = 1.95-.25*wash
      hero.rig.rotation.x = .28*rub
      arm(hero,0,-.95-.2*rub+.12*Math.sin(t*14)*rub-.25*take,-.55,-.02); arm(hero,2,-.95-.2*rub-.12*Math.sin(t*14)*rub,-.55,-.02)
      wet.scale.setScalar(1+.04*Math.sin(t*9)*rub)
      arm(cornelia,0,-1.25,-.35,.05); arm(cornelia,2,-.4,-.7)
      const a = handAt(cornelia,0), h = handAt(hero,0)
      page.position.set(mix(a[0]-.05,h[0]+.05,take),mix(a[1]+.16,h[1]+.2,take),mix(a[2]+.1,h[2]+.08,take))
      page.scale.setScalar(1+.3*take)
      view.shot(.02,1.32,-.1,2.7,3.2,V(-.05,1.9,4.6))
    },
    ending:()=>({ seconds:8,lines:[{ at:0,who:'Cornelia',text:'With this you can make a vow to Apollo here.' },
      ...(choice==='expose' ? [{ at:3,who:'Girl',text:'How long does she stay there?' },{ at:5.4,who:'Lucius',text:'It depends how much you like that sandal.' }] :
        [{ at:3,who:'Zoilus',text:'Yes, yes. I missed you too.' },{ at:5.4,who:'Lucius',text:'She only wants the barley.' }])],
      run(s) {
        if (s<2.9) return
        if (!last) { for (const o of view.root.children) if (o!==hero.g) o.visible = false; last = dressing(view.root,choice) }
        hero.g.position.set(-1,0,-.35); hero.g.rotation.y = 1.1; hero.rig.rotation.x = 0
        arms(hero,-.3,-.9)
        last.tick(s)
        view.shot(.05,1.0,.1,3,3.5,V(-.2,1.9,5))
        return true
      } })
  })
}
