import { test } from 'node:test'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { Group, PerspectiveCamera } from 'three'
import { fresh } from '../src/game/game.js'
import { journey } from '../src/map/roads.js'
import { runtime } from '../stories/runtime.js'
import { registerStory } from '../stories/engine.js'
import { reed } from './fixtures/stories/play.js'
import { nearest, route, walkable, distance, venues } from '../src/city/world.js'
import { companions } from '../stories/follow.js'
import { along } from '../stories/parts/along.js'

test('detour, slosh, Leave, rejoin and finish on real streets', () => {
  const { x,door:z } = venues.baths
  const start = nearest({ x:x-15,z:z+9 }), to = nearest({ x,z:z+6 })
  const hero = { ...start,yaw:0 }
  const road = route(start,to)
  let done, saved = {}, spills = 0
  const ctx = {
    scene:new Group(), hero, floor:(x,z)=>walkable(Math.round(x),Math.round(z)) ? 0 : null,
    prompt(){}, sound:k=>{ if (k==='water') spills++ },
    checkpoint:d=>{ saved = structuredClone(d); return true },
    commit:(_,e)=>{ done=e; return {ok:true} }
  }
  const people = companions(ctx)
  ctx.follow = people.follow
  const open = () => {
    ctx.data = saved
    return along(ctx,'water',{ to,guide:'runner',company:['porter'],spots:['first','second'],carry:true })
  }
  let world = open()
  function step(p) {
    Object.assign(hero,p)
    world.tick(.1)
    people.tick(.1)
    const guide = ctx.scene.getObjectByName('runner')
    assert.ok(distance(guide.position,hero)<=4)
    assert.equal(ctx.floor(guide.position.x,guide.position.z),0)
  }
  step(start)
  step(road[0])
  step(start)
  assert.equal(spills,1)
  assert.ok(saved.spilled)
  world.dispose()
  assert.ok(!people.active)
  assert.equal(ctx.scene.children.length,0)
  world = open()
  for (let i=0; i<10; i++) step(start)
  assert.equal(saved.spilled,false)
  for (const p of road) {
    if (done) break
    step(p)
    if (saved.found===1 && !ctx.data.found) {
      world.dispose()
      world = open()
    }
  }
  for (let i=0; i<10 && !done; i++) step(to)
  assert.equal(done.found,2)
  assert.ok(done.carried)
  world.dispose()
  assert.equal(ctx.scene.children.length,0)
})

test('a street tap reaches the hollow centre of a find at eight metres, never beyond', async () => {
  const here = reed.places.stall, to = nearest({x:here.x+140,z:here.z+40})
  const camera = new PerspectiveCamera(49,390/844,.1,470)
  const root = new Group(), p = { ...here }, s = fresh()
  const host = { s,p,view:{ camera,faces:0,rootAt:()=>root,renderer:{domElement:{clientWidth:390,clientHeight:844}} },
    close(){},save(){},hud(){},notify(){},source:()=>({key:'tab',raw:null}) }
  const spec = registerStory({ ...reed, places:{ ...reed.places, to },
    actions:[{ id:'road',at:0,type:'object',safe:true,goal:{place:'to',verb:'Go',text:'Find brass.'} }],
    world:async()=>({ mount:ctx=>along(ctx,'road',{to,spots:Array(8).fill('Brass')}) }) })
  const city = runtime(host,[spec])
  try {
    assert.ok(city.start('reed'))
    await city.ready
    city.frame(.1)
    const mark = root.getObjectByName('Brass')
    const {x,y,z} = mark.position
    camera.position.set(x,y+2,z+10)
    camera.lookAt(x,y,z)
    camera.updateMatrixWorld()
    Object.assign(p,{x,z:z+8.01})
    assert.equal(city.press(195,422),undefined)
    p.z = z+8
    assert.equal(city.atGoal,false)
    assert.equal(city.press(0,0),undefined)
    const up = city.press(195,422)
    assert.ok(up)
    assert.ok(up(195,422,false,.1))
    assert.equal(s.receipts.stories.slots.reed.data.found,1)
    assert.equal(mark.visible,false)
    assert.equal(city.press(195,422),undefined)
  } finally { city.dispose() }
})

test('Double Toll finds divide both long Go journeys evenly, including a sparse hint list',
  { skip: !process.env.BATHS_GAME }, async () => {
    const { places } = await import(pathToFileURL(resolve(process.env.BATHS_GAME,'stories/baths/story.js')))
    for (const [from,to,count] of [[places.street,places.ball,32],[places.yard,places.pegs,32],[places.street,places.ball,2]]) {
      const hero = { ...from,yaw:0 }, scene = new Group(), pickups = []
      const path = journey(hero,to)
      let result, walked = 0
      const world = along({hero,scene,data:{},floor:()=>0,prompt(){},checkpoint:()=>true,
        sound(name) {
          if (name!=='coin') return
          const mark = scene.getObjectByName('Ring').position
          assert.ok(distance(hero,mark)<1.25)
          pickups.push({ ...mark,walked })
        },
        commit(_,e) { result=e; return {ok:true} }
      },'road',{to,spots:Array(count).fill('Ring')})
      world.tick(.1)
      for (const next of path) {
        const start = {...hero}, d = distance(start,next), n = Math.ceil(d/.6)
        for (let i=1; i<=n; i++) {
          hero.x=start.x+(next.x-start.x)*i/n
          hero.z=start.z+(next.z-start.z)*i/n
          walked+=d/n
          world.tick(.1)
        }
      }
      const total = Math.max(count,Math.ceil(walked/60)-1)
      const gap = walked/(total+1)
      console.log(Math.round(walked)+' m, '+pickups.length+' finds, '+gap.toFixed(2)+' m apart')
      assert.equal(result?.found,count)
      assert.equal(pickups.length,total)
      assert.ok(gap<=60)
      let last = from, alongRoad = 0
      for (const next of path) {
        const d = distance(last,next)
        while (pickups.length) {
          const index = total-pickups.length+1
          const k = (index*gap-alongRoad)/d
          if (k>1+1e-6) break
          const mark = pickups.shift()
          assert.ok(k>=-1e-6)
          assert.ok(distance(mark,{x:last.x+k*(next.x-last.x),z:last.z+k*(next.z-last.z)})<1e-5,
            JSON.stringify({index,mark,k,last,next,gap}))
          assert.ok(Math.abs(mark.walked-index*gap)<2,JSON.stringify({index,mark,gap}))
        }
        alongRoad+=d
        last=next
      }
      assert.equal(pickups.length,0)
      world.dispose()
    }
  })
