import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { start,tick,send,behind,open,distance,yard,stage,save,SHY } from '../stories/jupiter/hen.js'

const dice = seed=>()=>(seed = seed*16807%2147483647)/2147483647
function drive(game,every=.7,limit=150) {
  let next = 0
  while (!game.home && game.t<limit) {
    if (game.t>=next) { const p = behind(game); send(game,p.x,p.z); next = game.t+every }
    tick(game,.05)
  }
  return game.t
}
test('walking behind her takes her home from anywhere in the yard',()=>{
  const times = [], r = dice(7)
  for (let n=0;n<300;n++) {
    const spot = ()=>{ for (;;) { const p = [r()*4.6-2.3,r()*17-8.5]; if (open(...p)) return p } }
    const game = start(n ? { me:spot(),hen:spot() } : undefined)
    const t = drive(game,.4+r()*1.4)
    assert.ok(game.home,'not home '+n+' '+JSON.stringify(save(game)))
    times.push(t)
  }
  console.log('hen home: first',times[0].toFixed(1),'median',times.sort((a,b)=>a-b)[150].toFixed(1),'longest',times.at(-1).toFixed(1))
  assert.ok(times.at(-1)<110)
})
test('never stuck, in no corner, whatever side he comes from',()=>{
  for (let x=-2;x<=2;x+=.5) for (let z=-8.3;z<=8.3;z+=.4) {
    if (!open(x,z)) continue
    for (let a=0;a<12;a++) {
      const me = [x+1.3*Math.sin(a*Math.PI/6),z+1.3*Math.cos(a*Math.PI/6)]
      if (!open(...me)) continue
      const game = start({ me,hen:[x,z] }), from = { x:game.hen.x,z:game.hen.z }
      let far = 0
      for (let i=0;i<60 && !game.home;i++) { tick(game,.05); far = Math.max(far,distance(from,game.hen)) }
      assert.ok(far>.4,'she stands at '+[x,z]+' from '+me)
    }
  }
})
test('wild taps keep both inside, and she stands still when left alone',()=>{
  const r = dice(99)
  for (let n=0;n<40;n++) {
    const game = start()
    for (let i=0;i<900 && !game.home;i++) {
      if (i%14===0) send(game,r()*8-4,r()*24-12)
      tick(game,r()*.28)
      if (!game.hen.entering) assert.ok(open(game.hen.x,game.hen.z,.2),JSON.stringify(save(game)))
      assert.ok(open(game.me.x,game.me.z,.1),JSON.stringify(save(game)))
    }
  }
  const game = start({ me:[0,8.2],hen:[0,8.2-SHY-.3] }), was = { ...game.hen }
  for (let i=0;i<100;i++) tick(game,.05)
  assert.ok(distance(was,game.hen)<.01)
})
test('a saved yard comes back, a broken one starts afresh',()=>{
  const game = start()
  drive(game,.8,12)
  assert.ok(stage(game.hen)>0)
  const again = start(save(game))
  assert.ok(distance(again.hen,game.hen)<.02)
  for (const bad of [{ me:[99,1],hen:['a',0] },{ me:null },null]) assert.ok(open(start(bad).hen.x,start(bad).hen.z))
  assert.ok(yard.gate)
})
