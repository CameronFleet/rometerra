import { PerspectiveCamera, SphereGeometry, CylinderGeometry, Vector3 } from 'three'
import { shapesOf, safeSpot } from '../../src/arena/arena.js'
import { careful } from '../parts/bout.js'
import { fighter, strike } from '../../src/arena/brawl.js'
import { fight } from '../parts/fight.js'
import { neighbourhood } from '../parts/sight.js'

import { box, group, shape, project, viewport, person } from '../parts/props.js'
import { lamps, lead, relent, spots } from './light.js'
import { shroud } from './linen.js'
import { purse, arms } from './day.js'
import { pool, lamp, colours, mix } from './set.js'

const man = (name,max,def,more={})=>({ name,look:'looter',max,def,hit:2,acc:10,every:[2300,2900],...more })
const top = (hand,name)=>{ let o = hand; while (o && o.name!==name) o = o.parent; return o }
export const robbers = {
  portraitMargin:{normal:1.35,warning:1.12},
  opponents:[man('The man with the purse',58,10),man('His partner',42,8,{first:4200,moves:['grab']})],
  moves:['slash'],
  phases:[{ at:.5,moves:['charge','slash'],say:'Mind his elbows.' }],
  lines:{ slash:'Step back from the wet cloth.', charge:'Step across his rush.', grab:'Step out of the cord’s way.' },
  props:{ held(hand) {
    const g = top(hand,'The man with the purse')
    // In his teeth, where everybody can see it. Both hands hold wet linen.
    purse(g,0,1.71,.47).scale.setScalar(1.25)
    const roll = group(hand,0,-.12,.05)
    for (let i=0;i<6;i++) box(roll,i%2?colours.sheet:colours.wet,0,-i*.11,0,.12,.13,.1).rotation.y = i*.5
    const cape = box(g,colours.sheet,0,1.05,-.36,.72,.95,.05)
    cape.rotation.x = .1
  } }
}
export const guest = {
  portraitMargin:{normal:1.62,warning:1.22},
  opponents:[man('The Ninth Guest',132,6,{hit:2,reach:1.7,walk:2.7,every:[2600,3300]})],
  moves:['stone','swing'],
  phases:[
    { at:.67,moves:['coins','swing'],say:'Two lamps gutter. They’re relighting them.' },
    { at:.34,moves:['grab','stone','coins'],pace:.94,say:'A mask. There’s a man in there.' }
  ],
  lines:{ stone:'Step between the drops.', swing:'Pass the empty sleeve.', coins:'It breathes in. Step inside the ring.',
    grab:'Fingers under the hem. Step aside.' },
  props:{ held() {} }
}

// The story's own strike: the street's dice, except that wet linen swallows
// every blow until the light shows who is inside.
export const covered = (light)=>(a,d,rng,ours)=>light().blow(ours,()=>{
  const roll = {}
  const dmg = strike({accuracy:a.acc,hit:a.hit},{defence:d.def,block:d.block},rng,roll)
  return { dmg,kind:roll.kind||'miss' }
})

