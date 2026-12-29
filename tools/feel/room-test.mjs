import test from 'node:test'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import * as T from 'three'
import { fresh } from '../../src/game/game.js'
import { inspect } from './frame.mjs'
import { frameChecks, score } from './score.mjs'

export const treasury=process.env.SATURN_GAME ? pathToFileURL(resolve(process.env.SATURN_GAME)+'/') : new URL('../../',import.meta.url)
export const {story:saturn}=await import(new URL('stories/saturn/story.js',treasury))
const noop=()=>{}
function screen(w,h) {
  const brush={fillRect:noop,createRadialGradient:()=>({addColorStop:noop})}
  globalThis.innerWidth=w
  globalThis.innerHeight=h
  const bars=[]
  globalThis.getComputedStyle=()=>({opacity:1})
  globalThis.document={body:{hasAttribute:()=>false},querySelectorAll:q=>q.startsWith('button')?bars:[],
    createElement:()=>({getContext:()=>brush})}
  const bar=(left,top,width,height)=>bars.push({id:'storyCaption',matches:()=>false,
    getBoundingClientRect:()=>({left,top,width,height,right:left+width,bottom:top+height})})
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(49,w/h,1,470)
  const ctx={THREE:T,scene:new T.Group(),s:fresh(),floor:()=>0,prompt:noop,say:noop,still:true,
    camera:{release:noop,hold(eye,aim){
      camera.position.copy(eye)
      camera.lookAt(aim)
      camera.updateMatrixWorld()
    }}}
  scene.add(ctx.scene)
  function sample(feel={}) {
    scene.updateMatrixWorld()
    camera.updateMatrixWorld()
    return inspect({ctx,scene,camera,people:new WeakMap(),targets:{},feel,grid:false})
  }
  return {ctx,scene,camera,sample,bar}
}

const findings=f=>frameChecks(f).filter(i=>i.code.startsWith('room-'))
function broken(f) {
  const issues=findings(f)
  assert.deepEqual(issues.map(i=>i.code),['room-sky','room-wall'],JSON.stringify(f.room))
  for (const i of issues) {
    assert.equal(i.level,'red')
    assert.match(i.text,/%.*left.*right.*top/)
  }
}

test('the treasury count, aisle and bronze doors on both screens',async t=>{
  const story=saturn
  if (!story) return t.skip('Set SATURN_GAME to a treasury game')
  const {mount}=await story.world()
  for (const [w,h] of [[390,844],[1280,800]]) for (const id of ['rack','gold','threshold']) {
    const {ctx,scene,bar,sample}=screen(w,h)
    const width=Math.min(w,520)
    bar((w-width)/2,8,width,52)
    const step=story.actions.find(a=>a.id===id)
    ctx.hero=story.places[step.goal.place]
    ctx.data=id==='rack'?{rails:{bars:1}}:{}
    ctx.s.quests['st-saturn']={at:step.at,flags:{}}
    ctx.s.receipts={stories:{slots:{saturn:{data:ctx.data}},paid:{}}}
    const world=mount(ctx)
    try {
      world.tick(.1)
      world.tick(.1)
      world.tick(.1)
      const frame=sample()
      assert.equal(frame.room.holes,0,id+' at '+w)
      assert.ok(frame.room.samples<216)
      assert.deepEqual(findings(frame),[])
      if (id!=='threshold') continue
      const root=ctx.scene.children[0]
      const wall=root.children.find(o=>o.position.z===-1.16)
      assert.ok(wall)
      // Keep the actual doors, floor and cast. A city wall behind the
      // stage must never close the gap left by the missing masonry.
      const city=new T.Mesh(new T.BoxGeometry(200,200,1),new T.MeshBasicMaterial({color:0xfff1d8}))
      city.position.copy(root.position)
      city.position.z-=30
      scene.add(city)
      wall.children[0].visible=false
      const bare=sample()
      const slab=new T.Mesh(new T.BoxGeometry(2,9,.2),new T.MeshBasicMaterial())
      slab.position.set(0,4,-1.16)
      root.add(slab)
      const narrow=sample()
      broken(bare)
      broken(narrow)
      assert.ok(narrow.room.holes<=bare.room.holes)
      t.diagnostic(w+' px, missing wall '+bare.room.holes+'/'+bare.room.samples+', narrow slab '+narrow.room.holes+'/'+narrow.room.samples)
    } finally { world.dispose() }
  }
})

