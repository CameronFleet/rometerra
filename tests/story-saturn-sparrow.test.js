import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { fresh } from '../src/game/game.js'
import { xpFor } from '../src/player/xp.js'
import { advance, current } from '../src/quests/quests.js'
import { mount, encounter } from '../stories/saturn/fights/sparrow.js'
import { safeSpot } from '../src/arena/arena.js'
import { evade, measure, fightProof } from './fixtures/stories/saturn-check.mjs'
import { heroAt } from './arena-sim.js'
import { inShape } from '../src/arena/foes.js'

const hero = { ...heroAt(20), max:43 }
test('idle, repeated taps, beginner and skilled player on identical street stats', t => {
  for (const skill of ['idle','spam','beginner','good']) {
    const r = measure(skill)
    const bins = Object.values(r.times)
    t.diagnostic(skill+' '+r.wins+'/'+r.count+', mean win '+Math.round(r.winSeconds)+'s, all attempts '+
      r.seconds.toFixed(1)+'s, read/move/strike/wait '+bins.map(n=>n.toFixed(1)).join('/')+
      's, wait '+r.wait.toFixed(1)+'%, max gap '+r.gap+'s, opening blows '+r.strikes.toFixed(1))
    assert.deepEqual([r.hp,r.foe,r.count],[43,455,24])
    assert.ok(r.gap<=12)
    assert.ok(Math.abs(bins.reduce((x,y)=>x+y)-r.seconds)<1e-6)
    if (skill==='idle' || skill==='spam') {
      assert.equal(r.wins,0)
      assert.equal(r.strikes,0)
      continue
    }
    assert.ok(r.wait<25 && r.everyOpening)
    if (skill==='good') {
      assert.equal(r.wins,r.count)
      assert.ok(r.winSeconds>=175 && r.winSeconds<=195)
      assert.ok(r.allMoves)
    } else {
      assert.equal(r.attempts[3],0)
      assert.equal(r.attempts.reduce((x,y)=>x+y),r.count)
      t.diagnostic('beginner wins on attempts 1/2/3 and remaining losses '+r.attempts.join('/'))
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
    s.meal = 5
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
      assert.ok(x>0 && py>0 && x<w && py<h,JSON.stringify({x,py,w,h,me,tele:f.tele}))
      v.tap({x,y:py})
    }
    v.tick(1)
    assert.equal(q.t,0)
    tap(f,0.86)
    assert.ok(v.fight.started)
    const cues = new Set()
    let wall = 0, high = 0, tris = 0
    const seen = new Set()
    while (q.t<320000 && q.status === 'play') {
      const tele = f.tele
      if (tele) {
        cues.add(v.fight.hint)
        assert.equal(v.goal, v.move+' · '+v.fight.hint)
        if (q.t-tele.start > 500 && inShape(tele,me.x,me.z)) {
          const dest = h===390 ? safeSpot(q,me,{react:0}) : evade(q,me,tele)
          if (dest) tap(dest,0)
        }
      } else if (q.you.fight<0 && !f.chain && !f.dash) tap(f,0.86)
      if (q.you.hp < q.you.max*0.64) v.fight.eat()
      v.tick(0.06)
      wall += 0.06
      if (ends.length) continue
      const key = v.goal+v.fight.slow
      if (!seen.has(key)) {
        seen.add(key)
        let draws = 0, count = 0
        scene.traverseVisible(m => {
          if (!m.isMesh) return
          draws++
          count += (m.geometry.index || m.geometry.attributes.position).count*(m.count || 1)/3
        })
        high = Math.max(high,draws)
        tris = Math.max(tris,count)
      }
    }
    t.diagnostic(w+'×'+h+' '+q.status+' in '+wall.toFixed(1)+'s, '+high+' visible meshes, '+Math.ceil(tris)+' triangles, '+[...cues].join(', '))
    assert.ok(high<80 && tris<30000)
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

test('a clean fan breaks the pot in its path and leaves city buffers with the city', () => {
  const scene = new T.Scene()
  const parent = new T.Group()
  const stairs = new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial())
  parent.add(stairs)
  let released = false
  stairs.geometry.addEventListener('dispose', () => { released = true })
  const greats = [{ o:{ id:'saturn' }, near:{ podium:[stairs] } }]
  const v = mount({ scene, stats:hero, greats })
  assert.equal(scene.getObjectByName('saturn').children[0].geometry,stairs.geometry)
  const { me,q } = v.fight
  v.tap(v.target)
  v.tick(2.5)
  assert.equal(v.broken,0)
  v.fight.walk(safeSpot(q,me))
  v.tick(2.05)
  assert.equal(q.stats.opens,1)
  assert.ok(v.broken>0 && v.broken<3)
  v.dispose()
  assert.equal(scene.children.length,0)
  assert.equal(stairs.parent,parent)
  assert.equal(released,false)
  stairs.geometry.dispose()
  stairs.material.dispose()
})

test('the tell precedes the mark, then wrist, turn, drop and both knees use the rendered rig', () => {
  for (const phase of [0,1,2]) {
    const scene = new T.Scene()
    const v = mount({ scene, stats:hero, phase, random:() => 0.5 })
    const actor = scene.getObjectByName('The Sparrow')
    v.tap(v.target)
    v.tick(2.26)
    assert.equal(v.move,'')
    if (!phase) assert.ok(v.action.wrist>0.5)
    v.tick(0.24)
    if (phase===1) {
      const start = actor.rotation.y
      v.tick(0.62)
      assert.ok(actor.rotation.y-start>2.6)
      v.tick(0.82)
      assert.ok(actor.rotation.y-start>6.1)
      const silver = scene.getObjectByName('Thrown silver')
      const m = new T.Matrix4()
      silver.getMatrixAt(0,m)
      assert.ok(m.elements[13]>0.14)
      v.tick(0.8)
      silver.getMatrixAt(0,m)
      assert.ok(m.elements[13]<0.07)
    } else if (phase===2) {
      assert.equal(v.action.lift,1)
      v.tick((v.fight.f.tele.at-v.fight.q.t)/1000)
      assert.ok(v.action.drop>0.95)
      v.tick(0.18)
      assert.ok(v.action.hurt>0.9)
      v.tick(3.9)
      assert.equal(v.action.crouch,1)
      assert.ok(actor.position.y < -0.2)
    }
    v.dispose()
  }
})

test('half-speed on a clean dodge and a real phase crossing, never on a hit or reduced motion', () => {
  for (const still of [false,true]) {
    const sounds = [], scene = new T.Scene()
    const v = mount({ scene, still, stats:hero, sound:id => sounds.push(id), random:() => 0.5 })
    const { q,me } = v.fight
    v.tap(v.target)
    v.tick(2.5)
    v.fight.walk(safeSpot(q,me))
    v.tick((v.fight.f.tele.at-q.t+20)/1000)
    assert.equal(v.fight.slow,still ? '' : 'dodge')
    const at = q.t
    v.tick(0.16)
    assert.equal(q.t-at,still ? 160 : 80)
    assert.ok(sounds.includes('miss') && sounds.includes('tap'))
    v.tick(0.28)
    assert.equal(v.fight.slow,'')
    v.dispose()
    const w = mount({ scene, still, stats:hero, phase:1, sound:id => sounds.push(id), random:() => 0.76 })
    w.fight.f.hp = Math.floor(w.fight.f.max/3)+1
    w.tap(w.target)
    for (let i=0; i<150 && w.fight.q.phase===1; i++) w.tick(0.02)
    assert.equal(w.fight.q.phase,2)
    assert.equal(w.fight.slow,still ? '' : 'split')
    assert.equal(scene.getObjectByName('Burst seam').visible,!still)
    assert.ok(sounds.includes('hit') && sounds.includes('coin'))
    w.tick(1.6)
    assert.equal(w.fight.slow,'')
    assert.ok(!scene.getObjectByName('Burst seam').visible)
    w.tick(4)
    assert.ok(w.fight.q.stats.boomHits>0)
    assert.equal(w.fight.slow,'')
    w.dispose()
  }
})

test('rapid taps on the moving chest never count as a step to safety', () => {
  for (const [width,height] of [[390,844],[1280,800]]) {
    const v = mount({ scene:new T.Scene(), width, height, stats:hero, random:() => 0.7 })
    while (!v.fight.ended && v.fight.q.t<90000) {
      v.tap(v.target)
      v.tick(0.08)
    }
    assert.equal(v.fight.q.status,'lost')
    assert.equal(v.fight.q.stats.opens,0)
    v.dispose()
  }
})

test('full steps and first on-screen sidestep leave time to counter on a slow frame', async t => {
  const { partsOf } = await import('../src/landmarks/great-view.js')
  const { readFile } = await import('node:fs/promises')
  const text = await readFile(new URL('../models/great-saturn-podium.js',import.meta.url),'utf8')
  const saturnPodium = JSON.parse(text.split('\nlet parts = ')[1].split('\n')[0])
  assert.equal(typeof partsOf,'function')
  for (const [width,height] of [[390,844],[1280,800]]) {
    const scene = new T.Scene(), still = width>height
    const v = mount({ scene, stats:hero, saturnPodium, width,height, still, random:()=>0.5 })
    assert.ok(scene.getObjectByName('saturn').children[0].geometry.attributes.position.count>5000)
    v.tap(v.target)
    let wrist = false, spring = false, slow = false
    function step() {
      v.tick(0.08)
      wrist ||= v.action.wrist>0.35
      spring ||= v.action.spring>0.35
      slow ||= v.fight.slow==='dodge'
    }
    for (let i=0; i<35; i++) step()
    assert.equal(v.goal,'Knife fan · Step aside')
    v.tap({ x:Math.round(width*0.35), y:Math.round(height*0.32) })
    for (let i=0; i<21; i++) step()
    assert.equal(v.fight.q.stats.opens,1)
    assert.ok(v.broken>0)
    v.tap(v.target)
    for (let i=0; i<34; i++) step()
    t.diagnostic(width+' wrist/dodge/counter '+[wrist,slow,spring])
    assert.deepEqual([wrist,slow,spring],[!still,!still,!still])
    v.dispose()
  }
})

test('a display frame between simulation steps keeps the moving pose and a counter lands in dust', () => {
  const scene = new T.Scene(), sounds = []
  const v = mount({ scene, stats:hero, random:()=>0.5,
    sound: id => sounds.push([v.fight.q.t,id]) })
  const { q,me,f } = v.fight
  v.tap(v.target)
  v.tick(2.6)
  v.fight.walk(evade(q,me,f.tele))
  v.tick(0.1)
  const sliding = v.action.slide
  assert.ok(Math.abs(sliding)>0.5)
  v.tick(0.005)
  assert.equal(v.action.slide,sliding)
  v.tick(1.48)
  assert.ok(v.action.sweep>0.95)
  v.tick(0.04)
  assert.equal(q.stats.opens,1)
  v.tap(v.target)
  let jumped = false, landed = false, windUp = false
  const dust = scene.getObjectByName('Heel dust')
  for (let i=0;i<175;i++) {
    v.tick(0.02)
    if (v.action.brace>0.6 && !jumped) windUp = true
    if (v.action.spring>0.97) {
      jumped = true
      assert.ok(windUp)
      assert.ok(sounds.some(([time,id])=>id==='hit' && q.t-time<120))
    }
    if (v.action.landed) {
      assert.ok(jumped && dust.visible)
      landed = true
    }
  }
  assert.ok(landed && !dust.visible)
  v.dispose()
})

test('four market batches, real taps inside the ring, only missed blows smash the stalls', () => {
  for (const [width,height] of [[390,844],[1280,800]]) {
    for (const dodge of [true,false]) {
      const scene = new T.Scene()
      const v = mount({ scene, stats:hero, width,height, still:width>height, phase:1, random:()=>0.5 })
      const market = scene.getObjectByName('Saturn market')
      assert.equal(market.children.length,4)
      assert.ok(market.children.every(m => m.isInstancedMesh))
      v.tap(v.target)
      v.tick(3.25)
      const { me,f,q } = v.fight
      if (dodge) {
        const p = new T.Vector3(me.x-f.x,0,me.z-f.z).setLength(1.2)
        p.add(new T.Vector3(f.x,0,f.z)).project(v.camera)
        v.tap({x:Math.round(width*(1+p.x)/2), y:Math.round(height*(1-p.y)/2)})
      }
      v.tick(0.78)
      assert.equal(v.goal,dodge ? 'Coin ring · Clear' : 'Coin ring · Close in')
      v.tick(0.54)
      assert.equal(q.stats.opens,Number(dodge))
      assert.equal(v.stalls>0,dodge)
      assert.equal(v.broken>0,dodge)
      const count = v.broken
      v.tick(0.87)
      assert.equal(v.broken,count)
      v.dispose()
      assert.equal(scene.children.length,0)
    }
  }
})

test('stage observations distinguish a clean counter and coin roll from their reduced poses', () => {
  const render = { calls:0, triangles:0 }
  for (const [width,height] of [[390,844],[1280,800]]) {
    const still = width>height
    for (const phase of [0,1,2]) {
      const scene = new T.Scene()
      const v = mount({ scene, stats:hero, phase, width,height, still, random:()=>0.5 })
      const proof = { seen:{}, calls:0, triangles:0 }
      function observe() {
        scene.updateMatrixWorld()
        return fightProof(v,proof,width,height,render)
      }
      function advanceTo(ms) {
        while (v.fight.q.t < ms) {
          assert.ok(!v.fight.ended)
          v.tick(0.08)
          observe()
        }
      }
      v.tap(observe().target)
      advanceTo(3260)
      if (phase===0) {
        v.tap({ x:Math.round(width*0.35),y:Math.round(height*0.32) })
        advanceTo(4380)
        v.tap(v.target)
        advanceTo(6910)
        for (const key of ['wrist','slide','sweep','point','lean','dodge','recoil','spring','landed']) {
          assert.equal(!!proof.seen[key],!still,key)
        }
      } else if (phase===1) {
        const { inside } = observe()
        v.tap({ x:Math.round(inside.x), y:Math.round(inside.y) })
        advanceTo(4600)
        assert.ok(v.stalls>0)
        for (const key of ['flight','roll','turn']) assert.equal(!!proof.seen[key],!still,key)
        assert.ok(proof.seen.flat)
      } else {
        advanceTo(9300)
        assert.ok(proof.seen.lift && proof.seen.crouch)
        assert.equal(!!proof.seen.drop,!still)
        assert.equal(!!proof.seen.hurt,!still)
      }
      v.dispose()
    }
  }
})

test('a thumb hammering the same part of the Sparrow cannot earn a finishing dodge', () => {
  for (const [width,height] of [[390,844],[1280,800]]) {
    for (const [dx,dy,scaled] of [[0,-15],[0,15],[15,0],[-15,0],[12,-12],[-12,-12],[21,21],[0,-21],[0,-0.53,true]]) {
      const v = mount({ scene:new T.Scene(), width,height, stats:heroAt(99),
        phase:2, losses:2, random:() => 0.83 })
      while (!v.fight.ended && v.fight.q.t<100000) {
        const {x,y} = v.target
        v.tap({x:x+dx,y:y+(scaled ? dy*height/(2*v.camera.top) : dy)})
        v.tick(0.08)
      }
      assert.notEqual(v.fight.q.status,'won',width+' tap '+dx+','+dy)
      v.dispose()
    }
  }
})

test('the surrender stays in view from either side of the steps', async () => {
  const { readFile } = await import('node:fs/promises')
  const text = await readFile(new URL('../models/great-saturn-podium.js',import.meta.url),'utf8')
  const saturnPodium = JSON.parse(text.split('\nlet parts = ')[1].split('\n')[0])
  const ray = new T.Raycaster()
  for (let i=0;i<16;i++) {
    const scene = new T.Scene()
    const v = mount({ scene, saturnPodium, stats:hero, width:390, height:844, random:()=>0.5 })
    const { q,me,f } = v.fight
    v.tap(v.target)
    v.tick(2.5)
    v.fight.walk(evade(q,me,f.tele))
    v.tick(1.8)
    assert.equal(q.stats.opens,1)
    const angle = i*Math.PI/8
    f.x = 0
    f.z = -2.2
    f.hp = 1
    me.x = -1.5*Math.cos(angle)
    me.z = f.z+1.5*Math.sin(angle)
    v.fight.attack()
    for (let j=0;j<100 && !v.fight.ended;j++) v.tick(0.02)
    assert.equal(q.status,'won')
    scene.updateMatrixWorld()
    const structures = ['saturn','rostra','curia'].map(name=>scene.getObjectByName(name)).filter(o=>o.visible)
    const faces = []
    for (const [p,y] of [[me,1.8],[f,1.24]]) {
      const face = new T.Vector3(p.x,y,p.z)
      const screen = face.clone().project(v.camera)
      faces.push(screen)
      assert.ok(Math.abs(screen.x)<0.86 && Math.abs(screen.y)<0.8)
      ray.setFromCamera(screen,v.camera)
      ray.near = v.camera.near
      ray.far = ray.ray.origin.distanceTo(face)
      const obstacle = ray.intersectObjects(structures)[0]
      assert.ok(!obstacle,'angle '+i+' behind '+obstacle?.object.parent.name)
    }
    assert.ok(Math.abs(faces[1].x-faces[0].x)>0.5)
    v.dispose()
  }
})

test('the one-HP stage fixture survives ordinary hits until a real dodge and counter', () => {
  for (const [width,height] of [[390,844],[1280,800]]) {
    const scene = new T.Scene()
    const ends = [], proof = { seen:{}, calls:0, triangles:0 }
    const v = mount({ scene, stats:hero, phase:2, width,height, still:width>height,
      random:()=>0.76, onEnd:result=>ends.push(result) })
    const { q,f } = v.fight
    f.hp = 1
    const tap = p => v.tap({x:Math.round(p.x),y:Math.round(p.y)})
    tap(v.target)
    v.tick(2.82)
    assert.equal(f.hp,1)
    assert.equal(v.goal,'Sack drop · Step clear')
    const {escape} = fightProof(v,proof,width,height,{calls:0,triangles:0})
    assert.ok(escape.x>=22 && escape.x<=width-22 && escape.y>=110 && escape.y<=height-80)
    tap(escape)
    v.tick(0.8)
    assert.equal(v.goal,'Sack drop · Clear')
    v.tick(0.84)
    assert.equal(q.stats.opens,1)
    assert.equal(f.hp,1)
    tap(v.target)
    for (let i=0; i<120 && !v.fight.ended; i++) v.tick(0.06)
    v.dispose()
    assert.deepEqual(ends,['won'])
  }
})

test('a guaranteed hit cannot defeat the guard without a dodge',()=>{
  let seed=83
  const random=()=>(seed=seed*16807%2147483647)/2147483647
  const duel=encounter({hero:heroAt(99),phase:2,losses:2,random})
  for(let i=0;i<4000 && !duel.ended;i++) {
    if(i%5===0) duel.attack()
    duel.tick(20)
  }
  assert.equal(duel.q.status,'lost')
})
