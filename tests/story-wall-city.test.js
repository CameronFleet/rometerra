import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { fresh, restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { fadeFigure } from '../art.js'
import { route } from '../src/city/world.js'
import { runtime } from '../stories/runtime.js'
import { begin, follow, registerStories, current } from '../stories/engine.js'
import { story, places } from '../stories/wall/story.js'
import { words } from '../stories/wall/dialogue.js'
import { legacy } from '../stories/wall/convert.js'

const specs = registerStories([story])
function oldDraw() {
  const s = fresh()
  s.quests[legacy] = {at:7}
  s.games = {sand:{type:'gaul',men:{segomar:[0,0,0,1]},bouts:1,last:['segomar']}}
  s.flags = {...s.flags,'sand-won':true}
  return restore(JSON.stringify(saveFile(s)),null)
}

// No renderer or stage shortcut. Use the supplied runtime for contact,
// transfer of camera, walking each route, picking, films and step changes.
for (const [width,old] of [[390,false],[844,false],[1280,false],[390,true],[1280,true]]) test('tracked city walk at '+width+' from '+(old?'an old draw':'Gaius'), async ()=>{
  const s = old ? oldDraw() : fresh()
  const before = structuredClone(s.games?.sand)
  const gold = s.gold
  const p = {...places.boards}
  const files = new Map([['tab',JSON.stringify(saveFile(s))]])
  const store = {getItem:key=>files.get(key) ?? null,setItem:(key,value)=>files.set(key,value)}
  const w = globalThis.innerWidth = width
  const h = globalThis.innerHeight = width===390 ? 844 : width===844 ? 390 : 800
  const camera = new T.PerspectiveCamera(33,w/h,0.1,400)
  const held = new T.PerspectiveCamera(49,w/h,1,470)
  const root = new T.Group()
  const miles = []
  let walkedTogether = false
  const r = runtime({
    s,p,view:{rootAt:()=>root,camera,drawnCamera:held,renderer:{domElement:{clientWidth:w,clientHeight:h}}},
    source:()=>({store,key:'tab',raw:files.get('tab')}),
    save:()=>files.set('tab',JSON.stringify(saveFile(s))),
    hud(){},notify(){},stop(){},close(){},
    travel(to) {
      const path = route(p,to)
      assert.ok(path?.length,'No walk to '+JSON.stringify(to))
      miles.push(path.length)
      for (const foot of path) {
        Object.assign(p,foot)
        r.frame(0.05)
        if (root.getObjectByName('Segomar walking out')?.visible) walkedTogether = true
      }
      to.arrival()
    }
  },specs)
  assert.ok(r.start('wall'))
  const seen = []
  function tick(n=1) {
    for (let i=0;i<n;i++) r.frame(0.05)
    root.updateMatrixWorld(true)
    if (r.shot) {
      held.fov=r.shot.fov
      held.updateProjectionMatrix()
      held.position.fromArray(r.shot.eye)
      held.lookAt(...r.shot.aim)
      held.updateMatrixWorld()
      assert.equal(r.shot.pov,true)
    }
  }
  function tap(mesh,body=false) {
    let x=0,y=0
    if (mesh) {
      const {eye,aim} = r.shot
      held.position.fromArray(eye)
      held.lookAt(...aim)
      held.updateMatrixWorld()
      const q = mesh.localToWorld(new T.Vector3(0,body ? 1.82 : 0,0)).project(held)
      assert.ok(Math.abs(q.x)<1 && Math.abs(q.y)<1,mesh.name)
      x=q.x
      y=q.y
    }
    const u=(1+x)*w/2,v=(1-y)*h/2
    const press=r.press(u,v)
    assert.ok(press,mesh?.name)
    assert.ok(press(u,v,false,0.08))
    tick()
  }
  for (let i=0;i<19 && r.goal;i++) {
    await r.ready
    const step=current(s,'wall')
    const id=step.id
    seen.push(id)
    if(id==='practice') assert.ok(r.shot,'walking camera between the kit and the partners')
    tick()
    if (r.line[2]==='Go') r.advance()
    tick(3)
    assert.ok(r.shot,id)
    if (r.line[2]==='Skip') {
      if (old) r.advance()
      else r.frame(16)
    } else {
      const speech = (words[id]?.length||0)+(['fees','shield','ladder'].includes(id)?1:id==='return'?2:0)+
        Number(!!s.receipts.stories.slots.wall.data.recap)
      for (let i=0;i<speech;i++) {
        if (r.ring) tap(root.getObjectByName('opponent'),true)
        else { assert.equal(r.line[2],'Continue',id); r.advance(); tick() }
      }
      if (['lesson','bout'].includes(id)) {
        assert.equal(r.line[2],'Leave')
        assert.match(r.health,/\d+ \/ \d+/)
        if(id==='bout') {
          r.advance()
          tick()
          assert.equal(r.ring,undefined)
          tap(root.getObjectByName('light-opponent'))
          assert.ok(r.ring)
        }
        tap(root.getObjectByName('opponent'),true)
        tick(52)
        tap(root.getObjectByName('self'),true)
        const saved=restore(files.get('tab'),null)
        assert.equal(saved.receipts.stories.slots.wall.data.judged,'lost')
        assert.ok(r.ring,'the umpire is still on the sand')
        tick(35)
      } else {
        for (let j=0;j<9 && current(s,'wall')?.id===id;j++) {
          const lights = []
          root.traverseVisible(o=>{if(o.name.startsWith('light-')) lights.push(o)})
          const order=['peg',w===390?'hilt':'boss',w===390?'rusticus':'bis','exit',w===390?'reverse':'lift','cord']
          const grip = order.map(k=>lights.find(o=>o.name==='light-'+k)).find(Boolean) || lights[0]
          if (!grip) { tick(112);break }
          const token=s.receipts.stories.slots.wall.token
          tap(grip)
          if (['light-rusticus','light-bis'].includes(grip.name)) {
            tick(52)
            tap(root.getObjectByName('self'),true)
            for(let n=0;n<36 && r.ring;n++)tick()
            assert.ok(r.shot,'walking camera on the first frame after a spar')
            assert.ok(root.getObjectByName('light-exit')?.visible)
            assert.equal(r.presentation,'hands')
            assert.notEqual(r.line[2],'Retry')
            continue
          }
          const wrote=restore(files.get('tab'),null).receipts.stories.slots.wall
          assert.ok(wrote.token>token || wrote.data.trace?.at(-1)===grip.name.slice(6),grip.name)
          tick(12)
        }
      }
    }
    if (r.line?.[2]==='Skip') r.advance()
    assert.notEqual(current(s,'wall')?.id,id,'stalled at '+id)
  }
  assert.deepEqual(seen,story.actions.slice(old?14:0).map(a=>a.id))
  assert.ok(walkedTogether)
  assert.ok(miles.length>=(old?2:6))
  assert.equal(r.goal,null)
  assert.equal(r.shot,null)
  assert.equal(s.gold,gold+20)
  assert.equal(s.quests['st-wall'].flags.bout,old?'draw':'lost')
  assert.equal(s.quests['st-wall'].flags.wall,w===390?'both':'ferox')
  if (!old) assert.equal(s.quests['st-wall'].flags.practice,w===390?'rusticus':'bis')
  assert.deepEqual(s.games?.sand,before)
  assert.equal(restore(files.get('tab'),null).quests['st-wall'].done,true)
  r.dispose()
  assert.equal(root.children.length,0)
})

// The city updates its fixed workers only while the walking lens is live.
// A zero-time refresh when a clearing opens does not finish their fade.
test('the yard and sand are clear before the first held frame, even on reload',async()=>{
  for (const id of ['shield','lesson','kit','practice','bout','return']) {
    const s=fresh(),root=new T.Group(),keeper=new T.Group()
    const step=story.actions.find(a=>a.id===id)
    const p={...places[step.goal.place]}
    let circle
    assert.ok(begin(s,'wall'))
    s.quests['st-wall'].at=step.at
    assert.ok(follow(s,'wall'))
    const run=runtime({s,p,view:{rootAt:()=>root,storyClearing(c){circle=c}},
      save(){},stop(){},hud(){},close(){},notify(){}},specs)
    await run.ready
    for(let i=0;i<15 && !run.shot;i++){
      run.frame(0.016)
      assert.ok(circle,id)
      if (!run.shot) fadeFigure(keeper,false,0.016)
    }
    assert.ok(run.shot,id)
    assert.equal(keeper.visible,false,id)
    const [x,,z]=run.shot.eye
    assert.ok(Math.hypot(x-circle.x,z-circle.z)+1<circle.r,id)
    run.dispose()
    assert.equal(circle,null)
  }
})
