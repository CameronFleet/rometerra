import { fighter } from '../src/arena/brawl.js'
import { closeUp, context } from './ctx.js'
import { mount as mountFight } from './saturn/fights/sparrow.js'
import { consume, healing, spare } from '../src/game/game.js'
import { vowModifiers } from '../src/quests/vows.js'

// Only the phase boundary survives. The arena owns positions, health and rolls.
export function sparrowRound(host, { phase = 0, losses = 0 }, checkpoint, end) {
  const ctx = context({ ...host, floor: () => 0, data: { phase, losses }, checkpoint })
  const world = mountFight({ ...ctx,
    stats: fighter(host.s), phase, losses, takeFood: host.takeFood,
    scale: damage => damage * vowModifiers(host.s).damage.close,
    onPhase(next) {
      phase = next
      losses = 0
      checkpoint({ phase, losses })
    },
    onEnd(status) {
      if (status === 'lost') checkpoint({ phase, losses: ++losses })
      end(status)
    },
  })
  const stage = closeUp(host.view.renderer, ctx, world)
  return { world, ...stage }
}

export function sparrowFight(host) {
  const { view, s, save, onEnd } = host
  const record = s.quests.doors
  const mark = record.flags?.sparrow
  let resume = Number.isInteger(mark) && mark >= 0 && mark < 9
    ? { phase: mark % 3, losses: Math.floor(mark / 3) } : {}
  function remember(data) {
    resume = data
    record.flags ??= {}
    if (record.flags.sparrow === undefined && Object.keys(record.flags).length >= 200) return
    record.flags.sparrow = data.phase + Math.min(2, data.losses) * 3
    save()
  }

  const layer = document.createElement('div')
  layer.id = 'vaultFight'
  layer.innerHTML = `<style>
body.sparring > :not(#vaultFight):not(#world):not(script):not(style){display:none!important}
body.sparring #world{opacity:1!important}
#vaultFight{position:fixed;inset:0;z-index:40;touch-action:manipulation;color:#fff3d5}
#vaultFight header,#vaultFight footer{position:absolute;left:50%;transform:translateX(-50%);background:#21150fed;border:1px solid #c9a15a;border-radius:14px;padding:10px;text-align:center;width:min(420px,90vw);box-sizing:border-box}
#vaultFight header{top:calc(env(safe-area-inset-top) + 10px);pointer-events:none}
#vaultFight footer{bottom:calc(env(safe-area-inset-bottom) + 12px)}
#vaultFight .actions{display:flex;gap:8px}
#vaultFight button{flex:1;min-height:46px}
#vaultFight button[hidden]{display:none}
</style><header><b></b><div></div></header><footer><div class="tell"></div><div class="actions">
<button class="action primary"></button><button class="action" hidden>Skip it</button><button class="action">Leave</button></div></footer>`
  const title = layer.querySelector('b'), health = layer.querySelector('header div'), cue = layer.querySelector('.tell')
  const [main, skip, leave] = layer.querySelectorAll('button')
  let round, result, closed = false
  const food = () => Object.keys(healing).find(key => spare(s, key))
  function takeFood() {
    const key = food()
    const you = round.world.fight.q.you
    // The arena applies the healing itself. Consume one spare ration only.
    const meal = { hp: you.hp, you }
    if (!key || !consume(s, key, meal)) return 0
    save()
    return meal.hp - you.hp
  }
  function start() {
    round?.dispose()
    result = null
    skip.hidden = true
    leave.hidden = false
    round = sparrowRound({ ...host, takeFood }, resume, remember, status => {
      result = status
      if (status === 'left') return
      const won = status === 'won'
      cue.textContent = won ? 'Sparrow · You carry it. I’m done.' : 'Try this phase again.'
      leave.hidden = won
      skip.hidden = won || resume.losses < 2
      main.disabled = false
      main.textContent = won ? 'Continue' : 'Retry'
    })
    paint()
  }
  function paint() {
    const { fight } = round.world
    const { q, f, started } = fight
    const write = (el, line) => { if (el.textContent !== line) el.textContent = line }
    write(title, 'The Sparrow · ' + (q.phase + 1) + ' / 3')
    write(health, 'Lucius ' + q.you.hp + ' / ' + q.you.max + '  ·  Sparrow ' + f.hp + ' / ' + f.max)
    if (result) return
    write(cue, round.world.goal)
    const key = food()
    write(main, key ? 'Eat · ' + s.bag[key] : 'No food')
    main.disabled = !key || !started || q.you.hp === q.you.max || q.t - q.you.eatAt < 1800
  }
  function dispose() {
    if (closed) return
    closed = true
    layer.remove()
    document.body.classList.remove('sparring')
    delete view.storyStage
    round.world.leave()
    round.dispose()
  }
  function finish(status) {
    if (closed) return
    dispose()
    if (status === 'won' && record.flags) delete record.flags.sparrow
    onEnd(status)
  }
  main.onclick = () => result === 'won' ? finish('won') : result === 'lost' ? start() : round.world.fight.eat()
  skip.onclick = () => finish('won')
  leave.onclick = () => finish('left')
  layer.onclick = e => {
    if (e.target === layer && !result) round.world.tap({ x: e.clientX, y: e.clientY })
  }
  start()
  document.body.append(layer)
  document.body.classList.add('sparring')
  view.storyStage = {
    leave: leave.onclick,
    frame(dt) {
      if (document.hidden) return
      round.frame(Math.min(dt, 0.1))
      paint()
    },
  }
  return dispose
}
