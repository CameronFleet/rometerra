import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { fresh } from '../src/game/game.js'
import { xpFor } from '../src/player/xp.js'
import { advance, current } from '../src/quests/quests.js'
import { mount, encounter } from '../stories/saturn/fights/sparrow.js'
import { safeSpot, WARN, shapesOf } from '../src/arena/arena.js'
import { heroAt } from './arena-sim.js'
import { inShape } from '../src/arena/foes.js'

const hero = heroAt(20)
function run(skill, seed, phase = 0, losses = 0) {
  const random = () => (seed = seed*16807 % 2147483647)/2147483647
  const ends = [], moves = new Set()
  const fight = encounter({ hero, phase, random, losses, onEnd: status => ends.push(status) })
  const { q, f, me } = fight
  let previous, skip = false, noticed = false, n = 0
  fight.attack()
  while (q.t < 360000 && !fight.ended) {
    const t = f.tele
    if (t) {
      if (previous !== t) {
        previous = t
        noticed = false
        skip = skill === 'beginner' && (++n % 6 === 0)
        moves.add(t.key)
        assert.ok(t.ms >= WARN)
        assert.ok(safeSpot(q,me))
      }
      assert.equal(shapesOf(q).length,1)
      const inside = inShape(t,me.x,me.z)
      assert.equal(fight.hint === 'Clear', !inside)
      if (inside && t.key === 'coins') assert.equal(fight.hint, 'Close in')
      if (inside && !noticed && !skip && q.t-t.start >= (skill === 'good' ? 450 : 1000) && !['idle','spam'].includes(skill)) {
        const dest = safeSpot(q, me, { react: 0 })
        if (dest) noticed = fight.walk(dest)
      }
    } else if (q.you.fight < 0) fight.attack()
    if (skill === 'spam') fight.attack()
    if (skill !== 'idle' && q.you.hp < q.you.max*0.6) fight.eat()
    fight.tick(50)
  }
  fight.leave()
  assert.equal(ends.length, 1)
  return { won: q.status === 'won', time: q.t/1000, moves, q }
}
test('idle, repeated taps, beginner and skilled player on identical street stats', t => {
  for (const skill of ['idle','spam','beginner','good']) {
    const results = Array.from({ length: 24 }, (_,i) => run(skill,i+1))
    const wins = results.filter(r => r.won)
    const mean = wins.reduce((s,r) => s+r.time,0)/wins.length
    t.diagnostic(skill+' '+wins.length+'/24, mean win '+(Math.round(mean)||0)+'s')
    if (['idle','spam'].includes(skill)) assert.equal(wins.length, 0)
    if (skill === 'good') {
      assert.ok(wins.length >= 20)
      for (const win of wins) assert.equal(win.moves.size,4)
      assert.ok(mean >= 175 && mean <= 225)
    }
  }
})
test('first tap starts combat, a loss or departure retries the phase only', () => {
  const ends = []
  const fight = encounter({ hero, phase: 2, losses: 2, onEnd: result => ends.push(result) })
  fight.tick(6000)
  assert.equal(fight.q.t, 0)
  assert.equal(fight.f.hp, Math.floor(fight.f.max/3))
  assert.ok(fight.q.steady)
  fight.attack()
  fight.tick(50)
  fight.leave()
  fight.leave()
  assert.deepEqual(ends, ['left'])
})

