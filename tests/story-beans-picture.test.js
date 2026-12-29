import './old-stage.js'
// Every touch at three sizes: in the picture, under a clear thumb, not behind
// Lucius, at least 22 px wide, and its hint short enough for two lines.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import '../src/quests/quest-places.js'
import { story } from '../stories/beans/story.js'
import { paths } from '../stories/beans/rules.js'
import { rehearse } from '../stories/parts/rehearse.js'
import { recommended } from './fixtures/stories/parts/bout.js'

for (const [w,h] of [[390,844],[844,390],[1280,800]]) for (const other of [false,true]) test(w+'x'+h+(other?', path and lamp':', vow and masks'),async()=>{
  globalThis.innerWidth = w
  globalThis.innerHeight = h
  const s = recommended(), trial = rehearse(story,s), errors = new Set(), seen = new Set()
  const step = async()=>{ await trial.city.ready; trial.step(.1); await trial.city.ready }
  try {
    trial.start()
    while (trial.walking) await step()
    trial.talk()
    for (let n=0;n<16000 && (trial.action || trial.city.filming);n++) {
      const before = trial.action?.id
      await step()
      const { world,city,action } = trial
      if (city.filming || !action) continue
      if (city.line && city.line[1].length>54) errors.add('long hint '+city.line[1])
      if (!city.atGoal && !trial.walking) city.advance()
      if (city.presentation==='retry') { city.advance(); continue }
      if (world?.game) {
        if (n%2) continue
        const d = world.decision
        if (d.kind==='wait') continue
        trial.draw(.1)
        if (d.x<12 || d.x>w-12 || d.y<56 || d.y>h-8) errors.add(action.id+' '+d.kind+' at '+[d.x,d.y].map(Math.round))
        city.press(d.x,d.y)?.(d.x,d.y,false,.1)
        continue
      }
      if (before!==action.id || !world?.expected || n%4) continue
      trial.draw(.1)
      let name = world.expected
      if (other && ['vow','masks'].includes(name)) name = name==='vow'?'road':'lamp'
      const p = world.targets[name], label = action.id+'/'+name
      if (!p) { errors.add('no mark '+label); continue }
      seen.add(label)
      if (p.x<22 || p.x>w-22 || p.y<74 || p.y>h-22) errors.add(label+' at the edge '+[p.x,p.y].map(Math.round))
      if (world.view.blocked) errors.add(label+' sight line '+world.view.blocked)
      const lens = trial.view.camera, root = world.view.root, mark = world.marks?.[name]
      const ray = new T.Raycaster()
      ray.setFromCamera({x:p.x*2/w-1,y:1-p.y*2/h},lens)
      const want = mark?.userData.at
      if (want && Math.hypot(...want.map((v,i)=>v-mark.position.getComponent(i)))>.05) errors.add(label+' pushed away to '+mark.position.toArray().map(v=>v.toFixed(2)))
      const hero = root.getObjectByName('Lucius')
      const front = ray.intersectObject(hero,true)[0]
      if (front && front.distance<p.depth-.3) errors.add(label+' behind Lucius')
      for (const v of [[0,1.75,0],[0,1,0]]) {
        const q = hero.localToWorld(new T.Vector3(...v)).project(lens)
        if (Math.abs(q.x)>1 || Math.abs(q.y)>1) errors.add(label+' Lucius out of the picture '+q.x.toFixed(2)+' '+q.y.toFixed(2))
      }
      city.press(p.x+15,p.y)?.(p.x+15,p.y,false,.1)
    }
    assert.ok(s.quests['st-beans'].done,'unfinished at '+trial.action?.id)
    assert.equal(s.quests['st-beans'].flags.choice,other?'lamp':'masks')
    assert.ok(seen.size>=Object.values(paths).join(' ').split(' ').length)
    assert.deepEqual([...errors],[])
  } finally { trial.dispose() }
})
test('phone with reduced motion',async()=>{
  const { check } = await import('../stories/parts/check.mjs')
  globalThis.innerWidth = 390
  globalThis.innerHeight = 844
  const doc = globalThis.document
  globalThis.document = { body:{classList:{contains:k=>k==='still'}} }
  try { assert.equal((await check(story,recommended())).earned,960) }
  finally { if (doc===undefined) delete globalThis.document; else globalThis.document = doc }
})
