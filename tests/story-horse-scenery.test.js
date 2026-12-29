import './old-stage.js'
// The real city, as the browser draws it, instead of the empty scene of the other
// tests: its houses, trees and stalls must leave every scene and both rings free.
// Stalls are drawn in streamed squares whose triangles never reach the processor,
// so sight.js cannot see them. Here they stand as boxes, half as large again.
import test from 'node:test'
import assert from 'node:assert/strict'

const paint = new Proxy({},{ get:(t,k)=>k==='measureText' ? ()=>({width:10}) : /create.*Gradient/.test(k) ? ()=>({addColorStop() {}}) :
  k==='getImageData' ? (x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}) : k in t ? t[k] : ()=>{}, set:(t,k,v)=>((t[k] = v),true) })
globalThis.document = { createElement:()=>({getContext:()=>paint,style:{},width:1,height:1}),
  body:{classList:{contains:()=>false}},fonts:{load:async()=>{},add() {}} }
globalThis.location = { hostname:'localhost',search:'?map='+(process.env.ROME_MAP||2),href:'http://localhost/' }
const T = await import('three')
const { city:build } = await import('../art.js'), town = new T.Scene()
build(town)
const { yards } = await import('../src/buildings/yards.js'), { elevation } = await import('../src/map/geography.js')
const { story,places } = await import('../stories/horse/story.js'), { rehearse } = await import('../stories/parts/rehearse.js')
const { neighbourhood } = await import('../stories/parts/sight.js')
const { walkable } = await import('../src/city/world.js')
// HORSE_AT='bay:-144,194;path:-395,-168' tries places somewhere else.
for (const row of (process.env.HORSE_AT || '').split(';').filter(Boolean)) { const [k,p] = row.split(':'), [x,z] = p.split(',').map(Number); Object.assign(places[k],{ x,z }) }
const { recommended } = await import('./fixtures/stories/parts/bout.js')
for (const y of yards) if (y.solid && Object.values(places).some(p=>Math.hypot(y.x-p.x,y.z-p.z)<40)) {
  const m = new T.Mesh(new T.BoxGeometry(y.w*1.5,3.2,y.d*1.5),new T.MeshBasicMaterial())
  m.position.set(y.x,elevation(y.x,y.z)+1.6,y.z)
  m.rotation.y = y.yaw
  town.add(m)
}
town.updateMatrixWorld(true)
// The painted river lies on the bank: level, and nothing of the street may stick out of it.
function sheet(bad) {
  let own = town.getObjectByName('Lucius')
  while (own && !own.userData.stage) own = own.parent
  const p = new T.Vector3()
  for (let x=-9;x<=9;x+=1.5) for (let z=-10.5;z<=2.5;z+=1.3) {
    own.localToWorld(p.set(x,0,z))
    if (elevation(p.x,p.z)>own.position.y-.05) bad.set('ground through the water',[x,z])
    // (One wall end stands at the far corner of the water, 14 m from him: seen in the pictures of 26 December and left.)
    if (Math.hypot(x,z)<13 && !walkable(Math.round(p.x),Math.round(p.z))) bad.set('built on in the water',[x,z])
    for (const y of yards) if (Math.hypot(y.x-p.x,y.z-p.z)<y.r) bad.set(y.kind+' in the water',[x,z])
  }
}
delete globalThis.document // the story itself runs as in the other tests

test('no stall, shed or cart in a scene or a ring',()=>{
  const near = { field:4,range:5.8,altar:3,pens:4,path:4,bank:7,bay:4,hall:3,gate:4,tombs:5.8,bend:5.8,desk:3 }
  const hits = Object.entries(near).flatMap(([k,r])=>yards.filter(y=>y.solid && Math.hypot(y.x-places[k].x,y.z-places[k].z)-y.r<r).map(y=>k+' '+y.kind+' '+[y.x-places[k].x,y.z-places[k].z]))
  assert.deepEqual(hits,[])
})
for (const [w,h] of [[390,844],[844,390],[1280,800]]) test(w+'x'+h+' in the real city',async()=>{
  globalThis.innerWidth = w
  let seed = +process.env.SEED || 1
  Math.random = ()=>((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  globalThis.innerHeight = h
  const camera = new T.PerspectiveCamera(49,w/h,1,470)
  const view = { rootAt:()=>town,camera,faces:0,renderer:{domElement:{clientWidth:w,clientHeight:h}},draw(shot,p) {
    camera.position.fromArray(shot?.eye || [p.x,p.y+6,p.z+8])
    camera.lookAt(...(shot?.aim || [p.x,p.y+1,p.z]))
    camera.fov = shot?.fov || 49
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  } }
  const s = recommended(), trial = rehearse(story,s,view), bad = new Map(), seen = new Set()
  const step = async()=>{ await trial.city.ready; trial.step(.1); await trial.city.ready }
  let blocked, at
  try {
    trial.start()
    while (trial.walking) await step()
    trial.talk()
    for (let n=0;n<16000 && (trial.action || trial.city.filming);n++) {
      const before = trial.action?.id
      await step()
      const { world,city,action } = trial
      if (city.filming || !action) continue
      if (!city.atGoal && !trial.walking) city.advance()
      if (city.presentation==='retry') { city.advance(); continue }
      if (world?.game) {
        if (n%2) continue
        trial.draw(.1)
        if (n%6===0 && city.shot) {
          if (at!==action.id) { at = action.id; 
            let own = town.getObjectByName('Lucius') // up to the story's own group
            while (own.parent.parent!==town && own.parent!==town) own = own.parent
            blocked = neighbourhood(town,own,new T.Vector3(...city.shot.aim)) }
          seen.add(at)
          const own = new T.Vector3(...city.shot.aim)
          for (let i=-2;i<=2;i++) for (let j=-2;j<=2;j++) {
            const to = new T.Vector3(i*.45,j*.45,0).applyQuaternion(camera.quaternion).multiplyScalar(4).add(own)
            to.y = Math.max(to.y,own.y-.6)
            to.lerp(camera.position,.35)
            if (blocked(camera.position,to)) bad.set(at,(bad.get(at)||0)+1)
          }
        }
        const d = world.decision
        if (d.kind!=='wait') city.press(d.x,d.y)?.(d.x,d.y,false,.1)
        continue
      }
      if (before!==action.id || !world?.expected || n%4 && !world.creak) continue
      trial.draw(.1)
      seen.add(action.id)
      if (world.view.score) bad.set(action.id,world.view.score)
      if (action.id==='swim') sheet(bad)
      const p = world.targets[world.expected]
      if (!p) continue
      city.press(p.x,p.y)?.(p.x,p.y,false,.1)
    }
    assert.ok(!trial.action,'reached the end, not '+trial.action?.id)
    assert.deepEqual([...bad],[])
    for (const { id } of story.actions) if (!['run','track','lead'].includes(id)) assert.ok(seen.has(id),id)
  } finally { trial.dispose() }
})
