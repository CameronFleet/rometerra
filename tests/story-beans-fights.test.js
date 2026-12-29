import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { createQuestFight } from '../src/arena/arena.js'
import { fighter } from '../src/arena/brawl.js'
import { bout, careful, definition, simulate } from '../stories/parts/bout.js'
import { recommended } from './fixtures/stories/parts/bout.js'
import { robbers, guest, covered } from '../stories/beans/fights.js'
import { lamps, lead, relent, PATIENCE } from '../stories/beans/light.js'
import { shapesOf } from '../src/arena/arena.js'

function night(s,seed,idle,simple) {
  const random = ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  let light, plain
  const game = bout(o=>{
    const q = createQuestFight(definition(guest),{...o,hero:fighter(s),random,strike:covered(()=>light)})
    light = lamps(q)
    plain = q.strike
    return q
  })
  const { q,me } = game, mercy = relent(q,plain,light)
  let low = q.foes[0].hp, since = 0, longest = 0
  game.attack(q.foes[0])
  while (q.status==='play' && q.t<200000) {
    if (!idle && q.t%200===0) {
      const r = random(), cmd = simple==='clumsy' ? r<.5 ? { attack:q.foes[0] } : { walk:{x:6*random()-3,z:6*random()-3} } :
        simple==='stubborn' ? shapesOf(q).length ? undefined : lead(q,me,light) : shapesOf(q).length ? careful(game) : simple ? { attack:q.foes[0] } : lead(q,me,light)
      if (cmd?.walk) game.walk(cmd.walk)
      if (cmd?.attack) game.attack(cmd.attack)
    }
    game.tick()
    light.tick(me)
    mercy.tick()
    if (q.foes[0].hp<low) { low = q.foes[0].hp; longest = Math.max(longest,q.t-since); since = q.t }
  }
  return { status:q.status,seconds:q.t/1000,crossings:light.crossings,phase:q.phase,hp:q.you.hp,easy:mercy.easy,longest }
}
test('robbers',()=>{
  const runs = Array.from({length:10},(_,i)=>simulate(robbers,recommended(),i+1))
  console.log('robbers',runs.map(r=>r.status+' '+r.seconds).join(', '))
  for (const r of runs) assert.ok(r.status==='won' && r.seconds>=40 && r.seconds<=70)
  for (let i=1;i<=10;i++) assert.notEqual(simulate(robbers,recommended(),i,true).status,'won')
})
test('the Ninth Guest',()=>{
  const runs = Array.from({length:10},(_,i)=>night(recommended(),i+1))
  console.log('guest',runs.map(r=>r.status+' '+r.seconds+'s x'+r.crossings+' hp'+r.hp).join(', '))
  for (const r of runs) { assert.ok(r.status==='won' && r.seconds>=55 && r.seconds<=98); assert.equal(r.phase,2) }
  for (let i=1;i<=10;i++) assert.notEqual(night(recommended(),i,true).status,'won')
})

test('who only ever hits the guest and steps out of the way wins in the end',()=>{
  const runs = Array.from({length:10},(_,i)=>night(recommended(),i+1,false,true))
  console.log('simple',runs.map(r=>r.status+' '+r.seconds+'s hp'+r.hp+' gap'+r.longest).join(', '))
  for (const r of runs) { assert.equal(r.status,'won'); assert.ok(r.seconds<150); assert.ok(r.longest<PATIENCE+8000) }
})
test('after twenty seconds without a scratch the last blow needs no dodge either',()=>{
  for (const spec of [robbers,guest]) {
    let plain
    const game = bout(o=>{ const q = createQuestFight(definition(spec),{...o,hero:fighter(recommended()),strike:()=>({dmg:9,kind:'hit'})}); plain = q.strike; return q })
    const { q } = game, mercy = relent(q,plain), f = q.foes[0]
    f.hp = 3
    mercy.tick()
    assert.equal(q.strike({},{},Math.random,true,f,false).dmg,0)
    q.t += PATIENCE-1
    mercy.tick()
    assert.ok(!mercy.easy)
    q.t++
    mercy.tick()
    assert.ok(mercy.easy)
    assert.equal(q.strike({},{},Math.random,true,f,false).dmg,9)
  }
})
test('it ends as well for who taps at random, or never steps out of a red',()=>{
  for (const how of ['clumsy','stubborn']) {
    const runs = Array.from({length:10},(_,i)=>night(recommended(),i+1,false,how))
    console.log(how,runs.map(r=>r.status+' '+r.seconds).join(', '))
    for (const r of runs) assert.notEqual(r.status,'play')
  }
})
