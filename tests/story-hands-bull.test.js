import test from 'node:test'
import assert from 'node:assert/strict'
import { create,careful,simulate,R } from '../stories/hands/bull.js'
import { simulate as bout } from '../stories/parts/fight.js'
import { thieves } from '../stories/hands/scenes.js'
import { recommended } from './fixtures/stories/parts/bout.js'

test('Old Thunder: patience wins, standing still loses, nobody is touched',()=>{
  const times = []
  for (let seed=1;seed<=12;seed++) {
    const a = simulate(seed)
    assert.equal(a.status,'won')
    assert.equal(a.phase,2)
    assert.equal(a.caught,0)
    times.push(a.seconds)
    for (const r of [a,simulate(seed,{ hands:false }),simulate(seed,{ idle:true })]) assert.ok(r.closest>1.1,'closer than his shoulder '+r.closest)
    assert.equal(simulate(seed,{ idle:true }).status,'lost')
    assert.equal(simulate(seed,{ hands:false }).status,'won')
  }
  console.log('bull',times.map(t=>t.toFixed(1)).join(' '))
  assert.ok(times.every(t=>t>=70 && t<=100))
})
test('every warning lasts, and there is always a way out within reach',()=>{
  for (let seed=1;seed<=6;seed++) {
    const q = create({ seed })
    let last
    while (q.status==='play' && q.t<200) {
      if (q.red && q.red!==last && q.inside()) {
        last = q.red
        assert.ok(q.red.ms>=1800)
        const p = q.spot()
        assert.ok(p,'no way out of '+q.red.key)
        assert.ok(Math.hypot(p.x,p.z)<R)
        assert.ok(Math.hypot(p.x-q.me.x,p.z-q.me.z)/3.7<1.15,'too far '+q.red.key)
      }
      const c = careful(q)
      if (c?.walk) q.walk(c.walk)
      if (c?.show) q.show()
      q.tick(1/30)
      q.news.length = 0
    }
    assert.ok(q.through)
    assert.ok(q.b.z<-R)
  }
})
test('a part begun again starts where it was',()=>{
  const r = simulate(3,{ phase:2 })
  assert.equal(r.status,'won')
  assert.ok(r.seconds<45)
})
test('the harness thieves, careful and idle',()=>{
  const times = []
  for (let seed=1;seed<=12;seed++) {
    const s = recommended(), a = bout(thieves,s,seed)
    assert.equal(a.status,'won')
    times.push(a.seconds)
    assert.equal(bout(thieves,s,seed,true).status,'lost','idle '+seed)
  }
  console.log('thieves',times.map(t=>t.toFixed(1)).join(' '))
  assert.ok(times.every(t=>t>=42 && t<=75))
})
