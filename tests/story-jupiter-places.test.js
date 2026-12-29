import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { story,places } from '../stories/jupiter/story.js'
import { stretches } from '../stories/jupiter/jar.js'
import { walkable,distance } from '../src/city/world.js'
import { elevation } from '../src/map/geography.js'
import { deck } from '../src/landmarks/landmarks.js'
import { lift } from '../src/map/viae.js'
import { journey } from '../src/map/roads.js'

const high = (x,z)=>elevation(x,z)+deck(x,z)+lift(x,z)
const long = { yard:17.2,arch:stretches.arch.long,foot:stretches.foot.long,lip:stretches.lip.long }
test('every place is open and level, strips from end to end',()=>{
  for (const [name,p] of Object.entries(places)) {
    if (name==='keeper') { assert.ok(walkable(p.x,p.z)); continue } // (nobody plays there, he only calls)
    let lo = 1e9, hi = -1e9
    const s = Math.sin(p.yaw), c = Math.cos(p.yaw), L = long[name]
    const spots = []
    if (L) for (let v=-L/2;v<=L/2;v+=1) for (let u=-2.5;u<=2.5;u+=1) spots.push([p.x+u*c+v*s,p.z-u*s+v*c])
    else for (let u=-3;u<=3;u++) for (let v=-3;v<=3;v++) if (Math.hypot(u,v)<=3.2) spots.push([p.x+u,p.z+v])
    for (const [x,z] of spots) {
      assert.ok(walkable(Math.round(x),Math.round(z)),name+' blocked at '+[x|0,z|0])
      lo = Math.min(lo,high(x,z)); hi = Math.max(hi,high(x,z))
    }
    assert.ok(hi-lo<.4,name+' slopes '+(hi-lo).toFixed(2))
  }
})
test('no long walk without a jump or something to follow',()=>{
  const list = []
  for (let i=1;i<story.actions.length;i++) {
    const a = places[story.actions[i-1].goal.place], id = story.actions[i].id, b = places[story.actions[i].goal.place]
    if (a===b) continue
    let from = a, m = 0
    for (const p of journey(a,b,.39)) { m += distance(from,p); from = p }
    const straight = distance(a,b), cut = straight>150 && story.cuts[id]
    list.push(id+' '+Math.round(m)+' m'+(cut?' (jump)':''))
    if (story.cuts[id]) assert.ok(straight>150,id+' is too near for its card: '+Math.round(straight))
    else if (id!=='trail') assert.ok(m<=(b.radius>5?75:66),id+' '+m)
  }
  console.log(list.join(', '))
})
