import { CylinderGeometry, PerspectiveCamera, RingGeometry } from 'three'
import { dropTele, paintTele, teleProgress } from '../../src/arena/boss.js'
import { safeSpot, shapesOf } from '../../src/arena/arena.js'
import { box, distance, free, group, hold, person, project, shape, V, viewport } from './props.js'
import { radius } from './bout.js'

// A level patch of the actual street. Look outside the first doorway or
// kerb before settling for the best available ground in a narrow lane.
function court(ctx) {
  let best, least = Infinity
  const cells = []
  for (let i=-6; i<=6; i++) for (let j=-6; j<=6; j++)
    if (Math.hypot(i,j)<5.6) cells.push([i,j])
  for (let r=0; r<=12; r++) for (let i=0; i<Math.max(1,6*r); i++) {
    const a = i*Math.PI/(3*r || 1)
    const x = Math.round(ctx.hero.x+r*Math.cos(a)), z = Math.round(ctx.hero.z+r*Math.sin(a))
    const y = ctx.floor(x,z)
    if (y == null) continue
    let cost = 0
    for (const [u,v] of cells) {
      const h = ctx.floor(x+u,z+v)
      if (h == null) cost += 10
      else if (Math.abs(h-y)>.19) cost++
      if (cost>=least) break
    }
    if (cost<least) { least = cost; best = { x,y,z } }
    if (!cost) return best
  }
  return best
}

export function paving(ctx, game, props = {}, portraitMargin = 1) {
  const { q, me } = game
  const centre = court(ctx)
  const stop = ctx.clearing(centre,6.5) || undefined
  const root = group(ctx.scene,centre.x,centre.y+.16,centre.z)
  const lens = new PerspectiveCamera(49,1,1,470)
  const rigs = new Map(), warnings = new Map()
  const hero = person(root,'hero',0,0,ctx.s.kit)
  rigs.set(-1,hero)
  shape(root,new CylinderGeometry(5,5,.22,48),0xbe9871,0,-.115,0)
  shape(root,new RingGeometry(radius-.07,radius,64),0xffe6bb,0,.01,0).rotation.x = -Math.PI/2
  for (const [i,model] of ['porter','vendor','fuller','livia'].entries()) {
    const a = (i-1.5)*.68
    const p = person(root,model,5.32*Math.sin(a),-5.32*Math.cos(a))
    p.g.rotation.y = -a
    p.limbs[i%2*2].rotation.x = -1.7
  }
  const pieces = group(root)
  for (let i=0; i<7; i++) {
    const m = box(pieces,0xaa4926,.42*Math.sin(i*2.4),.04,.42*Math.cos(i*2.4),.15,.06,.11)
    m.rotation.y = i
  }
  pieces.visible = false
  let stake
  function add(f) {
    const p = person(root,f.look,f.x,f.z,f.kit)
    p.g.name = f.name
    rigs.set(f.i,p)
    if (f.i === 0) {
      stake = group(p.joints[2],0,-.37,0)
      if (props.held) props.held(stake)
      else {
        shape(stake,new CylinderGeometry(.17,.28,.45,12),0xbf5226,0,-.21,0)
        shape(stake,new CylinderGeometry(.2,.2,.07,12),0xffd16c,0,.02,0)
      }
    }
  }
  q.foes.forEach(add)
  function event(e) {
    if (e.type === 'add' && !rigs.has(e.i)) add(q.foes[e.i])
    if (e.type === 'fx' || e.type === 'boom') {
      rigs.get(e.from ?? e.i).swing = q.t
      if (e.dmg) rigs.get(e.to ?? -1).hurt = q.t
      ctx.sound(e.dmg ? 'hit' : 'miss')
    }
    if (e.type === 'open' && stake.visible) {
      stake.visible = false
      pieces.visible = true
      const f = q.foes[0]
      pieces.position.set(f.x,0,f.z)
      ctx.sound('snap')
    }
    if (e.type === 'tele') ctx.sound('tap')
  }
  const point = (p,y) => V(p.x,y,p.z).add(root.position)
  const target = (p,y=1.14) => project(lens,point(p,y))
  function pose(rig,p,to,dt) {
    const walk = distance(p,rig.g.position)>.001
    rig.g.position.set(p.x,0,p.z)
    rig.g.rotation.y = Math.atan2(to.x-p.x,to.z-p.z)
    rig.move(ctx.still ? 0 : q.t/1000,dt,walk && !ctx.still)
    const pulse = t => t == null ? 0 : Math.sin(Math.PI*Math.min(1,(q.t-t)/380))
    rig.limbs[0].rotation.x = -.75 - (p.tele ? 1.62 : pulse(rig.swing)*1.25)
    rig.joints[0].rotation.x = -.65 + pulse(rig.swing)*.58
    rig.limbs[2].rotation.x = -1.15
    rig.body.rotation.x = .23*pulse(rig.swing) - .31*pulse(rig.hurt)
  }

  let escape, warning
  function render(dt) {
    const shapes = shapesOf(q)
    for (const [t,mesh] of warnings) if (!shapes.includes(t)) {
      dropTele(mesh)
      warnings.delete(t)
    }
    for (const t of shapes) {
      if (!warnings.has(t)) warnings.set(t,paintTele(root,t,{x:0,z:0}))
      teleProgress(warnings.get(t),t,(q.t-t.start)/t.ms)
    }
    const live = q.foes.filter(f=>f.hp)
    for (const f of q.foes) {
      const p = rigs.get(f.i)
      p.g.visible = f.hp>0
      if (p.g.visible) pose(p,f,me,dt)
    }
    pose(hero,me,q.foes[q.you.fight] || live[0] || q.foes[0],dt)
    const [w,h] = viewport()
    const low = !shapes.length
    // Keep the actual reachable paving in frame. Hold its far edge until
    // the warning lands so a second stride does not chase a moving target.
    if (warning !== shapes.at(-1)) {
      warning = shapes.at(-1)
      escape = warning && safeSpot(q,me,{ react:0 })
    }
    const points = [me,...live]
    if (escape) points.push(escape)
    const extent = k => {
      const values = points.map(p=>p[k])
      const a = Math.min(...values), b = Math.max(...values)
      return [(a+b)/2,b-a]
    }
    const [x,dx] = extent('x'), [z,dz] = extent('z')
    const aim = point({x,z},low ? 1.13 : .52)
    // Keep sight of both faces in portrait. Lift during a warning so
    // the escape lane is visible under a thumb, even behind Lucius.
    const span = low ? Math.max(4.65,(dx+1.08)*h/w,3.8+dz*.55) :
      Math.max(6.7,(dx+2.7)*1.18*h/w,5.6+dz)
    const eye = aim.clone().add(low ? V(0,1.24,5.1) : V(0,6.7,5.6))
    const margin = typeof portraitMargin === 'number' ? portraitMargin : portraitMargin[low ? 'normal' : 'warning']
    const scale = w < h && Number.isFinite(margin) && margin > 1 ? margin : 1
    hold(ctx,lens,eye,aim,360/Math.PI*Math.atan(span*scale/(2*eye.distanceTo(aim))))
  }
  render(0)
  return { event, render, target, lens, root, get escape() { return escape }, get broken() { return pieces.visible },
    dispose() {
      for (const mesh of warnings.values()) dropTele(mesh)
      warnings.clear()
      stop?.()
      ctx.camera.release()
      free(root)
    }
  }
}
