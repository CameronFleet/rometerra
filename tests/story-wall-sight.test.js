import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { city } from '../art.js'
import { fresh } from '../src/game/game.js'
import { objects } from '../src/city/world.js'
import { great } from '../src/landmarks/great.js'
import { deck } from '../src/landmarks/landmarks.js'
import { elevation } from '../src/map/geography.js'
import { unpack } from '../src/landmarks/landmark-view.js'
import { thingsOf } from '../src/buildings/kit-view.js'
import { bench } from '../tools/street/kit/parts.js'
import { ring } from '../stories/ring.js'
import { actions, places } from '../stories/wall/story.js'
import { mount } from '../stories/wall/world.js'

const sizes=[[390,844],[844,390],[1280,800]]
const foot=(x,z)=>elevation(x,z)+deck(x,z)

// Build the three sites from the city's own models. The large map's
// picking volumes are invisible, so load its near triangles instead.
async function buildings() {
  if (!great.colosseum) {
    const pen=new Proxy({}, {get:(t,k)=>k==='measureText'?()=>({width:10}):
      /Gradient/.test(k)?()=>({addColorStop(){}}):t[k]||(()=>{})})
    globalThis.document={createElement:()=>({getContext:()=>pen,style:{}})}
    try {
      const scene=new T.Scene()
      const {picks}=city(scene)
      scene.updateMatrixWorld(true)
      return picks.filter(m=>['ludus','eastshields','colosseum'].includes(m.name))
    } finally {delete globalThis.document}
  }
  const list=[]
  const o=great.colosseum
  const arena=new T.Group()
  arena.position.set(o.x,o.base,o.z)
  arena.rotation.y=o.yaw
  for (const key of ['inside','outside']) {
    const {take}=await import('../models/great-colosseum-'+key+'.js')
    for (const part of take()) {
      const mesh=new T.Mesh(unpack(part))
      mesh.position.fromArray(part.mid)
      mesh.scale.setScalar(part.unit)
      mesh.name='colosseum'
      arena.add(mesh)
      list.push(mesh)
    }
  }
  arena.updateMatrixWorld(true)
  for (const [id,set] of [['ludus','arenas'],['eastshields','farms']]) {
    const kit=await import('../src/buildings/kit-'+set+'.js')
    const {plan}=await import('../models/kit-'+set+'-far.js')
    const {default:models}=await import('../tools/street/models/kit-'+set+'.js')
    const lot=objects.find(o=>o.kind===id)
    for(const piece of kit.places([{...lot,id,w:lot.width,d:lot.depth}])) {
      for(const group of thingsOf(piece,plan)) for(const p of group.parts) {
        const b=bench(T,7,true)
        models.pieces[p.k].draw(b)
        const mesh=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(b.pos,3)))
        mesh.name=id
        mesh.position.set(p.x,p.y,p.z)
        mesh.rotation.y=p.yaw
        mesh.scale.set(p.sx,p.sy,p.sz)
        mesh.updateMatrixWorld()
        list.push(mesh)
      }
    }
  }
  return list
}

function visit(step,rivets=false) {
  const s=fresh(),scene=new T.Group(),lines=[]
  s.quests['st-wall']={at:step.at,flags:{wall:'both',kit:'shield',bout:'lost'}}
  let shot,film,bout
  const ctx={s,scene,hero:places[step.goal.place],data:{},floor:foot,
    camera:{hold(eye){shot=eye.clone()},release(){shot=null}},
    prompt(verb,fn,{text}){lines.push({verb,text,shot})},
    clearing(){},has(key){return rivets && key==='rivets'},checkpoint(){},sound(){},
    play(m){film=m;m.run(ctx,0)},
    fight(def,options){bout=ring(ctx,def,options)},
    act(id,ev,after){film=after;return {ok:true}}
  }
  const world=mount(ctx)
  const tick=()=>{world.tick(0.05);scene.updateMatrixWorld(true)}
  const touch=key=>{
    const anchor=world.spots.get(key).anchor
    world.tap({point:anchor.getWorldPosition(new T.Vector3())})
  }
  return {world,scene,tick,touch,lines,get film(){return film},get bout(){return bout},
    stop(){bout?.leave();world.dispose()}}
}

