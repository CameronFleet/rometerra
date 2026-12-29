import { bathOrigin as O } from './world.js'
import { resting, trailPaid } from '../../stories/old.js'

// The room stays open even when the old investigation is at rest.
export function bathStep(s) {
  if (!resting(s, 'bath')) return s.bath?.step ?? 0
  const q = s.quests?.['st-baths']
  if (q?.done && q.flags?.list === 'warn') return 4
  if (q?.done && q.flags?.list === 'sell') return 5
  if (s.bath?.step >= 4) return s.bath.step
}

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
    'The wax curls in the heat. A scrap of papyrus comes loose. Ink bleeds through in two columns, red on one side and indigo on the other.',
    'Unfold the scrap',
  ],
  [
    'Caldarium',
    'Hot room',
    'Find the collector',
    'Pylades whispers, “Both gangs charge the same families. Show them the names and they can refuse together. Or sell the list back to me.”',
  ],
]

export const clues = rooms.map(([name], i) => ({ name, x: O.x + (i % 2 ? -1 : 1), z: O.z - i * 7, inspect: true }))
export function baths(s, p, { travel, close, display, save, btn, actions, hud, sound }) {
  const el = document.createElement('div')
  el.id = 'baths'
  document.body.append(el)
  let last = ''
  function sync() {
    const b = s.bath
    b.inside = Math.abs(p.x - O.x) < 12.6 && p.z <= O.z + 5 && p.z >= O.z - 25
    b.z = Math.max(-23, Math.min(3, p.z - O.z))
    const i = Math.max(0, Math.min(3, Math.round((O.z - p.z) / 7)))
    const step = bathStep(s)
    const key = [b.inside, i, step].join()
    if (last === key) return
    last = key
    document.body.classList.toggle('inside', b.inside)
    el.innerHTML = b.inside
      ? '<div id="chamber">' +
        rooms[i][0] +
        (step == null ? '' : '<small id="clueRange"></small>') +
        '</div><div id="bathActions">' +
        (step == null ? '' : btn(
          step >= 4 ? 'Read tally' : i === step ? rooms[i][2] : 'Follow clue · ' + rooms[step][0],
          'search',
          true,
        )) +
        btn('Street', 'leave') +
        '</div>'
      : ''
  }
  function show() {
    const step = bathStep(s)
    if (step == null) return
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
            ? btn('Warn the families', 'trace 4', true) + btn('Sell the list', 'trace 5')
            : btn(action, 'trace ' + (step + 1), true),
        ),
    )
  }

  function search() {
    const i = bathStep(s)
    if (i == null) return
    if (i >= 4) return show()
    travel(clues[i])
  }
  function handle(a, k) {
    if (!s.bath.inside) return false
    const b = s.bath
    if (a === 'leave') travel({ x: O.x, z: O.z + 10 })
    else if (a === 'search' && bathStep(s) != null) search()
    else if (a === 'trace' && b.step < 4 && !resting(s, 'bath')) {
      b.step = Number(k)
      close()
      sound([392, 494, 587])
      const paid = trailPaid(s, 'bath', 3)
      if (!paid && b.step === 4) {
        s.xp.Oratory += 24
        s.bag.tonic = (s.bag.tonic || 0) + 2
      }
      if (!paid && b.step === 5) {
        s.gold += 20
        s.xp.Streetwise += 16
      }
      if (b.step >= 4) show()
      save()
      hud()
      sync()
    } else return false
    return true
  }
  sync()
  return { handle, sync, show, search }
}
