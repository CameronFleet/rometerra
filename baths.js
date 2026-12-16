import { distance } from './world.js'

const rooms = [
  [
    'Apodyterium',
    'Changing room',
    'Search the pegs',
    'Under a red tunic you find a strip of indigo cloth. Someone has wrapped it around a wet bronze key. The pool is still rippling.',
    'Take the key',
  ],
  [
    'Frigidarium',
    'Cold plunge',
    'Inspect the pool',
    'A small chest lies under the lip of the cold plunge. The key turns. Inside, a lump of dark wax bears the shallow impression of a seal.',
    'Recover the wax',
  ],
  [
    'Tepidarium',
    'Warm room',
    'Soften the wax',
    'The wax curls in the gentle heat. A folded scrap of papyrus comes loose. Ink bleeds through it in two columns, red on one side and black on the other.',
    'Unfold the scrap',
  ],
  [
    'Caldarium',
    'Hot room',
    'Find the collector',
    'A porter by the hot pool whispers, “That’s my tally. Both gangs charge the same families for the same door. If you show them the names, they can refuse together. Or sell it back to me.”',
  ],
]

export function baths(s, view, { stop, close, display, save, btn, actions, hud, sound }) {
  const el = document.createElement('div')
  el.id = 'baths'
  document.body.append(el)
  let goal,
    inspect = false,
    last = ''
  const room = () => Math.max(0, Math.min(3, Math.round(-s.bath.z / 7)))
  function sync() {
    document.body.classList.toggle('inside', s.bath.inside)
    if (!s.bath.inside) {
      el.replaceChildren()
      last = ''
      return
    }
    const i = room(),
      step = s.bath.step
    const id = [i, step, !!goal].join()
    if (last === id) return
    last = id
    el.innerHTML =
      '<div id="chamber"><small>Balneum · ' +
      (i + 1) +
      ' / 4</small><br>' +
      rooms[i][0] +
      '</div>' +
      '<div id="bathActions"><small>' +
      rooms[i][1] +
      ' · ' +
      (step < 4 ? 'The double toll' : 'Tally settled') +
      '</small>' +
      actions(
        (step < 4
          ? btn(goal ? 'Stop' : step === i ? rooms[i][2] : 'Walk to ' + rooms[step][0], 'search', true)
          : btn('Read the tally', 'search')) + btn('Leave baths', 'leave'),
      ) +
      '</div>'
  }
  function show() {
    const step = s.bath.step
    if (step >= 4) {
      display(
        'tally',
        'The double toll',
        '<p>' +
          (step === 4
            ? 'The neighbours compare their payments. Someone chalks the same word on every door. Enough.'
            : 'The porter feeds the list to the furnace. By nightfall the collectors have fresh tablets.') +
          '</p><small>' +
          (step === 4 ? '24 Oratory XP · Two tonics' : '20 denarii · 16 Streetwise XP') +
          '</small>' +
          actions(btn('Return to Rome', 'leave', true)),
      )
      return
    }
    const [name, label, , text, action] = rooms[step]
    display(
      'tally',
      name,
      '<small>' +
        label +
        ' · The double toll</small><p>' +
        text +
        '</p>' +
        actions(
          step === 3
            ? btn('Warn the families · Two tonics', 'trace 4', true) + btn('Sell it · 20 denarii', 'trace 5')
            : btn(action, 'trace ' + (step + 1), true),
        ),
    )
  }
  function handle(a, k) {
    const b = s.bath
    if (a === 'bathe') {
      stop()
      close()
      b.inside = true
      b.z = 1
      b.x = 0
      goal = null
      view.enter()
    } else if (!b.inside) return false
    else if (a === 'leave') {
      close()
      b.inside = false
      view.reset()
    } else if (a === 'search') {
      if (b.step >= 4) show()
      else if (goal) goal = null
      else {
        goal = { x: b.step % 2 ? -0.77 : 0.77, z: -b.step * 7 }
        inspect = true
      }
    } else if (a === 'trace') {
      if (b.step >= 4 || room() !== b.step) return true
      b.step = Number(k)
      close()
      sound([392, 494, 587])
      if (b.step >= 4) {
        if (b.step === 4) {
          s.xp.Oratory += 24
          s.bag.tonic = (s.bag.tonic || 0) + 2
        } else {
          s.gold += 20
          s.xp.Streetwise += 16
        }
        show()
        hud()
      }
    } else return false
    save()
    sync()
    return true
  }
  function tap(x, y) {
    const q = view.paving(x, y)
    if (!q) return
    inspect = Math.abs(q.x) > 1.25 && Math.abs(q.z + 7 * s.bath.step) < 2.8 && s.bath.step < 4
    goal = {
      x: Math.max(-0.8, Math.min(0.8, q.x)),
      z: inspect ? -7 * s.bath.step : Math.max(-21.55, Math.min(2.2, q.z)),
    }
    sync()
  }
  function draw(t, dt, paused) {
    const b = s.bath
    if (goal && !paused) {
      const d = distance(b, goal)
      const fraction = Math.min(1, (dt * 4.5) / (d || 0.001))
      b.x += (goal.x - b.x) * fraction
      b.z += (goal.z - b.z) * fraction
      if (fraction === 1) {
        goal = null
        save()
        if (inspect) show()
      }
    }
    sync()
    view.indoor(b, goal, t, dt)
  }
  sync()
  return { draw, handle, tap }
}
