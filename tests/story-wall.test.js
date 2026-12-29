import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { registerStory, begin, current, act, checkpoint } from '../stories/engine.js'
import { story, places } from '../stories/wall/story.js'
import { routes, outcomes } from '../stories/wall/rules.js'
import { convert, legacy } from '../stories/wall/convert.js'
import { walkable } from '../src/city/world.js'
registerStory(story)
const round = s => restore(JSON.stringify(saveFile(s)),null)
test('street positions are walkable', () => {
  for (const p of Object.values(places)) assert.ok(walkable(p.x,p.z))
})
test('all 11 old next steps and completion survive migration twice', () => {
  for (const [i,at] of [0,40,40,50,60,60,80,110,140,140,140,180].entries()) {
    let s = fresh()
    s.quests[legacy] = { at:i,...(i === 11 && { done:true }) }
    const old = structuredClone(s.quests[legacy])
    assert.equal(convert(s).at,at)
    assert.ok(begin(s,'wall'))
    s = round(round(s))
    assert.equal(current(s,'wall').at,at)
    assert.deepEqual(s.quests[legacy],old)
    assert.equal(!!s.receipts.stories.paid['wall:fees'],i === 11)
    assert.equal(begin(s,'wall'),false)
  }
})
test('individual practice credits, pending finger, saved kit and standing draws', () => {
  const s = fresh()
  s.quests[legacy] = { at:5 }
  s.games = { sand:{ type:'gaul',men:{ segomar:[0,0,0,1] } } }
  assert.equal(convert(s).at,70)
  assert.equal(convert(s).flags.rusticus,true)
  assert.equal(convert(s).flags.bis,undefined)
  s.quests[legacy].at = 7
  for (const [i,key] of ['won','lost','won','draw'].entries()) {
    s.games.sand.men.segomar = [0,0,0,0].map((_,j) => +(i===j))
    assert.equal(convert(s).flags.bout,key)
    assert.equal(convert(s).at,140)
  }
  delete s.games
  s.flags['sand-won'] = true
  assert.equal(convert(s).at,140)
})
test('all outcomes settle exactly once, stale taps and partial work never pay', () => {
  for (const result of outcomes) for (const wall of ['ferox','both']) {
    let s = fresh()
    const { gold, xp } = s
    assert.ok(begin(s,'wall'))
    let a
    while ((a = current(s,'wall'))) {
      const token = s.receipts.stories.slots.wall.token
      const choice = ({ wall, bout:result,lesson:result,shield:'loan',kit:'shield',practice:'none',fresh:'left' })[a.id]
      const path = routes[a.id]
      const trace = (typeof path === 'string' ? path : path[choice]).split(' ')
      const evidence = { trace, choice, checkpoint:{ result } }
      assert.ok(checkpoint(s,'wall',{step:a.id,trace:trace.slice(0,-1)}))
      assert.ok(!act(s,'wall',a.id,token,{ ...evidence,trace:[] }).ok)
      assert.ok(act(s,'wall',a.id,token,evidence).ok,a.id)
      assert.ok(!act(s,'wall',a.id,token,evidence).ok)
      s = round(s)
    }
    assert.equal(s.gold,gold+20)
    assert.equal(s.xp.Brawling,xp.Brawling+500)
    assert.ok(s.unlocks.includes('wall:february-rent'))
    assert.equal(s.quests['st-wall'].flags.wall,wall)
    assert.equal(s.quests['st-wall'].flags.bout,result)
  }
})

test('legacy purse, earned rent, wall and repeat bill remain independent', () => {
  for (const done of [false,true]) {
    let s = fresh()
    const old = { at:done ? 11 : 8,flags:{ wall:'ferox',bout:'both',kit:'gaul' },...(done && { done:true }) }
    s.quests[legacy] = old
    const record = { type:'gaul',men:{segomar:[0,0,0,1]},bouts:1,last:['segomar'] }
    s.games = {sand:record}
    const gold=s.gold
    assert.ok(begin(s,'wall'))
    let a
    while ((a=current(s,'wall'))) {
      const key=s.receipts.stories.slots.wall.token
      const path=routes[a.id]
      const trace=(typeof path==='string'?path:path.ferox || path.left).split(' ')
      assert.ok(act(s,'wall',a.id,key,{trace,choice:a.id==='fresh'?'left':'ferox'}).ok)
      s=round(s)
    }
    assert.equal(s.gold,gold+(done?0:20))
    assert.equal(s.quests['st-wall'].flags.bout,'draw')
    assert.equal(s.quests['st-wall'].flags.wall,'ferox')
    assert.deepEqual(s.quests[legacy],old)
    assert.deepEqual(s.games.sand,record)
  }
})
