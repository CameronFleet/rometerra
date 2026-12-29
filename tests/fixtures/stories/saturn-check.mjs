// Test-only. Run identical deterministic bouts in the manager's stage
// and the lane tests. No rendering, input hooks or player data.
import * as T from 'three'
import { encounter, sparrow } from '../../../stories/saturn/fights/sparrow.js'
import { safeSpot, WARN, shapesOf, isOpen } from '../../../src/arena/arena.js'
import { inShape } from '../../../src/arena/foes.js'
import { fighter } from '../../../src/arena/brawl.js'
import { fresh } from '../../../src/game/game.js'
import { xpFor } from '../../../src/player/xp.js'

export function rehearsal() {
  const s = fresh()
  s.xp.Brawling = xpFor(20)
  s.meal = 5
  return s
}

// Aim for her unarmed side rather than the mathematical first safe pixel.
// Cross the fan towards her shoulder. For the back-to-back darts leave
// room to turn. Let the arena find the exit on a blocked side.
export function evade(q,me,t) {
  if (t.sh==='cone' || t.sh==='line') {
    for (const s of [1,-1]) {
      const along = t.sh==='cone' ? -0.45 : 0.1
      const side = s*(t.sh==='cone' ? 1.99 : 2.15)
      const x = me.x+side*Math.cos(t.a)+along*Math.sin(t.a)
      const z = me.z-side*Math.sin(t.a)+along*Math.cos(t.a)
      if (q.open(x,z) && !inShape(t,x,z)) return { x,z }
    }
  }
  return safeSpot(q,me,{ react:0 })
}
function run(hero, skill, seed, phase = 0, losses = 0) {
  const random = () => (seed = seed*16807 % 2147483647)/2147483647
  const ends = [], moves = new Set()
  const fight = encounter({ hero, phase, random, losses, onEnd: status => ends.push(status) })
  const { q, f, me } = fight
  const clock = { reading:0, moving:0, striking:0, waiting:0 }
  let elapsed = 0, longest = 0, last = 0, strikes = 0
  const active = skill === 'beginner' || skill === 'good'
  let previous, skip = false, noticed = false, n = 0
  fight.attack()
  while (q.t < 360000 && !fight.ended) {
    const t = f.tele
    if (t) {
      if (previous !== t) {
        previous = t
        longest = Math.max(longest,elapsed-last)
        last = elapsed
        noticed = false
        skip = skill === 'beginner' && (++n % 6 === 0)
        moves.add(t.key)
        if (t.ms < WARN) throw Error('Short warning')
        if (!safeSpot(q,me)) throw Error('No safe stone')
      }
      if (shapesOf(q).length!==1) throw Error('Overlapping marks')
      const inside = inShape(t,me.x,me.z)
      if ((fight.hint==='Clear')===inside) throw Error('Wrong safe cue')
      if (inside && t.key==='coins' && fight.hint!=='Close in') throw Error('Conflicting ring cue')
      if (inside && !noticed && !skip && q.t-t.start >= (skill === 'good' ? 450 : 1000) && active) {
        const dest = evade(q,me,t)
        if (dest) noticed = fight.walk(dest)
      }
    } else if (q.you.fight < 0) fight.attack()
    if (skill === 'spam') fight.attack()
    if (skill !== 'idle' && q.you.hp < q.you.max*0.6) fight.eat()
    // Disjoint wall-clock bins at the view's actual fixed step, including
    // slow motion. Ignore a tell the bot skips. Once safely out, standing
    // through the rest of the cast counts against the waiting budget.
    const {x,z} = me
    const cost = fight.frameMs
    const reading = active && (t ? !skip && !noticed && inShape(t,x,z) :
      fight.tell && !(skill==='beginner' && (n+1)%6===0))
    const striking = q.you.fight>=0 && isOpen(q,f) && Math.hypot(x-f.x,z-f.z)<=hero.reach+0.6
    const events = fight.tick(20)
    strikes += events.filter(e => e.type==='fx' && e.from===-1 && e.open).length
    const moving = Math.hypot(x-me.x,z-me.z)>0.0001
    clock[moving ? 'moving' : reading ? 'reading' : striking ? 'striking' : 'waiting'] += cost
    elapsed += cost
  }
  longest = Math.max(longest,elapsed-last)
  fight.leave()
  if (ends.length!==1 || ends[0]!==q.status) throw Error('Incomplete or duplicate result')
  if (Object.values(clock).reduce((a,b)=>a+b)!==elapsed) throw Error('Unaccounted time')
  return { won:q.status==='won', time:elapsed/1000, moves:moves.size, phase:q.phase, clock, strikes, longest }
}

