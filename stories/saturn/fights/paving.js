import * as T from 'three'
import { paintTele, teleProgress, dropTele } from '../../../src/arena/boss.js'
import { actor, batches, free, group } from '../props.js'
import { inShape } from '../../../src/arena/foes.js'
import { far } from '../../../models/great-far.js'
import { unpack } from '../../../src/landmarks/landmark-view.js'

function purse(p) {
  const bag = group(p.joints[2],0,-0.33,0)
  const { add, build } = batches(bag)
  add('wire', 0xffc369, 0,-0.12,0,0.45,0.52,0.52)
  add('cone', 0x9a3c27, 0,-0.57,0,1.12,0.83,1.03)
  add('pot', 0x9c3725, 0,-0.96,0,1.38,1.24,1.36)
  add('post', 0x542231, 0,-0.25,0,0.7,0.13,0.7)
  for (const y of [-0.42,-0.31]) add('post', 0xffcd66, 0,y,0,0.76,0.07,0.76)
  for (const z of [-0.66,0.66]) {
    add('seal', 0xffc04d, 0,-0.94,z,0.61,0.08,0.61,0,Math.PI/2)
    add('block', 0x9b4a23, 0,-0.94,z*1.09,0.24,0.24,0.06,Math.PI/4)
  }
  build()
  const split = group(bag)
  const seam = batches(split)
  for (const side of [-1,1]) {
    seam.add('block',0x3e1d21,side*0.63,-1.04,0,0.14,0.2,0.72,0,0.14)
    for (let i=-1; i<2; i++) seam.add('seal',0xffda71,side*0.7,-1.03,i*0.21,0.22,0.05,0.22,0.39,0.15)
  }
  seam.build()
  return { bag, split }
}

