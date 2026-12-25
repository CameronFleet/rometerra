import { context, closeUp } from './ctx.js'
import { mount } from './saturn/count.js'
import { expected, total, reported } from './saturn/rules.js'

// This is still the old quest. Its temporary marks fit in one scalar and
// disappear before the runner advances. No Saturn slot or payment is opened.
export function counting(host) {
  const { s, save } = host
  const q = s.quests.doors
  const bits = q.flags?.rails || 0
  const ctx = context({
    ...host, floor: () => 0,
    say() {}, // The vault bar below carries feedback while city notices are hidden.
    data: { bars: bits & 31, sacks: bits >> 5 & 31, gaps: bits >> 10 & 3 },
    checkpoint({ bars, sacks, gaps }) {
      const value = bars | sacks << 5 | gaps << 10
      if (q.flags?.rails === value || !value) return
      q.flags ??= {}
      if (q.flags.rails === undefined && Object.keys(q.flags).length >= 200) return
      q.flags.rails = value
      save()
    },
  })
  const world = mount({ ...ctx, vault: host.vault, rails: ctx.data })
  const stage = closeUp(host.view.renderer, ctx, world)
  let closed = false
  function dispose() {
    if (closed) return
    closed = true
    stage.dispose()
  }
  return {
    world, frame: stage.frame, dispose,
    report() {
      if (closed || world.data.gaps !== 3) return false
      if (q.flags) delete q.flags.rails
      dispose()
      return true
    },
  }
}

export function rackGame(host, root, done) {
  const game = counting(host)
  const { world } = game
  const layer = document.createElement('div')
  layer.className = 'rack-game'
  layer.innerHTML = '<div class="aer-top"><b></b><small></small></div>' +
    '<div class="aer-bar"><p aria-live="polite"></p><div class="actions"><button class="action primary"></button>' +
    '<button class="action" data-aer="leave">Leave</button></div></div>'
  const title = layer.querySelector('b'), book = layer.querySelector('small')
  const goal = layer.querySelector('p'), button = layer.querySelector('button')
  function draw(reply = '') {
    const { data, kind } = world
    const bars = kind === 'bars', ready = data.gaps === 3
    title.textContent = ready ? 'The third bay' : bars ? 'Stamped bars' : 'Sealed sacks'
    book.textContent = ['bars', 'sacks'].map(k => total(data, k) + ' / ' + expected(k) + ' ' + k).join('   ·   ')
    goal.textContent = ready ? 'Three bars and one sack short.' : reply + world.goal
    button.textContent = ready ? 'Call the count' : bars ? 'Sacks' : 'Bars'
    button.classList.toggle('primary', ready || reported(data, kind))
  }
  button.onclick = () => {
    if (game.report()) return done()
    world.tap({ type: 'turn' })
    draw()
  }
  layer.onclick = e => {
    if (e.target !== layer || world.data.gaps === 3) return
    const hit = world.pick(e.clientX, e.clientY)
    if (!hit) return
    if (hit.type === 'plain') return draw('Twelve plain bars. ')
    const result = world.tap(hit)
    if (result.book) return draw(result.book + ' · ')
    if (result.ok && !result.repeat) host.sound([result.write ? 660 : 440])
    draw(result.wrong ? 'That place is filled. ' : result.repeat ? 'Already marked. ' : '')
  }
  root.append(layer)
  root.classList.add('counting')
  draw()
  return {
    frame: game.frame,
    dispose() {
      layer.remove()
      root.classList.remove('counting')
      game.dispose()
    },
  }
}
