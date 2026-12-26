import { Mesh, MeshBasicMaterial, PerspectiveCamera, SphereGeometry, TorusGeometry } from 'three'
import { touch } from '../parts/touch.js'
import { neighbourhood, obstruction } from '../parts/sight.js'
import { group, shape, free, hold, project, viewport, V } from '../parts/props.js'
import { options, paths } from './rules.js'

export const ease = k => { k = Math.max(0,Math.min(1,k)); return k*k*(3-2*k) }
// How far the touch from n-1 to n has moved, 0 to 1.
export const part = (n,i) => ease(n-i+1)
// High enough to see over Lucius's head to the row of people behind him.
export const high = V(0,3.75,5.8)
export const mix = (a,b,k) => a+(b-a)*k

// Stage and touches as in The Widow Takes a Bow (a story's files stay in its own
// folder, so that switching one off never breaks another).
// A small stage on the real paving. The cast is posed in local metres.
// Turn everything together until no house, column or awning is in front. A scene that
// travels names the stretch it covers (track, metres along local z) and is judged on all of it.
export function frame(ctx,at,{ clear=4.4,lift=.07,turns=[0,1,-1,2,-2,3,-3,4],track=[0] } = {}) {
  const root = group(ctx.scene,at.x,(ctx.floor(at.x,at.z) ?? 0)+lift,at.z)
  root.rotation.y = at.yaw || 0
  root.userData.stage = true
  const stop = ctx.clearing(at,clear) || undefined // (false during a closing shot)
  const lens = new PerspectiveCamera(49,1,.1,470)
  const view = { root,work:root,lens,project:p=>project(lens,p) }
  let settled = false, late = .45, size, last
  function aim(turn,far) {
    const { x,y,w,h,eye } = last, z = far ?? last.z, [W,H] = viewport()
    root.rotation.y = turn
    root.updateMatrixWorld(true)
    const target = V(x,y,z), span = Math.max(h,w*H/W)
    const from = root.localToWorld(eye.clone().add(target)), to = root.localToWorld(target)
    // Keep the lens close on a tall phone. Only its angle widens.
    lens.aspect = W/H
    lens.fov = Math.min(84,360/Math.PI*Math.atan(span/(2*eye.length())))
    lens.updateProjectionMatrix()
    lens.position.copy(from)
    lens.lookAt(to)
    lens.updateMatrixWorld()
    return [from,to]
  }
  function settle() {
    settled = true
    const base = at.yaw || 0
    const city = ctx.scene.parent?.parent || ctx.scene.parent
    const blocked = neighbourhood(city,ctx.scene,root.position)
    let best = base, least = Infinity
    for (const k of turns) {
      let score = 0
      for (const far of track) {
        const z = track.length>1 ? far : last.z, [,to] = aim(base+k*Math.PI/4,z), { x,y,w } = last, marks = []
        for (const u of [-.36,0,.36]) for (const v of [-.5,.55]) marks.push(root.localToWorld(V(x+u*w,Math.max(.4,y+v),z)))
        score += obstruction(lens,to,root.position.y,marks,blocked,least-score)
        if (score>=least) break
      }
      if (score<least) { least = score; best = base+k*Math.PI/4 }
      if (!score) break
    }
    root.rotation.y = best
    view.score = least // read by the sight test
  }
  view.shot = (x,y,z,w,h,eye) => {
    last = { x,y,z,w,h,eye }
    if (!settled) settle()
    const [from,to] = aim(root.rotation.y)
    hold(ctx,lens,from,to,lens.fov)
  }
  view.watch = dt => {
    // A streamed shop or sign can arrive after the first frame.
    const now = viewport().join('/')
    if (late>0 && (late -= dt)<=0) settled = false
    if (size && size!==now) settled = false
    size = now
  }
  view.tick = () => {}
  view.dispose = () => { stop?.(); ctx.camera.release(); free(root) }
  return view
}

export const halo = p => {
  const m = shape(p,new TorusGeometry(.21,.035,8,28),0xffdc78,0,0,0)
  m.material.depthTest = false
  m.renderOrder = 5
  return m
}
const pad = p => {
  const m = new Mesh(new SphereGeometry(.12,8,6),new MeshBasicMaterial())
  m.material.visible = false
  p.add(m)
  return m
}