const zero = { x: 0, z: 0 }
const labels = { slash: 'Knife fan', coins: 'Coin ring', dart: 'Double dart', sack: 'Sack drop' }
export function drawFight(ctx, fight) {
  let disposed = false
  const { q, me, f } = fight
  const root = group(ctx.scene)
  const camera = new T.OrthographicCamera(-6,6,10,-10,0.1,100)
  let width=390, height=844, warning, tele, origin
  let bank = 0, action
  const focus = new T.Vector3()
  let zoom, tilt, previous = 0, bearing = 0
  const place = square(root,ctx)
  const hero = actor(root,'hero',me.x,me.z,ctx.kit || ctx.s?.kit || { armour:'tunic' },true)
  const foe = actor(root,'nia:sparrow',f.x,f.z,{ weapon:'pugio' },true)
  const ratio = new T.Box3().setFromObject(hero.g).getSize(new T.Vector3()).y /
    new T.Box3().setFromObject(foe.g).getSize(new T.Vector3()).y
  foe.g.scale.multiplyScalar(0.7*ratio)
  // Separate the short cutpurse from Lucius's teal cloak on small screens.
  const dye = new T.Color(0x92334e)
  foe.g.traverse(m => {
    const c = m.geometry?.attributes.color
    if (!c) return
    for (let i=0; i<c.count; i++) {
      if (c.getZ(i) > 0.12 && c.getY(i) > 0.09 && c.getX(i) < 0.06)
        c.setXYZ(i, dye.r, dye.g, dye.b)
    }
  })
  const { bag,split } = purse(foe)
  hero.g.name = 'Lucius'
  foe.g.name = 'The Sparrow'
  bag.scale.set(1.16,1.03,1.16)
  if (foe.weapon) {
    foe.weapon.scale.set(1.65,1.35,1.55)
    foe.weapon.rotation.set(0.4,-0.76,0.4)
  }
  // The dart trail is a warning. These loose denarii are the separate
  // burst from the torn seam and cannot alter the ground collision.
  const spill = new T.InstancedMesh(new T.CylinderGeometry(0.108,0.108,0.033,8),
    new T.MeshStandardMaterial({ color:0xffcc55, emissive:0x713b07 }),14)
  const coin = new T.Object3D()
  spill.name = 'Burst seam'
  spill.frustumCulled = false
  root.add(spill)
  let torn = -2000
  function burst() {
    const age = q.t-torn
    spill.visible = !fight.ended && !ctx.still && age>=0 && age<1150
    if (!spill.visible) return
    for (let i=0; i<spill.count; i++) {
      const a = i*2.4
      const u = T.MathUtils.clamp((age-i*8)/(520+31*(i%4)),0,1)
      const r = Math.min(1,age/630)*(1.15+0.29*(i%5))
      const h = 0.05+(1-u)*(spill.position.y+u*(3.8+i%4))
      coin.position.set(r*Math.cos(a),h-spill.position.y,r*Math.sin(a))
      coin.rotation.set(u*4*Math.PI,a,Math.sin(Math.PI*u)*4)
      coin.scale.setScalar(1-T.MathUtils.smoothstep(age,850,1150))
      coin.updateMatrix()
      spill.setMatrixAt(i,coin.matrix)
    }
    spill.instanceMatrix.needsUpdate = true
  }
  const moves = motion(root,fight,hero,foe,bag,ctx.still)
  const shadows = [hero,foe].map(() => {
    const m = new T.Mesh(new T.CircleGeometry(0.69,24), new T.MeshBasicMaterial({ color:0x38202a, transparent:true, opacity:0.4 }))
    m.rotation.x=-Math.PI/2
    root.add(m)
    return m
  })
  const coins = group(root)
  const scatter = batches(coins)
  for (let i=0; i<13; i++) scatter.add('seal', 0xffdf5c, i%2 ? 0.21 : -0.2,0.16,0.36+i*0.47,0.24,0.053,0.24,0.18,0,0,'lit')
  scatter.build()
  // The long side of the phone can hold a blade and two full figures.
  // Fit the actual painted boundary, including both ends of an oblique dash.
  function view(reset=false) {
    // Track only between casts. Hold the bearing through each warning so
    // a thumb already on its way to a safe tile still reaches that tile.
    const t = tele
    const line = Math.atan2(me.z-f.z,f.x-me.x)
    if (q.status === 'won') {
      // Both profiles read from either side of the line. Choose the Forum
      // side so we never cut behind the Curia or the steps for the yield.
      bearing = T.MathUtils.clamp(Math.atan(Math.tan(line)),-1.15,1.15)
    } else if (!ctx.still && fight.started && !t && !f.dash && !f.chain) {
      const delta = line-bearing
      const correction = Math.atan(Math.tan(delta))
      const dt = q.t-previous
      const rate = dt*0.0015
      const change = T.MathUtils.clamp(correction*(1-Math.exp(-dt/135)),-rate,rate)
      bearing = T.MathUtils.clamp(bearing+change,-1.26,1.26)
    }
    const c = Math.cos(bearing), s = Math.sin(bearing)
    let left = Infinity, right = -Infinity, back = Infinity, front = -Infinity
    function include(x,z,r=0) {
      const across = x*c-z*s, along = z*c+x*s
      left = Math.min(left,across-r)
      right = Math.max(right,across+r)
      back = Math.min(back,along-r)
      front = Math.max(front,along+r)
    }
    include(me.x,me.z)
    include(f.x,f.z)
    // Keep a full stride to either side of the trapped foot. The
    // release lane stays still as Lucius crosses it.
    if (t?.sh === 'line' || t?.sh === 'cone') {
      for (const side of [-2.3,2.3]) {
        const along = t.sh === 'cone' ? -0.45 : 0.1
        include(origin.x+side*Math.cos(t.a)+along*Math.sin(t.a),
          origin.z-side*Math.sin(t.a)+along*Math.cos(t.a))
      }
    }
    if (t?.sh === 'line') {
      const x = Math.sin(t.a), z = Math.cos(t.a)
      for (const d of [0,t.r]) for (const w of [-t.w/2,t.w/2])
        include(t.x+x*d+z*w,t.z+z*d-x*w)
    } else if (t?.sh === 'cone') {
      for (let i=0; i<=24; i++) {
        const a = t.a+t.w*(i/24-0.5)
        include(t.x+Math.sin(a)*t.r,t.z+Math.cos(a)*t.r)
      }
    } else if (t) {
      include(t.x,t.z,t.r)
    }
    const wide = width >= 1.5*height
    const clear = wide ? 0.92*height : width
    const pitch = t ? 0.68 : right-left<0.82 ? 0.59 : 0.4
    const aim = new T.Vector3((left+right)/2,t ? 0.42 : 0.87,(back+front)/2)
    aim.applyAxisAngle(camera.up,bearing)
    if (!fight.started) aim.x += 0.16
    if (q.status==='won') {
      const bias = right-left<1.65 ? 0.14 : 0.09
      aim.x += bias*c
      aim.z -= bias*s
    }
    const safe = Math.max(1,clear-90)
    const span = Math.max(fight.started ? 3.35 : 4.25, right-left+(fight.started ? 2.28 : 1.97), (right-left)*clear/safe)
    const vertical = Math.max(span*height/clear, ((front-back)*Math.sin(pitch)+2.5)/(wide ? 0.91 : 0.72))
    // Widen immediately for a warning. Ease back only after it has landed.
    const alpha = fight.ended || reset || ctx.still || !fight.started || t ? 1 : 1-Math.exp((previous-q.t)/190)
    previous = q.t
    focus.lerp(aim,alpha)
    zoom = zoom ? Math.max(vertical,T.MathUtils.lerp(zoom,vertical,alpha)) : vertical
    tilt = tilt ? T.MathUtils.lerp(tilt,pitch,alpha) : pitch
    // A dash can outrun the easing. Keep the far edge of both figures
    // inside the usable screen even on the first frame after a miss.
    const cx = focus.x*c-focus.z*s
    const cz = focus.z*c+focus.x*s
    const pad = fight.started && !t ? 1.2 : 0
    zoom = Math.max(zoom, (2*Math.max(right-cx,cx-left)+pad)*height/clear,
      (2*Math.max(front-cz,cz-back)*Math.sin(tilt)+pad)/(wide ? 0.91 : 0.72))
    camera.top = zoom/2
    camera.bottom = -camera.top
    camera.right = zoom*width/(2*height)
    camera.left = -camera.right
    camera.updateProjectionMatrix()
    camera.position.set(focus.x,focus.y+24*Math.sin(tilt),focus.z+24*Math.cos(tilt))
    camera.position.sub(focus).applyAxisAngle(camera.up,bearing).add(focus)
    camera.lookAt(focus)
    camera.updateMatrixWorld()
  }
  function render() {
    if (f.tele !== tele) {
      dropTele(warning)
      tele = f.tele
      origin = { ...me }
      warning = tele ? paintTele(root,tele,zero) : null
    }
    if (tele) teleProgress(warning,tele,(q.t-tele.start)/tele.ms)
    split.visible = q.phase === 2
    split.scale.x = ctx.still ? 1 : 1+0.37*Math.sin(Math.PI*Math.min(1,(q.t-torn)/540))
    burst()
    coins.visible = q.phase === 2 && tele?.key === 'dart'
    if (coins.visible) {
      coins.position.set(tele.x,0,tele.z)
      coins.rotation.y = tele.a
    }
    view()
    action = moves.frame(bearing)
    shadows[0].position.set(hero.g.position.x,0.021,hero.g.position.z)
    shadows[1].position.set(f.x,0.021,f.z)
    place.pose(q,me,f,bearing,tilt)
  }
  const effects = []
  function tick(dt) {
    if (disposed) return
    // A display frame may fall between two simulation steps, especially
    // during slow motion. Preserve stride and slide until a new pose exists.
    const before = q.t
    bank += dt*1000
    // Same 20 ms simulation steps at half speed. Commands and the local
    // clip clock stay in sync, even on a long frame across an impact.
    while (bank >= fight.frameMs) {
      bank -= fight.frameMs
      const events = fight.tick(20)
      if (disposed) return
      for (const e of events) {
        moves.event(e)
        if (e.type === 'fx' && ctx.sound) {
          const delay = ctx.still || fight.ended ? 0 : e.lunge ? 200 : e.from === -1 ? 115 : 105
          effects.push({ at:q.t+delay, sound:e.dmg ? 'hit' : 'miss' })
        }
        if (e.type === 'boom') {
          const smash = !e.hit && !e.held && place.miss(e.tele,q.t)
          ctx.sound?.(e.hit || e.tele.key === 'sack' ? 'hit' : 'miss')
          if (smash) ctx.sound?.('tap')
        }
        if (e.type === 'tele') ctx.sound?.(e.tele.key === 'coins' ? 'coin' : 'tap')
        if (e.type === 'phase' && q.phase === 2) {
          torn = q.t
          bag.localToWorld(spill.position.set(0,-0.96,0))
          root.worldToLocal(spill.position)
          ctx.sound?.('coin')
        }
      }
      // The roll starts the swing. Play the existing impact sound on
      // contact, with the same clock as recoil and no hanging timeouts.
      for (let i=effects.length-1; i>=0; i--) {
        if (effects[i].at>q.t && !fight.ended) continue
        ctx.sound(effects.splice(i,1)[0].sound)
        if (disposed) return
      }
    }
    if (q.t !== before) render()
  }
  function tap({ x,y }) {
    if (disposed || fight.ended) return
    const { x:px,y:py } = centre()
    const unit = height/(camera.top*2)
    const dx = Math.abs(x-px), dy = Math.abs(y-py)
    // A tap on the torso always means attack, even when the paving
    // behind her is safe. Keep a full thumb at the widest camera angle.
    if (dx<=Math.max(22,unit*0.36) && dy<=Math.max(22,unit*0.55)) return fight.attack()
    const pointing = dx<Math.max(25,unit*0.69) && dy<Math.max(27,unit*0.95)
    const ray = new T.Raycaster()
    ray.setFromCamera(new T.Vector2(x*2/width-1,1-y*2/height),ctx.lens || camera)
    const dest = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())
    // At the outer edge of her silhouette, let the safe stone win.
    const evade = dest && tele && inShape(tele,me.x,me.z) && !inShape(tele,dest.x,dest.z)
    if (pointing && !evade) return fight.attack()
    if (dest) fight.walk(dest)
  }
  function centre() {
    const p = new T.Vector3(f.x,0.86,f.z).project(ctx.lens || camera)
    return { x:(p.x+1)*width/2, y:(1-p.y)*height/2 }
  }
  function resize(w,h) { width=w; height=h; view(true) }
  width = ctx.width || width
  height = ctx.height || height
  render()
  return { scene:ctx.scene, camera, fight, resize, tick, tap, eat:fight.eat, leave:fight.leave,
    get action() { return action },
    get broken() { return place.broken },
    get stalls() { return place.stalls },
    get target() { return centre() },
    get goal() {
      if (fight.ended) return ''
      if (!fight.started) return 'Tap the Sparrow to fight.'
      const message = [this.move, fight.hint].filter(Boolean).join(' · ')
      return message || (q.you.fight < 0 && !f.chain && !f.dash ? 'Tap the Sparrow' : 'Stop the Sparrow.')
    },
    get move() { return labels[tele?.key] || '' },
    dispose() {
      if (disposed) return
      disposed = true
      effects.length = 0
      dropTele(warning)
      place.dispose()
      free(root)
      fight.leave()
    } }
}


