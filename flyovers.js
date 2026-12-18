// Ground centre, flight radius, altitude and compass heading define each curved pass.
// Times are seconds on an eight-second clock. Record just the two caption strings.
export const flights = [
  [
    'forum',
    'Forum Romanum',
    0,
    0,
    54,
    43,
    0.5,
    'January, 49 BC. Caesar has crossed the Rubicon with the Thirteenth.',
    'Pompey and the consuls are leaving Rome. I have just arrived.',
    'Caesar, Civil War 1.7–8, 14. Plutarch, Caesar 32 and Pompey 60–61.',
  ],
  [
    'curia',
    'The Senate',
    0,
    -46,
    72,
    51,
    0.63,
    'Clodius died in 52. At his funeral the Senate house burned.',
    'Senators can meet in temples. Apparently the gods have room.',
    'Asconius, On Milo 31–33C. Gellius, Attic Nights 14.7. The visible Curia is later.',
  ],
  [
    'arena',
    'The valley of the future',
    276,
    99,
    88,
    90,
    1,
    'That arena is over a century early.',
    'Titus will open the Colosseum in AD 80. We have excellent seats.',
    'Suetonius, Titus 7. Cassius Dio 66.25.',
  ],
  [
    'subura',
    'Subura',
    76,
    -19,
    47,
    39,
    0.45,
    'Caesar once lived in a modest house in the Subura.',
    'Milo and Clodius had street gangs. I have a delivery bag.',
    'Suetonius, Julius 46. Asconius, On Milo 30–33C.',
  ],
  [
    'baths',
    'The baths',
    459,
    -612,
    109,
    104,
    0.68,
    'Private baths already exist. The great imperial baths lie centuries ahead.',
    'My towel, meanwhile, lies somewhere in the Forum.',
    'Cicero, Letters to Quintus 3.1. Historia Augusta, Caracalla 9.',
  ],
  [
    'quay',
    'Salt Quay',
    -265,
    98,
    100,
    83,
    1.7,
    'Clodius made the grain dole free in 58 BC.',
    'Somebody still has to carry the sacks. Stop looking at me.',
    'Cassius Dio 38.13.1.',
  ],
  [
    'capitol',
    'Jupiter on the Capitol',
    -124,
    -18,
    134,
    76,
    1.04,
    'Jupiter Optimus Maximus watches from the Capitol.',
    'Cicero writes to Atticus, weighing his options. Even Jupiter might need a second opinion.',
    'Livy 2.8. Cicero, Letters to Atticus 7–9.',
  ],
].map(([id, name, x, z, r, h, angle, a, b, source]) => ({
  id,
  name,
  x,
  z,
  r,
  h,
  angle,
  source,
  captions: [
    [0, a],
    [4, b],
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
