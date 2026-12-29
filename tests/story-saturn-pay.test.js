import test from 'node:test'
import assert from 'node:assert/strict'
import { bind, readStory } from '../stories/old.js'
import { registerStory,begin,follow,current } from '../stories/engine.js'
import { settleOnce } from '../stories/store.js'
import { awards } from '../stories/saturn/convert.js'
import { quests } from '../quests/index.js'
import { advance as oldAct, current as oldStep } from '../src/quests/quests.js'
import { fresh,restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'

const switches={saturn:true}
const story=await readStory('saturn')
registerStory(story)
bind(story,story.wages,switches)
const reload=s=>restore(JSON.stringify(saveFile(s)),null)
function base(at) {
  const s=fresh()
  delete s.intro
  s.quests={'open-door':{done:true,at:13},doors:{at,...(at===19?{done:true}:{}),flags:{hide:'decrees'}}}
  return s
}
test('the old reader can stop at every Doors step with its own evidence',()=>{
  for(let at=0;at<=19;at++) {
    const s=reload(base(at))
    const before=structuredClone(s.quests.doors)
    const cash=s.gold,scribe=s.xp.Scribing
    assert.ok(begin(s,'saturn'))
    assert.equal(s.xp.Scribing,scribe+(at>=7 && at<=10?1000:0))
    switches.saturn=true
    assert.ok(follow(s,'saturn'))
    const after=reload(s)
    assert.deepEqual(after.quests.doors,before)
    assert.equal(after.gold,cash)
    assert.equal(after.xp.Scribing,scribe+(at>=7 && at<=10?1000:0))
    assert.equal(!!after.receipts.stories.paid['saturn:book'],at===19)
  }
})

test('both payment orders, switch away and back while Doors finishes',()=>{
  for(const first of ['saturn','doors']) {
    let s=base(3)
    const cash=s.gold, xp={...s.xp}
    assert.ok(begin(s,'saturn'))
    switches.saturn=true
    assert.ok(follow(s,'saturn'))
    const pay=()=>{
      for(const key of ['hide','inspection','thief','book']) {
        const r=settleOnce(s,'saturn:'+key,awards[key])
        assert.ok(r.before || r.paid)
      }
    }
    if(first==='saturn') pay()
    switches.saturn=false
    assert.ok(follow(s,null))
    s=reload(s)
    for(let i=0;i<19 && !s.quests.doors.done;i++) {
      const step=oldStep(s,'doors')
      assert.ok(oldAct(s,'doors',{status:'won',choice:step.options?.[0].id,flags:{place:'decrees'}}).ok)
    }
    assert.ok(s.quests.doors.done)
    s=reload(s)
    switches.saturn=true
    assert.ok(follow(s,'saturn'))
    assert.equal(current(s,'saturn').at,170)
    pay()
    assert.equal(s.gold,cash+350)
    assert.equal(s.xp.Scribing,xp.Scribing+7000)
    assert.equal(s.xp.Streetwise,xp.Streetwise+5000)
    assert.equal(s.xp.Brawling,xp.Brawling+200)
    assert.equal(quests.doors.rewards.gold,350)
  }
})

test('the last Lepidus talk still owes the entire final grant',()=>{
  const s=base(19)
  s.quests.lepidus={at:7,flags:{sort:'urgent'}}
  assert.equal(quests.lepidus.steps[7].id,'notes')
  assert.ok(begin(s,'saturn'))
  assert.equal(current(s,'saturn').at,230)
  assert.equal(s.receipts.stories.paid['saturn:river'],undefined)
  assert.equal(s.receipts.stories.paid['saturn:ring'],undefined)
})

test('Sparrow phase and losses survive an April retry',()=>{
  for(let i=0;i<9;i++) {
    const s=base(14)
    s.quests.doors.flags.sparrow=i
    assert.ok(begin(s,'saturn'))
    const q=reload(s).quests['st-saturn']
    assert.equal(q.flags.phase,i%3)
    assert.equal(q.flags.losses,Math.floor(i/3))
  }
})

test('all three old wages are disjoint, including ring and Scribing, in every order',()=>{
  const rows=[
    ['open-door','junior',60,700],
    ['doors','book',350,6000],
    ['lepidus','river',150,2500]
  ]
  for(let mask=0;mask<8;mask++) {
    let s=fresh()
    delete s.intro
    s.quests={}
    const gold=s.gold,xp=s.xp.Scribing
    assert.ok(begin(s,'saturn'))
    for(const [i,[quest,key,fee,writing]] of rows.entries()) {
      const rank=s.dignitas||0
      const start=s.gold,scribe=s.xp.Scribing
      const pay=()=>{
        for(const k of key==='river'?['ring','river']:[key]) {
          const r=settleOnce(s,'saturn:'+k,awards[k])
          assert.ok(r.before || r.paid)
        }
      }
      if(mask & (1<<i)) pay()
      switches.saturn=false
      assert.ok(follow(s,null))
      s=reload(s)
      s.quests[quest]={at:quests[quest].steps.length-1}
      assert.ok(oldAct(s,quest,{}).done)
      s=reload(s)
      switches.saturn=true
      assert.ok(follow(s,'saturn'))
      pay()
      assert.equal(s.dignitas,rank+[2,4,3][i],quest+' order '+mask)
      assert.equal(s.gold,start+fee)
      assert.equal(s.xp.Scribing,scribe+writing)
    }
    assert.equal(s.gold,gold+560)
    assert.equal(s.xp.Scribing,xp+9200)
    assert.equal(s.kit.owned.filter(k=>k==='scribaring').length,1)
  }
})

import {act} from '../stories/engine.js'
import {validAward} from '../stories/store.js'
import {contact} from '../stories/saturn/hands.js'
import {progress,current as gesture} from '../stories/saturn/story.js'

// Walk the engine itself across every boundary. The disabled half uses
// ordinary legacy advance, with no caller-supplied registry or grants.
test('eight interleavings through real acts and paused legacy handovers',()=>{
  for(let mask=0;mask<8;mask++) {
    let s=fresh()
    delete s.intro
    s.quests={'open-door':{at:12}}
    const cash=s.gold
    switches.saturn=true
    assert.ok(begin(s,'saturn'))
    assert.ok(follow(s,'saturn'))
    function perform() {
      const step=current(s,'saturn'),state=progress(s)
      const a=gesture(state)
      const e={seconds:4,touches:[]}
      if(a.type==='fight') e.status='won'
      else {
        let path
        while(!(path=contact(a,state.flags,e.touches)).complete) e.touches.push(path.next[0])
        if(path.choice) e.choice=path.choice
      }
      const token=s.receipts.stories.slots.saturn.token
      assert.ok(act(s,'saturn',step.id,token,e).ok,step.id)
      assert.ok(!act(s,'saturn',step.id,token,e).ok)
      if(validAward({title:'scriba'})) {
        if(step.id==='hire') assert.equal(s.flags.title,'junior-scriba')
        if(step.id==='iron') assert.equal(s.flags.title,'scriba')
      }
    }
    const rows=[['open-door',100,110,2],['doors',160,170,4],['lepidus',230,250,3]]
    for(const [i,[id,start,end,rank]] of rows.entries()) {
      while(current(s,'saturn').at<start) perform()
      const before=s.dignitas
      if(mask&(1<<i)) while(current(s,'saturn').at<end) perform()
      assert.ok(follow(s,null))
      switches.saturn=false
      s=reload(s)
      s.quests[id]={at:quests[id].steps.length-1}
      assert.ok(oldAct(s,id,{}).done)
      switches.saturn=true
      s=reload(s)
      assert.ok(follow(s,'saturn'))
      assert.equal(current(s,'saturn').at,end)
      assert.equal(s.dignitas,before+rank)
    }
    perform()
    assert.ok(s.quests['st-saturn'].done)
    assert.equal(s.gold,cash+560)
    assert.equal(s.kit.owned.filter(k=>k==='scribaring').length,1)
  }
})