test('actual camera taps, collision feedback, retry checkpoints and clean disposal', t => {
  const scene = new T.Scene()
  for (const [w,h] of [[390,844],[844,390],[1280,800]]) {
    const phases = [], ends = []
    let seed = 32
    const s = fresh()
    s.quests.doors = { at:14 }
    const before = s.xp.Brawling = xpFor(20)
    assert.equal(current(s,'doors').id,'fight')
    const v = mount({ scene, s, still: h < w, random: () => (seed = seed*16807%2147483647)/2147483647,
      onPhase: p => phases.push(p), onEnd(result) {
        ends.push(result)
        v.dispose()
        if (result === 'won') assert.ok(advance(s,'doors',{status:result}).ok)
      } })
    assert.equal(v.goal,'Tap the Sparrow to fight.')
    v.resize(w,h)
    const { q, me, f } = v.fight
    function tap(p,y) {
      const a = new T.Vector3(p.x,y,p.z).project(v.camera)
      const x = (a.x+1)*w/2, py=(1-a.y)*h/2
      assert.ok(x>0 && py>0 && x<w && py<h)
      v.tap({x,y:py})
    }
    v.tick(1)
    assert.equal(q.t,0)
    tap(f,0.86)
    assert.ok(v.fight.started)
    const cues = new Set()
    while (q.t<320000 && q.status === 'play') {
      const tele = f.tele
      if (tele) {
        cues.add(v.fight.hint)
        assert.equal(v.goal, v.move+' · '+v.fight.hint)
        if (q.t-tele.start > 500 && inShape(tele,me.x,me.z)) {
          const dest = safeSpot(q,me,{react:0})
          if (dest) tap(dest,0)
        }
      } else if (q.you.fight<0 && !f.chain && !f.dash) tap(f,0.86)
      if (q.you.hp < q.you.max*0.64) v.fight.eat()
      v.tick(0.06)
    }
    t.diagnostic(w+'×'+h+' '+q.status+' in '+q.t/1000+'s, '+[...cues].join(', '))
    assert.deepEqual(phases,[1,2])
    v.leave()
    v.dispose()
    assert.deepEqual(ends,['won'])
    assert.equal(current(s,'doors').id,'drain')
    assert.equal(s.xp.Brawling,before+200)
    assert.equal(s.quests['st-saturn'],undefined)
    assert.ok(cues.has('Clear') && cues.has('Close in') && cues.has('Sidestep again'))
    v.dispose()
    assert.equal(scene.children.length,0)
  }
})

test('parries a veteran tapping through the final phase, even on the easier retry', () => {
  for (const reach of [1.6,6]) {
    const v = encounter({ hero:{ ...heroAt(99), reach }, phase:2, losses:2, random:() => 0.83 })
    let guarded = false
    for (let i=0; i<4000 && !v.ended; i++) {
      v.attack()
      v.eat()
      v.tick(50)
      guarded ||= v.hint === 'Dodge to open her guard.'
    }
    assert.equal(v.q.status,'lost')
    assert.ok(guarded)
  }
})

test('owner can supply food, interrupt or lose without advancing, and retry the same phase', () => {
  const s = fresh(), scene = new T.Group(), ends = []
  s.quests.doors = { at:14 }
  let meals = 0
  for (let i=0; i<20; i++) {
    const v = mount({ s, scene, phase:1, losses:i, takeFood() { meals++; return 5 },
      onEnd:result => ends.push(result) })
    v.eat()
    assert.equal(v.fight.q.phase,1)
    if (i === 0) {
      v.fight.attack()
      while (v.fight.q.you.hp === v.fight.q.you.max) v.tick(0.1)
      v.eat()
      v.eat()
      for (let j=0; j<900 && !v.fight.ended; j++) v.tick(0.1)
      assert.equal(v.fight.q.status,'lost')
    } else if (i%2) v.leave()
    v.dispose()
    v.leave()
    assert.equal(scene.children.length,0)
  }
  assert.equal(meals,1)
  assert.deepEqual(ends,['lost', ...Array(19).fill('left')])
  assert.equal(current(s,'doors').id,'fight')
})

test('opening and retry camera cues through the first double dart', () => {
  for (const [width,height] of [[390,844],[1280,800]]) {
    for (const phase of [0,1,2]) {
      const v = mount({ scene:new T.Scene(), stats:hero, phase, width,height,
        still:width>height, random:() => 0.5 })
      v.tap(v.target)
      const cues = new Set()
      for (let i=0; i<320; i++) {
        v.tick(0.05)
        if (v.move) cues.add(v.goal)
        if (phase===0 && i===64) v.tap({ x:width*0.35, y:height*0.32 })
      }
      const expected = [
        ['Knife fan · Step aside','Knife fan · Clear'],
        ['Coin ring · Close in'],
        ['Sack drop · Step clear','Double dart · Sidestep','Double dart · Sidestep again']
      ]
      for (const text of expected[phase]) assert.ok(cues.has(text), text+' missing from '+[...cues])
      v.dispose()
    }
  }
})

