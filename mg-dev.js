// Dev-only bench for the M1 slice and M2 ink2 mini-games (served by server.js,
// never deployed): /mg-dev.html?mg=<id>&level=<n>&seed=<n>[&still][&data=<json>],
// or a repeatable job: /mg-dev.html?job=<copywork|clerks|auctions>&level=<n>&seed=<n>.
// Exposes window.mgState and, when a game (or job) ends, window.mgResult.
import * as slice from './src/minigames/slice-games.js'
import * as ink2 from './src/minigames/ink2-games.js'
import { play as playSlice } from './src/minigames/slice-games-ui.js'
import { play as playInk2, playJob } from './src/minigames/ink2-games-ui.js'
import { jobs } from './src/quests/ink2-jobs.js'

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
const M2 = !!ink2.ink2Games[id]
const { create, result, info } = M2 ? ink2 : slice
const play = M2 ? playInk2 : playSlice
const job = q.get('job')
if (jobs[job]) {
  const level = +(q.get('level') || jobs[job].min)
  $('#title').textContent = jobs[job].name + ' · ' + jobs[job].skill + ' ' + level
  playJob(job, {
    level,
    random: seeded(+(q.get('seed') || 1)),
    mount: $('#mount'),
    onStep(st) {
      window.mgState = st
      $('#goal').textContent = (st.id in ink2.info ? ink2.info : slice.info)[st.id].goal
    },
    onEnd(won, reward, results) {
      window.mgResult = { won, reward, results }
      $('#result').textContent = JSON.stringify(window.mgResult, null, 1)
    },
  })
} else if (!slice.sliceGames[id] && !M2) {
  const all = { ...slice.info, ...ink2.info }
  $('#list').innerHTML =
    Object.keys(all)
      .map((k) => '<a href="?mg=' + k + '">' + k + ' · ' + all[k].goal + '</a>')
      .join('') + Object.entries(jobs).map(([k, j]) => '<a href="?job=' + k + '">Job: ' + j.name + '</a>').join('')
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
