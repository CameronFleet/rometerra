// Ground centre, flight radius, altitude and compass heading define each curved pass.
// Times are seconds on an eight-second clock. Record just the two caption strings.
import { placed, turns, YAW } from '../city/city-turn.js'
import { PLAN } from '../city/city-plan.js'
import { great } from '../landmarks/great.js'
// (Over the Forum it goes round as before, as far round as the Forum has turned; over the Senate house, wherever that is.)
const over = (id, x, z, angle) => {
  const [X, Z] = placed(x, z), o = id === 'curia' && PLAN?.landmarks.find((q) => q.id === id)
  return o ? { x: Math.round(o.x), z: Math.round(o.z), angle: angle + o.yaw } : { x: X, z: Z, angle: turns(x, z) ? angle + YAW : angle }
}
// The baths he flies over are a private bath house, as the words say: in the bigger city the large one nearest the Forum, by the
// Subura, from behind, where its domes smoke. (Its old place lies under the giant baths that are centuries away.)
const bathHouse = PLAN?.plots.filter((q) => q.model === 'baths/great').sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))[0]
export const flights = [
  [
    'forum',
    'Forum Romanum',
    0,
    0,
    54,
    43,
    0.5,
    'January, 49 BC. Caesar has crossed the Rubicon with one legion, the Thirteenth.',
    'Pompey and the consuls are packing. I have just arrived. Excellent timing, Lucius.',
    'Caesar BC 1.7-8, 1.14; Plutarch Caesar 32, Pompey 61.',
  ],
  [
    'curia',
    'The Senate',
    0,
    -46,
    72,
    51,
    0.63,
    "Three years ago, Clodius's friends built his funeral pyre inside the Senate house.",
    'It burned down with him. Now the Senate meets in temples. The gods charge no rent.',
    'Asconius 33C; Cassius Dio 40.49; Gellius 14.7.7.',
  ],
  [
    'arena',
    'The valley of the future',
    276,
    99,
    88,
    90,
    1,
    'That arena is over a century early. The emperor Titus opens it in AD 80.',
    'Until then, we have excellent seats.',
    'Suetonius Titus 7; Dio 66.25.',
  ],
  [
    'subura',
    'Subura',
    76,
    -19,
    47,
    39,
    0.45,
    'The Subura: six floors of timber, smoke and opinions. Caesar himself once lived here, in a modest house.',
    'The rent has not been modest since.',
    'Suetonius Iul. 46; Juvenal 3 (on insula fires, later but descriptive).',
  ],
  [
    'baths',
    'The baths',
    459,
    -612,
    109,
    104,
    0.68,
    'Private bath houses already steam all over Rome. The giant imperial baths are centuries away.',
    'My towel, meanwhile, is somewhere in the Forum.',
    'Seneca Ep. 86; Pliny NH 9.168 (Sergius Orata); Historia Augusta Caracalla 9.',
  ],
  [
    'quay',
    'Salt Quay',
    -265,
    98,
    100,
    83,
    1.7,
    'Nine years ago, Clodius made the grain dole free. The queue has not ended since.',
    'Somebody still has to carry the sacks. Stop looking at me.',
    'Cassius Dio 38.13; Asconius 8C.',
  ],
  [
    'capitol',
    'Jupiter on the Capitol',
    -124,
    -18,
    134,
    76,
    1.04,
    'Jupiter Best and Greatest watches from the Capitol. Out at his villa, Cicero writes to Atticus, unable to pick a side.',
    'Even Jupiter might need a second opinion.',
    'Cicero Ad Att. 7.10-8.3 (Jan-Feb 49, Formiae); temple rededicated by Catulus 69 BC.',
  ],
].map(([id, name, x, z, r, h, angle, a, b, source]) => ({
  id,
  name,
  ...over(id, x, z, angle),
  r,
  h,
  source,
  // (The great buildings of the bigger city are larger than the ones these passes were made for.)
  ...(id === 'arena' && great.colosseum && { x: great.colosseum.x, z: great.colosseum.z, r: 112, h: 115 }),
  ...(id === 'baths' && bathHouse && { x: bathHouse.x, z: bathHouse.z, angle: bathHouse.yaw - 2.3, r: 39, h: 33 }),
  captions: [
    [0, a],
    [(8 * a.length) / (a.length + b.length), b],
  ],
  audio: 'assets/narration/' + id + '.mp3',
}))
export function frame(f, t, still) {
  const u = still ? 0.5 : t * t * (3 - 2 * t),
    v = 1 - u
  // Cubic Bézier arc, with a slower independent pan across the landmark.
  const bend = (4 / 3) * Math.tan(0.55 / 2)
  function arc(fn, tangent) {
    const a = f.angle - 0.55,
      b = f.angle + 0.55
    return (
      v ** 3 * fn(a) +
      3 * v * v * u * (fn(a) + bend * tangent(a)) +
      3 * v * u * u * (fn(b) - bend * tangent(b)) +
      u ** 3 * fn(b)
    )
  }
  return {
    eye: [
      f.x + arc(Math.sin, Math.cos) * f.r,
      f.h * (1.14 - 0.22 * u),
      f.z + arc(Math.cos, (a) => -Math.sin(a)) * f.r,
    ],
    aim: [f.x + f.r * 0.14 * (u - 0.5), f.id === 'capitol' ? 18 : 6, f.z],
  }
}
export const caption = (f, t) => f.captions.findLast(([time]) => time <= t * 8)[1]
export function cinema(s, audio) {
  const el = document.createElement('div')
  el.id = 'film'
  el.hidden = true
  el.innerHTML = '<button>Skip ›</button><footer><b></b><p></p></footer>'
  document.body.append(el)
  let current, started, hold, voice
  function fade() {
    if (document.body.classList.contains('still'))
      document.querySelector('#world').animate([{ opacity: 0.3 }, { opacity: 1 }], 220)
  }
  function finish() {
    if (!current) return
    clearTimeout(hold)
    voice?.stop()
    voice = null
    current = null
    el.hidden = true
    document.body.classList.remove('flying')
    fade()
  }
  el.querySelector('button').onclick = finish
  el.onpointerdown = () => (hold = setTimeout(finish, 540))
  el.onpointercancel = el.onpointerup = () => clearTimeout(hold)
  window.addEventListener(
    'keydown',
    (e) => {
      if (current) {
        e.stopImmediatePropagation()
        if (e.key === 'Escape') finish()
      }
    },
    true,
  )
  return {
    play(i) {
      current = flights[i]
      fade()
      started = performance.now()
      el.hidden = false
      document.body.classList.add('flying')
      el.querySelector('b').textContent = current.name
      el.querySelector('p').textContent = caption(current, 0)
      const files = window.narrationFiles || []
      const src = files.find((k) => k.split('.')[0] === current.audio.split('.')[0])
      if (src && s.sound && s.volume) voice = audio.narrate(src)
    },
    sample() {
      if (!current) return null
      const elapsed = (performance.now() - started) / 1000
      const voiced = voice && Number.isFinite(voice.duration) && !voice.error
      const t = voiced ? voice.currentTime / voice.duration : elapsed / 8
      if (t >= 1 || elapsed > (voiced ? voice.duration + 9 : 11)) {
        finish()
        return null
      }
      const p = el.querySelector('p'),
        line = caption(current, t)
      if (p.textContent !== line) p.textContent = line
      return frame(current, t, document.body.classList.contains('still'))
    },
  }
}
