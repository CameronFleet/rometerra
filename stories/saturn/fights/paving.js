import * as T from 'three'
import { paintTele, teleProgress, dropTele } from '../../../boss.js'
import { actor, batches, free, group } from '../props.js'

function forum(root) {
  const { add, build } = batches(root)
  const stone = [0xb89b80, 0xccad8f, 0xc4a68c, 0xd8b698, 0xc5a686]
  add('block', 0x806f69, 0, -0.28, 0, 58, 0.4, 64)
  for (let i=-17; i<=17; i++) for (let j=-24; j<=24; j++) {
    const x = i*1.6+(j%2)*0.8, z = j*1.24
    const colour = stone[Math.abs(7*i+13*j+i*j)%5]
    add('block', colour, x, -0.12, z, 1.58, 0.23, 1.215)
  }
  for (let i=0; i<5; i++)
    add('block', 0xe2c4a2, 0, 0.15+i*0.3, -13.9-i*0.58, 44, 0.3, 6)
  for (let i=-8; i<=8; i++) {
    const x = i*2.6
    for (const y of [1.63, 5.84]) add('block', 0xf2d8ad, x, y, -14, 1.29, 0.24, 1.29)
    add('post', 0xeed7b9, x, 3.7, -14, 0.84, 4, 0.84)
    add('post', 0xb96a44, x, 1.91, -14, 1, 0.33, 1)
    if (i%2 === 0) {
      add('block', 0x9e3a38, x+1.27, 4.52, -14, 1.14, 3.65, 0.08)
      add('block', 0xe8b95e, x+1.27, 3.13, -13.94, 1.14, 0.12, 0.07)
      add('block', 0xe8b95e, x+1.27, 4.45, -13.94, 0.51, 0.51, 0.07, Math.PI/4)
    }
  }
  add('block', 0x614046, 0, 4, -17, 45, 9, 1)
  for (const [y,colour] of [[6.1,0xe9c390],[6.5,0x903439],[6.9,0xeec899]])
    add('block', colour, 0,y,-14,46,0.4,2.16)
  for (const side of [-1,1]) {
    add('block', 0x925640, 12.5*side, -0.009, 0, 0.24, 0.027, 22)
    add('block', 0x925640, 0, -0.009, 10.68*side, 25, 0.027, 0.12)
    for (let i=-5; i<=5; i++) {
      const x=13.2*side, z=i*2.25
      add('block', 0xb26d48, x, 0.48, z, 0.37, 0.96, 0.37)
      add('post', 0xcc9851, x, 1.06, z, 0.53, 0.22, 0.53)
      add('block', 0x704734, x, 0.77, z, 0.18, 0.11, 2.25)
    }
  }
  build()
  for (const [x,z,id] of [[-3,-11.42,'vendor'],[-1.8,-11.46,'porter'],[2.2,-11.25,'runner'],[4,-11.59,'levy']])
    actor(root,id,x,z).g.rotation.y = -x*0.14
  const sun = new T.DirectionalLight(0xffffea, 2.1)
  sun.position.set(-6,9,3)
  root.add(sun, new T.HemisphereLight(0xfff8df,0xc9c3dc,1.56))
}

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

