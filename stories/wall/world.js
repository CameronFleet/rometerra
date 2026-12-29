import { without } from '../../src/landmarks/great.js'
import { effect } from './effect.js'
import * as T from 'three'
import { actions, places, arena, southEdge } from './story.js'
import { progress, options, billFor } from './rules.js'
import { group, clamp, gold, level, framing, gladiator, release } from './props.js'
import { workshop } from './work.js'
import { gate } from './scenes/gate.js'
import { freshPaint } from './scenes/fresh.js'
import { sand } from './fights/sand.js'
import { words, reply, hints } from './dialogue.js'

// The rack and the partners share one cleared yard. Only a direct
// handover on this city root can skip the street's initial fade.
const clearedYards=new WeakSet()
const has = (tr,key) => tr.includes(key)
export function mount(ctx) {
  const q = ctx.s.quests['st-wall']
  const step = actions.find(a=>a.at===(ctx.data.at ?? q.at))
  const { id, goal } = step, flags = q.flags || {}
  const place = places[goal.place]
  const root = group(ctx.scene)
  const school=place===places.school
  const sandFloor=place===places.sand
  const limit=school ? 8.4 : sandFloor ? 17 : place===places.gate ? 5.6 : Infinity
  const { frame, camera } = framing(ctx,root,limit)
  const spots = new Map()
  const trace = [...progress(ctx.data,id)]
  const prior = ctx.data.step === id ? ctx.data : {}
  let rusticus = !!(prior.rusticus || flags.rusticus), bis = !!(prior.bis || flags.bis)
  let companion,stopFollowing,clear,paused
  let work, movie, match, live = true, active = false, clock = 0, last = -1, done
  const speech = [...(words[id] || [])]
  if (id==='wall' && flags.wall) speech[0]=flags.wall==='both'
    ? 'Pontia|Both names, then. Turn the bill over for me.' : 'Pontia|Ferox, then. Pass the bill up to me.'
  if (id==='practice' && rusticus && bis) speech[0]='Bucco|That’s both of them. Your cloak’s on the peg.'
  if (ctx.data.recap) speech.unshift('Pontia|'+ctx.data.recap)
  if (id==='shield' && ctx.has('rivets')) speech[0]='Bucco|Pick an end to rivet or borrow my shield.'
  else if (id==='shield') speech.unshift('Bucco|Take two scraps and clay to the Velabrum forge.')
  if (id==='ladder') speech.unshift('Bucco|Twenty denarii each. And your February rent’s paid.')
  if (id === 'fees') speech.push('Segomar|'+reply[flags.bout])
  if (id === 'return') speech.push('Spectator|'+billFor(flags.wall)[1],trace.length ? 'Segomar|I’ll hold this end for you.' : 'Segomar|Fancy another? Or are you here for the bill?')
  let line = 0
  function speak(who,text) {
    if (!live) return
    ctx.prompt('Continue',speech[line] ? advance : null,{who,text,kind:'speech'})
  }
  function advance() {
    if (speech[line]) line++
    repeat()
  }
  function repeat() {
    if (speech[line]) speak(...speech[line].split('|'))
    else {
      const text=id==='pledge' && trace.length ? 'Clasp the umpire’s arm.' :
        id==='ladder' && trace.length ? 'Grip the high rail.' :
        id==='practice' && (rusticus && bis || trace.length) ? 'Take your cloak.' :
        id==='wall' && flags.wall ? (flags.wall==='both' ? 'Turn the bill over.' : 'Lift the bill.') : goal.text
      ctx.prompt('Hint',null,{who:'Lucius',text})
    }
  }
  const config = {root,id,flags,frame,spot,still:ctx.still}
  function spot(key,parent,x,y,z) {
    const anchor = group(parent,x,y,z)
    anchor.userData.grip=true
    const glow = new T.Mesh(new T.TorusGeometry(1,0.083,5,28),
      new T.MeshBasicMaterial({ color:gold,transparent:true,opacity:0.96,depthTest:false,depthWrite:false }))
    // A dark keyline keeps the gold visible on parchment and bronze.
    const edge = new T.Mesh(new T.TorusGeometry(1,0.14,6,28),
      new T.MeshBasicMaterial({color:0x44251a,transparent:true,opacity:0.82,depthTest:false,depthWrite:false}))
    edge.renderOrder=89
    glow.add(edge)
    glow.renderOrder = 90
    glow.name = 'light-'+key
    // A ring of light has a hole. Give its centre the same touch area
    // as the visible rim, even on a paper edge or between fingers.
    const pad = new T.Mesh(new T.CircleGeometry(1.23,24),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}))
    for (const m of [glow,edge,pad]) level(m.material)
    glow.add(pad)
    anchor.add(glow)
    spots.set(key,{ anchor,glow })
  }
  function allowed() {
    if (match || done || movie || speech[line]) return []
    const next = options(id,trace)
    if (id === 'return' && !trace.length) next.push('rematch')
    if (id === 'practice' && !trace.length) {
      if (!rusticus) next.push('rusticus')
      if (!bis) next.push('bis')
    }
    if (id === 'wall' && flags.wall && trace.length===1) return [flags.wall==='both' ? 'reverse':'lift']
    return next
  }
  function light() {
    const valid = allowed()
    root.updateMatrixWorld(true)
    for (const [key,{anchor,glow}] of spots) {
      glow.visible = valid.includes(key)
      if (!glow.visible) continue
      const loc = anchor.getWorldPosition(new T.Vector3())
      const distance = -loc.applyMatrix4(camera.matrixWorldInverse).z
      const scale = anchor.getWorldScale(new T.Vector3())
      const r = 2*Math.tan(camera.fov*Math.PI/360)*distance*23/(globalThis.innerHeight || 844)
      glow.scale.set(r/scale.x,r/scale.y,r/scale.z)
      glow.quaternion.copy(anchor.getWorldQuaternion(new T.Quaternion()).invert()).multiply(camera.quaternion)
      glow.material.opacity = ctx.still ? 1 : 0.81+0.19*Math.cos(clock*4)
    }
  }
  function save(extra={}) {
    effect(ctx.checkpoint,{step:id, trace:[...trace], rusticus,bis,...extra})
  }
  function commit(choice) {
    if (!live) return
    const evidence={trace:[...trace],choice,checkpoint:choice ? {result:choice} : {}}
    if (id==='shield' && choice==='rivets') evidence.effects=[ctx.take('rivets')]
    done=true
    let after
    if (id==='fresh') {
      work.g.visible=false
      after=movie=freshPaint({...config,side:choice})
    } else if (id==='kit') {
      after={seconds:2,lines:[{at:0,who:'Lucius',text:choice==='blade' ? 'I’ll keep him at a distance.' : 'I’ll get inside his reach.'}],
        run(_,t){
          work.draw(trace,clock+t,ctx.still ? 1 : clamp(t/0.65),t)
          light()
        }}
    } else if (['return','sign','pledge'].includes(id)) {
      const end=id==='return'
      after={seconds:end ? 5 : 1.25,
        lines:[{at:0,who:end ? 'Spectator':'Lucius',text:end ? billFor(flags.wall)[1] :
          id==='sign' ? 'That’s my name.' : 'Either hand. Both blades down.'}],
        run(_,t){
          work.draw(trace,clock+t,clamp(t/0.62),t)
          light()
        }}
    }
    const result = effect(ctx.act,id,evidence,after)
    if (!result?.ok && live) {
      done = null
      if (['lesson','bout'].includes(id) || movie || prior.judged) {
        done={retry:choice}
        speak('Pontia','Tap again when you’re ready.')
        return
      }
      trace.pop()
      if (id==='shield') {
        trace.length = 0
        save()
        speak('Bucco','Bring rivets or borrow my shield.')
      } else speak('Pontia','Try that again.')
    }
  }
  function play() {
    movie = gate(config)
    let ended=false
    function onEnd() {
      if (!live || ended) return
      ended=true
      trace.push('film')
      commit()
    }
    ctx.play(movie,{onEnd})
  }
  function fight(event) {
    const required = event==='lesson' || event==='bout'
    if (work) work.g.visible=false
    const phase = required ? prior.phase || 0 : event==='rematch' ? prior.rematch || 0 : 0
    const name = event==='bis' ? 'Bis' : event==='rusticus' ? 'Rusticus' : 'Segomar'
    ctx.fight({title:name},{
      phase, retry:false,
      mount(local,{onEnd}) {
        local.scene.position.copy(root.position)
        local.scene.quaternion.copy(root.quaternion)
        const cue = hint => local.prompt('Hint',null,{who:'Umpire',text:hint || 'Tap Lucius to stop.'})
        match = sand({scene:local.scene,camera,frame,still:local.still,sound:local.sound,cue,
          finish:result=>onEnd(result==='draw' ? 'lost' : result,{result})
        },{event:event==='rematch' ? 'bout' : event, kit:flags.kit, riveted:flags.shield==='rivets',phase,
          onPhase:n=>{
            if (required) { prior.phase=n; save({phase:n}) }
            if (event==='rematch') { prior.rematch=n; save({rematch:n}) }
          },
          // The ring remains on screen while the umpire separates them.
          // Write the result now, even if the player leaves mid-gesture.
          onEnd:status=>{
            if (status==='left') return
            if (required) return save({judged:status})
            if (event==='rematch') prior.rematch=0
            if (event==='rusticus') rusticus=true
            if (event==='bis') bis=true
            save()
          }
        })
        if (!required) match.fight.attack()
        if (speech[line]) repeat()
        const view = match
        return {
          q:view.fight.q,
          tick(dt){ if (!speech[line]) view.tick(dt) },
          tap(hit){
            if (speech[line] && !view.isSelf(hit)) {
              advance()
              if (!speech[line]) cue(view.fight.hint())
            } else {
              line=speech.length
              view.tap(hit)
            }
          },
          leave:view.fight.leave, dispose:view.dispose
        }
      },
      onEnd(status,{result}) {
        const outcome = result || match?.fight.result
        match=null
        if (!live) return
        if (required && outcome && outcome!=='left') {
          trace.push('opponent')
          return commit(outcome)
        }
        if (status==='left' && required) {
          paused=true
          work ??= workshop(config)
        }
        if (work) work.g.visible=true
        // The host releases the ring lens before this callback. Restore
        // the yard and its targets in this frame, before publishing Hint.
        if (id==='practice') tick(0)
        repeat()
      }
    })
  }
  // The street fades the hall keepers at 12 per second. A held shot
  // freezes that clock. Reserve the whole orbit on approach, then give
  // the street time to finish clearing before the first held frame.
  let placed=false, settling=0
  function position() {
    placed=true
    root.position.set(place.x,ctx.floor(place.x,place.z) ?? 0,place.z)
    if (!ctx.rehearsal) {
      const ring = school || sandFloor
      const side = ctx.hero.x < place.x ? 1 : -1
      const offset = id==='bout' ? 6 : 2.35
      let pos = {x:place.x+side*offset,z:place.z}
      if (school) {
        pos={x:place.x,z:place.z-5}
      } else if (arena && place===places.passage) {
        // Follow the axis of the real south passage, across its full width.
        pos=without(arena,0,29)
        root.rotation.y=arena.yaw
      } else if (arena && place===places.gate) {
        // The south paving ends in a row of stone posts. Share the fee
        // and signal from the street side, paint against the facade.
        const facade=['ladder','wall','fresh','sign'].includes(id)
        pos=without(arena,8,southEdge+(facade ? 0.65 : 9.6))
        root.rotation.y=arena.yaw
      }
      const y = ctx.floor(pos.x,pos.z)
      if (y!=null) root.position.set(pos.x,y+0.035,pos.z)
      // Include the entire viewing wedge, even the near corners beside
      // the lens. An orbiting ring needs that clearance in every direction.
      const reach=place===places.gate ? 6 : place===places.passage ? 16 : 8
      const centre=root.localToWorld(new T.Vector3(0,0,ring ? 0 : reach/2))
      // Include the fighter's full stride to the rim plus the lens boom.
      clear=ctx.clearing(centre,school ? 22 : sandFloor ? 32 : reach/2+5)
      if (ring) settling=0.1
    }
  }
  function start() {
    if (active) return
    active=true
    if (id==='reveal') return play()
    if (id==='lesson' || id==='bout') {
      if (prior.judged) {
        trace.push('opponent')
        return commit(prior.judged)
      }
      return fight(id)
    } else work = workshop(config)
    if (id==='practice' || id==='palm') work.draw(trace,clock,1,0)
    repeat()
  }
  function choice() {
    if (id==='shield') return has(trace,'peg') ? 'loan':'rivets'
    if (id==='kit') return has(trace,'hilt') ? 'blade':'shield'
    if (id==='practice') return rusticus ? bis ? 'both':'rusticus' : bis ? 'bis':'none'
    if (id==='fresh') return has(trace,'leftRail') ? 'left':'right'
    if (id==='wall') return has(trace,'reverse') ? 'both':'ferox'
  }
  function tick(dt) {
    if (!live || globalThis.document?.hidden) return
    const distance=Math.hypot(ctx.hero.x-place.x,ctx.hero.z-place.z)
    const near=distance<=3
    if (!placed && (near || (school || sandFloor) && distance<=12)) position()
    if (settling>0) {
      settling-=dt
      return
    }
    root.visible=near
    if (!near) {
      if (id==='fees' && !companion && !ctx.rehearsal) {
        companion = gladiator(ctx.scene,'gaul',true)
        companion.g.name='Segomar walking out'
        companion.weapon.visible=companion.buckler.visible=false
        stopFollowing=ctx.follow(companion,{gap:1.55})
      }
      ctx.camera.release()
      return
    }
    if (companion) {
      stopFollowing()
      release(companion.g,companion)
      companion=null
    }
    start()
    if (!live || movie || match || done) return
    clock+=dt
    const age = clock-last
    work.draw(trace,clock,ctx.still ? 1 : clamp(age/0.5),age)
    light()
  }
  function tap(hit) {
    if (!live || !active) return true
    if (done && typeof done==='object') {
      commit(done.retry)
      return true
    }
    if (movie || done || match) return true
    if (speech[line]) {
      advance()
      return true
    }
    // Only the illuminated item's real projected grip is live. Work stays
    // under the thumb even when a thin strap is seen nearly edge-on.
    const a = (hit.dragFrom || hit.point)?.clone().project(camera)
    let key, best = 32
    for (const k of allowed()) {
      const target = spots.get(k)
      if (!target) continue
      if (id==='kit' && (hit.dragObject || hit.object)===target.anchor.parent) {
        key=k
        break
      }
      const ndc = target.anchor.getWorldPosition(new T.Vector3()).project(camera)
      if (!a || ndc.z< -1 || ndc.z>1) continue
      const distance = Math.hypot((a.x-ndc.x)*camera.aspect,a.y-ndc.y)*(globalThis.innerHeight || 844)/2
      if (distance<best) {
        best=distance
        key=k
      }
    }
    if (!key) {
      speak('Lucius',hints[id] || goal.text)
      return true
    }
    if (key==='opponent' && paused) {
      paused=false
      fight(id)
      return true
    }
    if (key==='rusticus' || key==='bis' || key==='rematch') {
      fight(key)
      return true
    }
    if (clock-last<0.39) return true
    if (key==='mould' && !ctx.has('rivets')) {
      speak('Bucco','Cast rivets in the Velabrum or borrow mine.')
      return true
    }
    trace.push(key)
    // One pull can cover both ends of a strap, rim, rail or sheet.
    // A brush stroke can cross a segment in either short or long drags.
    if (hit.dragFrom && hit.point) {
      const end=hit.point.clone().project(camera)
      for (const next of options(id,trace)) {
        const target=spots.get(next)
        if (!target || !['turn','strap','paint','palm','ladder','return','bill','sign'].includes(id)) continue
        const at=target.anchor.getWorldPosition(new T.Vector3()).project(camera)
        if (Math.hypot((end.x-at.x)*camera.aspect,end.y-at.y)*(globalThis.innerHeight||844)<82) {
          trace.push(next)
          break
        }
      }
    }
    last=clock
    effect(ctx.sound,key==='hammer' ? 'hit' : id==='fees' ? 'coin' : 'tap')
    if (options(id,trace).length) {
      save()
      if (['pledge','ladder','practice'].includes(id)) repeat()
    }
    else commit(choice())
    return true
  }
  root.visible=false
  // Palm follows the signing film at this same gate. Frame the wrist
  // before publishing the umpire’s line, including on a cold resume.
  const here=Math.hypot(ctx.hero.x-place.x,ctx.hero.z-place.z)<=3
  // The next step in the same yard takes over its cleared ground, so the
  // lens never swings out to the street and back in between.
  const cleared=clearedYards.delete(ctx.scene.parent) && here && school && !prior.judged
  if (cleared) {
    position()
    settling=0
    tick(0)
  } else if (id==='palm' && here) tick(0)
  else if (id==='practice' && here) ctx.prompt('Hint',null,{who:'Lucius',text:'…'})
  else ctx.prompt('Hint',null,{who:'Lucius',text:goal.text})
  return { tick,tap,camera,root,spots,allowed,get match(){return match},get movie(){return movie},
    get speaking(){return !!speech[line]},get trace(){return [...trace]},
    leave(){ effect(ctx.camera.release) },
    dispose(){
      if (!live) return
      if (school && done===true && ctx.scene.parent) clearedYards.add(ctx.scene.parent)
      live=false
      effect(clear)
      if (companion) {
        stopFollowing()
        release(companion.g,companion)
      }
      effect(movie?.dispose)
      effect(work?.dispose)
      root.removeFromParent()
      root.clear()
      spots.clear()
      effect(ctx.camera.release)
    }
  }
}
