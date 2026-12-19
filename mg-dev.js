// Dev-only bench for the M1 slice mini-games (served by server.js, never
// deployed): /mg-dev.html?mg=<id>&level=<n>&seed=<n>[&still][&data=<json>].
// Exposes window.mgState and, when a game ends, window.mgResult.
import { create, result, info, sliceGames } from './slice-games.js'
import { play } from './slice-games-ui.js'

const q = new URLSearchParams(location.search)
const id = q.get('mg')
const $ = (s) => document.querySelector(s)
function seeded(a = 1) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
if (q.has('still')) document.body.classList.add('still')
if (!sliceGames[id]) {
  $('#list').innerHTML = Object.keys(sliceGames)
    .map((k) => '<a href="?mg=' + k + '">' + k + ' · ' + info[k].goal + '</a>')
    .join('')
} else {
  const st = create(id, { level: +(q.get('level') || 1), random: seeded(+(q.get('seed') || 1)), data: q.has('data') ? JSON.parse(q.get('data')) : undefined })
  window.mgState = st
  $('#title').textContent = id + ' · ' + info[id].skill + ' ' + st.level
  $('#goal').textContent = info[id].goal
  const audio = window.AudioContext ? new AudioContext() : null
  const sound = (freqs) => {
    if (!audio || audio.state !== 'running') return
    for (const f of freqs) {
      const o = audio.createOscillator(),
        g = audio.createGain()
      o.frequency.value = f
      g.gain.setValueAtTime(0.05, audio.currentTime)
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.15)
      o.connect(g).connect(audio.destination)
      o.start()
      o.stop(audio.currentTime + 0.16)
    }
  }
  addEventListener('pointerdown', () => audio?.resume(), { once: true })
  play(st, {
    mount: $('#mount'),
    sound,
    guide: q.has('idle') ? { idleMs: +q.get('idle') } : undefined,
    onEnd(status, s) {
      window.mgResult = result(s)
      $('#result').textContent = JSON.stringify(window.mgResult, null, 1)
    },
  })
}
