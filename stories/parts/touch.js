import { TorusGeometry, Object3D } from 'three'
import { shape, V } from './props.js'

const gap = (a,b) => Math.hypot(a.x-b.x,a.y-b.y)
const radius = 22.00001

// Project the actual marks. A ray through an empty ring must still be
// claimed by runtime.press, even when the paper ends inside its hit disc.
export function touch(ctx, view, id, rows) {
  const { work, lens } = view
  const marks = new Map()
  let current = rows[0].name, path = [], closed = false, time = 0
  for (const row of rows) {
    const mesh = row.make?.(work) || shape(work,new TorusGeometry(.094,.014,8,24),0x9c411d,0,0,0)
    mesh.name = row.name
    marks.set(row.name,{ row, mesh })
  }
  function light() {
    for (const [name,{mesh}] of marks) {
      mesh.traverse(o => o.material?.emissive?.setHex(name === current ? 0xf99416 : 0))
    }
    ctx.prompt('Hint', null, { text:marks.get(current).row.line })
  }
  function accept(name, restoring = false) {
    if (closed || !name) return
    const { row, mesh } = marks.get(name)
    if (name !== current) {
      if (!restoring) ctx.say('',row.wrong || marks.get(current).row.line)
      return
    }
    const next = row.next, touched = [...path,name]
    if (!restoring) {
      if (!next) {
        closed = true
        ctx.sound(row.sound || 'tap')
        let moved = false
        const after = row.move && { seconds:.4, lines:[], run() {
          if (!moved) row.move(mesh,view)
          moved = true
        } }
        const result = ctx.commit(id,{ touched:true, path:touched, choice:name, checkpoint:{} },after)
        if (!result?.ok) closed = false
        return
      }
      if (!ctx.checkpoint({ ...ctx.data, touch:id, path:touched })) return
      ctx.sound(row.sound || 'tap')
    }
    path = touched
    current = next
    row.move?.(mesh,view)
    if (!restoring) light()
  }
  // Separate the visible pieces, never shrink one neighbour's hit area.
  // Repack in the work plane on rotation, preserving the requested order.
  let last
  function layout() {
    const matrix = work.matrixWorld
    work.updateWorldMatrix(true,true)
    const key = [...matrix.elements,...lens.matrixWorld.elements,lens.aspect,lens.fov,globalThis.innerHeight].join()
    if (last === key) return
    last = key
    const placed = []
    for (const { row, mesh } of marks.values()) {
      const [x,y,z=.048] = row.at
      let best, cost = Infinity
      function tryAt(u,v) {
        const d = Math.hypot(u-x,v-y)
        if (d >= cost) return
        const p = view.project(work.localToWorld(V(u,v,z)))
        if (placed.some(a => gap(p,a) <= 45)) return
        best = { u,v,p }
        cost = d
      }
      tryAt(x,y)
      if (!best) for (let i=-15; i<=15; i++) for (let j=-10; j<=10; j++) tryAt(i*.04,j*.04)
      if (!best) throw Error('No thumb space for ' + row.name + ' on ' + id)
      mesh.position.set(best.u,best.v,z)
      placed.push(best.p)
    }
  }
  layout()
  if (ctx.data.touch === id) for (const name of ctx.data.path) accept(name,true)
  light()
  function targets() {
    const result = {}
    for (const [name,{mesh}] of marks) if (mesh.visible) {
      result[name] = { ...view.project(mesh.getWorldPosition(V())), owner:mesh.uuid }
    }
    return result
  }
  function pick(p, points = targets()) {
    return Object.keys(points).find(k => gap(points[k],p) <= radius)
  }
  const pad = new Object3D()
  work.add(pad)
  pad.raycast = ({ray}, hits) => {
    const point = ray.at(2,V())
    if (pick(view.project(point))) hits.push({ object:pad, point, distance:2 })
  }
  return {
    hands:true, get targets() { return targets() }, get expected() { return current },
    hitTest:(name,p) => pick(p) === name,
    tap(hit) {
      if (closed) return
      const points = targets()
      const first = hit.dragObject && pick(view.project(hit.dragFrom),points)
      const last = hit.object && pick(view.project(hit.point),points)
      if (first) accept(first)
      if (last && first !== last) accept(last)
    },
    tick(dt) {
      if (closed) return
      view.tick(dt)
      layout()
      time += dt
      const mesh = marks.get(current).mesh
      if (!ctx.still && mesh.material?.emissive) mesh.material.emissiveIntensity = .75+.25*Math.cos(5*time)
    },
    dispose() { closed = true; view.dispose() }
  }
}
