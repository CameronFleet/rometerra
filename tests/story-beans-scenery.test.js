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
const { story,places } = await import('../stories/beans/story.js'), { rehearse } = await import('../stories/parts/rehearse.js')
const { neighbourhood } = await import('../stories/parts/sight.js')
const { recommended } = await import('./fixtures/stories/parts/bout.js')
for (const y of yards) if (y.solid && Object.values(places).some(p=>Math.hypot(y.x-p.x,y.z-p.z)<40)) {
  const m = new T.Mesh(new T.BoxGeometry(y.w*1.5,3.2,y.d*1.5),new T.MeshBasicMaterial())
  m.position.set(y.x,elevation(y.x,y.z)+1.6,y.z)
  m.rotation.y = y.yaw
  town.add(m)
}
town.updateMatrixWorld(true)
delete globalThis.document // the story itself runs as in the other tests

test('no stall or cart within nine metres of the purse',()=>{
  for (const y of yards) if (y.solid) assert.ok(Math.hypot(y.x-places.tomb.x,y.z-places.tomb.z)-y.r>9,y.kind+' '+[y.x-places.tomb.x,y.z-places.tomb.z])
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
      if (before!==action.id || !world?.expected || n%4) continue
      trial.draw(.1)
      seen.add(action.id)
      if (world.view.blocked) bad.set(action.id,world.view.blocked)
      const p = world.targets[world.expected]
      city.press(p.x,p.y)?.(p.x,p.y,false,.1)
    }
    assert.ok(!trial.action,'reached the end, not '+trial.action?.id)
    for (const id of ['sheet','robbers','cart','guest']) assert.ok(seen.has(id),id)
    assert.deepEqual([...bad],[])
  } finally { trial.dispose() }
})