function dress(ring,q,light,ctx) {
  const root = ring.getObjectByName('The Ninth Guest').parent
  const foe = root.getObjectByName('The Ninth Guest')
  const g = group(root)
  g.name = 'The Ninth Guest' // a touch on the linen is a touch on him
  const layers = [[3.15,.62,1.28,true],[2.75,.55,1.08,true],[2.3,.47,.86,false]].map(([h,r,hem,sleeves],i)=>{
    const s = shroud(g,{h,r,hem,sleeves,folds:9-i,color:[0x8fabca,0x9db8d3,0xb3c9dd][i]})
    s.position.y = .16
    return s
  })
  const shadows = group(root), feet = group(g)
  for (let i=0;i<9;i++) {
    const a = group(shadows)
    a.rotation.y = (i-4)*.21
    const m = box(a,0x101a3c,0,.012,-1.75,.13,.006,2.3)
    m.material.transparent = true
    m.material.opacity = .82
    m.raycast = ()=>{}
  }
  for (const [x,z] of [[-.4,.3],[-.2,.45],[.2,.45],[.42,.3]]) box(feet,0x6b4327,x,.05,z,.13,.1,.27)
  const pools = spots.map(p=>{
    const light = pool(root,p.x,p.z,1.15,.03)
    const u = 1.72, stand = group(root,p.x*u,0,p.z*u)
    shape(stand,new CylinderGeometry(.035,.05,1.15,8),colours.dark,0,.57,0)
    shape(stand,new CylinderGeometry(.17,.08,.09,12),colours.bronze,0,1.17,0)
    const flame = shape(stand,new SphereGeometry(.11,10,8),colours.flame,0,1.36,0)
    flame.scale.y = 1.7
    flame.material.emissive.setHex(0xff8d12)
    return { light,flame }
  })
  // Minucius and the stonecutter run round the rim to whichever lamp is out.
  const helpers = [['fuller:minucius',2.2],['porter:mason',-1.5]].map(([model,a])=>{
    const p = person(root,model,0,0)
    p.g.name = 'helper'
    const taper = group(p.joints[0],0,-.33,.08)
    box(taper,0xf2dfae,0,0,.12,.03,.03,.3)
    shape(taper,new SphereGeometry(.05,8,6),colours.flame,0,0,.3).material.emissive.setHex(0xff8d12)
    return { ...p,a,move:p.move }
  })
  const broken = root.children.find(o=>o.isGroup && o.children.length===7 && !o.visible)
  broken?.traverse(o=>o.material?.color.setHex(colours.wet))
  // The paving is lit for noon. Here it is the bottom of the night.
  for (const o of root.children) if (o.isMesh && o.geometry.type==='CylinderGeometry') o.material.color.setHex(0x59658f)
  let up = 0
  return (dt)=>{
    const still = ctx.still, shown = light.shown || light.easy
    up = mix(up,shown?1:0,still?1:1-Math.exp(-dt*7))
    g.position.copy(foe.position)
    g.rotation.y = foe.rotation.y
    foe.visible = q.foes[0].hp>0
    g.visible = foe.visible
    const sway = still?0:Math.sin(q.t/430)
    const red = shapesOf(q)[0], wind = red ? (q.t-red.start)/red.ms : 0
    layers.forEach((s,i)=>{
      s.visible = i>=Math.min(2,q.phase)
      // Lamplight lifts the hem right up to his chest. That is when to strike.
      s.position.y = .16+1.28*up
      s.scale.set(1+.12*up,(1-.42*up)*(red?.key==='coins'?1-.2*wind:1),1+.12*up)
      s.rotation.z = .035*sway
      s.sleeves.forEach((arm,j)=>arm.rotation.z = (j?1:-1)*(.42+.08*sway+(red?.key==='swing' && j ? 1.35*wind : red ? .5*wind : 0)))
    })
    feet.visible = up<.5
    const left = Math.ceil(9*q.foes[0].hp/q.foes[0].max)
    shadows.position.copy(foe.position)
    shadows.rotation.y = foe.rotation.y
    shadows.children.forEach((o,i)=>o.visible = i<left && up<.6)
    light.lit.forEach((l,i)=>{
      pools[i].light.visible = pools[i].flame.visible = l.on
      if (!still) pools[i].flame.scale.y = 1.7+.25*Math.sin(q.t/90+i)
    })
    const dark = light.lit.filter(l=>!l.on)
    helpers.forEach((h,i)=>{
      const to = dark[i%Math.max(1,dark.length)] || light.lit[i]
      const goal = Math.atan2(to.x,to.z)+.2*(i?-1:1)
      const off = Math.atan2(Math.sin(goal-h.a),Math.cos(goal-h.a)), step = Math.max(-dt*1.05,Math.min(dt*1.05,off))
      h.a += step
      h.g.position.set(4.62*Math.sin(h.a),0,4.62*Math.cos(h.a))
      h.g.rotation.y = Math.abs(off)>.05 ? h.a+Math.sign(off)*Math.PI/2 : h.a+Math.PI
      h.move(still?0:q.t/1000,dt,Math.abs(off)>.05 && !still)
      arms(h,-1.5,-.4)
    })
  }
}