export function measure(skill) {
  const hero = fighter(rehearsal())
  const results = Array.from({ length:24 }, (_,i) => run(hero,skill,i+1))
  const wins = results.filter(r => r.won)
  const mean = (list,value) => list.reduce((sum,r)=>sum+value(r),0)/(list.length || 1)
  const seconds = mean(results,r=>r.time)
  const times = Object.fromEntries(Object.keys(results[0].clock).map(k =>
    [k,mean(results,r=>r.clock[k])/1000]))
  const attempts = [wins.length,0,0,results.length-wins.length]
  let longest = Math.max(...results.map(r=>r.longest))
  if (skill==='beginner') {
    // Only the phase carries over. A phase change resets the loss count.
    for (const [i,first] of results.entries()) {
      let r = first, losses = 1
      for (let n=1; n<=2 && !r.won; n++) {
        const phase = r.phase
        r = run(hero,skill,1000*n+i+1,phase,losses)
        losses = r.phase===phase ? losses+1 : 1
        longest = Math.max(longest,r.longest)
        if (r.won) {
          attempts[n]++
          attempts[3]--
        }
      }
    }
  }
  return {
    hp:hero.max, foe:sparrow.foes[0].max, count:results.length,
    wins:wins.length, attempts, seconds, winSeconds:mean(wins,r=>r.time),
    times, wait:100*times.waiting/seconds, gap:longest/1000,
    strikes:mean(results,r=>r.strikes), everyOpening:results.every(r=>r.strikes>0),
    allMoves:wins.every(r=>r.moves===4)
  }
}

// Observe the mounted actors and instances after a frame, without
// advancing time, sending input, or importing the stage's DOM.
export function fightProof(stage,proof,width,height,render) {
  const {scene} = stage
  const { me,f,q,slow,hint,started } = stage.fight
  const a = stage.action
  const seen = proof.seen
  if (!proof.height) {
    const box = new T.Box3()
    for (const name of ['Lucius','The Sparrow']) {
      scene.getObjectByName(name).traverseVisible(m => {
        if (!m.isMesh) return
        box.union(new T.Box3().setFromObject(m).applyMatrix4(stage.camera.matrixWorldInverse))
      })
    }
    proof.height = (box.max.y-box.min.y)/(2*stage.camera.top)
    proof.stairs = scene.getObjectByName('saturn').children[0].geometry.attributes.position.count
  }
  proof.calls = Math.max(proof.calls,render.calls)
  proof.triangles = Math.max(proof.triangles,render.triangles)
  if (slow) seen[slow] = true
  if (a.landed && scene.getObjectByName('Heel dust')?.visible) seen.landed = true
  if (scene.getObjectByName('Burst seam').visible) seen.burst = true
  const witness = scene.getObjectByName('Saturn spectator')
  if (witness.rotation.x>0.05) seen.lean = true
  if (witness.rotation.x<-0.1) seen.recoil = true
  if (scene.getObjectByName('Pointing arm').rotation.x<-1.2) seen.point = true
  for (const k of ['wrist','slide','spring','hurt','flinch','drop','lift','crouch','sweep'])
    if (Math.abs(a[k])>0.35) seen[k] = true
  let inside, escape
  if (f.tele?.key==='sack') {
    const mark = f.tele
    const p = new T.Vector3(me.x-f.x,0,me.z-f.z).setLength(mark.r+0.42)
    p.add(new T.Vector3(mark.x,0,mark.z)).project(stage.camera)
    escape = { x:(1+p.x)*width/2, y:(1-p.y)*height/2 }
  }
  if (f.tele?.key==='coins') {
    // A point on the paving inside the ring. The test taps real CSS
    // pixels, including on the wide layout with side panels.
    const p = new T.Vector3(me.x-f.x,0,me.z-f.z).setLength(1.2)
    p.add(new T.Vector3(f.x,0,f.z)).project(stage.camera)
    inside = { x:(1+p.x)*width/2, y:(1-p.y)*height/2 }
    const coins = scene.getObjectByName('Thrown silver')
    if (coins.visible) {
      const m = new T.Matrix4()
      coins.getMatrixAt(0,m)
      const y = m.elements[13]
      if (y>1) seen.flight = true
      if (q.t-f.tele.start>1150 && y>0.14 && y<0.18) seen.roll = true
      if (y<0.07) seen.flat = true
    }
    if (a.turn-f.yaw>6.1) seen.turn = true
  }
  return { target:stage.target, status:q.status, hp:f.hp, inside, escape, stalls:stage.stalls, started, hint, move:stage.move, phase:q.phase, broken:stage.broken,
    engaged:q.you.fight>=0, opens:q.stats.opens, slow, ms:q.t, elapsed:f.tele ? q.t-f.tele.start : 0, proof }
}
