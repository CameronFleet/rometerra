import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { encounter, verdict } from '../stories/wall/fights/segomar.js'
import { safeSpot, WARN } from '../src/arena/arena.js'
import { inShape } from '../src/arena/foes.js'
function drive(skill,seed,kit,event) {
  const random = () => (seed = seed*16807 % 2147483647)/2147483647
  const fight = encounter({ random, kit, event })
  const { q,me,f } = fight
  const moves = new Set()
  fight.attack()
  let saw, warnings = 0
  while (!fight.result && q.t < 251000) {
    const t = f.tele
    if (t) {
      assert.equal(fight.hint() === 'Clear',!inShape(t,me.x,me.z))
      if (saw !== t && q.t-t.start >= (skill === 'good' ? 500 : 1050)) {
        saw = t
        moves.add(t.key+(f.chain ? '2' : ''))
        assert.ok(t.ms >= WARN)
        const to = safeSpot(q,me,{ react:0 })
        assert.ok(to)
        if (skill === 'good' || skill === 'beginner' && ++warnings%5) fight.walk(to)
      }
    } else if (!f.chain && q.you.fight < 0) fight.attack()
    fight.tick(50)
  }
  assert.ok(q.you.hp > 0 && f.hp > 0)
  assert.ok(fight.result && q.t <= 120000)
  return { result:fight.result, seconds:q.t/1000, moves:[...moves], phase:q.phase, hp:f.hp }
}
test('idle, clumsy beginner and good player in both kits', () => {
  for (const kit of ['blade','shield']) for (const skill of ['idle','beginner','good']) {
    const runs = Array.from({length:10},(_,i)=>drive(skill,i+1,kit,'bout'))
    const wins = runs.filter(r => r.result === 'won').length
    console.log(kit,skill,wins,runs.map(r=>r.seconds),runs[0])
    if (skill === 'idle') assert.equal(wins,0)
    if (skill === 'good') {
      assert.ok(wins >= 6)
      assert.ok(runs.every(r => r.phase === 2 && r.moves.includes('hook2')))
    }
  }
})
test('simultaneous hands, standing call and voluntary stop cancel the exchange', () => {
  assert.equal(verdict(true,true,false),'draw')
  const ends = []
  for (const phase of [0,1,2]) {
    const bout = encounter({ phase,onEnd:r=>ends.push(r) })
    bout.tick(500)
    assert.equal(bout.q.t,0)
    bout.attack()
    bout.tick(2300)
    assert.ok(bout.f.tele)
    bout.yield()
    bout.leave()
    bout.tick(4000)
    assert.equal(bout.f.tele,null)
    assert.equal(bout.q.t,2300)
  }
  assert.deepEqual(ends,['lost','lost','lost'])
  const standing = encounter()
  standing.attack()
  standing.q.t = 119950
  standing.tick(100)
  assert.equal(standing.result,'draw')
  assert.equal(standing.q.t,120000)
})
test('all three lessons finish safely', () => {
  for (const event of ['lesson','rusticus','bis']) assert.ok(drive('good',31,'blade',event).seconds <= 85)
})

