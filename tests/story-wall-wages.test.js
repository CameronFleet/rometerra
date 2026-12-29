import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { complete, tierDignitas, fulfilled } from '../src/quests/quests.js'
import { quests } from '../quests/index.js'
import { readStory, bind, resting, view } from '../stories/old.js'
import { act, begin, checkpoint, current, follow, registerStory, skip } from '../stories/engine.js'
import { legacy } from '../stories/wall/convert.js'
import { wageFiles } from '../tools/story-files.js'
import { publicFiles } from '../files.js'
import { registered } from '../stories/index.js'

const spec=registered.find(s=>s.id==='wall') ?? registerStory(await readStory('wall'))
const switches={wall:true}
bind(spec,spec.wages,switches)
const reload=s=>restore(JSON.stringify(saveFile(s)),null)
const slot=s=>s.receipts.stories.slots.wall
const q=quests[legacy]

test('disabled build needs only the two pure modules',()=>{
  const paths=wageFiles('stories/wall/wages.js',new Set([...publicFiles].filter(f=>!f.startsWith('stories/wall/'))))
  for (const path of paths) assert.ok(publicFiles.has(path))
  assert.deepEqual([...paths],['stories/wall/wages.js','stories/wall/convert.js'])
  const s=fresh()
  assert.ok(begin(s,'wall'))
  assert.equal(spec.wages.legacyRegistry(s,quests),quests)
  assert.deepEqual(spec.wages.legacyRegistry(s,{}),{})
})

test('skip at every action settles once and retains decisions',()=>{
  for (const step of spec.actions) {
    const s=fresh()
    const {gold,dignitas,xp:{Brawling}}=s
    assert.ok(begin(s,'wall'))
    s.quests['st-wall']={at:step.at,flags:{wall:'both',bout:'draw'}}
    const token=slot(s).token
    assert.ok(skip(s,'wall',token).ok)
    assert.ok(!skip(s,'wall',token).ok)
    const result=reload(s)
    assert.equal(result.gold,gold+20)
    assert.equal(result.xp.Brawling,Brawling+500)
    assert.equal(result.dignitas,dignitas+(q?tierDignitas[q.tier]:0))
    assert.equal(result.quests['st-wall'].flags.wall,'both')
    assert.equal(result.quests['st-wall'].flags.bout,'draw')
    assert.equal(fulfilled(result,legacy),true)
    assert.ok(result.unlocks.includes('wall:february-rent'))
  }
})

if (q) for (const order of ['old first','old during pause','old before skip','skip first','story first']) {
  test('on, off, on · '+order,()=>{
    let s=fresh()
    const {gold,dignitas,xp:{Brawling}}=s
    s.quests[legacy]={at:order==='story first'?8:0}
    switches.wall=true
    assert.equal(resting(s,legacy),false)
    if (order==='old first') assert.equal(complete(s,legacy).gold,20)
    assert.ok(begin(s,'wall'))
    if (order==='skip first') assert.ok(skip(s,'wall',slot(s).token).ok)
    if (order==='story first') assert.ok(act(s,'wall','fees',slot(s).token,{trace:['tie','purse','other']}).ok)
    const paidFirst=['skip first','story first'].includes(order)
    if (order!=='old first') {
      assert.ok(resting(s,legacy))
      assert.equal(complete(s,legacy),null)
      switches.wall=false
      s=reload(s)
      assert.equal(resting(s,legacy),false)
      assert.equal(view(s,quests)[legacy].steps,q.steps)
      assert.equal(complete(s,legacy).gold,paidFirst?0:20)
      assert.equal(q.rewards.gold,20)
    }
    switches.wall=true
    s=reload(s)
    const original=structuredClone(s.quests[legacy])
    if (current(s,'wall')) {
      if (order!=='old before skip') {
        assert.ok(follow(s,'wall'))
        assert.equal(current(s,'wall').id,'return')
        if (order!=='old first') assert.equal(slot(s).check,null)
      }
      assert.ok(skip(s,'wall',slot(s).token).ok)
    }
    s=reload(s)
    assert.equal(s.gold,gold+20)
    assert.equal(s.xp.Brawling,Brawling+500)
    assert.equal(s.dignitas,dignitas+tierDignitas[q.tier])
    assert.equal(view(s,quests)[legacy].rewards.dignitas,0)
    assert.equal(s.receipts.stories.paid['wall:fees'],1)
    assert.deepEqual(s.quests[legacy],original)
  })
}

test('a later old draw retires the pending strap and its token',()=>{
  const s=fresh()
  s.quests[legacy]={at:0}
  assert.ok(begin(s,'wall'))
  assert.ok(checkpoint(s,'wall',{step:'strap',trace:['buckle']}))
  const token=slot(s).token
  s.quests[legacy]={at:7,flags:{bout:'both'}}
  assert.ok(follow(s,'wall'))
  assert.equal(current(s,'wall').id,'fees')
  assert.equal(slot(s).data.trace,undefined)
  assert.equal(slot(s).token,token+1)
  assert.equal(skip(s,'wall',token).ok,false)
  assert.equal(s.quests['st-wall'].flags.bout,'draw')
})

import { freeBouts } from '../src/arena/bout-view.js'
import { settle, baseFor } from '../src/arena/bout-record.js'
test('the gate remembers the rent and still pays a separate free bout',()=>{
  let s=fresh()
  assert.equal(freeBouts(s),false)
  assert.ok(begin(s,'wall'))
  assert.ok(skip(s,'wall',slot(s).token).ok)
  for (const enabled of [true,false,true]) {
    switches.wall=enabled
    s=reload(s)
    assert.ok(freeBouts(s))
    assert.ok(s.unlocks.includes('wall:february-rent'))
  }
  const gold=s.gold
  settle(s,{id:'segomar',as:'samnite',result:'both',base:baseFor(1),crowd:80,worth:1})
  assert.ok(s.gold>gold)
  assert.equal(s.games.sand.bouts,1)
  assert.equal(s.games.sand.men.segomar[3],1)
  assert.equal(s.quests[legacy],undefined)
  assert.ok(resting(s,legacy))
  assert.ok(freeBouts({quests:{[legacy]:{done:true}}}))
})