// rows, one per touch: { name, pin, line, say, wrong, quiet, sound, time }.
// decoys: { name, when, pin, wrong }, looked at but never the next step.
// draw(n, t) poses the whole cast. n counts finished touches and runs smoothly.
export function acts(ctx,id,view,rows,{ draw,decoys=[],ending,who='',opening }) {
  const names = paths[id].split(' '), answers = options[id] || [], count = names.length
  const all = [...rows,...decoys], marks = {}
  let at = 0, n = 0, t = 0, quiet = 0, hint, closed = false
  const pose = () => draw(n,ctx.still ? 0 : t)
  const now = () => n===at && !closed
  function place() {
    view.root.updateMatrixWorld(true)
    for (const row of all) {
      const mesh = marks[row.name]
      if (!mesh) continue
      const p = row.pin()
      mesh.position.set(...p)
      const mine = answers.includes(row.name) ? at===count : row.when ? names[at]===row.when : names[at]===row.name
      mesh.visible = now() && mine
      if (row.flat) { mesh.rotation.set(-Math.PI/2,0,0); mesh.scale.setScalar(1.75); continue }
      mesh.quaternion.copy(view.root.quaternion).invert().multiply(view.lens.quaternion)
    }
    view.root.updateMatrixWorld(true)
  }
  const local = Object.create(ctx)
  const tell = (name,text,seconds) => { quiet = seconds; ctx.prompt('Hint',null,{ who:name,text }) }
  local.prompt = (verb,fn,info) => {
    hint = info.text
    if (quiet<=0) ctx.prompt(verb,fn,{ who,text:hint })
  }
  local.say = (_,text) => tell(typeof text==='object' ? text[0] : who,typeof text==='object' ? text[1] : text,2)
  local.commit = (key,e,after) => {
    closed = true
    at = count+(options[id] ? 1 : 0)
    const from = n, last = ending?.(e.choice)
    const lines = last?.lines || [], move = last?.move ?? .8
    const result = ctx.commit(key,e,{
      seconds:last?.seconds ?? move,lines,
      run(_,s) {
        n = mix(from,at,ctx.still ? 1 : Math.min(1,s/move))
        place()
        // A film may begin with the last touch still in the hand.
        if (!last?.run || last.run(s,n)===false) pose()
      }
    })
    if (!result?.ok) { closed = false; at = names.length-(options[id] ? 0 : 1) }
    return result
  }
  // The part keeps its hit test, order, checkpoint and glow. Its marks start
  // on a wide spare row, then follow the hands and props they belong to.
  const wide = { root:view.root,work:view.root,lens:view.lens,project:view.project,dispose:view.dispose,
    tick(dt) {
      view.watch(dt)
      t += dt
      const speed = 1/(rows[Math.min(rows.length-1,Math.floor(n))]?.time || .7)
      n = Math.min(at,n+(ctx.still ? 1 : dt*speed))
      if (quiet>0 && (quiet -= dt)<=0) ctx.prompt('Hint',null,{ who,text:hint })
      pose()
    } }
  view.root.updateMatrixWorld(true)
  pose()
  if (opening && !ctx.data.path?.length) quiet = 2.4
  let restoring = true
  const spread = i => [(i-(all.length-1)/2)*1.25,1,0]
  const order = names.concat(answers.length ? answers[0] : [])
  const table = all.map((row,i)=>({
    name:row.name,at:spread(i),line:row.line || '',sound:row.sound,wrong:row.wrong || rows.find(r=>r.name===row.when)?.line || 'Not that.',
    next:order[order.indexOf(row.name)+1] && order.includes(row.name) ? order[order.indexOf(row.name)+1] : undefined,
    make(p) { return marks[row.name] = row.quiet || row.when ? pad(p) : halo(p) },
    move() {
      at = Math.max(at,order.indexOf(row.name)+1)
      if (!restoring && row.say) tell(...row.say,row.say[2] || 2.3)
    }
  }))
  // Start the chain at the first real touch, with the bystanders after it.
  const game = touch(local,wide,id,table)
  restoring = false
  n = at
  if (ctx.data.recap) hint = ctx.data.recap
  if (opening && !ctx.data.path?.length) tell(...opening,2.6)
  else ctx.prompt('Hint',null,{ who,text:hint })
  pose()
  place()
  return {
    hands:true,view,
    get targets() { return game.targets },
    get expected() { return now() ? answers.length && at===count ? answers[0] : game.expected : undefined },
    hitTest:(name,p)=>game.hitTest(name,p),
    tick(dt) { if (closed) return; game.tick(dt); place() },
    tap(hit) {
      if (!now()) return
      // Both answers stay open. The part only knows one next name.
      if (answers.length && at===count && hit.object) {
        const p = view.project(hit.point), choice = answers.find(k=>game.hitTest(k,p))
        if (choice) {
          ctx.sound('tap')
          local.commit(id,{ touched:true,path:[...names,choice],choice,checkpoint:{} })
        }
        return
      }
      game.tap(hit)
    },
    dispose() { closed = true; game.dispose() }
  }
}
