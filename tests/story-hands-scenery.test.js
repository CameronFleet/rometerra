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
const { story,places } = await import('../stories/hands/story.js'), { rehearse } = await import('../stories/parts/rehearse.js')
// HANDS_PEN=dx,dz tries the yard somewhere else.
if (process.env.HANDS_STABLE) { const [x,z] = process.env.HANDS_STABLE.split(',').map(Number); places.stable.x += x; places.stable.z += z }
if (process.env.HANDS_PEN) { const [x,z] = process.env.HANDS_PEN.split(',').map(Number); places.pen.x += x; places.pen.z += z }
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

test('no stall or cart in the yard, the ring or on the practice sand',()=>{
  const near = [[places.pen,10],[places.bull,5.5],[places.stable,4],[places.arcade,4]]
  for (const y of yards) if (y.solid) for (const [p,r] of near) assert.ok(Math.hypot(y.x-p.x,y.z-p.z)-y.r>r,p.name+' '+y.kind+' '+[y.x-p.x,y.z-p.z])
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
  const was = globalThis.__circus
  globalThis.__circus = { open:({ guest,end })=>{ guest.line({ you:{} }); queueMicrotask(()=>end('won',{ home:true,state:'drive',place:2 })) } }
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
      if (world?.want) {
        if (world.due) { trial.draw(.1); const p = world.targets.rein; city.press(p.x,p.y)?.(p.x,p.y,false,.1) }
        if (n%8===0) {
          // From the lens to the horses' heads there is only sand.
          trial.draw(.1)
          let own = town.getObjectByName('Tonsor')
          while (own.parent.parent!==town && own.parent!==town) own = own.parent
          const aim = new T.Vector3(...city.shot.aim), clear = neighbourhood(town,own,aim)
          seen.add(action.id)
          for (let i=-2;i<=2;i++) for (let j=0;j<=2;j++) if (clear(camera.position,new T.Vector3(i*.5,j*.5,0).applyQuaternion(camera.quaternion).add(aim))) bad.set(action.id,(bad.get(action.id)||0)+1)
        }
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
    for (const id of ['bridle','thieves','pad','thunder','bolt','crowd','harness','reins','bend','laps','colours','hand']) assert.ok(seen.has(id),id)
    // The small map is for building only. It has no track: the race falls back to
    // the practice bend, and one corner of its picture touches a house.
    if (process.env.ROME_MAP==='1') { bad.delete('laps'); if (bad.get('bend')<=1) bad.delete('bend') }
    assert.deepEqual([...bad],[])
  } finally { globalThis.__circus = was; trial.dispose() }
})
