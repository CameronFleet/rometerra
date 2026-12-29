import { test } from 'node:test'
import assert from 'node:assert/strict'
import { simulate } from '../stories/parts/bout.js'
import { recommended, match } from './fixtures/stories/parts/bout.js'
import * as T from 'three'
import { fight } from '../stories/parts/fight.js'
import { ring } from '../stories/ring.js'
import { safeSpot, shapesOf } from '../src/arena/arena.js'
import { inShape } from '../src/arena/foes.js'
import { goods } from '../stories/store.js'

test('careful player has to dodge and wins at the recommended level', () => {
  const s = recommended()
  const runs = Array.from({length:9},(_,i)=>simulate(match,s,i+1))
  const times = runs.map(r=>r.seconds).sort((a,b)=>a-b)
  assert.ok(runs.every(r=>r.status === 'won' && r.phase === 2 && r.opens>0),JSON.stringify(runs))
  assert.ok(times.every(t=>t>=45 && t<=80),JSON.stringify(times))
  assert.equal(simulate(match,s,1,true).status,'lost')
  console.log('Careful seconds',times)
})


test('ring retries at a threshold, seats onlookers, eats from a draft and frees every mesh', () => {
  const s = recommended(), scene = new T.Group()
  let live, shot, outcome, clear = 0
  const ctx = {
    s,scene,hero:{ x:0,z:0 },floor:()=>0,...goods(s), data:{ bout:'The potter',phase:1 },
    sound(){},prompt(){},checkpoint:()=>true,
    clearing(){ clear++; return ()=>clear-- },
    camera:{ hold(pos,at,seconds,{fov}) {
      shot = new T.PerspectiveCamera(fov,390/844,1,470)
      shot.position.copy(pos)
      shot.lookAt(at)
      shot.updateMatrixWorld()
    },release(){} },
    fight(def,opts) {
      live = ring(ctx,def,{ ...opts,onEnd:(status,report)=>{outcome={ status,report }} })
    }
  }
  for (let i=0; i<20; i++) {
    const world = fight(ctx,match), { q,me } = world.game
    assert.equal(q.phase,1)
    assert.equal(q.foes[0].hp,Math.floor(match.opponents[0].max*.69))
    const man = scene.getObjectByName('Lucius')
    const height = y => man.localToWorld(new T.Vector3(0,y,0)).project(shot).y
    const share = (height(2.3)-height(0))/2
    assert.ok(share>.4 && share<.65,share)
    assert.ok(scene.getObjectByName('vendor'))
    q.you.hp -= 6
    live.tap({ point:new T.Vector3(me.x,1.3,me.z) })
    assert.equal(q.you.hp,q.you.max-2)
    assert.equal(s.bag.bread,3)
    live.tick(3.1)
    assert.ok(q.foes[0].tele)
    const objects = new Set()
    scene.traverse(m=>{
      for (const o of [m.material,m.geometry]) if (o && !objects.has(o)) {
        objects.add(o)
        o.addEventListener('dispose',()=>objects.delete(o))
      }
    })
    live.leave()
    assert.equal(outcome.status,'left')
    assert.equal(outcome.report.phase,1)
    assert.equal(clear,0)
    assert.equal(scene.children.length,0)
    assert.equal(objects.size,0)
  }
})

test('portrait margin widens both the picture and touch lens, leaving landscape alone', () => {
  const s = recommended()
  function frame(width,height,portraitMargin) {
    globalThis.innerWidth = width
    globalThis.innerHeight = height
    let live, span
    const ctx = {
      s,scene:new T.Group(),hero:{ x:0,z:0 },floor:()=>0,...goods(s), data:{},
      sound(){},prompt(){},checkpoint:()=>true,clearing(){},
      camera:{ hold(pos,at,seconds,{fov}) { span=Math.tan(fov*Math.PI/360) },release(){} },
      fight(def,opts) { live = ring(ctx,def,opts) }
    }
    const part = fight(ctx,{ ...match,portraitMargin })
    const x = part.targets.Lucius.x-width/2
    const start = span
    live.tick(3.1)
    assert.ok(part.game.q.foes[0].tele)
    live.leave()
    return [start,span,x]
  }
  const ratio = (a,b) => a.map((n,i)=>Math.round(n/b[i]*100)/100)
  try {
    const normal = frame(390,844)
    assert.deepEqual(ratio(frame(390,844,{normal:1.5,warning:1.2}),normal),[1.5,1.2,.67])
    assert.deepEqual(ratio(frame(390,844,2),normal),[2,2,.5])
    assert.deepEqual(frame(844,390,2),frame(844,390))
  } finally {
    delete globalThis.innerWidth
    delete globalThis.innerHeight
  }
})

test('a man standing in front of the way out does not swallow the step that saves him', () => {
  const s = recommended(), scene = new T.Group()
  let live, eye
  const ctx = {
    s,scene,hero:{ x:0,z:0 },floor:()=>0,...goods(s),data:{},
    sound(){},prompt(){},checkpoint:()=>true,clearing(){},
    camera:{ hold(pos) { eye = pos.clone() },release(){} },
    fight(def,opts) { live = ring(ctx,def,opts) }
  }
  const { q,me } = fight(ctx,match).game, foe = q.foes[0]
  live.tap({ point:new T.Vector3(foe.x,1.14,foe.z),object:scene.getObjectByName('vendor') })
  for (let i=0;i<900 && !shapesOf(q).some(t=>inShape(t,me.x,me.z));i++) live.tick(.02)
  const out = safeSpot(q,me,{react:0}), way = Math.hypot(out.x-me.x,out.z-me.z)
  assert.ok(way>.2)
  // The finger is on the ring, but the ray meets his chest first.
  const point = new T.Vector3(out.x,0,out.z).lerp(eye,1.14/eye.y)
  Object.assign(foe,{ x:point.x,z:point.z })
  live.tap({ point,object:scene.getObjectByName('vendor') })
  assert.ok(q.you.fight<0,'he struck instead of stepping out')
  live.tick(.1)
  assert.ok(Math.hypot(out.x-me.x,out.z-me.z)<way-.05,'he did not step out')
  live.leave()
})
