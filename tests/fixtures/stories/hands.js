import assert from 'node:assert/strict'
import * as T from 'three'
import { create,step,go,DT } from '../../../src/racing/chariot.js'
import { good } from '../../../src/racing/chariot-bots.js'

// The Circus's own race on its own rules, with the story's guest aboard.
export function circus() {
  return { open({ guest,end,kind,colour }) {
    assert.deepEqual([kind,colour],['story','white'])
    const race = create({ seed:5,you:'white' }), hand = good(Math.random,{ spare:.7 })
    guest.begin(new T.Group())
    guest.line(race)
    go(race)
    for (let n=0;n<14000 && !race.over;n++) {
      const h = hand(race,race.you)
      step(race,h)
      guest.drive(race,h,DT,()=>{})
      if (n%4===0) guest.horse({ x:0,y:0,z:0,yaw:0,v:race.you.v,q:race.you },DT*4)
    }
    const q = race.you
    queueMicrotask(()=>end(q.done===null ? 'lost' : 'won',{ home:q.done!==null,state:q.state,place:q.place }))
  } }
}
