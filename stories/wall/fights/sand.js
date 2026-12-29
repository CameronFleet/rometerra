import { effect } from '../effect.js'
import * as T from 'three'
import { animate, strikePose } from '../../../src/graphics/animation.js'
import { windUp, shovePose } from '../../../src/arena/gladiator-poses.js'
import { paintTele, teleProgress, dropTele } from '../../../src/arena/boss.js'
import { group, clamp, person, gladiator, hand, shadow, release, gold, box, disc } from '../props.js'
import { encounter } from './segomar.js'

const zero = {x:0,z:0}
const pulse = u => Math.sin(Math.PI*clamp(u))
const near = (a,b) => Math.hypot(a.x-b.x,a.z-b.z)
const at = (a,b) => Math.atan2(b.x-a.x,b.z-a.z)
const zones = { helmet:1.93, body:1.18, thigh:0.55, shin:0.24, rim:1.2 }
export function recoil(p,zone,k) {
  if (zone === 'helmet') p.head.rotation.y += k*0.85
  if (zone === 'body') p.body.rotation.x += k*0.55
  if (zone === 'thigh') {
    p.limbs[1].rotation.x -= k*0.85
    p.rig.position.z -= k*0.24
  }
  if (zone === 'shin') {
    p.joints[3].rotation.x += k*1.18
    p.limbs[3].rotation.x -= k*0.7
    p.rig.position.y -= k*0.13
  }
  if (zone === 'rim') {
    p.limbs[2].rotation.x -= k*0.6
    p.body.rotation.x -= k*0.28
    if (p.buckler) p.buckler.rotation.z += k*0.35
  }
}

// Put the sword between the shoulders, preserving its world direction.
// Solve two bent elbows to the same moving hilt.
function bothHands(p) {
  const blade = p.weapon.getWorldQuaternion(new T.Quaternion())
  const grip = p.body.worldToLocal(p.weapon.localToWorld(new T.Vector3()))
  grip.x = 0
  grip.y = Math.max(0.99,Math.min(1.78,grip.y))
  grip.z = Math.sqrt(0.208-(grip.y-1.38)**2)
  const down = new T.Vector3(0,-1,0)
  for (const i of [0,2]) {
    const v = grip.clone().sub(p.limbs[i].position)
    const side = new T.Vector3(0,-1,0).cross(v).normalize().multiplyScalar(i === 0 ? -1 : 1)
    const elbow = v.clone().multiplyScalar(0.54).addScaledVector(side,Math.sqrt(Math.max(0,0.345**2-0.54**2*v.lengthSq())))
    const arm = p.limbs[i].quaternion.setFromUnitVectors(down,elbow.clone().normalize())
    p.joints[i].quaternion.setFromUnitVectors(down,v.sub(elbow).normalize()).premultiply(arm.clone().invert())
  }
  p.weapon.quaternion.copy(p.joints[0].getWorldQuaternion(new T.Quaternion()).invert().multiply(blade))
}

function pointBlade(p,point,k) {
  const hand = p.weapon.parent
  const v = hand.worldToLocal(point).sub(p.weapon.position).normalize()
  const to = new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),v)
  p.weapon.quaternion.slerp(to,k)
}