// Preselect triangles near each action in the same coordinates as the
// actor. Check the volume above the paving, including both sides of a wall.
function nearby(meshes,root) {
  const local=root.matrixWorld.clone().invert()
  const out=[],tri=new T.Triangle()
  const area=new T.Box3(new T.Vector3(-6,0.18,-5),new T.Vector3(6,4,6))
  for(const mesh of meshes) {
    const mat=local.clone().multiply(mesh.matrixWorld)
    const {index,attributes:{position:p}}=mesh.geometry
    if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
    if(!mesh.geometry.boundingBox.clone().applyMatrix4(mat).intersectsBox(area))continue
    const at=(v,i)=>v.fromBufferAttribute(p,index?index.getX(i):i).applyMatrix4(mat)
    for(let i=0;i<(index?.count||p.count);i+=3){
      at(tri.a,i)
      at(tri.b,i+1)
      at(tri.c,i+2)
      if(area.intersectsTriangle(tri))out.push(tri.clone())
    }
  }
  return out
}

// Project every corner of the box and check the sightlines, including
// the two feet. A point can be in the frame but behind the wall.
function visible(box,world,triangles) {
  const {root,camera}=world
  const eye=root.worldToLocal(camera.position.clone()),ray=new T.Ray(eye)
  const hit=new T.Vector3()
  for(const x of [box.min.x,box.max.x]) for(const y of [box.min.y,box.max.y]) for(const z of [box.min.z,box.max.z]){
    const corner=new T.Vector3(x,y,z)
    const point=root.localToWorld(corner.clone()).project(camera)
    assert.ok(Math.abs(point.x)<1 && Math.abs(point.y)<1 && Math.abs(point.z)<1,'cropped '+point.toArray())
    ray.lookAt(corner)
    for(const t of triangles) if(ray.intersectTriangle(t.a,t.b,t.c,false,hit))
      assert.ok(hit.distanceTo(eye)>corner.distanceTo(eye),'foreground at '+hit.toArray())
  }
}

const stone=await buildings()
for(const [width,height] of sizes) test('Lucius clears the city at all 19 steps at '+width,()=>{
  globalThis.innerWidth=width
  globalThis.innerHeight=height
  const cuts=[]
  for(const step of actions){
    const v=visit(step)
    for(let j=0;j<4;j++)v.tick()
    const {root,match}=v.world
    const triangles=nearby(stone,root)
    const checkActor=hero=>{
      assert.ok(hero,step.id)
      const box=new T.Box3()
      const inv=root.matrixWorld.clone().invert()
      hero.traverseVisible(o=>{
        if(!o.isMesh || o.name.startsWith('light-') || o.parent.userData.grip)return
        const p=o.geometry.attributes.position
        const mat=inv.clone().multiply(o.matrixWorld),pt=new T.Vector3()
        for(let i=0;i<p.count;i++)box.expandByPoint(pt.fromBufferAttribute(p,i).applyMatrix4(mat))
      })
      box.min.y=Math.max(0.18,box.min.y)
      assert.ok(!box.isEmpty(),step.id)
      if(step.id==='passage'){
        assert.ok(triangles.length>0)
        visible(box,v.world,triangles)
      }
      if(triangles.some(t=>box.intersectsTriangle(t))) cuts.push(step.id+' '+hero.name)
    }
    const check=()=>{
      v.scene.updateMatrixWorld(true)
      let hero=match?.hero.g
      if(!hero)root.traverseVisible(o=>{if(o.name==='Lucius')hero=o})
      checkActor(hero)
      // Both began as hero rigs. Give each man his own clearance check.
      if(step.id==='fees' || step.id==='reveal') checkActor(root.getObjectByName('Segomar'))
    }
    check()
    if(step.id==='fees'){
      while(v.world.speaking)v.world.tap({})
      for(const key of ['tie','purse']){
        v.touch(key)
        for(let j=0;j<11;j++){v.tick();check()}
      }
    }
    if(step.id==='passage' || step.id==='fresh'){
      while(v.world.speaking)v.world.tap({})
      if(step.id==='passage'){
        v.touch('lamp')
        for(let j=0;j<11;j++)v.tick()
        const bolt=v.world.spots.get('bolt').anchor.parent
        const from=bolt.position.x
        v.touch('bolt')
        for(let j=0;j<=10;j++){v.tick();check()}
        assert.ok(bolt.position.x>from+0.65,'beam did not slide')
      } else v.touch('leftRail')
    }
    if(v.film) for(let t=0;t<=v.film.seconds;t+=0.5){v.film.run({},t);check()}
    v.stop()
  }
  assert.deepEqual([...new Set(cuts)],[])
})

