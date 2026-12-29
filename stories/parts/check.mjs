// One trace for both the offline test and a rendered stage. No direct act,
// checkpoint, combat commands or writing a later position into the save.
import { rehearse } from './rehearse.js'
import { viewport } from './props.js'
import { money } from '../../src/game/game.js'

function expect(value,message) {
  if (!value) throw Error(message)
}

export async function check(story,save,view) {
  const trial = rehearse(story,save,view)
  const { s } = trial, { id } = story
  const pictures = [], memory = [], seen = new Set()
  let retryPhase = 0
  let left = false, reloaded = false, lost = false, retried = false, taps = 0
  const start = money(s)
  const slot = () => s.receipts.stories.slots[id]
  const tick = async () => {
    await trial.city.ready
    // Give the real view time to load streamed pieces during a long walk.
    if (view && trial.walking && !view.approach(trial.p,6)) await new Promise(resolve=>setTimeout(resolve,0))
    trial.step(.1)
    await trial.city.ready
  }
  async function enter() {
    trial.start()
    for (let n=0; trial.walking && n<12000; n++) await tick()
    trial.talk()
    await tick()
  }
  function frame(key) {
    const { city, view } = trial
    trial.draw(.1)
    const canvas = view.renderer.domElement
    const camera = view.drawnCamera || view.camera
    const point = { key, eye:camera.position.toArray(), line:city.line, targets:trial.world?.targets }
    if (canvas.toDataURL) point.png = canvas.toDataURL('image/png')
    pictures.push(point)
    memory.push({ key, heap:globalThis.process?.memoryUsage?.().heapUsed ?? globalThis.performance?.memory?.usedJSHeapSize,
      ...view.renderer.info?.memory })
  }
  function tap(p) {
    const [w,h] = viewport()
    expect(p.x>=0 && p.x<w && p.y>=0 && p.y<h,'Outside picture '+JSON.stringify(p))
    trial.draw(.1)
    const release = trial.city.press(p.x,p.y)
    expect(release,'Missed picture '+JSON.stringify(p))
    release(p.x,p.y,false,.12)
    taps++
  }
  async function play(replay) {
    let last, ticks = 0, attempts = 0
    for (let n=0; n<24000; n++) {
      await tick()
      const { city,world,action } = trial
      if (!action && !city.filming) break
      if (city.filming) continue
      const key = (replay ? 'replay-' : '')+action.id
      if (last !== key) { last = key; ticks = 0 }
      if (++ticks>5000 || !city.goal) throw Error('Stalled at '+key+' '+trial.notices.join(' '))
      if (!city.atGoal && !trial.walking) city.advance()
      if (!seen.has(key) && (world?.road || city.shot || city.atGoal && !trial.walking)) {
        seen.add(key)
        frame(key)
      }
      if (trial.walking && !city.shot) continue
      if (city.presentation === 'retry') {
        lost = true
        expect(++attempts<7,'Could not win '+key)
        const reached = (s.receipts.storyReplay?.slot ?? slot()).data.phase ?? 0
        retryPhase = Math.max(retryPhase,reached)
        city.advance()
        if (world.game) expect(world.game.q.phase === reached,'Retry lost the reached phase')
        retried = true
        continue
      }
      if (city.ring) {
        // Reach the first change, then stand still for a real defeat.
        const first = world.game?.q
        const leadIn = first?.def.phases?.length && first.phase===0
        if ((lost || leadIn) && ticks%2===0) {
          const cmd = world.decision
          if (cmd && cmd.kind!=='wait') tap(cmd)
        }
        continue
      }
      const name = world?.expected
      const p = name && world.targets?.[name]
      if (p && ticks%5===0) {
        tap(p)
        if (!left && !replay && trial.action?.id === action.id && !city.filming) {
          const checkpoint = JSON.stringify(slot().data)
          city.pause()
          expect(!city.goal,'Leave failed')
          left = true
          trial.reload()
          await enter()
          expect(JSON.stringify(slot().data)===checkpoint,'Checkpoint changed on resume')
          reloaded = true
        }
      } else if (action.type==='talk' || action.type==='scene') city.advance()
    }
    expect(!trial.action && s.quests['st-'+id].done && !s.receipts.storyReplay,'Story did not finish')
  }
  try {
    await enter()
    await play(false)
    const paid = { ...s.receipts.stories.paid }, coins = money(s)
    for (const action of story.actions) {
      const grants = [...(action.awards || []), ...(action.award ? [action.award] : [])]
      for (const grant of grants) if (!grant.choice)
        expect(paid[id+':'+grant.key] === 1,'Unpaid '+grant.key)
    }
    trial.reload()
    await trial.city.ready
    expect(s.quests['st-'+id]?.done,'Completion lost on reload')
    trial.replay()
    await play(true)
    expect(money(s)===coins,'Paid twice')
    for (const key of Object.keys(paid)) expect(s.receipts.stories.paid[key]===1,'Lost receipt '+key)
    expect(pictures.length === story.actions.length*2,'Missing step pictures')
    return { left,reloaded,lost,retried,retryPhase,pictures,memory,taps,paid,earned:coins-start }
  } finally {
    trial.dispose()
  }
}