export function sand(ctx,opts = {}) {
  const fight = encounter(opts)
  const { q, f, me } = fight
  const root = group(ctx.scene)
  const school = fight.event !== 'bout', giant = !school || fight.event === 'lesson'
  const hero = gladiator(root,fight.style,false,school)
  const rival = gladiator(root,fight.event === 'bis' ? 'samnite' : 'gaul',giant,school,true)
  const judge = person(root,'priest:umpire',0,-3)
  const audience=[], eyeSpace=new T.Vector3()
  for (const mid of [-0.86,0.02,0.9,1.78,2.66,-2.74,-1.8]) {
    for (const side of [-1,1]) {
      const a=mid+side*0.084, r=fight.radius+0.46
      const x=-r*Math.sin(a), z=-r*Math.cos(a)
      const p=person(root,side<0 ? 'fuller' : mid>0 ? 'porter':'livia:goodwife',x,z)
      p.g.name='Ringside spectator'
      p.g.rotation.y=a
      p.shade=shadow(root,0.47)
      p.shade.position.set(x,0.018,z)
      audience.push(p)
    }
  }
  const palms = [hero,rival].map(p=>{
    const g = group(p.joints[2],0,-0.32,0)
    for (let i=0;i<4;i++) box(g,0xe6a572,(i-1.5)*0.065,-0.17,0,0.055,0.24-Math.abs(i-1.5)*0.03,0.085)
    g.visible = false
    return g
  })
  const staff = box(judge.joints[0],gold,0,-0.28,0,0.07,1.82,0.07)
  const board = rival.board
  const ring = disc(root,gold,0,0.03,0,0.22,0.02)
  ring.rotation.x = 0
  ring.visible = false
  const bread = group(root)
  bread.name='bread'
  disc(bread,0xb55621,0,0,0,0.35,0.21).rotation.x=0
  for (const x of [-0.14,0,0.14]) box(bread,0xffd885,x,0.11,0,0.05,0.04,0.49)
  const sparks = Array.from({length:6},()=>box(root,gold,0,0,0,0.043,0.14,0.043))
  const shade = [shadow(root,0.62),shadow(root,giant ? 0.9 : 0.6),shadow(root,0.49)]
  hero.g.name = 'self'
  rival.g.name = 'opponent'
  const floor = new T.Mesh(new T.CircleGeometry(fight.radius,64),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}))
  floor.rotation.x = -Math.PI/2
  floor.name = 'ground'
  root.add(floor)
  // Chalk the actual limit on the city's sand. The second, finer
  // line marks the starting circle and stays in view at close range.
  for (const r of [fight.radius,3.55]) {
    const chalk = new T.Mesh(new T.RingGeometry(r-0.083,r,96),
      new T.MeshBasicMaterial({color:0xffefd0,transparent:true,opacity:r>4 ? 0.93 : 0.53,depthWrite:false}))
    chalk.rotation.x = -Math.PI/2
    chalk.position.y = 0.012
    chalk.userData.pass = true
    root.add(chalk)
  }
  let mark, tele, phaseAt = -5000, elapsed = 0, after = 0, lastHint, drop
  let check, zoom, bearing, disposed = false
  const hits = new Map()
  let contact, landing=0, impact=-1, poseTime=0
  function event(e) {
    if (e.type==='tele') effect(ctx.sound,e.tele.key==='shieldrush' ? 'hit' : 'snap')
    if (e.type==='ate') effect(ctx.sound,'tap')
    if (e.zone) effect(ctx.sound,e.zone==='miss' ? 'miss' : 'hit')
    if (e.type === 'phase') {
      phaseAt=q.t
      if (q.phase===2) effect(ctx.sound,'snap')
    }
    if (!e.zone) return
    const mine = e.from === -1, from = mine ? hero : rival, to = mine ? rival : hero
    const delay = e.type === 'boom' ? 0 : strikePose(from,to,e.dmg,false)
    if (mine && e.returnMove) check = { start:q.t, move:e.returnMove }
    if (e.zone !== 'miss') {
      impact=elapsed+delay/1000
      if (mine && fight.result==='won') landing=0.55
      hits.set(to,{ zone:e.zone, start:q.t+delay })
      if (e.zone !== 'rim' && e.tele?.key !== 'shieldrush') contact = { from,to,zone:e.zone,at:q.t+delay }
    }
  }
  function pose(p,spot,yaw,dt,i) {
    p.g.position.set(spot.x,0,spot.z)
    p.g.rotation.y = yaw
    p.limbs[2].position.x = 0.43
    p.rig.rotation.y = 0
    animate(p,elapsed,dt,true,false,true)
    shade[i].position.set(spot.x,0.021,spot.z)
    const hit = hits.get(p)
    if (!hit) return
    const u = (poseTime-hit.start)/410
    if (u < 0) return
    if (u >= 1 || fight.result && after>=landing) return hits.delete(p)
    recoil(p,hit.zone,pulse(u))
    const side = hit.zone === 'rim' ? 0.48 : 0
    const pos = p.g.localToWorld(new T.Vector3(side,zones[hit.zone],0.46))
    root.worldToLocal(pos)
    sparks.forEach((s,n)=>{
      const a = n*Math.PI/3
      s.visible = true
      s.position.set(pos.x+Math.sin(a)*u*0.52,pos.y+Math.cos(a)*u*0.52,pos.z+0.12)
      s.rotation.z = -a
      s.scale.setScalar(1-u)
    })
  }
  function tick(dt) {
    if (disposed) return
    elapsed += dt
    if (!fight.result) for (const e of fight.tick(dt*1000)) event(e)
    const done = fight.result
    if (done) {
      after += dt
      rival.action = ''
      rival.windup = null
      if (after>=landing) {
        hero.action=''
        check=null
      }
    }
    poseTime=q.t+Math.min(after,landing)*1000
    const loaf=fight.loaf
    bread.visible=!!loaf && !done
    if (bread.visible) bread.position.set(loaf.x,0.18+clamp((loaf.at-q.t)/500)*2.3,loaf.z)
    const t = f.tele
    ring.visible = ring.visible && near(me,ring.position)>0.15 && q.you.fight<0 && !done
    if (tele !== t) {
      dropTele(mark)
      tele = t
      mark = t && paintTele(root,t,zero)
    }
    if (mark) teleProgress(mark,t,clamp((q.t-t.start)/t.ms))
    const hint = fight.hint()
    if (hint !== lastHint) {
      lastHint = hint
      effect(ctx.cue,hint)
    }
    const x = (me.x+f.x)/2, z = (me.z+f.z)/2
    for (const s of sparks) s.visible = false
    pose(hero,me,at(me,f),dt,0)
    pose(rival,f,fight.started ? f.yaw : at(f,me),dt,1)
    if (!done) {
      if (!fight.started && giant) {
        rival.limbs[0].rotation.x=-1.04
        rival.joints[0].rotation.x=-0.72
        pointBlade(rival,rival.g.localToWorld(new T.Vector3(-0.31,2.42,1.15)),1)
      }
      if (fight.event==='lesson' && q.t>=55000 && !t) {
        rival.limbs[2].rotation.x = -1.08
        rival.rig.rotation.y = -0.42
      }
      windUp(rival,f,q.t,dt,{still:ctx.still,far:Math.max(0,near(f,me)-1)})
      if (!t && f.next-q.t < 380 && f.next > q.t) rival.limbs[0].rotation.x -= 0.6
    }
    if (board) {
      // Keep the guard by the hip between drives, clear of both helmets.
      if (fight.started && q.phase<2 && t?.key!=='shieldrush' && !f.dash) {
        rival.limbs[2].rotation.x=-0.36
        rival.joints[2].rotation.x=-0.42
        rival.limbs[2].rotation.z=0.21
      }
      const u = clamp((q.t-phaseAt)/1400)
      if (q.phase === 1) {
        board.straps[0].scale.x = 1+u*0.5
        board.g.rotation.z = -0.58*u
        board.g.position.y = -0.25*u
      }
      if (q.phase === 2) {
        if (!drop) {
          root.attach(board.g)
          drop = board.g.position.clone()
          board.straps[0].visible = false
          rival.buckler = null
        }
        board.g.rotation.set(-u*1.56,0,0)
        board.g.position.set(drop.x+3*u,0.23+(drop.y-0.23)*(1-clamp(u*3)),drop.z-u*2.8)
        if (!done || after<landing) bothHands(rival)
      }
    }
    if (check) {
      const u = (poseTime-check.start)/580, k = pulse(u)
      if (u >= 1) check = null
      else {
        shovePose(hero,k)
        hero.rig.position.z += k*0.46
        if (check.move === 'spring' && !ctx.still) hero.rig.position.y += k*0.29
        if (check.move === 'push') hero.weapon.visible = false
      }
    }
    if (!check) hero.weapon.visible = true
    if (contact && (!done || after<landing)) {
      const { from,to,zone,at } = contact
      pointBlade(from,to.g.localToWorld(new T.Vector3(0,zones[zone],0.31)),clamp(1-Math.abs(poseTime-at)/185))
    }
    const stop = clamp((after-landing)*2.1)
    const clearing = !done && drop && q.t-phaseAt < 1800
    const side=bearing ?? at(f,me)+0.78
    // Behind the far shoulder until a hand is up, on either camera axis.
    const alongRim=2.86*(1-stop), away=3.85*(1-stop)
    judge.g.position.set(x+alongRim*Math.cos(side)-away*Math.sin(side),0,
      z-alongRim*Math.sin(side)-away*Math.cos(side))
    judge.g.rotation.y=at(judge.g.position,{x,z})
    animate(judge,elapsed,dt,true)
    shade[2].position.set(judge.g.position.x,0.021,judge.g.position.z)
    judge.limbs[0].rotation.x = clearing ? -0.93 : -stop*1.5
    staff.rotation.z = stop*1.5
    if (done && after>=landing) {
      for (const [p,raised] of [[hero,done !== 'won'],[rival,done !== 'lost']]) {
        if (p.buckler) p.buckler.visible = false
        const shift=(p===hero ? -1:1)*stop*0.71
        p.g.position.x += shift*Math.cos(bearing)
        p.g.position.z -= shift*Math.sin(bearing)
        shade[+(p===rival)].position.z = p.g.position.z
        shade[+(p===rival)].position.x = p.g.position.x
        pointBlade(p,p.g.localToWorld(new T.Vector3(-1,0,0.35)),stop)
        if (raised) {
          p.g.rotation.y *= 1-stop*0.8
          hand(p,stop)
          palms[+(p === rival)].visible = true
        }
      }
    }
    // Look over Lucius's shoulder. Keep the axis steady during a cast,
    // leave the full sidestep visible and widen before a charging shield.
    const aspect=(globalThis.innerWidth || 390)/(globalThis.innerHeight || 844)
    const d=near(me,f)
    const angle=at(f,me)+Math.min(1.48,2.47/Math.max(d,0.01))
    if (bearing==null) bearing=angle
    else if (!done && !f.dash && d>0.85) {
      const turn=Math.atan2(Math.sin(angle-bearing),Math.cos(angle-bearing))
      const obscured=Math.abs(Math.sin(bearing-at(f,me)))*d<1.27
      if (!t || obscured) bearing+=Math.sign(turn)*Math.min(Math.abs(turn),dt*(obscured ? 5 : 2.6))
    }
    const c=Math.cos(bearing), s=Math.sin(bearing)
    const across=(f.x-me.x)*c-(f.z-me.z)*s
    const along=(me.x-f.x)*s+(me.z-f.z)*c
    const ratio=Math.min(aspect,1.01)
    const warning=t?.sh==='circle' ? 7.85 : t ? 5.35 : 0
    const span=Math.max((giant ? 7.25 : 6.3)+Math.max(0,Math.abs(along)-1)*0.32,
      (Math.abs(across)+1.99+stop*1.95)/aspect,warning/ratio)
    zoom=ctx.still || !zoom ? span : Math.max(span,zoom+(span-zoom)*(1-Math.exp(-dt*6)))
    const bias=-0.015*across*Math.min(2,along)
    const pitch=t ? 0.52 : 0.13
    effect(ctx.frame,x+bias*c,t ? 0.68 : 1.24,z-bias*s,zoom*ratio,pitch,bearing)
    for (const p of audience) {
      const dx=p.g.position.x-x,dz=p.g.position.z-z
      let visible=dx*s+dz*c < -2
      // As the lens swings into a spar, leave a full head and shoulder
      // inside the edge. The city's own keepers have already stepped away.
      if (visible && ctx.camera) {
        eyeSpace.copy(p.g.position).y=2.5
        root.localToWorld(eyeSpace).applyMatrix4(ctx.camera.matrixWorldInverse)
        visible=Math.abs(eyeSpace.x)+0.86 < -eyeSpace.z/ctx.camera.projectionMatrix.elements[0]
      }
      p.shade.visible=p.g.visible=visible
      if (visible) {
        p.g.rotation.y=at(p.g.position,me)
        const cheer=pulse((elapsed-impact-Math.abs(dx)*0.012)/0.65)
        p.limbs[0].rotation.x=-1.16-1.56*cheer
        p.limbs[2].rotation.x=-0.2-1.89*cheer
        p.g.position.y=ctx.still ? 0 : cheer*0.22
      }
    }
    if (after >= 1.65 && !disposed) {
      after = -Infinity
      effect(ctx.finish,done)
    }
  }
  function isSelf(hit) {
    for (let o=hit.object;o && o!==root;o=o.parent) {
      if (o===rival.g || o===bread || o===board?.g) return false
      if (o===hero.g) return true
    }
    // Only empty space beside the helmet gets thumb tolerance.
    if (!ctx.camera) return false
    const ndc=hit.point?.clone().project(ctx.camera)
    if (!ndc) return false
    const pos=hero.g.localToWorld(new T.Vector3(0,1.85,0)).project(ctx.camera)
    return Math.hypot((ndc.x-pos.x)*ctx.camera.aspect,ndc.y-pos.y)*(globalThis.innerHeight || 844)/2 < 22
  }
  function tap(hit) {
    if (disposed) return false
    if (isSelf(hit)) return fight.yield(),true
    let o = hit.object
    while (o && o !== root) {
      if (o === bread) return fight.walk(bread.position),true
      if (o === rival.g) return fight.attack(),true
      o = o.parent
    }
    if (hit.point) {
      const p = root.worldToLocal(hit.point.clone())
      if (fight.walk(p)) {
        ring.visible = true
        ring.position.set(p.x,0.03,p.z)
      }
    }
    return true
  }
  tick(0)
  return { root,fight,hero,rival,tick,tap,isSelf,dispose() {
    if (disposed) return
    disposed = true
    dropTele(mark)
    release(root,hero,rival)
  } }
}
