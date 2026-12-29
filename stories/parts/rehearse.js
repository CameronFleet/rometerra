// Test only. The map, story runtime, route, save reader and raycasts are
// the game's. Only the storage and the surrounding UI are local to a run.
import * as T from 'three'
import { catalogue } from '../../src/map/map.js'
import { elevation } from '../../src/map/geography.js'
import { journey } from '../../src/map/roads.js'
import { nearest } from '../../src/city/world.js'
import { restore, replaceSave } from '../../src/game/game.js'
import { saveFile } from '../../src/map/mapsave.js'
import { registerStory, current } from '../engine.js'
import { runtime } from '../runtime.js'
import { viewport } from './props.js'

const registered = new WeakMap()
function observe(story) {
  if (registered.has(story)) return registered.get(story)
  const run = {}
  run.spec = registerStory({ ...story, world:async () => {
    const module = await story.world()
    return { mount(ctx) {
      const world = module.mount(ctx)
      run.world = world
      return world
    } }
  } })
  registered.set(story,run)
  return run
}

function offline() {
  const root = new T.Scene()
  const [clientWidth,clientHeight] = viewport()
  const camera = new T.PerspectiveCamera(49,clientWidth/clientHeight,1,470)
  return { rootAt:()=>root, camera, faces:0, renderer:{ domElement:{ clientWidth,clientHeight } },
    draw(shot,p) {
      camera.position.fromArray(shot?.eye || [p.x,p.y+6,p.z+8])
      camera.lookAt(...(shot?.aim || [p.x,p.y+1,p.z]))
      camera.fov = shot?.fov || 49
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      root.updateMatrixWorld()
    }
  }
}

export function rehearse(story,s,view = offline()) {
  const run = observe(story), {id} = story
  const p = { ...nearest(s), y:0 }
  const files = new Map(), key = 'trial'
  const store = { getItem:k=>files.get(k) ?? null, setItem:(k,v)=>files.set(k,v) }
  let city, path = [], arrived, time = 0, panel, notices = []
  const save = () => {
    // As in main.js, a walk can be halfway between two valid cells.
    Object.assign(s,nearest(p))
    files.set(key,JSON.stringify(saveFile(s)))
  }
  const stop = () => { path = []; arrived = null }
  function travel(to) {
    const road = journey(p,to,view.yaw)
    if (!road) throw Error('No street route to '+JSON.stringify(to))
    path = road
    arrived = to.arrival
    if (!path.length) { stop(); to.arrival?.() }
  }
  const host = {
    s,p,view,save,stop,travel,mapExtras:[],source:()=>({store,key}),
    notify:text=>notices.push(text), hud(){}, close:()=>panel=null,
    btn:(text,cmd)=>cmd, actions:a=>a, display:(_,title,body)=>panel=body
  }
  function load() {
    host.mapExtras.length = 0
    run.world = null
    city = runtime(host,[run.spec])
  }
  function reload() {
    const copy = restore(files.get(key),null)
    if (!copy) throw Error('Save rejected')
    city.dispose()
    stop()
    replaceSave(s,copy)
    Object.assign(p,{x:s.x,z:s.z})
    load()
  }
  function step(dt) {
    time += dt
    let left = 4.4*dt
    while (path.length && left>0) {
      const a = path[0], d = Math.hypot(a.x-p.x,a.z-p.z)
      if (d<=left) { Object.assign(p,path.shift()); left -= d }
      else {
        p.x += (a.x-p.x)*left/d
        p.z += (a.z-p.z)*left/d
        left = 0
      }
      if (!path.length) {
        const done = arrived
        stop()
        done?.()
      }
    }
    p.y = view.floor?.(p.x,p.z) ?? elevation(p.x,p.z)
    city.frame(dt)
  }
  function draw(dt) {
    if (view.draw) view.draw(city.shot,p)
    else if (city.shot) view.sweep(city.shot)
    else view.render(p,path,null,null,time,dt,null)
  }
  function start() {
    const pin = catalogue({ state:s, extras:host.mapExtras }).find(e=>e.act==='storyContact '+id)
    if (!pin || !city.contact(id)) throw Error('Missing map contact '+id)
  }
  function talk() {
    if (!panel?.includes('storyStart '+id) || !city.start(id)) throw Error('Could not start '+id+' '+notices)
    panel = null
  }
  function replay() {
    if (!JSON.stringify(city.rows()).includes('storyReplay '+id) || !city.replayStory(id)) throw Error('No Journal replay')
    const token = s.receipts.stories.slots[id].token
    if (!panel?.includes('storyReplay '+id+' '+token) || !city.replayStory(id,token)) throw Error('Replay refused')
  }
  save()
  load()
  return {
    s,p,view,files,start,talk,replay,reload,step,draw,travel,stop,notices,
    get pending() { return !!panel }, get walking() { return !!path.length },
    get action() { return current(s,id) }, get world() { return run.world },
    get city() { return city },
    dispose() { city.dispose(); stop(); run.world = null }
  }
}