test('room signals, clipping, faded and hidden walls, bars and no-input films',()=>{
  const {ctx,scene,camera,sample,bar}=screen(600,600)
  camera.fov=90
  camera.updateProjectionMatrix()
  const wall=new T.Mesh(new T.PlaneGeometry(24,24),new T.MeshBasicMaterial())
  wall.position.z=-10
  ctx.scene.add(wall)
  const indoor=()=>sample({room:true})
  assert.equal(indoor().room.holes,0)
  for (const hide of [
    ()=>wall.visible=false, ()=>wall.layers.set(1), ()=>wall.material.visible=false,
    ()=>wall.material.colorWrite=false, ()=>wall.position.z=-.5, ()=>wall.position.z=-500,
    ()=>Object.assign(wall.material,{transparent:true,opacity:.8})
  ]) {
    wall.visible=wall.material.visible=wall.material.colorWrite=true
    wall.layers.set(0)
    wall.position.z=-10
    hide()
    broken(indoor())
  }
  assert.equal(sample().room,undefined)
  assert.deepEqual(findings({...sample(),pixels:{samples:1,sky:100,flat:100,surfaces:[]}}),[])
  camera.position.y=-74
  broken(sample())
  camera.position.y=0
  ctx.scene.position.y=-74
  broken(sample())
  ctx.scene.position.y=0
  const root=new T.Group()
  root.position.y=-74
  ctx.scene.add(root)
  broken(sample())
  root.visible=false
  assert.equal(sample().room,undefined)
  document.body.hasAttribute=key=>key==='data-story-room'
  const film={...sample(),film:true,index:0}
  const row=score({frames:[film],taps:[],casts:[],moves:[],seconds:2,films:[2],awards:[],finished:true})
  assert.equal(row.colour,'red')
  assert.equal(row.issues[0].frame,0)
  assert.ok(row.issues.some(i=>i.text.startsWith('Sky inside a room')))
  assert.ok(row.issues.some(i=>i.text.startsWith('Wall missing behind an indoor scene')))
  wall.material.opacity=1
  wall.scale.y=.7
  wall.position.y=-1.65
  broken(sample())
  bar(0,0,600,100)
  assert.equal(sample().room.samples,180)
  assert.deepEqual(findings(sample()),[])
  scene.clear()
})

test('a slit, window, open door and overhead cutaway stay clear',()=>{
  const {ctx,camera,sample}=screen(600,600)
  camera.fov=90
  camera.updateProjectionMatrix()
  const panel=(x,y,w,h)=>{
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial())
    mesh.position.set(x,y,-10)
    ctx.scene.add(mesh)
  }
  for (const [width,height,bottom] of [[1.4,20,-10],[5,4,-2],[4,13,-10]]) {
    ctx.scene.clear()
    for (const side of [-1,1]) panel(side*(5+width/4),0,10-width/2,20)
    const top=bottom+height
    if (top<10) panel(0,(10+top)/2,width,10-top)
    if (bottom>-10) panel(0,(bottom-10)/2,width,bottom+10)
    const frame=sample({room:true})
    assert.ok(frame.room.holes>0)
    assert.deepEqual(findings(frame),[])
  }
  ctx.scene.clear()
  panel(0,-1,20,18)
  assert.deepEqual(findings(sample({room:true})),[])
  ctx.scene.clear()
  panel(0,3,20,14)
  assert.deepEqual(findings(sample({room:true})).map(i=>i.code),['room-wall'])
  ctx.scene.clear()
  panel(0,-3,20,14)
  const open=sample({room:true})
  broken(open)
  camera.rotation.x=ctx.scene.rotation.x=-Math.PI/3
  const down=sample({room:true})
  assert.equal(down.room.holes,open.room.holes)
  assert.deepEqual(findings(down),[])
})
