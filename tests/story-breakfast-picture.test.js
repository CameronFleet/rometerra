import './old-stage.js'
import { mkdirSync,writeFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { story,places,large } from '../stories/breakfast/story.js'
import { mount } from '../stories/breakfast/world.js'
import { shut } from '../src/landmarks/great.js'
import { deciding,guests,options,paths } from '../stories/breakfast/rules.js'
import { recommended } from './fixtures/stories/parts/bout.js'
import { rehearse } from '../stories/parts/rehearse.js'
import { V } from '../stories/parts/props.js'
import { clodia } from './fixtures/stories/breakfast/house.js'
import { elevation } from '../src/map/geography.js'
import { plate } from './fixtures/stories/breakfast/plate.js'

// The real runtime, cameras and presses with every touch in the story.
// BREAKFAST_PROOF_DIR writes flat-lit pictures of our own geometry.
const out = process.env.BREAKFAST_PROOF_DIR, only = process.env.BREAKFAST_ONLY?.split(',')
const all = [[390,844],[844,390],[1280,800]]
const sizes = process.env.BREAKFAST_SIZE ? [all[process.env.BREAKFAST_SIZE]] : all
for (const [w,h] of sizes) test('every touch in the picture '+w+'x'+h,async()=>{
  globalThis.innerWidth = w
  globalThis.innerHeight = h
  const s = recommended(), trial = rehearse(story,s), root = trial.view.rootAt(), lens = trial.view.camera
  // The real house stands round the garden, in the pictures and in the way of the lens.
  const house = clodia(undefined,elevation(places.court.x,places.court.z))
  if (house) root.add(house)
  const warn = console.warn
  console.warn = (...a)=>{ errors.add('warning '+(a[0]?.message || a[0])) }
  const seen = new Set(), filmed = new Set(), errors = new Set(), sheet = []
  const step = async dt=>{ await trial.city.ready; trial.step(dt); await trial.city.ready }
  const choice = w===844 ? { private:'table',aloud:'private',oratory:'scribing' } : {}
  const save = label=>{
    if (!out || only && !only.some(k=>label.startsWith(k))) return
    sheet.push([label,plate(root,lens,w,h)])
  }
  try {
    trial.start()
    while (trial.walking) await step(.1)
    trial.talk()
    for (let n=0;n<60000;n++) {
      await step(.06)
      const { world,action,city:run } = trial
      if (!action && !run.filming) break
      if (run.filming) {
        const film = seen.films ??= {}, now = film[action?.id || 'end'] = (film[action?.id || 'end'] || 0)+1
        const key = (action?.id || 'end')+'-film'+(action ? '' : now<50 ? '' : now<100 ? 2 : 3)
        // Through the whole closing picture as well, nothing of the house stands before a face.
        if (house && action && now%5===0) {
          trial.draw(.05)
          for (const [who,p] of faces(root)) {
            const q = p.clone().project(lens)
            if (Math.abs(q.x)>.9 || Math.abs(q.y)>.9 || q.z>1) continue
            const to = p.clone().sub(lens.position), far = to.length(), sight = new T.Raycaster(lens.position,to.normalize(),.05,far-.3)
            if (far<9 && sight.intersectObjects(house.children,false).length) errors.add(action.id+' ending: house before '+who)
          }
          filmed.add(action.id)
        }
        if (!seen.has(key) && (now%22===0)) { seen.add(key); trial.draw(.1); save(key) }
        continue
      }
      if (!run.atGoal && !trial.walking) run.advance()
      if (trial.walking && !run.shot) continue
      if (run.presentation==='retry') { run.advance(); continue }
      if (!world || world.road) continue
      if (world.game) {
        const d = world.decision
        if (!seen.has(action.id+'/'+d.kind)) { seen.add(action.id+'/'+d.kind); trial.draw(.1); save(action.id+'-'+d.kind) }
        if (d.kind!=='wait' && n%4===0) { trial.draw(.1); const up = run.press(d.x,d.y); up?.(d.x,d.y,false,.1) }
        continue
      }
      const row = guests[action.id]
      // In the garden the other answer is another doorway.
      const first = row && w===844 && world.guest===deciding[action.id] ? world.toward('hall'===row.find(g=>g.id===world.guest).want[0] ? 'dining' : 'hall') : world.expected
      const name = row ? first : options[action.id]?.includes(first) && choice[first] || first, p = world.targets?.[name]
      if (!p) continue
      trial.draw(.1)
      const label = row ? action.id+'/'+world.guest+'-'+world.facing+'-'+name : action.id+'/'+name
      if (!seen.has(label)) {
        seen.add(label)
        save(label.replace('/','-'))
        const names = Object.keys(world.targets)
        // Clear of the strip, inside the picture, and each press lands.
        for (const k of names) {
          const q = world.targets[k]
          if (q.x<20 || q.x>w-20 || q.y<92 || q.y>h-24) errors.add(label+' '+k+' at '+[q.x|0,q.y|0])
          const r = row ? 12 : 21
          for (let i=0;i<8;i++) {
            const x = q.x+r*Math.cos(i*Math.PI/4), y = q.y+r*Math.sin(i*Math.PI/4)
            if (!run.press(x,y)) errors.add(label+' '+k+' press missed')
            else if (!world.hitTest(k,{ x,y }) && names.every(j=>j===k || Math.hypot(world.targets[j].x-x,world.targets[j].y-y)>24)) errors.add(label+' '+k+' ring')
          }
        }
        const hero = root.getObjectByName('Lucius')
        if (house) for (const o of [...faces(root),...names.map(k=>[k,world.targets[k].depth && lens.position.clone().lerp(ray3(lens,world.targets[k],w,h),1)])]) {
          const [who,p] = o
          if (!p) continue
          const q = p.clone().project(lens)
          if (Math.abs(q.x)>.9 || Math.abs(q.y)>.9 || q.z>1) continue
          const to = p.clone().sub(lens.position), far = to.length(), sight = new T.Raycaster(lens.position,to.normalize(),.05,far-.3)
          if (far<9 && sight.intersectObjects(house.children,false).length) errors.add(label+' house before '+who)
        }
        if (!hero) errors.add(label+' without Lucius')
        else {
          const head = hero.localToWorld(V(0,1.6,0)).project(lens)
          if (Math.abs(head.x)>1 || head.y>.86 || head.y<-1) errors.add(label+' Lucius cropped '+[head.x.toFixed(2),head.y.toFixed(2)])
        }
      }
      // The ring lies on the thing itself, never on Lucius.
      if (!row) {
        const ray = new T.Raycaster()
        root.updateMatrixWorld(true)
        for (let i=0;i<9;i++) {
          const r = i<8 ? 15 : 0
          ray.setFromCamera(new T.Vector2((p.x+r*Math.cos(i*Math.PI/4))/w*2-1,1-(p.y+r*Math.sin(i*Math.PI/4))/h*2),lens)
          if (front(ray,root)) errors.add(label+' lies on Lucius')
        }
      }
      const up = run.press(p.x,p.y)
      assert.ok(up,'missed '+label)
      up(p.x,p.y,false,.1)
    }
    assert.ok(s.quests['st-breakfast']?.done,'stopped at '+trial.action?.id)
    for (const [id,row] of Object.entries(paths)) for (const k of row.split(' ')) assert.ok(seen.has(id+'/'+k),id+' '+k)
    const { knot,offer,rexes,letter,lesson } = s.quests['st-breakfast'].flags
    assert.deepEqual([knot,offer,rexes,letter,lesson],w===844 ? ['hall','table','seat','private','scribing'] : ['dining','private','out','aloud','oratory'])
    if (out) {
      mkdirSync(out,{ recursive:true })
      for (const [name,png] of sheet) writeFileSync(join(out,'m'+(large?2:1)+'-'+w+'-'+name.replaceAll('/','-')+'.png'),png)
    }
    if (house) for (const id of ['door','offer','sandals','bills','letter']) assert.ok(filmed.has(id),'no closing picture of '+id)
    assert.equal([...errors].join('\n'),'')
  } finally { console.warn = warn; trial.dispose() }
})

// The boards that close the house while its rooms are still loading (great-view.js) stood across the
// closing picture at the front door. No scene inside begins before they are gone.
test('a scene inside the house waits until its rooms are there',{ skip:!large },async()=>{
  globalThis.innerWidth = 1280
  globalThis.innerHeight = 800
  const mounted = []
  for (const id of ['door','offer','sandals','bills','letter']) {
    const a = story.actions.find(a=>a.id===id), at = places[a.goal.place], scene = new T.Group(), s = recommended()
    s.quests['st-breakfast'] = { at:a.at,flags:{} }
    let eye
    const ctx = { s,scene,data:{},still:true,hero:{ x:at.x,z:at.z,yaw:0,at(){} },floor:()=>elevation(at.x,at.z),clearing(){},prompt(){},say(){},sound(){},
      follow:()=>()=>{},checkpoint:()=>true,commit:()=>({ ok:true }),camera:{ hold(p){ eye = p },release(){} } }
    shut.add('house-clodia')
    const world = mount(ctx)
    try {
      for (let n=0;n<20;n++) world.tick(.05)
      assert.ok(!world.view && !world.flow && !eye,id+' began behind the boards')
      shut.delete('house-clodia')
      world.tick(.05)
      world.tick(.05)
      assert.ok(world.view || world.flow,id+' did not begin once the rooms were there')
      mounted.push(id)
    } finally { shut.delete('house-clodia'); world.dispose() }
    // And never for ever.
    shut.add('house-clodia')
    const late = mount(ctx)
    try { for (let n=0;n<220;n++) late.tick(.05); assert.ok(late.view || late.flow,id+' waits for ever') } finally { shut.delete('house-clodia'); late.dispose() }
  }
  assert.equal(mounted.length,5)
})

function faces(root) {
  const out = []
  root.traverse(o=>{ if (/^(Lucius|Rex|Phyllis|Varus|Calca|Nepos|Vinnius|Eros|Pamphilus|Spurius|Hilarus|Vettia|Bithus|Sextus)$/.test(o.name) && o.isGroup) { for (let p=o;p;p=p.parent) if (!p.visible) return; out.push([o.name,o.localToWorld(V(0,1.8,.2))]) } })
  return out
}
const ray3 = (lens,p,w,h)=>{ const r = new T.Raycaster(); r.setFromCamera(new T.Vector2(p.x/w*2-1,1-p.y/h*2),lens); return r.ray.at(p.depth,V()) }

// Is Lucius the first thing seen along this line, the ring itself aside?
function front(ray,root) {
  const shown = o=>{ for (;o;o=o.parent) if (!o.visible) return false; return true }
  let o = ray.intersectObject(root,true).find(({object:m})=>m.isMesh && m.material.visible!==false && m.material.depthTest!==false && shown(m))?.object
  while (o && o.name!=='Lucius') o = o.parent
  return !!o
}
