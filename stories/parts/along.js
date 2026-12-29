import { CylinderGeometry, SphereGeometry, TorusGeometry } from 'three'
import { journey } from '../../src/map/roads.js'
import { nearest } from '../../src/city/world.js'
import { distance, free, group, person, shape } from './props.js'

// Measure metres along Go's straight legs. Extra rings on a long road
// repeat the current hint without changing the action's evidence count.
function finds(path,found,left) {
  if (left<=0) return []
  const total = path.reduce((d,p,i)=>i ? d+distance(path[i-1],p) : 0,0)
  const n = Math.max(left,Math.ceil(total/60)-1)
  const marks = []
  let j = 1, start = 0
  for (let i=1; i<=n; i++) {
    const at = total*i/(n+1)
    while (j<path.length-1 && start+distance(path[j-1],path[j])<at) {
      start += distance(path[j-1],path[j])
      j++
    }
    const a = path[j-1], b = path[j] || a, k = (at-start)/(distance(a,b) || 1)
    marks.push({ x:a.x+(b.x-a.x)*k, z:a.z+(b.z-a.z)*k, found:found+Math.floor(i*left/n) })
  }
  return marks
}

function offRoad(p,[a,b]) {
  if (!a || !b) return !a || distance(p,a)>1.55
  const x=b.x-a.x, z=b.z-a.z
  const k=Math.min(1,Math.max(0,((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z || 1)))
  return Math.hypot(p.x-a.x-k*x,p.z-a.z-k*z)>1.55
}

// Walk through the marks or tap one within reach. Ease
// round corners with a full jar and pause to let the water settle.
export function along(ctx, id, { to, guide, company = [], spots = [], carry = false }) {
  const root = group(ctx.scene), hero = ctx.hero, goal = nearest(to)
  const runner = guide && person(root,guide,0,0)
  const stops = company.map(model => ctx.follow(person(root,model,0,0)))
  const jar = carry && group(root)
  let water
  if (jar) {
    jar.name = 'water jar'
    shape(jar,new CylinderGeometry(.26,.16,.48,12),0xbc592c,0,0,0)
    water = shape(jar,new CylinderGeometry(.25,.25,.03,16),0x3cd6ff,0,.247,0)
  }
  const mark = shape(root,new TorusGeometry(.34,.074,8,24),0xffb837,0,0,0)
  mark.material.emissive.setHex(0xc67314)
  // A tap through the hollow centre also counts.
  const centre = shape(mark,new SphereGeometry(.36,10,8),0,0,0,0)
  centre.material.visible = false
  mark.visible = false
  const reachable = () => mark.visible && distance(hero,mark.position)<=8
  const resume = ctx.data.road === id
  let found = resume ? ctx.data.found : 0, spilled = resume && ctx.data.spilled
  let lean = 0, time = 0, last, heading, path = [], marks = [], done = false, pause = 0
  const save = () => ctx.checkpoint({ ...ctx.data, road:id, found, spilled })
  const at = p => ctx.floor(p.x,p.z)
  const label = () => ctx.prompt('Hint', null, { text:spilled ? 'Stop and steady the jar.' :
    spots[found] || (carry ? 'Keep the water level.' : 'Stay with me.') })
  label()
  function tick(dt) {
    if (done) return
    time += dt
    const step = last ? distance(last,hero) : 0
    const moving = step > .01 && step < 4
    if (moving && carry) {
      const a = Math.atan2(hero.x-last.x,hero.z-last.z)
      const turn = a-(heading ?? a)
      lean += Math.atan2(Math.sin(turn),Math.cos(turn))*.28
      heading = a
    }
    last = { x:hero.x, z:hero.z }
    if (jar) {
      lean *= Math.exp(-dt*(moving ? 1.3 : 4))
      jar.position.set(hero.x+.43*Math.cos(hero.yaw), (at(hero) ?? 0)+1.13, hero.z-.43*Math.sin(hero.yaw))
      jar.rotation.y = hero.yaw
      jar.rotation.z = Math.max(-.65,Math.min(.65,lean))
      water.rotation.z = -jar.rotation.z
      if (!spilled && Math.abs(lean) > .58) {
        spilled = true
        save()
        label()
        ctx.sound('water')
      }
      pause = moving ? 0 : pause+dt
      if (spilled && pause>.85) {
        spilled = false
        save()
        label()
      }
      water.visible = !spilled
    }
    while (path.length>1 && distance(hero,path[1])<1) path.shift()
    if (offRoad(hero,path)) {
      path = [last, ...journey(last,goal) || []]
      marks = finds(path,found,spots.length-found)
    }
    if (runner) {
      // Interpolate along the next edges, including the corner cell.
      let pos = last, ahead = goal, left = 2.35
      for (const next of path.slice(1,6)) {
        const d = distance(pos,next)
        if (d>left) {
          const k = left/d
          pos = { x:pos.x+(next.x-pos.x)*k, z:pos.z+(next.z-pos.z)*k }
          ahead = next
          break
        }
        pos = next
        left -= d
      }
      if (at(pos) == null || distance(hero,pos)>4) pos = last
      runner.g.position.set(pos.x,at(pos) ?? 0,pos.z)
      runner.g.rotation.y = Math.atan2(ahead.x-pos.x,ahead.z-pos.z)
      runner.move(ctx.still ? 0 : time,dt,moving)
      runner.limbs[2].rotation.x = -1.5
    }
    mark.visible = !!marks.length
    if (mark.visible) {
      const target = marks[0]
      if (distance(hero,goal)<1.35 && distance(hero,target)>2) Object.assign(target,goal)
      mark.name = spots[found]
      mark.position.set(target.x,(at(target) ?? 0)+1,target.z)
      mark.rotation.y = hero.yaw
      if (distance(hero,target)<1.25 && moving) collect()
    }
    if (!spilled && found === spots.length && distance(hero,goal)<1.35) {
      done = true
      if (!ctx.commit(id,{ found, carried:carry, checkpoint:{} })?.ok) done = false
    }
  }
  function collect() {
    const before = found
    found = marks[0].found
    if (found!==before && !save()) { found=before; return }
    marks.shift()
    mark.visible = false
    ctx.sound('coin')
    label()
  }
  return {
    tick, hands:true, road:true,
    get find() { return reachable() ? mark : null },
    tap(hit) {
      if (reachable() && (hit.object===mark || hit.object===centre)) collect()
      else return false
    },
    dispose() { done = true; for (const stop of stops) stop?.(); free(root) }
  }
}
