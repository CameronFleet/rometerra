import { PerspectiveCamera, SphereGeometry } from 'three'
import { dropTele,paintTele,teleProgress } from '../../src/arena/boss.js'
import { inShape } from '../../src/arena/foes.js'
import { free,group,hold,person,project,shape,V,viewport } from '../parts/props.js'
import { thunder,tonsor } from './beasts.js'
import { careful,create,FRONT,GATE,lines,R } from './bull.js'
import { celsa,reach,sura,yard } from './cast.js'

const { sin,cos,atan2,hypot,min,max,PI } = Math
const title = 'Old Thunder'
// The people and the horse on the safe side of the rails.
export function beyond(root) {
  const g = group(root)
  const lady = celsa(g,3.6,-6.1), man = sura(g,-3.9,-6), horse = tonsor(g)
  lady.g.rotation.y = -.5
  man.g.rotation.y = .6
  horse.g.position.set(5,0,-6.7)
  horse.g.rotation.y = -.75
  reach(lady,.9,0)
  return { g,lady,man,horse,tick(t,dt) {
    horse.pose({ ears:1,neck:.35,dt })
    lady.head.rotation.y = .15*sin(t)
    man.limbs[0].rotation.x = -.5-.2*max(0,sin(t*1.3))
  } }
}

export function pen(ctx,place) {
  let live
  const start = ctx.data.pen || 0
  let losses = ctx.data.losses || 0
  function mount(local,{ phase = 0,onEnd }) {
    const q = create({ phase,seed:losses+1,easy:losses>=2 }), { me,b } = q
    const root = group(local.scene,place.x,(local.floor(place.x,place.z) ?? 0)+.14,place.z)
    root.rotation.y = place.yaw || 0
    const stop = local.clearing(place,8.5) || undefined
    const lens = new PerspectiveCamera(49,1,.1,470)
    const field = yard(root,{ radius:R,width:GATE }), folk = beyond(root)
    const hero = person(root,'hero',me.x,me.z), bull = thunder(root)
    const dust = Array.from({length:14},()=>{ const m = shape(root,new SphereGeometry(.16,6,5),0xe6c48e,0,-1,0); m.life = 9; return m })
    let tele, t = 0, hint, note = '', until = 0, turn = 0, look, framed, escape, closed = false
    const save = () => local.checkpoint({ ...ctx.data,pen:q.phase,losses })
    const say = (text,seconds) => { note = text; until = q.t+seconds }
    function tell() {
      const text = q.red ? lines[q.red.key] : q.offer ? 'Show him your open hands. Tap him.' :
        q.t<until ? note : q.open ? 'Gate’s open. Stand in line with it.' :
        q.hands<=2 ? 'You’re short of breath. Watch his feet.' : 'Empty hands. Tap the sand to step.'
      if (text!==hint) local.prompt('Hint',null,{ who:q.red || q.offer ? 'Lucius' : 'Celsa',text })
      hint = text
    }
    function puff(x,z,n) {
      for (const m of dust) if (m.life>.8 && n-->0) { m.life = 0; m.position.set(x+(n%3-1)*.35,.2,z+(n%2-.5)*.5) }
    }
    function news(e) {
      if (e.type==='warn') { local.sound('tap'); if (e.move!=='sweep') puff(b.x+sin(b.yaw)*.8,b.z+cos(b.yaw)*.8,4) }
      if (e.type==='dodged') { local.sound('miss'); say('He’s past you.',1.4) }
      if (e.type==='scramble') { local.sound('hit'); say('Up again. Leave him the room.',2.2) }
      if (e.type==='shown') { local.sound('coin'); say('He likes the noise.',1.6) }
      if (e.type==='phase') { losses = 0; save(); say(e.phase===1 ? 'Tonsor’s out of his way. Mind the hind feet.' : 'I’m opening the gate. Give him a line.',3) }
      if (e.type==='gate') { local.sound('door'); say('Gate’s open. Stand in line with it.',2) }
    }
    function camera(dt) {
      const [w,h] = viewport(), warn = !!q.red
      // Behind his shoulder. It stops turning while the ground is red, so that a thumb can aim.
      // A little to one side of him, or his head would hide the horns.
      const bearing = local.still ? 0 : atan2(me.x-b.x,me.z-b.z)+.42
      const d = atan2(sin(bearing-turn),cos(bearing-turn))
      if (!look) turn = bearing
      else if (warn ? q.t-q.red.start<.5 : b.mode!=='act') turn += d*(1-Math.exp(-(warn ? 9 : b.mode==='rest' ? 5 : 2.6)*dt))
      const u = V(sin(turn),0,cos(turn)), side = V(cos(turn),0,-sin(turn)), tall = h>w
      // Lucius, the bull's near end, and the ground he needs next: the way
      // out of the red, or the place in front of the open gate.
      if (q.red!==framed) { framed = q.red; escape = q.red && q.inside() ? q.spot() : null }
      const D = max(.01,hypot(b.x-me.x,b.z-me.z)), n = min(1,2.9/D)
      const need = [me,{ x:me.x+(b.x-me.x)*n,z:me.z+(b.z-me.z)*n },...(escape ? [escape] : q.open && !warn && b.mode!=='act' ? [FRONT] : [])]
      const span1 = v => { const l = need.map(p=>p.x*v.x+p.z*v.z), x = min(...l), y = max(...l); return [(x+y)/2,y-x] }
      const [cs,ws] = span1(side), [cu,wu] = span1(u)
      const now = local.still ? { x:0,z:-.3,back:tall ? 13 : 9.5,up:tall ? 9 : 7.5,across:11.6 } :
        { x:side.x*cs+u.x*cu,z:side.z*cs+u.z*cu,back:warn ? 5.4 : 4.6,up:warn ? 5.6 : 3.4,across:max(warn ? 5.2 : 4.2,ws+2.1,(wu+2.6)*.75) }
      const k = look ? 1-Math.exp(-(warn ? 8 : 3.5)*dt) : 1
      look ??= { ...now }
      for (const i in now) look[i] += (now[i]-look[i])*k
      const eye = V(look.x,0,look.z).addScaledVector(u,look.back).setY(look.up), aim = V(look.x,warn ? .5 : 1,look.z)
      const span = max(look.across*h/w,warn ? 6.4 : 4.6,look.across*(tall ? 0 : .95))
      hold(local,lens,root.localToWorld(eye),root.localToWorld(aim),min(88,360/PI*Math.atan(span/(2*eye.distanceTo(aim)))))
    }
    let last = { x:b.x,z:b.z }, went = 0
    function draw(dt) {
      t += dt
      field.swing(q.gate)
      folk.tick(local.still ? 0 : t,dt)
      const age = q.t-b.since, warn = b.mode==='warn' ? b.move : ''
      const speed = dt ? hypot(b.x-last.x,b.z-last.z)/dt : 0
      went += (speed-went)*min(1,dt*12)
      last = { x:b.x,z:b.z }
      bull.g.position.set(b.x,0,b.z)
      bull.g.rotation.y = b.yaw
      const swing = b.mode==='act' && b.move==='sweep' ? sin(min(1,age/.6)*PI*2) : 0
      bull.pose({ dt,speed:went,dip:warn==='sweep' ? 1 : warn==='charge' ? .75 : b.mode==='act' && b.move!=='kick' ? .6 : 0,
        bend:warn==='sweep' ? -.9 : swing ? swing*1.4 : warn==='wheel' ? (b.way || 1)*1.2 : b.bend || 0,
        paw:warn==='charge' ? (age*.9)%1 || .01 : 0,bunch:warn==='kick' ? 1 : warn==='wheel' ? .5 : 0,flat:warn==='kick' ? 1 : 0,
        kick:b.mode==='act' && b.move==='kick' ? max(0,sin(min(1,age/.55)*PI)) : 0,puff:b.mode==='rest' ? 1 : warn ? .6 : 0 })
      hero.g.position.set(me.x,0,me.z)
      hero.g.rotation.y = me.yaw
      hero.move(local.still ? 0 : t,dt || .016,me.v>0)
      // Both hands open, always. The feint: he rocks forward and comes back.
      const feint = me.show>0 ? sin((1-me.show/.8)*PI) : 0
      for (const i of [0,2]) { hero.limbs[i].rotation.set(-.62-.95*feint,0,(i ? -1 : 1)*(.75-.3*feint)); hero.joints[i].rotation.x = -.35 }
      hero.body.rotation.x = .3*feint-(me.roll>0 ? .5*me.roll : 0)
      hero.g.position.y = me.roll>0 ? .18*sin(me.roll/.7*PI) : 0
      if (tele && q.red!==tele.red) { dropTele(tele.mesh); tele = null }
      if (q.red && !tele) tele = { red:q.red,mesh:paintTele(root,q.red,{ x:0,z:0 }) }
      if (tele) teleProgress(tele.mesh,q.red,min(1,(q.t-q.red.start)*1000/q.red.ms))
      if (b.mode==='act' && went>4 && !local.still) puff(b.x-sin(b.yaw)*1.2,b.z-cos(b.yaw)*1.2,1)
      for (const m of dust) { m.life += dt; m.visible = m.life<.8; m.scale.setScalar(1+3*m.life); m.position.y = .2+.7*m.life }
      camera(dt)
    }
    function tick(dt) {
      if (closed) return
      q.tick(dt)
      for (const e of q.news.splice(0)) news(e)
      draw(dt)
      if (q.status!=='play') {
        closed = true
        if (q.status==='lost') { losses++; save() }
        return onEnd(q.status,{ checkpoint:{} })
      }
      tell()
    }
    const put = (o,y) => project(lens,root.localToWorld(V(o.x,y,o.z)))
    function tap({ point }) {
      if (closed || !point) return
      const p = project(lens,point), eye = root.worldToLocal(lens.position.clone()), at = root.worldToLocal(point.clone())
      const gap = o => hypot(o.x-p.x,o.y-p.y)
      const dest = eye.clone().lerp(at,eye.y/max(.01,eye.y-at.y))
      // The way out comes before anybody who stands in the picture in front of it.
      if (q.red && q.inside()) for (const out of [escape,q.spot()]) if (out && !inShape(q.red,out.x,out.z) && gap(put(out,0))<=34) return q.walk(out)
      if (q.open && !q.red && gap(put(FRONT,0))<=40) return q.walk(FRONT)
      // His head, his shoulders, his flank: all of him is him.
      const near = min(...[-1.1,0,1.1,1.9].map(k=>gap(put({ x:b.x+sin(b.yaw)*k,z:b.z+cos(b.yaw)*k },1.25))))
      if (!q.red && near<=(b.mode==='rest' ? 44 : 30)) return q.show()
      if (eye.y>at.y) q.walk(dest)
    }
    live = { q,put,get out() { return escape },draw,root,lens,bull,hero }
    draw(0)
    tell()
    return { q,tick,tap,dispose() {
      closed = true
      live = null
      if (tele) dropTele(tele.mesh)
      stop?.()
      local.camera.release()
      free(root)
    } }
  }
  const def = { title,foes:[{ name:title }] }
  ctx.fight(def,{ mount,phase:start,commit:true,leaves:true,onEnd() {} })
  const chest = () => live && live.put({ x:live.q.b.x,z:live.q.b.z },1.35)
  return {
    get game() { return live },
    get targets() { return live ? { Lucius:live.put(live.q.me,1.1),[title]:chest() } : {} },
    get decision() {
      const c = live && careful(live.q)
      if (c) {
        const p = c.walk ? live.put(live.q.red && live.out || c.walk,0) : chest(), [w,h] = viewport()
        // The lens may still be coming round to him.
        if (p.x>12 && p.x<w-12 && p.y>84 && p.y<h-12) return { kind:c.walk ? 'walk' : 'attack',...p }
      }
      return { kind:'wait' }
    },
    dispose() {}
  }
}
