import './old-stage.js'
import { mkdirSync,writeFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { story,places,large } from '../stories/feud/story.js'
import { hauls,paths } from '../stories/feud/rules.js'
import { recommended } from './fixtures/stories/parts/bout.js'
import { rehearse } from '../stories/parts/rehearse.js'
import { V } from '../stories/parts/props.js'
import { plate } from './fixtures/stories/feud/plate.js'

// The real runtime, cameras and presses with every touch in the story.
// FEUD_PROOF_DIR writes flat-lit pictures of our own geometry.
const out = process.env.FEUD_PROOF_DIR, only = process.env.FEUD_ONLY?.split(',')
const all = [[390,844],[844,390],[1280,800]]
const sizes = process.env.FEUD_SIZE ? [all[process.env.FEUD_SIZE]] : all
for (const [w,h] of sizes) test('every touch in the picture '+w+'x'+h,async()=>{
  globalThis.innerWidth = w
  globalThis.innerHeight = h
  const s = recommended(), trial = rehearse(story,s), root = trial.view.rootAt(), lens = trial.view.camera
  const warn = console.warn
  console.warn = (...a)=>{ errors.add('warning '+(a[0]?.message || a[0])) }
  const seen = new Set(), errors = new Set(), sheet = []
  const step = async dt=>{ await trial.city.ready; trial.step(dt); await trial.city.ready }
  const choice = w===844 ? { name:'protect',family:'chest',stewards:'compact' } : {}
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
        const key = (action?.id || 'end')+'-film'+(action ? '' : seen.has('end-film') && !seen.has('end-film2') && n%50===0 ? 2 : '')
        if (!seen.has(key) && (n%14===0)) { seen.add(key); trial.draw(.1); save(key) }
        continue
      }
      if (!run.atGoal && !trial.walking) run.advance()
      if (trial.walking && !run.shot) continue
      if (run.presentation==='retry') { run.advance(); continue }
      if (!world) continue
      // At the cart the warning goes before every other line.
      if (world.creak && !world.creak.won) {
        const g = world.creak, red = g.pulling && (['turn','look'].includes(g.phase) || g.creak>.62)
        if (g.phase!=='back' && red!==/Let go!/.test(world.says)) errors.add(action.id+' says '+world.says+' at '+g.phase+' '+g.creak.toFixed(2))
        if (!g.pulling && g.phase!=='back' && (g.phase!=='away' || g.creak>.3) && /Pull!|Hold|One|Next/.test(world.says)) errors.add(action.id+' says '+world.says+' too early')
        if (!seen.has('says '+world.says)) { seen.add('says '+world.says); if (process.env.FEUD_SAYS) console.log('says',action.id,g.phase,g.creak.toFixed(2),world.says) }
      }
      if (world.creak && ['turn','look','back'].includes(world.creak.phase)) { const k = action.id+'/'+world.creak.phase; if (!seen.has(k)) { seen.add(k); trial.draw(.1); save(k) } }
      if (world.game) {
        const d = world.decision
        if (!seen.has(action.id+'/'+d.kind)) { seen.add(action.id+'/'+d.kind); trial.draw(.1); save(action.id+'-'+d.kind) }
        if (d.kind!=='wait' && n%4===0) { trial.draw(.1); const up = run.press(d.x,d.y); up?.(d.x,d.y,false,.1) }
        continue
      }
      const first = world.expected, name = choice[first] || first, p = world.targets?.[name]
      if (!p) continue
      trial.draw(.1)
      const label = action.id+'/'+name+(world.creak ? world.creak.done+(world.creak.pulling?'-let':'-pull') : '')
      if (!seen.has(label)) {
        seen.add(label)
        save(label.replace('/','-'))
        const names = Object.keys(world.targets)
        // Clear of the strip, inside the picture, and each press lands.
        for (const k of names) {
          const q = world.targets[k]
          if (q.x<20 || q.x>w-20 || q.y<92 || q.y>h-24) errors.add(label+' '+k+' at '+[q.x|0,q.y|0])
          const r = 21
          for (let i=0;i<8;i++) {
            const x = q.x+r*Math.cos(i*Math.PI/4), y = q.y+r*Math.sin(i*Math.PI/4)
            if (!run.press(x,y)) errors.add(label+' '+k+' press missed')
            else if (!world.hitTest(k,{ x,y }) && names.every(j=>j===k || Math.hypot(world.targets[j].x-x,world.targets[j].y-y)>24)) errors.add(label+' '+k+' ring')
          }
        }
        const hero = root.getObjectByName('Lucius')
        if (!hero) errors.add(label+' without Lucius')
        else {
          const head = hero.localToWorld(V(0,2.05,0)).project(lens)
          if (Math.abs(head.x)>.98 || head.y>.86 || head.y<-1) errors.add(label+' Lucius cropped '+[head.x.toFixed(2),head.y.toFixed(2)])
        }
      }
      // The ring lies on the thing itself, never on Lucius.
      {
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
    assert.ok(s.quests['st-feud']?.done,'stopped at '+trial.action?.id+' '+[...errors].join(' | '))
    for (const [id,row] of Object.entries(paths)) for (const k of row.split(' ')) assert.ok(seen.has(id+'/'+k),id+' '+k)
    const { answer,seat,keeper } = s.quests['st-feud'].flags
    assert.deepEqual([answer,seat,keeper],w===844 ? ['protect','chest','compact'] : ['name','family','stewards'])
    if (out) {
      mkdirSync(out,{ recursive:true })
      for (const [name,png] of sheet) writeFileSync(join(out,'m'+(large?2:1)+'-'+w+'-'+name.replaceAll('/','-')+'.png'),png)
    }
    assert.deepEqual([...errors],[])
  } finally { console.warn = warn; trial.dispose() }
})

// Is Lucius the first thing seen along this line, the ring itself aside?
function front(ray,root) {
  const shown = o=>{ for (;o;o=o.parent) if (!o.visible) return false; return true }
  let o = ray.intersectObject(root,true).find(({object:m})=>m.isMesh && m.material.visible!==false && m.material.depthTest!==false && shown(m))?.object
  while (o && o.name!=='Lucius') o = o.parent
  return !!o
}