const ease = T.MathUtils.smoothstep
const mix = T.MathUtils.lerp
const tau = Math.PI*2
const pulse = (t, duration) => t < 0 || t >= duration ? 0 : Math.sin(t*Math.PI/duration)

// Each coin leaves once. Spread the release over the turn, then let it
// bounce onto its edge, roll out and fall flat on the marked paving.
function silver(root) {
  const mesh = new T.InstancedMesh(new T.CylinderGeometry(0.153,0.153,0.047,10),
    new T.MeshStandardMaterial({ color:0xe5f4ff, emissive:0x465064 }),32)
  mesh.name = 'Thrown silver'
  mesh.frustumCulled = false
  root.add(mesh)
  const piece = new T.Object3D()
  let cast, yaw
  return (tele,time,still,angle,ended) => {
    if (ended) {
      mesh.visible = false
      return
    }
    if (tele?.key === 'coins' && cast !== tele) {
      cast = tele
      yaw = angle
    }
    mesh.visible = !!cast && time < cast.at+(still ? 0 : 520)
    if (!mesh.visible) return
    mesh.position.set(cast.x,0,cast.z)
    for (let i=0; i<mesh.count; i++) {
      const start = i/mesh.count
      const a = yaw+1.34+start*tau
      // Match the easing of the turning wrist.
      const release = Math.acos(1-2*start)/Math.PI
      const age = still ? 1.8 : (time-cast.start)/cast.ms - release*0.58
      const u = T.MathUtils.clamp(age/0.31,0,1)
      const roll = ease(age,0.31,0.92)
      const end = cast.r2+0.35+((i*7)%13)/13*(cast.r-cast.r2-0.48)
      const r = mix(1.44,end-0.72,u)+0.72*roll
      const bounce = 0.32*pulse(age-0.31,0.12)+0.13*pulse(age-0.43,0.08)
      const flat = ease(age,0.69,0.94)
      const y = 0.165-0.12*flat+(1-u)*(0.97+4.4*u)+bounce
      piece.position.set(r*Math.sin(a),y,r*Math.cos(a))
      piece.rotation.set(0,a,0)
      piece.rotateZ((0.5+2*u)*Math.PI-flat*Math.PI/2)
      piece.rotateY(9*u+roll*4.7)
      piece.scale.setScalar(age<0 ? 0 : 1)
      piece.updateMatrix()
      mesh.setMatrixAt(i,piece.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }
}

function pose(p, step, swing) {
  p.limbs[1].rotation.set(step,0,0)
  p.limbs[3].rotation.set(-step,0,0)
  p.joints[1].rotation.x = Math.max(0,step)
  p.joints[3].rotation.x = Math.max(0,-step)
  p.limbs[0].rotation.set(-0.49-step*0.45-swing*1.18,0,0)
  p.joints[0].rotation.set(-0.77+swing*0.53,0,0)
  p.limbs[2].rotation.set(-0.57+step*0.51,0,0)
  p.joints[2].rotation.set(0,0,0)
  p.body.rotation.set(0,-0.36*swing,0)
  p.head.rotation.set(0,0,0)
}
// Art's torso origin is on the paving. Keep the waist on the pelvis
// when leaning or turning, without changing the feet used by the arena.
const waist = new T.Vector3(0,0.66,0)
function pivot(p) {
  p.body.position.copy(waist).applyQuaternion(p.body.quaternion).negate().add(waist)
}
function bend(p,amount) {
  p.g.position.y -= 0.17*amount
  for (const i of [1,3]) {
    p.limbs[i].rotation.x -= 0.74*amount
    p.joints[i].rotation.x += 1.43*amount
  }
}

// A small puff as the heels come down. Keep the point of contact fixed
// even if the next command takes Lucius away during the recovery.
function grit(root) {
  const dust = new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
    new T.MeshBasicMaterial({ color:0xffdc9e, transparent:true, depthWrite:false }),12)
  dust.name = 'Heel dust'
  dust.frustumCulled = false
  dust.visible = false
  root.add(dust)
  const chip = new T.Object3D()
  return (age,feet) => {
    const u = (age-400)/380
    if (u<0 || u>=1) {
      dust.visible = false
      return false
    }
    if (!dust.visible) dust.position.set(feet.x,0,feet.z)
    dust.visible = true
    dust.material.opacity = 0.72*(1-u)
    for (let i=0;i<dust.count;i++) {
      const a = tau*i/dust.count, r = 0.25+(0.37+i%3*0.1)*u
      const size = (0.08+0.018*(i%4))*(0.72+u)
      chip.position.set(Math.sin(a)*r,0.06+u*(0.13+i%3*0.059),Math.cos(a)*r)
      chip.scale.set(size,0.72*size,size)
      chip.rotation.y = a
      chip.updateMatrix()
      dust.setMatrixAt(i,chip.matrix)
    }
    dust.instanceMatrix.needsUpdate = true
    return true
  }
}

function motion(root,fight,hero,foe,bag,still) {
  const {q,me,f} = fight
  const throwSilver = silver(root)
  const land = still ? null : grit(root)
  const fan = [-1,1].map(sign => {
    const blade = foe.weapon.clone(false)
    foe.weapon.add(blade)
    blade.position.set(0,0,0)
    blade.scale.setScalar(0.89)
    blade.rotation.set(sign*0.43,0,0)
    return blade
  })
  let hit = -1000, counter = -1000, lunge = -1000, struck = -1000, stagger = -1000
  let lastX = me.x, lastZ = me.z, fx = f.x, fz = f.z, lastBoom = -1000, key = ''
  let side = 1, high = false, shoulder = 0
  function event(e) {
    if (e.type === 'fx') {
      if (e.from === -1) {
        hit = q.t
        if (e.lunge) {
          shoulder = 0
          lunge = q.t
        }
        if (e.dmg) stagger = q.t+(e.lunge ? 200 : 115)
      } else {
        counter = q.t
        if (e.dmg) {
          struck = q.t+105
          high = false
          side = -1
        }
      }
    }
    if (e.type === 'boom') {
      lastBoom = q.t
      key = e.tele.key
      if (e.hit) {
        struck = q.t
        high = key === 'sack'
        side = Math.sign((me.x-f.x)*Math.cos(f.yaw)-(me.z-f.z)*Math.sin(f.yaw)) || 1
      }
    }
  }
  function frame(bearing) {
    const t = q.t, tele = f.tele, tell = fight.ended ? '' : fight.tell
    const yaw = Math.atan2(f.x-me.x,f.z-me.z)
    const dx = me.x-lastX, dz = me.z-lastZ
    const moving = !still && !fight.ended && Math.hypot(dx,dz)>0.001
    const stride = moving ? Math.sin(t*0.015) : 0
    const slide = moving ? (dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.hypot(dx,dz) : 0
    const step = !still && !fight.ended && Math.hypot(f.x-fx,f.z-fz)>0.001 ? Math.sin(t*0.018)*0.64 : 0
    lastX=me.x
    lastZ=me.z
    fx=f.x
    fz=f.z
    const age = t-lunge
    const live = !still && !fight.ended
    const spring = live ? pulse(age-85,315) : 0
    const brace = live ? pulse(age,105)+pulse(age-393,150)*0.5 : 0
    const hurt = live ? pulse(t-struck,365) : 0
    const flinch = live ? pulse(t-stagger,320) : 0
    const shift = Math.min(0.63,Math.max(0,Math.hypot(f.x-me.x,f.z-me.z)-1.13))*spring-0.19*hurt
    const swing = live ? pulse(t-hit,365) : 0
    hero.g.position.set(me.x+shift*Math.sin(yaw),0.27*spring,me.z+shift*Math.cos(yaw))
    // Lunge off the centre line if Lucius's back would cover the contact.
    const across = Math.sin(yaw-bearing)
    // Choose the shoulder once at take-off. Reversing direction halfway
    // through a jump used to pull Lucius across her face on low frame rates.
    const along = Math.cos(yaw-bearing)
    if (spring && !shoulder) shoulder = -Math.sign(across*along || 1)
    const outside = shoulder*spring*Math.max(0,0.92-Math.abs(across))
    hero.g.position.x += outside*Math.cos(yaw)
    hero.g.position.z -= outside*Math.sin(yaw)
    hero.g.rotation.y = yaw-0.45*outside
    pose(hero,stride*(1-Math.abs(slide))*0.62,swing)
    const guard = fight.started && !fight.ended ? 1-Math.max(swing,spring) : 0
    bend(hero,brace+0.3*guard+(high ? hurt : 0))
    hero.limbs[0].rotation.x -= 0.33*guard
    hero.joints[0].rotation.x -= 0.51*guard
    hero.limbs[2].rotation.x -= 0.68*spring+0.5*guard
    hero.joints[2].rotation.x -= 1.21*guard+0.94*spring
    hero.body.rotation.x = 0.22*spring+0.36*brace+0.15*guard+(high ? 0.66 : -0.63)*hurt
    hero.body.rotation.z = 0.26*slide+0.32*hurt*side
    hero.head.rotation.x = -0.33*hurt
    hero.limbs[1].rotation.z = stride*slide*0.74-0.12*guard
    hero.limbs[3].rotation.z = -stride*slide*0.74+0.12*guard
    hero.limbs[1].rotation.x -= 0.7*spring
    hero.limbs[3].rotation.x += 0.54*spring
    hero.joints[3].rotation.x += 0.6*spring
    foe.g.position.set(f.x+0.17*flinch*Math.sin(yaw),0,f.z+0.17*flinch*Math.cos(yaw))
    foe.g.rotation.y = !fight.started ? yaw-Math.PI : f.yaw
    pose(foe,step,live ? pulse(t-counter,320) : 0)
    const follow = live ? pulse(t-lastBoom,500) : 0
    const wind = tele || still ? 1 : ease(t,f.next-580,f.next)
    // Start unwinding before contact. Cross the mark at the same instant
    // as the arena resolves it, then carry the hand past the far shoulder.
    const through = live && tele?.key==='slash' ? ease(t,tele.at-270,tele.at) : 0
    const cut = tell === 'slash' ? wind*(1-through) : 0
    const flick = live && cut ? 0.62*wind+0.38*pulse(t-f.next+515,370) : 0
    const spin = tell === 'coins' ? wind : 0
    const lift = tell === 'sack' ? wind : 0
    const drop = live && lift && tele ? ease(t,tele.at-450,tele.at) :
      live && key === 'sack' ? 1-ease(t-lastBoom,95,540) : 0
    const reach = Math.max(lift,drop)
    const crouch = tell === 'dart' ? wind : 0
    const run = f.dash ? 1 : 0
    const sweep = through || (live && key === 'slash' ? 1-ease(t-lastBoom,55,440) : 0)
    const arm = foe.limbs[2]
    const knife = foe.limbs[0]
    const hand = foe.joints[0]
    for (const blade of fan) blade.visible = !fight.started || !!(cut || sweep)
    foe.weapon.visible = !reach && q.status !== 'won'
    foe.weapon.rotation.set(0.4+0.97*flick-0.7*sweep,-0.76+0.63*cut,0.4+0.94*flick)
    bend(foe,1.38*crouch+0.79*drop)
    foe.body.rotation.x = 0.07+0.59*run+0.53*crouch+0.19*follow-0.28*lift+0.84*drop-0.57*flinch
    foe.body.rotation.z = (f.chain ? 0.33 : -0.33)*crouch-0.22*spin+0.28*flinch
    foe.body.rotation.y += -0.71*cut+1.25*sweep+0.49*spin
    foe.head.rotation.x = -0.32*crouch+0.29*lift-0.44*flinch
    knife.rotation.x = mix(knife.rotation.x,-2.47,cut)-1.02*sweep-0.81*run+1.07*crouch
    knife.rotation.z = -0.91*cut-0.81*sweep-0.68*crouch
    hand.rotation.x += 0.48*cut+0.64*run
    hand.rotation.y = -0.69*flick
    if (reach) {
      knife.rotation.x = mix(knife.rotation.x,-2.94,reach)+1.86*drop
      knife.rotation.z = 0.62*reach
      hand.rotation.x *= 1-reach
    }
    arm.rotation.z = 0.68+0.95*spin-1.26*reach
    arm.rotation.x = mix(-0.62,-2.94,reach)+1.86*drop-0.79*crouch
    foe.joints[2].rotation.x = -0.42*(1-reach)*(1-spin)
    bag.rotation.z = mix(-arm.rotation.z+0.38,0,reach)+1.07*spin
    bag.rotation.x = mix(0.56+(still ? 0 : Math.sin(0.005*t)*0.28),0,reach)-0.88*drop
    throwSilver(tele,t,still,foe.g.rotation.y,fight.ended)
    if (spin && live && tele) {
      const u = Math.min(1,(t-tele.start)/(tele.ms*0.58))
      foe.g.rotation.y += Math.PI*(1-Math.cos(Math.PI*u))
      foe.limbs[1].rotation.x += Math.sin(u*tau)*0.48
    }
    if (q.status === 'won') {
      foe.g.rotation.y = bearing-0.43*Math.sign(across)
      knife.rotation.set(-3.29,0,-0.8)
      hand.rotation.x = -0.12
      foe.head.rotation.x = 0.44
    }
    if (q.status === 'lost') hero.body.rotation.x = 0.57
    pivot(foe)
    pivot(hero)
    const landed = land ? land(live ? age : -1,hero.g.position) : false
    return { turn:foe.g.rotation.y, wrist:flick, sweep, brace, landed, crouch, lift, drop, slide, spring, hurt, flinch }
  }
  return { event, frame }
}

// A pocket of Forum paving at the foot of Saturn. Keep the city's local
// transforms and buffers intact, including its fade and streaming state.

function monuments(root, ctx) {
  const borrowed = []
  const stone = new T.MeshStandardMaterial({ vertexColors:true, roughness:0.96 })
  const buildings = [
    ['saturn',0,-26.9,0,['podium','temple','roof','things','shut']],
    ['rostra',18,-14,-0.65,['platform','bronzes','things']],
    ['curia',-20,-22,0.5,['body','front','roof']]
  ]
  for (const [id,x,z,yaw,parts] of buildings) {
    const base = group(root,x,0,z)
    base.name = id
    base.rotation.y = yaw
    const source = ctx.greats?.find(q => q.o.id === id)
    for (const part of parts) {
      const near = id === 'saturn' && part === 'podium'
      const live = (near && source?.near?.[part]) || source?.low?.[part]
      // A mount can outlive a model's current LOD. No reparenting.
      if (live?.length) {
        for (const m of live) {
          const copy = new T.Mesh(m.geometry,stone)
          copy.position.copy(m.position)
          copy.quaternion.copy(m.quaternion)
          copy.scale.copy(m.scale)
          base.add(copy)
          borrowed.push(copy)
        }
      } else {
        for (const pack of (near && ctx.saturnPodium) || far[id].far[part]) {
          const mesh = new T.Mesh(unpack(pack),stone)
          mesh.scale.setScalar(pack.unit)
          mesh.position.fromArray(pack.mid)
          base.add(mesh)
        }
      }
    }
  }
  return () => {
    for (const m of borrowed) m.removeFromParent()
    if (borrowed.length && !root.getObjectByProperty('material',stone)) stone.dispose()
  }
}

function paving(root) {
  const { add,build } = batches(root)
  const stone = [0xb89b80,0xccad8f,0xc4a68c,0xd8b698,0xc5a686]
  add('block',0x806f69,0,-0.28,0,56,0.4,60)
  for (let i=-16; i<=16; i++) for (let j=-16; j<=21; j++) {
    const x = i*1.6+(j%2)*0.8, z=j*1.24
    const colour = stone[Math.abs(7*i+13*j+i*j)%5]
    add('tile',colour,x,-0.005,z,1.58,1,1.215)
  }
  // Bronze inlay between the stall tracks.
  for (const s of [-1,1]) for (const off of [0,0.14])
    add('block',off ? 0x966043 : 0x854335,s*(3.68+off),0,0,0.074,0.012,19)
  build()
  const sun = new T.DirectionalLight(0xfff1cf,2)
  sun.position.set(-6,9,3)
  root.add(sun,new T.HemisphereLight(0xfff8df,0xc9c3dc,1.59))
}

// One tray and its contents fall together. Fragments are one mesh for
// pottery and wood, preallocated on the floor so no transient GPU resources.
const hidden = new T.Matrix4().makeScale(0,0,0)
function stall(root,market,x,z,large) {
  // Four batches for the entire market. A missed blow only changes
  // the affected matrices. Reuse them when a fighter steps aside.
  const parts = []
  function add(type,tint,dx,y,dz,...size) {
    parts.push(market.add(type,tint,x+dx,y,z+dz,...size))
  }
  let visible = true
  function show(value) {
    if (visible===value) return
    visible = value
    for (const {mesh,index,matrix} of parts) {
      mesh.setMatrixAt(index,value ? matrix : hidden)
      mesh.instanceMatrix.needsUpdate = true
    }
  }
  const y = large ? 0.78 : 0
  if (large) {
    for (const side of [-1,1]) {
      add('block',0x724128,0.78*side,1.08,-0.34,0.105,2.28,0.12)
      add('block',0x865336,0.78*side,0.36,0.39,0.095,0.79,0.12)
    }
    for (let i=-3;i<=3;i++) {
      const tint = i%2 ? 0xac3b2c : 0xffdb9e
      add('block',tint,i*0.295,2.21,0,0.298,0.085,1.32,0,0.28)
      add('block',tint,i*0.295,1.96,0.62,0.298,0.195,0.085)
    }
    add('block',0x8b492b,0,0.73,0,1.94,0.105,1)
    add('block',0x915835,0,0.51,0.44,1.88,0.34,0.091)
  }
  for (const dx of large ? [-0.61,0,0.61] : [0]) {
    add('pot',0xbf5c37,dx,y+0.28,0,0.49,0.55,0.49)
    add('post',0xf7bb74,dx,y+0.29,0,0.495,0.083,0.495)
    add('post',0xae4627,dx,y+0.56,0,0.208,0.184,0.208)
    add('post',0x713825,dx,y+0.646,0,0.284,0.056,0.284)
    add('post',0x47271e,dx,y+0.675,0,0.19,0.014,0.19)
    for (const s of [-1,1]) add('wire',0xb86b39,dx+s*0.18,y+0.467,0,0.225,0.31,0.27)
  }
  const rubble = group(root,x,0,z)
  const debris = batches(rubble)
  for (let i=0;i<(large?23:10);i++) {
    const r = (large?1.4:0.74)*Math.sqrt((i+1)/(large?23:10))
    const plank = large && i%5===0
    debris.add('block',plank ? 0x814630 : i%3 ? 0xbb5934 : 0xf1b667,
      r*Math.cos(i*2.4),0.06,r*Math.sin(i*2.4),plank?1.23:0.152,0.066,plank?0.16:0.12,0.16,i*0.1,i*2.4)
  }
  debris.build()
  rubble.visible = false
  return { show,rubble,x,z,large, broken:false }
}

function square(root, ctx) {
  const dispose = monuments(root,ctx)
  paving(root)
  const goods = group(root)
  goods.name = 'Saturn market'
  const market = batches(goods)
  const props = [
    stall(root,market,-3.45,-5.29,true),stall(root,market,3.45,-5.29,true),
    stall(root,market,-2.01,0.31,false),stall(root,market,2.34,-1.62,false),
    stall(root,market,-1.31,2.14,false),stall(root,market,1.56,2.55,false)
  ]
  market.build()
  const crowd = [[-1.41,-6.97,'vendor'],[-0.29,-7.49,'porter'],[1.64,-7.34,'runner']]
    .map(([x,z,id]) => {
      const p = actor(root,id,x,z)
      if (id==='vendor') {
        p.body.name = 'Saturn spectator'
        p.limbs[0].name = 'Pointing arm'
      }
      p.g.scale.multiplyScalar(0.83)
      return p
    })
  let last = -1000, broken = 0, stalls = 0
  function miss(t,time) {
    last = time
    let n = 0
    for (const p of props) {
      if (p.broken || !inShape(t,p.x,p.z)) continue
      p.show(false)
      p.broken = true
      p.at = time
      p.rubble.visible = true
      if (p.large) stalls++
      broken++
      n++
    }
    goods.visible = broken < props.length
    return n
  }
  function pose(q,me,f,bearing,tilt) {
    // Don't let a still-standing canopy or jar hide a face, particularly
    // on the last shot when either fighter can be against a stall.
    const c = Math.cos(bearing), s = Math.sin(bearing), slope = Math.tan(tilt)
    function covers(p,actor) {
      const dx = p.x-actor.x, dz = p.z-actor.z
      const depth = dx*s+dz*c
      if (depth<=0 || Math.abs(dx*c-dz*s)>(p.large ? 1.37 : 0.48)) return false
      return depth*slope < (p.large ? 2.35 : 0.71)
    }
    for (const p of props) {
      if (!p.broken) {
        // Near a fighter, clear the silhouette rather than trap a foot.
        const d = Math.min(Math.hypot(me.x-p.x,me.z-p.z),Math.hypot(f.x-p.x,f.z-p.z))
        p.show(d > (p.large ? 1.24 : 0.46) && !covers(p,me) && !covers(p,f))
        continue
      }
      const t = ctx.still ? 1 : Math.min(1,(q.t-p.at)/530)
      p.rubble.position.y = (p.large ? 0.85 : 0.4)*(1-t)+t*(1-t)*1.56
      p.rubble.scale.setScalar(0.27+0.73*t)
      p.rubble.rotation.y = 0.83*t
    }
    for (const [i,p] of crowd.entries()) {
      const a = p.g.position
      p.g.rotation.y = Math.atan2(f.x-a.x,f.z-a.z)
      if (ctx.still) continue
      const u = Math.min(1,Math.max(0,(q.t-last-i*61)/620))
      const recoil = Math.sin(u*Math.PI)
      const point = f.tele && i%2===0 ? 1 : 0
      p.body.rotation.x = 0.13+0.07*Math.sin(q.t/560+i)-0.47*recoil
      p.limbs[0].rotation.x = -0.32-1.1*point-0.6*recoil
      p.limbs[2].rotation.x = -0.31-1.65*recoil
    }
  }
  return { pose, miss, dispose, get broken() { return broken }, get stalls() { return stalls } }
}