test('both edges of the coin ring have a thumb of clear paving outside the warning', () => {
  for (const [width,height] of [[390,844],[360,780],[844,390],[1280,800]]) {
    const scene = new T.Scene()
    const v = mount({ scene, width,height, phase:1, stats:hero, still:width>height })
    v.fight.attack()
    v.tick(2.5)
    const t = v.fight.f.tele
    assert.equal(t.key,'coins')
    const silver = scene.getObjectByName('Thrown silver')
    assert.ok(silver.visible && silver.isInstancedMesh)
    const half = width > height ? 0.46*height : width/2
    for (let i=0; i<32; i++) {
      const a = i*Math.PI/16
      const p = new T.Vector3(t.x+t.r*Math.sin(a),0,t.z+t.r*Math.cos(a)).project(v.camera)
      assert.ok(half-Math.abs(p.x*width/2) >= 43.99)
      assert.ok(height/2-Math.abs(p.y*height/2) >= 44)
    }
    const initial = silver.instanceMatrix.array.slice()
    v.tick(0.4)
    assert.equal(initial.every((n,i) => n===silver.instanceMatrix.array[i]),width>height)
    v.tick(2.5)
    assert.equal(silver.visible,false)
    v.dispose()
    assert.equal(scene.children.length,0)
  }
})

test('phone opening fills roughly one third of the frame and keeps the purse inside it', () => {
  const scene = new T.Scene()
  const v = mount({ scene, stats:hero, width:390, height:844 })
  scene.updateMatrixWorld()
  const bounds = new T.Box3()
  for (const name of ['Lucius','The Sparrow']) {
    const actor = scene.getObjectByName(name)
    actor.traverseVisible(o => {
      if (!o.isMesh) return
      const box = new T.Box3().setFromObject(o)
      bounds.union(box.applyMatrix4(v.camera.matrixWorldInverse))
    })
  }
  const fraction = (bounds.max.y-bounds.min.y)/(2*v.camera.top)
  assert.ok(fraction>0.28 && fraction<0.45, String(fraction))
  assert.ok(bounds.min.x>v.camera.left && bounds.max.x<v.camera.right, JSON.stringify(bounds))
  v.dispose()
})

import { doorsSave } from './m2-doors-fixture.js'
import { saveFile } from '../src/map/mapsave.js'
import { restore } from '../src/game/game.js'
import { sparrowRound } from '../stories/sparrow.js'

test('Doors uses the saved phase after loss or departure and still pays 200 at the stair', () => {
  let s = doorsSave()
  s.quests.doors = { at: 14, flags: { hide: 'oil' } }
  const step = current(s, 'doors')
  assert.equal(step.sparrow, false)
  assert.equal(step.boss, 'vault-thief')
  assert.equal(step.at, 'aerarium-stair')
  const xp = s.xp.Brawling
  const renderer = { domElement: { clientWidth: 390, clientHeight: 844 }, getContext: () => ({ isContextLost: () => false }), render() {} }
  const ends = []
  let resume = { phase: 1 }
  for (let i = 0; i < 20; i++) {
    const round = sparrowRound({ s, view: { renderer } }, resume, data => { resume = data }, status => ends.push(status))
    const { fight } = round.world
    assert.equal(fight.q.phase, 1)
    assert.equal(fight.f.hp, Math.floor(fight.f.max * 0.56))
    fight.attack()
    round.frame(0.06)
    if (i === 0) {
      while (!fight.ended && fight.q.t < 300000) fight.tick(50)
      assert.equal(ends[0], 'lost')
      assert.deepEqual(resume, { phase: 1, losses: 1 })
    }
    round.world.leave()
    round.dispose()
    assert.equal(ends.length, i + 1)
    s = restore(JSON.stringify(saveFile(s)), null)
    assert.equal(s.xp.Brawling, xp)
  }
  assert.ok(advance(s, 'doors', { status: 'won' }).ok)
  assert.equal(current(s, 'doors').id, 'drain')
  assert.equal(s.xp.Brawling, xp + 200)
})
