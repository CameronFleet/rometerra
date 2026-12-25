import * as T from 'three'
import { neighbourhood, obstruction } from '../parts/sight.js'
import { touch } from '../parts/touch.js'
import { group, free, shape, box, V, viewport, project, hold } from '../parts/props.js'
import { path as order } from './rules.js'

export const ease = k=>{ k=Math.max(0,Math.min(1,k)); return k*k*(3-2*k) }
export const mix = (a,b,k)=>a+(b-a)*k
export const colours = { sheet:0xa9bfd6, wet:0x7793b2, ink:0x1d2c55, flame:0xffc24d, stone:0xe6d8bd,
  oak:0x7a4a2b, dark:0x4b2d20, bronze:0xd29a3f, bean:0x17131c, water:0x4fb8dc }

// Night that still reads on a phone in the sun. The street is multiplied by a
// dark blue. Whatever belongs to the story is drawn after it, in full colour.
export function night(ctx,tint=[.36,.44,.74]) {
  const material = new T.ShaderMaterial({ transparent:true, depthTest:false, depthWrite:false,
    blending:T.CustomBlending, blendSrc:T.ZeroFactor, blendDst:T.SrcColorFactor,
    uniforms:{ tint:{ value:new T.Color().setRGB(...tint,T.LinearSRGBColorSpace) } },
    vertexShader:'void main() { gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader:'uniform vec3 tint; void main() { gl_FragColor = vec4(tint, 1.); }' })
  const dark = new T.Mesh(new T.PlaneGeometry(2,2),material)
  dark.name = 'night'
  dark.frustumCulled = false
  dark.renderOrder = 50
  dark.raycast = ()=>{}
  ctx.scene.add(dark)
  return {
    lit(root=ctx.scene) {
      root.traverse(o=>{
        if (!o.isMesh || o===dark || o.userData.lit) return
        o.userData.lit = true
        o.renderOrder += 60
        o.material.transparent = true
      })
    },
    dispose() { dark.removeFromParent(); dark.geometry.dispose(); material.dispose() }
  }
}

// A disc of lamplight. It lies on the paving and never writes depth.
export function pool(parent,x,z,r=1.1,y=.02) {
  const g = group(parent,x,y,z)
  // Bright in the middle, nothing at the rim: light has no edge.
  const disc = new T.RingGeometry(0,r*1.2,40,8), p = disc.attributes.position, glow = new Float32Array(p.count*4)
  for (let i=0;i<p.count;i++) glow.set([1,1,1,1-ease((Math.hypot(p.getX(i),p.getY(i))/r/1.2-.2)/.8)],i*4)
  disc.setAttribute('color',new T.BufferAttribute(glow,4))
  const m = new T.Mesh(disc,new T.MeshBasicMaterial({color:0xffb540,vertexColors:true,transparent:true,opacity:.66,depthWrite:false}))
  m.rotation.x = -Math.PI/2
  m.renderOrder = 1
  m.raycast = ()=>{}
  g.add(m)
  return g
}
export function lamp(parent,x,y,z,size=1) {
  const g = group(parent,x,y,z)
  shape(g,new T.CylinderGeometry(.07,.05,.05,12),0xb65a30,0,.025,0)
  box(g,0xb65a30,.08,.035,0,.08,.035,.05)
  const flame = shape(g,new T.SphereGeometry(.036,8,8),colours.flame,.105,.095,0)
  flame.scale.y = 1.9
  flame.material.emissive.setHex(0xff9a1c)
  g.flame = flame
  g.scale.setScalar(size)
  return g
}
// One wet sole. Toe towards +Z.
export function sole(parent,x,z,yaw=0,color=0x27527c,y=.02) {
  const g = group(parent,x,y,z)
  g.rotation.y = yaw
  for (const [r,l,u] of [[.062,1.45,.055],[.05,1.05,-.1]]) {
    const m = shape(g,new T.CylinderGeometry(r,r,.012,12),color,0,0,u)
    m.scale.z = l
  }
  return g
}

// Find the way of looking at a scene with nothing of the city before it, then
// hold it. shot() may move with the action, the chosen side stays.
export function set(ctx,at,{ shot, points=[], sides=[0,1,-1,2,-2,3,-3,4], yaw=at.yaw||0, deck=2.5, lift=.12, ground=0xb99c7a, clear=5 }) {
  const root = group(ctx.scene,at.x,(ctx.floor(at.x,at.z)??0)+lift,at.z)
  root.rotation.y = yaw
  const stop = ctx.clearing(at,clear) || undefined
  const lens = new T.PerspectiveCamera(49,1,1,470)
  if (deck) {
    shape(root,new T.CylinderGeometry(deck,deck,.6,40),ground,0,-.3,0).name = 'paving'
    // Joints, so the ground under the action is never one bare colour.
    for (let i=-2;i<=2;i++) {
      const l = Math.sqrt(deck*deck-i*i*.72*.72)*1.94
      box(root,0x8f7459,i*.72,.001,0,.022,.004,l)
      box(root,0x8f7459,0,.001,i*.72,l,.004,.022)
    }
  }
  let size, scale = 1, recheck = .45, closed = false
  function place() {
    const { eye,aim,width,height } = shot()
    const [w,h] = viewport()
    // A tall phone shows far more than the action. Bring it down to the thumb.
    if (h>w) { aim.y += .42; eye.y += .42 }
    // A wide screen loses its top to the hint bar and needs room for a thumb below.
    const span = Math.max(h>w?height:height*1.24,width*h/w)
    const dir = eye.clone().sub(aim).multiplyScalar(scale)
    lens.aspect = w/h
    lens.fov = 360/Math.PI*Math.atan(span/(2*dir.length()))
    lens.updateProjectionMatrix()
    root.updateMatrixWorld(true)
    const to = root.localToWorld(aim.clone()), from = root.localToWorld(aim.clone().add(dir))
    lens.position.copy(from)
    lens.lookAt(to)
    lens.updateMatrixWorld()
    return { from,to }
  }
  function search() {
    size = viewport().join('/')
    const blocked = neighbourhood(ctx.scene.parent?.parent || ctx.scene.parent,ctx.scene,root.position)
    let best = [yaw,1], least = Infinity
    for (const k of [1,.76,.58]) {
      for (const n of sides) {
        root.rotation.y = yaw+n*Math.PI/4
        scale = k
        const { to } = place()
        const score = obstruction(lens,to,root.position.y,points.map(p=>root.localToWorld(p.clone())),blocked,least)
        if (score<least) { least = score; best = [root.rotation.y,k] }
        if (!score) break
      }
      if (!least) break
    }
    ;[root.rotation.y,scale] = best
    view.blocked = least
  }
  function draw() {
    const { from,to } = place()
    hold(ctx,lens,from,to,lens.fov)
  }
  const view = { root, work:root, lens, project:p=>project(lens,p), draw, search,
    tick(dt) {
      if (closed) return
      const late = recheck>0 && (recheck-=dt)<=0
      if (late || size!==viewport().join('/')) search()
      draw()
    },
    dispose() {
      if (closed) return
      closed = true
      stop?.()
      ctx.camera.release()
      free(root)
    } }
  search()
  draw()
  return view
}

// Touches in a fixed order on brass rings. pose(k,t,dt) draws the scene from how
// far each touch has run, 0 to 1, so a reload shows exactly what was left.
export function hands(ctx,view,id,rows,{ pose=()=>{}, after, open }) {
  const names = order(id,ctx.s).split(' '), extra = rows.slice(names.length)
  const done = new Set(), progress = {}, marks = {}
  let time = 0, finished = false, spoken = ''
  const k = name=>ease(progress[name]||0)
  function run(dt) {
    time += dt
    for (const row of rows) if (done.has(row.name))
      progress[row.name] = ctx.still?1:Math.min(1,(progress[row.name]||0)+dt/(row.seconds||.7))
    pose(k,ctx.still?0:time,dt)
  }
  const local = Object.create(ctx)
  local.prompt = (verb,fn,{text})=>{
    const row = rows.find(r=>r.line===text)
    spoken = row?.who || 'Lucius'
    ctx.prompt(verb,fn,{who:spoken,text})
  }
  function close(name) { finished = true; done.add(name); for (const m of Object.values(marks)) m.visible = false }
  local.commit = (key,e)=>{
    const scene = after?.(e.choice) || {seconds:.8,lines:[]}
    let before = 0
    const result = ctx.commit(key,e,{ ...scene, run(c,t) {
      run(Math.max(0,t-before))
      scene.run?.(c,t,k)
      before = t
      view.draw()
    } })
    if (result?.ok) close(e.path.at(-1))
    return result
  }
  const part = touch(local,view,id,rows.map((row,i)=>({
    name:row.name, at:row.at, line:row.line, sound:row.sound, wrong:row.wrong,
    next:i<names.length-1+(extra.length?1:0) ? rows[i+1].name : undefined,
    make(parent) {
      const m = marks[row.name] = shape(parent,new T.TorusGeometry(row.r||.13,.028,10,30),0xffc244,0,0,0)
      m.userData.at = row.at
      return m
    },
    move() { done.add(row.name) }
  })))
  for (const key of done) progress[key] = 1
  const ready = ()=>[...done].every(key=>progress[key]>=1)
  function show() {
    for (const [name,m] of Object.entries(marks)) {
      m.visible = !finished && ready() && (name===part.expected || extra.length>1 && part.expected===extra[0].name && name===extra[1].name)
      if (!m.visible) continue
      m.quaternion.copy(view.root.getWorldQuaternion(new T.Quaternion()).invert()).multiply(view.lens.quaternion)
      m.material.emissive.setHex(0xf99416)
      m.scale.setScalar(ctx.still?1:1+.1*Math.sin(time*5))
    }
  }
  run(0)
  show()
  if (open && !done.size) ctx.say(...open)
  return {
    hands:true, view, marks,
    get targets() { return part.targets }, get expected() { return ready()?part.expected:undefined },
    hitTest:(name,p)=>part.hitTest(name,p),
    tap(hit) {
      if (finished || !ready()) return
      const other = extra[1]?.name
      if (other && part.expected===extra[0].name && hit.object && part.hitTest(other,view.project(hit.point))) {
        ctx.sound(extra[1].sound || 'tap')
        return void local.commit(id,{touched:true,path:[...names,other],choice:other,checkpoint:{}})
      }
      part.tap(hit)
    },
    tick(dt) {
      if (finished) return
      run(dt)
      part.tick(dt)
      show()
    },
    dispose() { finished = true; part.dispose() }
  }
}