for(const [width,height] of sizes) test('palm opens on Lucius and the umpire before the first frame at '+width,()=>{
  globalThis.innerWidth=width
  globalThis.innerHeight=height
  const v=visit(actions.find(a=>a.id==='palm'))
  const {root,camera,spots}=v.world
  assert.ok(v.lines.length && v.lines[0].shot)
  assert.ok(v.lines[0].shot.distanceTo(root.position)<7)
  assert.ok(root.visible)
  const hero=root.getObjectByName('Lucius')
  const wrist=spots.get('wrist').anchor
  for(const [object,height] of [[hero,1.8],[wrist,0]]){
    const p=object.localToWorld(new T.Vector3(0,height,0)).project(camera)
    assert.ok(Math.abs(p.x)<1 && p.y>-.5 && p.y<.8 && Math.abs(p.z)<1)
  }
  v.stop()
})

for(const [width,height] of sizes) test('the practice offer stays inside the yard at '+width,()=>{
  globalThis.innerWidth=width
  globalThis.innerHeight=height
  const v=visit(actions.find(a=>a.id==='practice'))
  const {root,camera,spots}=v.world
  for(let i=0;i<4;i++)v.tick()
  while(v.world.speaking)v.world.tap({})
  v.tick()
  const triangles=nearby(stone,root)
  const inspect=()=>{
    v.scene.updateMatrixWorld(true)
    const eye=root.worldToLocal(camera.position.clone())
    assert.ok(eye.length()<9,'outside yard')
    const people=[root.getObjectByName('Lucius'),...['rusticus','bis'].map(k=>spots.get(k).anchor.parent)]
    const cloak=spots.get('collar').anchor.parent
    const project=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    for(const obj of [...people,cloak]){
      const box=new T.Box3()
      obj.traverseVisible(o=>{
        if(!o.isMesh || o.name.startsWith('light-') || o.parent.name.startsWith('light-'))return
        const p=o.geometry.attributes.position
        const mat=project.clone().multiply(o.matrixWorld),pt=new T.Vector3()
        for(let i=0;i<p.count;i++)box.expandByPoint(pt.fromBufferAttribute(p,i).applyMatrix4(mat))
      })
      assert.ok(box.min.x>-1 && box.max.x<1 && box.min.y>-.6 && box.max.y<.76,JSON.stringify(box))
      assert.ok(box.max.y-box.min.y>(obj===cloak ? .16 : .32))
      const centre=root.worldToLocal(obj.localToWorld(new T.Vector3(0,obj===cloak?-.6:1.65,0)))
      visible(new T.Box3().setFromCenterAndSize(centre,new T.Vector3(.26,.32,.26)),v.world,triangles)
    }
  }
  inspect()
  for(const key of ['rusticus','bis']){
    v.touch(key)
    assert.ok(v.world.match)
    v.bout.leave()
    inspect()
  }
  assert.ok(v.lines.every(line=>!line.text.includes('partner') || line.shot),'prompt before the camera')
  v.stop()
})

// The portrait capture fits over 30 characters on its first line.
// Reserve space for wider letters and wrap only at word boundaries.
for(const [width,height] of sizes) test('shield prompts fit two short lines at '+width,()=>{
  globalThis.innerWidth=width
  globalThis.innerHeight=height
  for(const rivets of [false,true]){
    const v=visit(actions.find(a=>a.id==='shield'),rivets)
    for(let i=0;i<4;i++)v.tick()
    while(v.world.speaking)v.world.tap({})
    v.world.tap({})
    v.touch('mould')
    assert.ok(v.lines.length>=4)
    for(const {text} of v.lines){
      const lines=['']
      for(const word of text.split(' ')){
        if(lines.at(-1).length+word.length+1>24)lines.push(word)
        else lines[lines.length-1]=(lines.at(-1)+' '+word).trim()
      }
      assert.ok(lines.length<=2,text)
    }
    v.stop()
  }
})