export function contest(ctx,id,dark) {
  const boss = id==='guest', spec = boss ? guest : robbers
  let light, lens, base, part, bout, mercy, before, stride
  // The paving's own frame loses a second man, and knows nothing of the lamps.
  // This one holds everybody, the way out of the red and the nearest light.
  let frame, warning, escape, side = 0
  // From which side is nothing of the city before the ring? Look across from
  // everywhere the lens may drift to. Behind the ring stand the onlookers, so
  // never go right round.
  function clear() {
    const blocked = neighbourhood(ctx.scene.parent?.parent || ctx.scene.parent,ctx.scene,base.position)
    const from = new Vector3(), to = new Vector3()
    const spots = [0,1,2,3,4,5,6,7].map(i=>[3*Math.sin(i*Math.PI/4),3*Math.cos(i*Math.PI/4)])
    let least = Infinity
    for (const a of [0,.45,-.45,.9,-.9,1.3,-1.3]) {
      let n = 0
      for (const t of [0,-.75,.75]) for (const [u,v] of [[0,0],...spots]) for (const up of [2.3,boss?4.2:5.2]) {
        if (n>=least) break
        const s = Math.sin(a+t), c = Math.cos(a+t)
        from.set(u+6.3*s,1.3+up,v+6.3*c).add(base.position)
        for (const w of [-1.6,0,1.6]) for (const y of [.5,1.8]) if (blocked(from,to.set(u+w*c,y,v-w*s).add(base.position))) n++
      }
      if (n<least) { least = n; side = a }
      if (!n) break
    }
  }
  const at = (p,y)=>project(lens,new Vector3(p.x,y,p.z).add(base.position))
  function wide(dt) {
    const q = bout, me = part?.game?.me || { x:-.57,z:.64 } // where every bout begins
    const [w,h] = viewport(), red = shapesOf(q).at(-1)
    const live = q.foes.filter(f=>f.hp>0), foe = live.find(f=>f.i===q.you.fight) || live[0] || q.foes[0]
    if (red!==warning) { warning = red; escape = red && safeSpot(q,me,{react:0}) }
    // Two men, one behind the other, hide each other. Swing round, slowly and
    // not too far, until they stand side by side. Hold still while it is red.
    const flat = -Math.atan((foe.z-me.z)/((foe.x-me.x)||.01)), near = flat+Math.PI*Math.round((side-flat)/Math.PI)
    const turn = red && frame ? frame[4] : Math.max(side-.75,Math.min(side+.75,near))
    const pts = [me,foe,...live.filter(f=>f!==foe && Math.hypot(f.x-me.x,f.z-me.z)<2.6),
      escape || boss && !light.shown && light.nearest(me),red && part?.game && careful(part.game)?.walk].filter(Boolean)
    const swing = frame ? frame[4] : turn, c = Math.cos(swing), s = Math.sin(swing)
    const span = f=>{ const v = pts.map(f), a = Math.min(...v), b = Math.max(...v); return [(a+b)/2,b-a] }
    const [u,du] = span(p=>p.x*c-p.z*s), [v,dv] = span(p=>p.x*s+p.z*c)
    const next = [u*c+v*s,v*c-u*s,Math.max(boss?5.2:4.6,(du+(boss?1.7:1.3))*h/w,(boss?4.2:3.7)+dv*.8),boss?4.2:red?5.2:2.3,turn]
    const pace = [5,5,5,5,1.6]
    frame = frame && !ctx.still ? frame.map((v,i)=>v+(next[i]-v)*(1-Math.exp(-dt*pace[i]))) : next
    const aim = new Vector3(frame[0],h>w?1.5:1.15,frame[1]).add(base.position)
    const eye = aim.clone().add(new Vector3(6.3*Math.sin(frame[4]),frame[3],6.3*Math.cos(frame[4])))
    let tall = frame[2]
    // Whatever the easing does, what he must reach stays inside the picture.
    for (let i=0;i<30;i++,tall*=1.07) {
      look(eye,aim,0,{ hideHero:true,fov:360/Math.PI*Math.atan(tall/(2*eye.distanceTo(aim))) })
      if (pts.every(p=>[.02,p===me || p.name ? 1.8 : .02].every(up=>{ const {x,y} = at(p,up); return x>26 && x<w-26 && y>66 && y<h-20 }))) break
    }
  }
  const camera = { hold() {}, release:()=>ctx.camera.release() }
  function look(eye,aim,seconds,o) {
    const [w,h] = viewport()
    lens ??= new PerspectiveCamera(49,1,1,470)
    lens.aspect = w/h
    lens.fov = o.fov
    lens.updateProjectionMatrix()
    lens.position.copy(eye)
    lens.lookAt(aim)
    lens.updateMatrixWorld()
    ctx.camera.hold(eye,aim,seconds,o)
  }
  part = fight(Object.assign(Object.create(ctx),{ fight(def,options) {
    return ctx.fight(def,{ ...options,mount(local,params) {
      let q, plain
      mercy = undefined
      const strike = boss ? covered(()=>light) : undefined
      let started = false, hint
      const inner = Object.assign(Object.create(local),{ camera,s:local.s,prompt(verb,fn,o) {
        hint = o
        if (!started) o = { who:def.title,text:boss?'It’s only a sheet. Isn’t it?':'Tap the man with the purse.' }
        else if (mercy?.easy && !shapesOf(q).length && /Watch their hands|Tap your opponent|Dodge before/.test(o.text))
          o = { who:boss?'Minucius':'Lucius',text:boss?'It’s only a man! Just hit him!':'They’re tiring. Just hit them!' }
        else if (boss && !shapesOf(q ?? {foes:[]}).length && /Watch their hands|Tap your opponent|Dodge before/.test(o.text))
          o = { who:'Minucius',text:light?.shown?'There he is! Strike!':'Lead its shadow into the light.' }
        local.prompt(verb,fn,o)
      } })
      const ring = options.mount(inner,{ ...params,create(settings) {
        q = params.create({ ...settings,hero:fighter(local.s),...(strike && {strike}) })
        if (boss) light = lamps(q)
        plain = q.strike // before the bout puts its guard round it
        return q
      } })
      mercy = relent(q,plain,light)
      base = local.scene.getObjectByName(def.title).parent
      const draw = boss && dress(local.scene,q,light,ctx)
      const coins = !boss && base.children.find(o=>o.isGroup && o.children.length===7 && !o.visible)
      if (coins) coins.traverse(o=>o.material?.color.setHex(0xffc638))
      dark?.lit(local.scene)
      if (draw) draw(0)
      bout = q
      frame = warning = escape = before = stride = undefined // a retry begins with its own first frame
      clear()
      wide(0)
      let shown = false, easy = false
      return { ...ring,q,
        tick(dt) {
          if (started) {
            ring.tick(dt)
            const me = part.game?.me
            stride = me && before && { x:me.x-before.x,z:me.z-before.z }
            before = me && { x:me.x,z:me.z }
            if (q.status!=='play') return
            mercy.tick()
            if (boss) for (const e of light.tick(part.game?.me || {x:9,z:9})) {
              local.sound(e.type==='shown'?'snap':e.type==='relight'?'fire':'water')
            }
          }
          if (draw) draw(dt)
          wide(dt)
          if (boss && light.shown!==shown || mercy.easy!==easy) { shown = light?.shown; easy = mercy.easy; if (hint) inner.prompt('Hint',null,hint) }
          dark?.lit(local.scene)
        },
        tap(hit) {
          ring.tap(hit)
          if (q.you.fight>=0 || boss) started = true
        }
      }
    } })
  } }),{ ...spec,lens:()=>lens,escape:()=>escape })
  return {
    get game() { return part.game }, get light() { return light },
    get targets() {
      return part.game && lens ? { Lucius:at(part.game.me,1.14),
        ...Object.fromEntries(part.game.q.foes.filter(f=>f.hp>0).map(f=>[f.name,at(f,1.25)])) } : {}
    },
    get decision() {
      const game = part.game
      if (!game) return { kind:'wait' }
      const { q,me } = game
      if (!lens) return { kind:'wait' }
      const cmd = q.t===0 && q.you.fight<0 ? { attack:q.foes[0] } : !boss || shapesOf(q).length ? careful(game) : lead(q,me,light)
      // Already on his way there: another touch would change nothing.
      if (cmd?.walk && stride) {
        const x = cmd.walk.x-me.x, z = cmd.walk.z-me.z, l = Math.hypot(x,z)*Math.hypot(stride.x,stride.z)
        if (l>1e-4 && (x*stride.x+z*stride.z)/l>.97) return { kind:'wait' }
      }
      if (cmd?.walk) return { kind:'walk',...at(cmd.walk,0) }
      // Already trading blows with one of them: stay with him.
      if (cmd?.attack && !boss && q.foes[q.you.fight]?.hp>0) return { kind:'wait' }
      if (cmd?.attack) return { kind:'attack',...at(cmd.attack,1.3) }
      return { kind:'wait' }
    },
    dispose() { part.dispose() }
  }
}
