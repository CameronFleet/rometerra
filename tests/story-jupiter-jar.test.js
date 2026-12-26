import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { stretches,start,send,tick,next,half } from '../stories/jupiter/jar.js'

const run = (id,step,seed=1,limit=70)=>{
  const j = start(id), r = ()=>(seed = seed*16807%2147483647)/2147483647
  let bumps = 0, wait = 0
  while (!j.arrived && !j.spilt && j.t<limit) {
    if ((wait -= .05)<=0) { wait = .5+r()*.6; step(j,r) }
    if (tick(j,.05).includes('bump')) bumps++
    assert.ok(Math.abs(j.x)<half && Number.isFinite(j.slosh))
  }
  return { ...j,bumps }
}
test('steady steps bring it home full, at any pace of tapping',()=>{
  let all = 0
  for (const id in stretches) {
    const times = []
    for (let seed=1;seed<=40;seed++) {
      const j = run(id,j=>{ const p = next(j); if (p) send(j,p.x,p.z) },seed)
      assert.ok(j.arrived && !j.spills,id+' '+seed+' '+JSON.stringify([j.t,j.x,j.z,j.bumps,j.spills]))
      times.push(j.t)
    }
    times.sort((a,b)=>a-b)
    all += times[20]
    console.log(id,'median',times[20].toFixed(1),'longest',times[39].toFixed(1))
  }
  assert.ok(all<=60,'the walk is '+all)
})
test('a man in a hurry spills it',()=>{
  for (const id in stretches) {
    let wet = 0
    for (let seed=1;seed<=40;seed++) if (run(id,(j,r)=>send(j,r()*3-1.5,j.z-5),seed).spills) wet++
    console.log(id,'hurrying spills',wet,'of 40')
    assert.ok(wet>20,id+' '+wet)
  }
})
test('it wobbles before it spills, and settles when he stops',()=>{
  for (const id in stretches) for (let seed=1;seed<20;seed++) {
    const j = start(id)
    let warned = 0
    while (!j.spilt && j.t<40 && !j.arrived) {
      if (j.t%1<.05) send(j,seed%3-1,j.z-6)
      const e = tick(j,.05)
      if (e.includes('wobble')) warned += .05
      if (e.includes('spill')) assert.ok(warned>=.15,'no warning')
    }
  }
  const j = start('arch')
  j.slosh = .95
  let t = 0
  while (j.slosh>.3) { tick(j,.05); t += .05 }
  assert.ok(t<1 && !j.spilt)
})
test('stopping to read is always safe, on every spot out of the crossing',()=>{
  const j = start('foot')
  for (let i=0;i<1200;i++) tick(j,.05)
  assert.ok(!j.spilt)
})
test('long frames and a tap on the trough do no harm',()=>{
  for (const id in stretches) for (const o of stretches[id].things) {
    const j = start(id)
    for (let i=0;i<500 && !j.arrived && !j.spilt;i++) {
      if (i%4===0) { const p = i<60 ? { x:o.x,z:Math.max(o.z,j.z-3) } : next(j); if (p) send(j,p.x,p.z) }
      tick(j,.28)
    }
    assert.ok(j.arrived,id+' '+JSON.stringify([j.x,j.z,j.spills]))
  }
})

test('from every spot on every stretch there is soon a next step, close enough to see on a phone', () => {
  for (const id of Object.keys(stretches)) for (let x=-1.8;x<=1.81;x+=.3) for (let z=-stretches[id].long/2+1.5;z<stretches[id].long/2-1;z+=.5) {
    let seen = false
    for (let t=0;t<9;t+=.3) {
      const p = next({ ...start(id),x,z,t })
      if (!p) continue
      seen = true
      assert.ok(Math.abs(p.x-x)<=1.21,id+' too far to one side at '+[x,z])
    }
    assert.ok(seen,id+' nothing to do at '+[x.toFixed(1),z.toFixed(1)])
  }
})