// The projected ring remains the entire danger zone. One batch of silver
// flies out within it, with a fixed arrangement for reduced motion.
function silver(root) {
  const mesh = new T.InstancedMesh(new T.CylinderGeometry(0.115,0.115,0.048,9),
    new T.MeshStandardMaterial({ color:0xf9fcff, emissive:0x555c71 }),32)
  mesh.name = 'Thrown silver'
  mesh.frustumCulled = false
  root.add(mesh)
  const piece = new T.Object3D()
  return (tele,time,still) => {
    mesh.visible = tele?.key === 'coins'
    if (!mesh.visible) return
    mesh.position.set(tele.x,0,tele.z)
    const elapsed = (time-tele.start)/tele.ms
    for (let i=0; i<mesh.count; i++) {
      const a = i*Math.PI/16
      const t = still ? (i%5+1)/6 : (elapsed*1.4 + i*0.37)%1
      const r = tele.r2+0.28+t*(tele.r-tele.r2-0.56)
      piece.position.set(r*Math.sin(a),0.15+1.7*t*(1-t),r*Math.cos(a))
      piece.rotation.set(t*7,a,t*5)
      piece.updateMatrix()
      mesh.setMatrixAt(i,piece.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }
}

function pose(p, step, swing) {
  p.limbs[1].rotation.x = step
  p.limbs[3].rotation.x = -step
  p.joints[1].rotation.x = Math.max(0,step)
  p.joints[3].rotation.x = Math.max(0,-step)
  p.limbs[0].rotation.x = -0.49-step*0.45-swing*1.18
  p.joints[0].rotation.x = -0.77+swing*0.53
  p.limbs[2].rotation.x = -0.57+step*0.51
  p.body.rotation.y = -0.36*swing
}
const pulse = (t, duration) => t < 0 || t >= duration ? 0 : Math.sin(t*Math.PI/duration)
const zero = { x: 0, z: 0 }
const labels = { slash: 'Knife fan', coins: 'Coin ring', dart: 'Double dart', sack: 'Sack drop' }
export function drawFight(ctx, fight) {
  let disposed = false
  const { q, me, f } = fight
  const root = group(ctx.scene)
  const camera = new T.OrthographicCamera(-6,6,10,-10,0.1,100)
  let width=390, height=844, warning, tele
  let hit = -1000, counter = -1000, lunge = -1000, bank = 0
  let lastX = me.x, lastZ = me.z, fx = f.x, fz = f.z, lastBoom = -1000, key = ''
  const focus = new T.Vector3()
  let zoom, tilt, previous = 0
  forum(root)
  const hero = actor(root,'hero',me.x,me.z,ctx.kit || ctx.s?.kit || { armour:'tunic' },true)
  const foe = actor(root,'nia',f.x,f.z,{ weapon:'pugio' },true)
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
  const throwSilver = silver(root)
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
    let left = Math.min(me.x,f.x), right = Math.max(me.x,f.x)
    let back = Math.min(me.z,f.z), front = Math.max(me.z,f.z)
    function include(x,z) {
      left = Math.min(left,x)
      right = Math.max(right,x)
      back = Math.min(back,z)
      front = Math.max(front,z)
    }
    const t = tele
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
      include(t.x-t.r,t.z-t.r)
      include(t.x+t.r,t.z+t.r)
    }
    const wide = width >= 1.5*height
    const clear = wide ? 0.92*height : width
    const pitch = t ? 0.68 : Math.abs(me.x-f.x)<0.82 ? 0.59 : 0.4
    const aim = new T.Vector3((left+right)/2,t ? 0.42 : 0.87,(back+front)/2)
    if (!fight.started) aim.x += 0.16
    const safe = Math.max(1,clear-90)
    const span = Math.max(fight.started ? 3.35 : 4.25, right-left+1.97, (right-left)*clear/safe)
    const vertical = Math.max(span*height/clear, ((front-back)*Math.sin(pitch)+2.5)/(wide ? 0.91 : 0.72))
    // Widen immediately for a warning. Ease back only after it has landed.
    const alpha = reset || ctx.still || !fight.started || t ? 1 : 1-Math.exp((previous-q.t)/190)
    previous = q.t
    focus.lerp(aim,alpha)
    zoom = zoom ? Math.max(vertical,T.MathUtils.lerp(zoom,vertical,alpha)) : vertical
    tilt = tilt ? T.MathUtils.lerp(tilt,pitch,alpha) : pitch
    camera.top = zoom/2
    camera.bottom = -camera.top
    camera.right = zoom*width/(2*height)
    camera.left = -camera.right
    camera.updateProjectionMatrix()
    camera.position.set(focus.x,focus.y+24*Math.sin(tilt),focus.z+24*Math.cos(tilt))
    camera.lookAt(focus)
    camera.updateMatrixWorld()
  }
  function render() {
    if (f.tele !== tele) {
      dropTele(warning)
      tele = f.tele
      warning = tele ? paintTele(root,tele,zero) : null
    }
    if (tele) teleProgress(warning,tele,(q.t-tele.start)/tele.ms)
    throwSilver(tele,q.t,ctx.still)
    split.visible = q.phase === 2
    coins.visible = q.phase === 2 && tele?.key === 'dart'
    if (coins.visible) {
      coins.position.set(tele.x,0,tele.z)
      coins.rotation.y = tele.a
    }
    const still = ctx.still, t=q.t/1000
    const heroStep = !still && Math.hypot(me.x-lastX,me.z-lastZ)>0.001 ? Math.sin(t*15)*0.58 : 0
    const foeStep = !still && Math.hypot(f.x-fx,f.z-fz)>0.001 ? Math.sin(t*18)*0.64 : 0
    lastX=me.x
    lastZ=me.z
    fx=f.x
    fz=f.z
    // Wind up, spring towards contact and settle. Only the visible rig
    // moves here. Arena has already resolved the ordinary attack and damage.
    const age = q.t-lunge
    const check = !still && !fight.ended
    const spring = check ? pulse(age-100,300) : 0
    const brace = check ? pulse(age,115)+pulse(age-393,150)*0.5 : 0
    const travel = Math.max(0,Math.hypot(f.x-me.x,f.z-me.z)-1.04)
    const shift = Math.min(0.58,travel)*spring
    const yaw = Math.atan2(f.x-me.x,f.z-me.z)
    hero.g.position.set(me.x+shift*Math.sin(yaw),0.36*spring-0.105*brace,me.z+shift*Math.cos(yaw))
    hero.g.rotation.y = yaw
    foe.g.position.set(f.x,0,f.z)
    foe.g.rotation.y = !fight.started ? Math.atan2(me.x-f.x,me.z-f.z) : f.yaw
    shadows[0].position.set(hero.g.position.x,0.021,hero.g.position.z)
    shadows[1].position.set(f.x,0.021,f.z)
    pose(hero,heroStep,still ? 0 : pulse(q.t-hit,340))
    pose(foe,foeStep,still ? 0 : pulse(q.t-counter,320))
    hero.limbs[2].rotation.x -= spring
    hero.body.rotation.x = 0.33*spring+0.36*brace
    hero.limbs[1].rotation.x -= 0.7*spring+0.4*brace
    hero.limbs[3].rotation.x += 0.54*spring-0.45*brace
    hero.joints[1].rotation.x += 0.7*brace
    hero.joints[3].rotation.x += 0.7*brace+0.6*spring
    const follow = still ? 0 : pulse(q.t-lastBoom,520)
    const tell = fight.tell
    const drop = !still && tell === 'sack' && tele ? T.MathUtils.smoothstep(q.t,tele.at-410,tele.at) :
      !still && key === 'sack' ? 1-T.MathUtils.smoothstep(q.t-lastBoom,75,550) : 0
    foe.body.rotation.x = f.dash ? 0.51 : tell === 'dart' ? 0.46 : 0.07 + follow*0.31 + drop*0.58 - (check ? pulse(age-215,230)*0.43 : 0)
    foe.body.rotation.z = tell === 'dart' ? (f.chain ? 0.37 : -0.37) : 0
    if (tell === 'slash') {
      foe.limbs[0].rotation.x = -1.51
      foe.limbs[0].rotation.z = 0.95
      foe.body.rotation.y = -0.75
    } else foe.limbs[0].rotation.z = 0
    if (tell === 'sack') foe.limbs[0].rotation.x = -2.55
    if (key === 'slash') foe.body.rotation.y += follow*1.1
    const arm = foe.limbs[2]
    const lifting = tell === 'sack'
    arm.rotation.z = T.MathUtils.lerp(tell === 'coins' ? 1.52 : lifting ? 0.97 : 0.68,-0.25,drop)
    arm.rotation.x = T.MathUtils.lerp(lifting ? -3.05 : -0.62,-1.53,drop)
    bag.rotation.z = T.MathUtils.lerp(lifting ? -0.28 : -arm.rotation.z+0.38,0,drop)
    bag.rotation.x = T.MathUtils.lerp(lifting ? 0 : 0.56+(still ? 0 : Math.sin(5*t)*0.28),0.35,drop)
    if (tell === 'coins') foe.body.rotation.y = still ? 0.58 : 0.85*Math.sin(t*5)
    if (q.status === 'won') {
      foe.g.rotation.y = -0.34
      foe.limbs[0].rotation.z = -0.58
      if (foe.weapon) foe.weapon.visible = false
      foe.limbs[0].rotation.x = -2.84
      foe.head.rotation.x = 0.44
    }
    if (q.status === 'lost') hero.body.rotation.x = 0.57
    view()
  }
  function tick(dt) {
    if (disposed) return
    bank += dt*1000
    while (bank >= 20) {
      bank -= 20
      const events = fight.tick(20)
      if (disposed) return
      for (const e of events) {
        if (e.type === 'fx') {
          ctx.sound?.(e.dmg ? 'hit' : 'miss')
          if (e.from === -1) hit=q.t
          else counter=q.t
          if (e.lunge) lunge=q.t
        }
        if (e.type === 'boom') {
          lastBoom=q.t
          key=e.tele.key
        }
        if (e.type === 'tele') ctx.sound?.([130,98,65])
      }
    }
    render()
  }
  function tap({ x,y }) {
    if (disposed || fight.ended) return
    const { x:px,y:py } = centre()
    const unit = height/(camera.top*2)
    if (Math.abs(x-px)<Math.max(25,unit*0.69) && Math.abs(y-py)<Math.max(27,unit*0.95)) return fight.attack()
    const ray = new T.Raycaster()
    ray.setFromCamera(new T.Vector2(x*2/width-1,1-y*2/height),camera)
    const dest = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())
    if (dest) fight.walk(dest)
  }
  function centre() {
    const p = new T.Vector3(f.x,0.86,f.z).project(camera)
    return { x:(p.x+1)*width/2, y:(1-p.y)*height/2 }
  }
  function resize(w,h) { width=w; height=h; view(true) }
  width = ctx.width || width
  height = ctx.height || height
  render()
  return { scene:ctx.scene, camera, fight, resize, tick, tap, eat:fight.eat, leave:fight.leave,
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
      dropTele(warning)
      free(root)
      fight.leave()
    } }
}
