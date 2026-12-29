import { fighter } from '../../../src/arena/brawl.js'
import { vowModifiers } from '../../../src/quests/vows.js'
import { encounter } from './round.js'
import { draw } from './draw.js'
import { gang } from './gang.js'
import { minders } from './minders.js'
import { call } from '../safe.js'
import { free, group, pick, thumbTargets } from '../kit.js'

export function bout(ctx,root,lens,id,finish) {
  const save=ctx.data.job===id ? ctx.data : {}
  let phase=save.phase||0, losses=save.losses||0, fight, model, set, hint, over=0, disposed=false
  const record=()=>ctx.checkpoint({ job:id,phase,losses })
  function reset() {
    model?.dispose()
    if (set) free(set)
    set=group(root)
    const hero=fighter(ctx.s)
    // The dockers lend a beginner serviceable wraps for this bout only.
    hero.hit=Math.max(hero.hit,9)
    hero.defence=Math.max(hero.defence,26)
    hero.max=Math.max(hero.max,34)
    fight=encounter(id,{ hero,phase,losses,random:ctx.random,
      open:(x,z)=>Math.hypot(x,z)<=5.35 && (!ctx.floor ||
        ctx.floor(root.position.x+x,root.position.z+z)!=null),
      scale:n=>n*vowModifiers(ctx.s).damage.close,
      onPhase(next) { phase=next; losses=0; record() },
      onEnd(status) {
        if (status==='lost') { losses++; record() }
      }
    })
    model=draw(set,fight,ctx.s.kit)
    if (id==='gang') {
      // A hook belongs to its wielder. While dodging, every tap still
      // means the paving below the rope.
      const thumb=thumbTargets(ctx,set,()=>!fight.f.tele)
      for (const {hook} of model.men) if (hook)
        for (const part of hook.children) thumb(hook,part)
    }
    over=0
    hint=null
  }
  reset()
  function tick(dt) {
    if (disposed) return
    if (fight.ended) {
      over+=dt
      if (over>1.05) call(finish,fight.q.status,{phase,dodged:fight.dodged,losses})
      return
    }
    while (dt>0 && !fight.ended) {
      const d=Math.min(dt,0.04)
      const events=fight.tick(d*1000)
      dt-=d
      model.events(events)
      for (const e of events) {
        if (e.type==='tele') ctx.sound('snap')
        if (e.type==='fx' && e.dmg) ctx.sound('hit')
      }
    }
    if (fight.q.status==='won') {
      model.render(lens,ctx.still)
      call(finish,'won',{phase,dodged:fight.dodged,losses})
      return
    }
    model.render(lens,ctx.still)
    if (hint!==fight.hint) {
      hint=fight.hint
      ctx.prompt('Hint',null,{who:'Lucius',text:hint||fight.q.def.title})
    }
  }
  function tap(hit) {
    if (disposed) return false
    if (!fight.f.tele && pick(hit.object)==='foe') fight.attack()
    else if (hit.point) {
      const p=set.worldToLocal(hit.point.clone())
      if (fight.f.tele?.float && Math.hypot(p.x-fight.f.tele.float.x,p.z-fight.f.tele.float.z)<0.55)
        fight.walk(fight.f.tele.float)
      else {
        // A tap through a cloak or warning edge still means the paving
        // under the finger. Use the ray's intersection with the ground.
        const eye=set.worldToLocal(lens.camera.position.clone())
        if (p.y<eye.y) fight.walk(eye.clone().lerp(p,eye.y/(eye.y-p.y)))
      }
    }
    return true
  }
  return { get fight() { return fight }, get model() { return model },tick,tap,
    dispose() { if (disposed) return; disposed=true; fight.leave(); model.dispose(); free(set) } }
}

// A host with custom rings owns input, health, exit and the clock.
// Build the same arena in its group and expose q for the city's HUD.
export function openRing(outer,id,at,data,view,ready,onEnd) {
  return outer.fight(id==='gang'?gang:minders,{
    phase:data.job===id ? data.phase||0 : 0,onEnd,
    mount(ctx,options) {
      ctx.data=data
      const root=group(ctx.scene,at.x,ctx.floor(at.x,at.z)??0,at.z)
      let done=false,disposed=false,closing=false
      function release(){
        if (disposed) return
        disposed=true
        ring.dispose()
        view.release()
        free(root)
      }
      const ring=bout(ctx,root,view,id,(status,details)=>{
        if (done || disposed) return
        done=true
        // The host removes its ring on this call. Keep just the actors
        // and their camera under the visit for the saved surrender.
        if (status==='won') {
          closing=true
          outer.scene.add(root)
          details.victory={
            seconds:0.72,dispose:release,
            lines:[{at:0,who:id==='gang'?'Dockhand':'Minder',text:id==='gang'?'Let go!':'Enough!'}],
            run(_,t){ ring.model.render(view,ctx.still,t*1000) }
          }
        }
        options.onEnd(status,details)
      })
      ready(ring)
      return {
        get q(){return ring.fight.q},
        tick(dt){if (!done && !disposed) ring.tick(dt)},
        tap(hit){return !done && !disposed && ring.tap(hit)},
        leave(){done=true;ring.fight.leave()},
        dispose(){if (!closing) release()}
      }
    }
  })
}