import * as T from 'three'
import { sand, recoil } from '../stories/wall/fights/sand.js'
test('renders every guard and contact on the city rigs, releases the borrowed kit', () => {
  const scene = new T.Group()
  for (const phase of [0,1,2]) {
    const view = sand({ scene },{phase})
    const { rival, hero } = view
    assert.ok(rival.g.scale.y > hero.g.scale.y*1.5)
    view.tap({ object:rival.head })
    for (let i=0;i<110;i++) view.tick(0.05)
    for (const target of [hero,rival]) for (const zone of ['helmet','body','thigh','shin','rim']) recoil(target,zone,0.5)
    scene.updateMatrixWorld()
    scene.traverse(o => assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
    view.tap({object:hero.head})
    view.tick(0.6)
    assert.equal(view.fight.result,'lost')
    view.dispose()
    assert.equal(scene.children.length,0)
  }
})

test('a real exchange can hit both safety floors, including after a phase restore',()=>{
  for (const phase of [0,1,2]) {
    const fight=encounter({phase,random:()=>0.2})
    const {q,f,me}=fight
    fight.attack()
    me.x=f.x-1.2
    me.z=f.z
    fight.tick(2200)
    // The first warning arms the bout. Place the next ordinary exchange
    // just beyond that warning with both men one point from their floors.
    while (f.tele || f.chain || f.dash || f.open>q.t) fight.tick(50)
    f.cd=0
    f.hp=f.yields+1
    q.you.hp=2
    q.you.cool=0
    q.strike=()=>({dmg:4,kind:'hit'})
    fight.tick(600)
    assert.equal(fight.result,'draw','phase '+phase)
    assert.ok(f.hp>0 && q.you.hp>0)
  }
})

import { framing } from '../stories/wall/props.js'
test('a real ground tap clears the first strip and a raised hand stops the exchange after dodging',t=>{
  const scene=new T.Group()
  const ctx={scene,camera:{hold(){}}}
  const {camera,frame}=framing(ctx,scene)
  const notices=[]
  t.mock.method(console,'warn',(...args)=>notices.push(args))
  const ring=sand({scene,camera,frame,sound(){throw Error('no mixer')}},{
    random:()=>0.52,onEnd(){throw Error('invalidated callback')}
  })
  function touch(point) {
    scene.updateMatrixWorld(true)
    const screen=point.project(camera)
    assert.ok(Math.abs(screen.x)<1 && Math.abs(screen.y)<1)
    const ray=new T.Raycaster()
    ray.setFromCamera(screen,camera)
    const hit=ray.intersectObject(scene)[0]
    assert.ok(hit)
    ring.tap(hit)
  }
  const {q,f,me}=ring.fight
  touch(ring.rival.head.getWorldPosition(new T.Vector3()))
  for(let i=0;i<56;i++)ring.tick(0.05)
  assert.ok(f.tele)
  // A safe coordinate behind a man is not a patch of visible sand.
  scene.updateMatrixWorld(true)
  const ray=new T.Raycaster()
  let stone,nearest=5.5
  for(let y=-0.42;y<=0.3;y+=0.06) for(let x=-0.84;x<=0.85;x+=0.12) {
    ray.setFromCamera({x,y},camera)
    const hit=ray.intersectObject(scene)[0]
    if(hit?.object.name!=='ground') continue
    const p=hit.point,d=Math.hypot(p.x-me.x,p.z-me.z)
    if(d>=nearest || inShape(f.tele,p.x,p.z)) continue
    stone=p
    nearest=d
  }
  assert.ok(stone)
  touch(stone)
  for(let i=0;i<26;i++)ring.tick(0.05)
  assert.equal(ring.fight.hint(),'Clear')
  assert.ok(f.tele)
  touch(ring.hero.head.getWorldPosition(new T.Vector3()))
  assert.equal(ring.fight.result,'lost')
  assert.equal(notices.length,2)
  ring.dispose()
  assert.equal(scene.children.length,0)
})

for (const [width,height] of [[390,844],[844,390],[1280,800]]) test('both fighters and a safe exit are in reach at '+width,()=>{
  globalThis.innerWidth=width
  globalThis.innerHeight=height
  for (const phase of [0,1,2]) {
    const scene=new T.Group()
    const {camera,frame}=framing({camera:{hold(){}}},scene)
    const ring=sand({scene,camera,frame},{phase,random:()=>0.52})
    const {fight}=ring
    const project=(x,y,z)=>new T.Vector3(x,y,z).project(camera)
    const inView=p=>Math.abs(p.x)<1-44/width && p.y> -0.5+44/height && p.y<0.8 && Math.abs(p.z)<1
    const checkMen=opening=>{
      for (const [actor,h] of [[ring.hero,3.15],[ring.rival,4.47]]) {
        const {x,z}=actor.g.position
        const target=project(x,actor.g.scale.y*1.85,z)
        assert.ok(inView(target),actor.g.name+' '+target.toArray())
        const size=(project(x,h,z).y-project(x,0,z).y)/2
        if (opening) assert.ok(size>=0.37 && size<=0.68,actor.g.name+' '+size)
      }
    }
    checkMen(true)
    fight.attack()
    const {q,f,me}=fight
    const warned=new Set()
    for (let i=0;i<380 && !fight.result;i++) {
      ring.tick(0.05)
      if (!f.tele || warned.has(f.tele)) continue
      checkMen(false)
      scene.updateMatrixWorld(true)
      const ray=new T.Raycaster()
      let exit=false
      for(let x=-0.84;x<=0.85&&!exit;x+=0.12) for(let y=-0.42;y<=0.3;y+=0.06) {
        ray.setFromCamera({x,y},camera)
        const hit=ray.intersectObject(scene).find(({object})=>{
          for(let o=object;o;o=o.parent) if (!o.visible) return false
          return true
        })
        if (hit?.object.name!=='ground') continue
        const p=hit.point
        if (Math.hypot(p.x-me.x,p.z-me.z)<5.5 && !inShape(f.tele,p.x,p.z)) { exit=true; break }
      }
      assert.ok(exit,'no exit for '+f.tele.key)
      warned.add(f.tele)
    }
    assert.ok(warned.size>=2)
    ring.dispose()
  }
})

test('no heads cross the phone edges on the way into the first practice warning',()=>{
  globalThis.innerWidth=390
  globalThis.innerHeight=844
  for (const event of ['lesson','rusticus','bis','bout']) {
    const scene=new T.Group()
    const {camera,frame}=framing({camera:{hold(){}}},scene,event==='bout' ? 17 : 8.4)
    const match=sand({scene,camera,frame},{event,random:()=>0.52})
    match.fight.attack()
    for(let i=0;i<=56;i++) {
      match.tick(.05)
      scene.updateMatrixWorld(true)
      scene.traverseVisible(o=>{
        if(o.name!=='Ringside spectator') return
        const head=o.localToWorld(new T.Vector3(0,1.85,0))
        for (const side of [-1,1]) {
          const edge=head.clone().addScaledVector(new T.Vector3(1,0,0).applyQuaternion(camera.quaternion),side*.55)
          assert.ok(Math.abs(edge.project(camera).x)<1,event)
        }
      })
    }
    assert.ok(match.fight.f.tele,event)
    match.dispose()
  }
})
