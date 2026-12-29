import { Vector3 } from 'three'
import { questSend, safeSpot, shapesOf } from '../../src/arena/arena.js'
import { inShape } from '../../src/arena/foes.js'
import { applyGoods } from '../store.js'
import { bout, careful, definition, radius } from './bout.js'
import { paving } from './paving.js'
import { project } from './props.js'
export { simulate } from './bout.js'

export function fight(ctx, spec) {
  const def = definition(spec)
  let active
  const old = ctx.data.bout === def.title ? ctx.data : {}
  let losses = old.losses || 0
  function mount(local, { create, onEnd }) {
    const game = bout(settings => create({ ...settings, steady:losses>=2 }))
    const { me, q } = game
    const view = paving(local,game,spec.props,spec.portraitMargin)
    const bag = structuredClone(local.s), effects = []
    const eat = local.eat()
    let bank = 0, disposed = false, hint, line, until = 0, phase = q.phase
    const save = () => local.checkpoint({ ...ctx.data, bout:def.title, phase:q.phase, losses })
    const hungry = () => q.you.hp<q.you.max && q.t-q.you.eatAt>=1800 && applyGoods({...bag},[eat])
    function tell() {
      const t = shapesOf(q)[0]
      const text = t ? spec.lines?.[t.key] || 'Step off the red.' :
        game.guard ? 'Dodge before you strike.' :
        // (only once it matters: at a scratch the line about the fight is worth more)
        q.t<until ? line : q.you.hp<q.you.max*.67 && hungry() ? 'Tap Lucius to eat.' :
        q.you.fight<0 ? 'Tap your opponent.' : 'Watch their hands.'
      if (text !== hint) local.prompt('Hint',null,{ who:def.title, text })
      hint = text
    }
    function tick(dt) {
      if (disposed) return
      bank += dt*1000
      while (bank>=20) {
        bank -= 20
        for (const e of game.tick()) {
          view.event(e)
          if (e.type === 'phase' && q.phase>phase) {
            phase = q.phase
            losses = 0
            save()
            line = e.say
            until = q.t+1550
          }
        }
        if (q.status !== 'play') {
          if (q.status === 'lost') { losses++; save() }
          return onEnd(q.status,{ effects, checkpoint:{} })
        }
      }
      view.render(dt)
      tell()
    }
    function tap({point,object}) {
      if (disposed || !point) return
      // A story may film the ring through a lens of its own: measure the touch in the picture he sees.
      const lens = spec.lens?.() || view.lens
      const p = project(lens,point)
      const near = (f,y=1.14) => {
        const a = project(lens,view.root.localToWorld(new Vector3(f.x,y,f.z)))
        return Math.hypot(p.x-a.x,p.y-a.y)
      }
      const live = q.foes.filter(f => f.hp>0).sort((a,b)=>near(a)-near(b))
      const warning = shapesOf(q).length
      if (!warning && hungry() && near(me)<=32 && near(me)<near(live[0])) {
        if (applyGoods(bag,[eat])) {
          effects.push(eat)
          questSend(q,{t:'eat',h:bag.meal})
          local.sound('tap')
        }
        return
      }
      let owner = object
      while (owner && owner.parent !== view.root) owner = owner.parent
      const f = live.find(f=>f.name===owner?.name)
      // Someone standing in front of the way out must not swallow the step that saves him.
      // The picture frames the way out as it was when the red began; he may since have moved.
      if (warning && shapesOf(q).some(t=>inShape(t,me.x,me.z))) {
        const [out] = [spec.escape?.() || view.escape,safeSpot(q,me,{react:0})]
          .filter(o=>o && !shapesOf(q).some(t=>inShape(t,o.x,o.z)) && near(o,0)<=30).sort((a,b)=>near(a,0)-near(b,0))
        if (out && near(out,0)<=near(live[0])) return game.walk(out)
      }
      if (near(live[0])<=22 || f && !warning) return game.attack(f || live[0])
      // Project back through clothing or paint onto the local paving.
      const eye = view.root.worldToLocal(lens.position.clone())
      const hit = view.root.worldToLocal(point.clone())
      if (eye.y<=hit.y) return
      const dest = eye.clone().lerp(hit,eye.y/(eye.y-hit.y))
      dest.y = 0
      dest.clampLength(0,radius-.01)
      game.walk(dest)
    }
    tell()
    active = { game, view }
    return { q,tick,tap,dispose() {
      disposed = true
      active = null
      view.dispose()
    } }
  }
  ctx.fight(def,{ mount, phase:old.phase || 0, commit:true, onEnd() {} })
  return {
    get game() { return active?.game },
    get targets() {
      if (!active) return {}
      const { game,view } = active
      return { Lucius:view.target(game.me), ...Object.fromEntries(game.q.foes.filter(f=>f.hp).map(f=>[f.name,view.target(f)])) }
    },
    get decision() {
      const cmd = active && careful(active.game)
      if (cmd?.walk) return { kind:'walk', ...active.view.target(cmd.walk,0) }
      if (cmd?.attack) return { kind:'attack', ...active.view.target(cmd.attack) }
      return { kind:'wait' }
    },
    // The host owns the active ring, including Leave and Retry.
    dispose() {}
  }
}
