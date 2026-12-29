import './old-stage.js'
import { rehearse } from '../stories/parts/rehearse.js'
import { recommended } from './fixtures/stories/parts/bout.js'
import { begin, follow } from '../stories/engine.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { places,story } from '../stories/baths/story.js'
import { roads } from '../stories/baths/rules.js'
import { mount } from '../stories/baths/world.js'
import { journey } from '../src/map/roads.js'
import { deck } from '../src/landmarks/landmarks.js'
import { elevation } from '../src/map/geography.js'
import { walkable } from '../src/city/world.js'

test('straight street legs with the guide, including the last bend',()=>{
  for (const [i,a] of story.actions.entries()) {
    if (!roads[a.id]) continue
    const hero={...places[story.actions[i-1].goal.place],yaw:0}
    const to=places[a.goal.place]
    let paid=false,elapsed=0,m=0,gap=0,previous=0,found=0
    const ctx={s:{quests:{'st-baths':{at:a.at}}},hero,scene:new T.Group(),data:{},
      floor:(x,z)=>walkable(Math.round(x),Math.round(z))?elevation(x,z)+deck(x,z):null,
      prompt(){},sound(){},checkpoint(data){
        if (data.found>found) {
          gap=Math.max(gap,m-previous)
          previous=m
          found=data.found
        }
        return true
      },commit(key,e){paid=e.arrived && e.carried===(a.id==='home');return {ok:paid}}}
    const part=mount(ctx)
    const legs=journey(hero,to,.39)
    assert.ok(legs)
    for (const next of legs) {
      const d=Math.hypot(next.x-hero.x,next.z-hero.z), n=Math.ceil(d/.36)
      const start={...hero}
      for (let j=1;j<=n;j++) {
        hero.x=start.x+(next.x-start.x)*j/n
        hero.z=start.z+(next.z-start.z)*j/n
        m+=d/n
        elapsed+=.05
        part.tick(.05)
      }
    }
    for (let j=0;j<20 && !paid;j++) part.tick(.05)
    console.log(a.id,Math.round(m),'m',Math.round(elapsed),'s',found,'finds',Math.round(gap),'m max gap')
    assert.ok(paid,a.id)
    assert.equal(found,roads[a.id],a.id+' optional finds on a steady walk')
    part.dispose()
    assert.equal(ctx.scene.children.length,0)
  }
})

test('the two saved peg rows can be remounted independently',async()=>{
  const {revisit}=await import('../stories/baths/world.js')
  const ctx={s:{quests:{}},scene:new T.Group(),floor:()=>0}
  assert.equal(revisit(ctx),undefined)
  for (const choice of ['warn','sell']) {
    ctx.s.quests['st-baths']={at:150,done:true,flags:{list:choice}}
    for (let n=0;n<20;n++) {
      const visit=revisit(ctx)
      let barrel=false
      ctx.scene.traverse(o=>{if (o.geometry?.parameters?.radiusTop===.47) barrel=true})
      assert.equal(barrel,choice==='sell')
      visit.dispose()
      assert.equal(ctx.scene.children.length,0)
    }
  }
})

// The feel fixture accelerates the street separately from the story clock.
// Run the actual visit, including its near check, token and next mount.
for (const [i,a] of story.actions.entries()) {
  if (!roads[a.id]) continue
  test(a.id+' advances on fast Go, dropped frames and a return without finds',async()=>{
    for (const mode of ['fast','uneven','return']) {
      const s=recommended()
      rehearse(story,s).dispose() // register with the real engine
      assert.ok(begin(s,'baths'))
      s.quests['st-baths'].at=a.at
      const slot=s.receipts.stories.slots.baths
      slot.check=a.at
      assert.ok(follow(s,'baths'))
      const to=places[a.goal.place]
      const start=places[story.actions[i-1].goal.place]
      s.x=start.x
      s.z=start.z
      const trial=rehearse(story,s)
      try {
        const {city,p}=trial
        await city.ready
        assert.ok(trial.world.road)
        city.frame(.01)
        const path=journey(p,to,.39)
        assert.ok(path.length)
        let n=0
        while (path.length && trial.action?.id===a.id) {
          const dt=mode==='uneven'?[.016,.04,.28,.09][n++%4]:.06
          let metres=mode==='return'?Infinity:mode==='fast'?Math.min(9,dt*9.5*34):dt*12.6
          while (path.length && metres>0) {
            const {x,z}=path[0], d=Math.hypot(x-p.x,z-p.z)
            const k=Math.min(1,metres/(d||1))
            p.x+=(x-p.x)*k
            p.z+=(z-p.z)*k
            if (d<=metres) path.shift()
            metres-=d
          }
          city.frame(Math.min(.28,dt*5))
        }
        for (let j=0;j<70 && trial.action?.id===a.id;j++) city.frame(.28)
        await city.ready
        assert.equal(trial.action?.id,story.actions[i+1].id,mode+' '+JSON.stringify(slot.data))
      } finally {trial.dispose()}
    }
  })
}
