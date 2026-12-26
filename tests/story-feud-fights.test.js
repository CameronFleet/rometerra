import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { simulate } from '../stories/feud/bouts.js'
import { recommended } from './fixtures/stories/parts/bout.js'

const seeds = Array.from({ length:12 },(_,i)=>i+1)
const span = { reader:[45,65],line:[55,75],toll:[70,95] }
for (const [id,[low,high]] of Object.entries(span)) test(id+': timing, idle hands, plain dodging',()=>{
  const s = recommended(), runs = seeds.map(n=>simulate(id,s,n)), mean = runs.reduce((n,r)=>n+r.seconds,0)/runs.length
  const dodge = seeds.map(n=>simulate(id,s,n,{ plain:true }))
  console.log(id,Math.round(mean),'s, from',Math.round(Math.min(...runs.map(r=>r.seconds))),'to',Math.round(Math.max(...runs.map(r=>r.seconds))),
    'plain',Math.round(dodge.reduce((n,r)=>n+r.seconds,0)/12),JSON.stringify(runs.map(r=>r.seen)),runs.map(r=>r.status[0]+r.hp).join(),dodge.map(r=>r.status[0]).join(''))
  assert.ok(runs.every(r=>r.status==='won'))
  assert.ok(mean>low && mean<high,'mean '+mean)
  for (const n of seeds) assert.notEqual(simulate(id,s,n,{ idle:true }).status,'won')
  assert.ok(dodge.every(r=>r.status==='won'))
})
test('the bollard stops the cart, the two men can be run into each other, and helpers come',()=>{
  const s = recommended(), sum = (id,o)=>seeds.reduce((n,k)=>n+simulate(id,s,k,o).seconds,0)
  assert.ok(seeds.every(n=>simulate('toll',s,n).seen.jam>0))
  assert.ok(seeds.filter(n=>simulate('line',s,n).seen.tangle>0).length>=6)
  assert.ok(seeds.every(n=>simulate('toll',s,n,{ help:true }).seen.help===1))
  // Somebody who only dodges runs it into the stone by accident now and then. Without the stone it is a long day.
  assert.ok(sum('toll',{})<sum('toll',{ stone:false })*.85,sum('toll',{})+' '+sum('toll',{ stone:false }))
  assert.ok(sum('toll',{ help:true })<sum('toll',{}))
})
