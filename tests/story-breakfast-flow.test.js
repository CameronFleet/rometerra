import test from 'node:test'
import assert from 'node:assert/strict'
import { doors,entry,large,open,plan,queue,stop,world } from '../stories/breakfast/house.js'
import { clear,flow,route } from '../stories/breakfast/flow.js'
import { great } from '../src/landmarks/great.js'

let seed = 7
const dice = ()=>((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
// The walls and columns as the camera and the city know them, from the floor to a man's height.
const walls = large ? Object.values(great['house-clodia'].plan.boxes).flat().filter(([,,,,a,b])=>a<1.5 && b>1) : []
const inWall = ([u,v],r=.12)=>walls.some(([x,z,w,d])=>Math.abs(u-x)<w/2+r && Math.abs(v-z)<d/2+r)

test('every doorway and every seat is reached from where the guests stand',()=>{
  assert.ok(open(...stop) && open(...entry))
  for (const q of queue) assert.ok(open(...q),'queue '+q)
  for (const [id,d] of Object.entries(doors)) for (const seat of d.seats) {
    assert.ok(open(...seat),id+' seat '+seat)
    const way = [stop,...route(stop,seat,open)]
    let metres = 0, near = Infinity
    for (let i=1;i<way.length;i++) {
      const l = Math.hypot(way[i][0]-way[i-1][0],way[i][1]-way[i-1][1])
      metres += l
      for (let t=0;t<=l;t+=.05) {
        const p = [way[i-1][0]+(way[i][0]-way[i-1][0])*t/l,way[i-1][1]+(way[i][1]-way[i-1][1])*t/l]
        assert.ok(!inWall(p),id+' through a wall at '+p)
        near = Math.min(near,Math.hypot(p[0]-d.u,p[1]-d.v))
      }
    }
    assert.ok(near<(d.wide || d.w)/2,id+' does not go through his doorway, '+near.toFixed(2)+' m off')
    assert.ok(metres<26,id+' is '+metres.toFixed(0)+' m')
  }
})
test('three guests at once, any doorways, any moment: nobody stuck, nobody through a wall',()=>{
  const ids = Object.keys(doors)
  let closest = Infinity, longest = 0
  for (let n=0;n<300;n++) {
    const f = flow(open), used = {}
    const names = ['a','b','c']
    f.add('a',entry); f.add('b',[entry[0]-.6,entry[1]+(large?1.2:.9)]); f.add('c',[entry[0]+.6,entry[1]+(large?1.2:.9)])
    if (!open(...f.find('b').at)) f.find('b').at = [...entry]
    if (!open(...f.find('c').at)) f.find('c').at = [...entry]
    f.send('a',stop); f.send('b',queue[0]); f.send('c',queue[1])
    let next = 0, t = 0, wait = dice()*2.5
    const dt = [.016,.05,.1,.28][n%4], arrived = {}
    while (Object.keys(arrived).length<3) {
      t += dt
      assert.ok(t<60,'stuck in run '+n+' '+JSON.stringify(f.people))
      f.tick(dt)
      const p = f.find(names[next])
      if (p && !p.way.length && (wait -= dt)<=0) {
        const id = ids[Math.floor(dice()*4)], k = used[id] = (used[id] ?? -1)+1
        if (Math.hypot(p.at[0]-stop[0],p.at[1]-stop[1])>.5) f.send(p.id,stop)
        else {
          assert.ok(f.send(p.id,doors[id].seats[k%doors[id].seats.length],true))
          p.sent = t
          next++
          if (names[next]) f.send(names[next],stop)
          wait = dice()*1.2
        }
      }
      for (const q of f.people) {
        assert.ok(!inWall(q.at),'run '+n+' '+q.id+' in a wall at '+q.at)
        if (q.seated && !arrived[q.id]) { arrived[q.id] = t; longest = Math.max(longest,t-q.sent) }
      }
      const live = f.people.filter(q=>!q.seated)
      if (t>1.5) for (const q of live) for (const r of live) if (q!==r) closest = Math.min(closest,Math.hypot(q.at[0]-r.at[0],q.at[1]-r.at[1]))
    }
  }
  console.log('closest',closest.toFixed(2),'m, longest walk',longest.toFixed(1),'s')
  assert.ok(closest>.4,'walked through each other '+closest)
  assert.ok(longest<14)
})
test('two men in a doorway from opposite sides both get through',()=>{
  for (const [id,d] of Object.entries(doors)) {
    const f = flow(open), inside = d.seats[0]
    f.add('out',inside); f.add('in',stop)
    f.send('out',stop); f.send('in',d.seats[1] || inside,true)
    let t = 0
    while (f.walking) { f.tick(.05); t += .05; assert.ok(t<30,id+' blocked'); for (const p of f.people) assert.ok(!inWall(p.at)) }
  }
})
