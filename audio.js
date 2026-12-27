// A single mixer for the street, the plucked strings and direct feedback.
// The noise table is generated once on the first user gesture.
// Chrome stands still for a fifth of a second or more while it opens the sound. So where it is Chrome, that is done behind the
// loading screen (prepare) and lies ready, silent, until the first tap takes it. With the sound off none is opened at all.
import { musicOn, musicVolume } from './music.js'
const MUSIC = 0.7 // the score against the street, at the same setting
export function score(s) {
  let ctx,
    spare = null, // opened beforehand, not in use yet
    asked = false, // he has tapped or pressed a key
    master,
    noise,
    step = 0,
    bar = 0,
    air = 0,
    beat = 0,
    room = '',
    variant = 0,
    tune, // the music's own loudness, beside the master's (music.js)
    low = 1
  const voices = new Set() // who is telling something now
  function mix() {
    if (!ctx) return void (asked && s.sound && unlock()) // (he has just switched it on)
    master.gain.setTargetAtTime(s.sound && !document.hidden ? s.volume / 100 : 0, ctx.currentTime, 0.03)
    tune.gain.setTargetAtTime(tuned() && !document.hidden ? (musicVolume(s) / 100) * MUSIC * low : 0, ctx.currentTime, low < 1 ? 0.15 : 0.03)
  }
  const tuned = () => s.sound && musicOn(s) && musicVolume(s) > 0 // (sound off is all sound off)
  // Not inside another page's world (verse): there it would stop the street he is walking in.
  function prepare() {
    if (ctx || spare || !s.sound || !window.AudioContext || !navigator.userAgentData || globalThis.verse) return
    try { spare = new AudioContext() } catch {}
  }
  function unlock() {
    if (!window.AudioContext) return
    asked = true
    if (!ctx && !s.sound) return
    const from = ctx ? 0 : performance.now()
    if (!ctx) {
      try {
        if (navigator.audioSession) navigator.audioSession.type = 'playback'
      } catch {}
      ctx = spare || new AudioContext()
      spare = null
      master = ctx.createGain()
      master.gain.value = 0
      master.connect(ctx.destination)
      tune = ctx.createGain()
      tune.gain.value = 0
      tune.connect(ctx.destination)
      noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
      const data = noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      mix()
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
    const took = from && performance.now() - from
    if (from && globalThis.rome) rome.sound = Math.round(took) // (the report of stats-panel.js)
    if (took > 50) console.info('Opening the sound held the picture up for ' + Math.round(took) + ' ms')
  }
  function note(f, d, v, type = 'sine', delay = 0, end = f, attack = 0.005) {
    const t = ctx.currentTime + delay,
      g = ctx.createGain()
    const src = type === 'air' ? ctx.createBufferSource() : ctx.createOscillator()
    let pitch
    if (type === 'air') {
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.Q.value = 1.6
      src.buffer = noise
      src.loop = true
      src.connect(filter).connect(g)
      pitch = filter.frequency
    } else {
      src.type = type
      src.connect(g)
      pitch = src.frequency
    }
    pitch.setValueAtTime(f, t)
    pitch.exponentialRampToValueAtTime(end, t + d)
    g.gain.setValueAtTime(0.00001, t)
    g.gain.linearRampToValueAtTime(v, t + attack)
    g.gain.exponentialRampToValueAtTime(0.00001, t + d)
    g.connect(master)
    src.start(t)
    src.stop(t + d + 0.01)
  }
  function string(f, v, t) {
    note(f, 1.6, v, 'triangle', t, f * 0.998)
    note(f * 2.006, 0.49, v * 0.33, 'sine', t)
    note(f * 3.01, 0.25, v * 0.09, 'sine', t)
  }
  function play(notes = [440], duration = 0.23) {
    if (!ctx || !s.sound) return
    if (notes === 'tap') {
      note(840, 0.068, 0.046, 'sine', 0, 290)
      note(2100, 0.05, 0.048, 'air')
      return
    }
    if (notes === 'coin') {
      ;[1480, 2210, 2960].forEach((n, i) => note(n, 0.42, 0.058, 'sine', i * 0.055))
      return
    }
    if (notes === 'hit') {
      const f = [174, 145, 206][variant++ % 3]
      note(f, 0.27, 0.28, 'sine', 0, 48)
      note(f * 6, 0.19, 0.42, 'air', 0, 150)
      return
    }
    if (notes === 'bark') {
      // Otto: two short, happy woofs.
      for (const [d, f] of [[0, 520], [0.17, 610]]) {
        note(f, 0.11, 0.16, 'sawtooth', d, f * 0.45, 0.008)
        note(f * 2.2, 0.08, 0.1, 'air', d, f)
      }
      return
    }
    if (notes === 'miss') {
      note(570, 0.29, 0.23, 'air', 0, 1940, 0.085)
      return
    }
    if (notes === 'level') {
      ;[294, 440, 587, 659, 880].forEach((n, i) => string(n, 0.105, i * 0.112))
      return
    }
    notes.forEach((f, i) => note(f, duration, 0.052, 'triangle', 0.085 * i))
  }
  function update(zone, walking, running) {
    if (!ctx || !s.sound || document.hidden || ctx.state !== 'running') return
    const t = ctx.currentTime
    if (walking && t >= step) {
      step = t + (running ? 0.274 : 0.438)
      const hz = [305, 370, 425][variant++ % 3]
      note(hz, 0.14, 0.22, 'air', 0, 110)
      note(1430, 0.16, 0.062, 'air', 0.022, 710)
    }
    if (zone === 'sand') return void (bar = air = t + 2) // games: a bout has the crowd and no strings (sand-sound.js)
    if (it.playing?.()) bar = t + 2 // the score plays: no strings
    else if (t >= bar) {
      const tune = [196, 294, 330, 392, 440, 330, 294, 247, 196, 247, 294, 392, 330, 294, 220, 165]
      for (let j = 0; j < 4; j++) {
        const f = tune[beat++ % tune.length]
        string(f, 0.031, j * 0.76)
        if (!j) string(f / 2, 0.036, 0)
      }
      bar = t + 3.04 + (beat % 16 === 0 ? 5 : 0)
    }
    if (t < air && zone === room) return
    room = zone
    air = t + 1.32 + Math.random() * 0.39
    const r = Math.random()
    if (zone === 'bath') {
      note(1060, 3.9, 0.115, 'air', 0, 640, 0.56)
      for (let i = 0; i < 4; i++) note(560 + r * 305, 0.24, 0.066 / (1 + i * 2), 'sine', r + 0.17 * i, 1540)
    } else if (zone === 'river') {
      note(740, 4.4, 0.175, 'air', 0, 2100, 0.88)
      note(235, 4, 0.18, 'air', 0, 110, 0.69)
      if (r < 0.38) for (let i = 0; i < 2; i++) note(1120, 0.56, 0.035, 'triangle', i * 0.37, 530, 0.12)
    } else if (zone === 'port') {
      // M3: water against the quay, a rope taking the strain, a gull.
      note(235, 4, 0.15, 'air', 0, 110, 0.69)
      if (r < 0.45) note(118, 0.8, 0.04, 'triangle', 0.3, 84, 0.22)
      else if (r < 0.7) for (let i = 0; i < 2; i++) note(345, 0.22, 0.05, 'triangle', i * 0.29, 97)
      else for (let i = 0; i < 3; i++) note(1180 + r * 220, 0.34, 0.022, 'sine', i * 0.41, 760, 0.05)
    } else if (zone === 'beach') {
      // Waves coming in and drawing back, wind, gulls.
      note(420, 3.6, 0.21, 'air', 0, 1500, 1.5)
      note(1900, 3, 0.055, 'air', 1.5, 520, 0.5)
      if (r < 0.4) for (let i = 0; i < 3; i++) note(1240 + r * 300, 0.36, 0.024, 'sine', i * 0.44, 780, 0.05)
    } else if (zone === 'garden') {
      note(1670, 4, 0.09, 'air', 0, 430, 0.68)
      for (let i = 0; i < 3; i++) note(1500 + r * 640, 0.19, 0.024, 'sine', i * 0.16, 2600)
    } else {
      for (let i = 0; i < 5; i++)
        note(200 + Math.random() * 480, 3, 0.078, 'air', i * 0.21, 220 + r * 380, 0.45)
      if (zone === 'lanes' && r < 0.55) {
        for (let i = 0; i < 3; i++) {
          note(1760, 0.35, 0.04, 'sine', i * 0.42)
          note(800, 0.15, 0.17, 'air', i * 0.42)
        }
      } else if (zone === 'lanes') {
        for (let i = 0; i < 2; i++) {
          note(345, 0.22, 0.061, 'triangle', i * 0.29, 97)
          note(340, 0.21, 0.18, 'air', i * 0.29)
        }
      } else if (r < 0.38) {
        for (let i = 0; i < 3; i++) note(175 + i * 18, 0.42, 0.034, 'triangle', i * 0.19, 148, 0.08)
      }
    }
  }
  document.addEventListener('pointerdown', unlock)
  document.addEventListener('keydown', unlock)
  document.addEventListener('visibilitychange', mix)
  // Reuse the context unlocked on the first touch, including at automatic arrivals.
  function narrate(src) {
    if (!ctx || !s.sound || !s.volume) return
    const controller = new AbortController()
    let node, start
    const track = {
      get currentTime() {
        return node ? ctx.currentTime - start : 0
      },
      stop() {
        controller.abort()
        voices.delete(track)
        node?.stop()
      },
    }
    voices.add(track)
    fetch(new URL(src, import.meta.url), { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw Error()
        const buffer = await ctx.decodeAudioData(await response.arrayBuffer())
        if (controller.signal.aborted) return
        node = ctx.createBufferSource()
        node.buffer = buffer
        node.connect(master)
        node.onended = () => voices.delete(track)
        track.duration = buffer.duration
        start = ctx.currentTime
        node.start()
      })
      .catch(() => {
        track.error = true
        voices.delete(track)
      })
    return track
  }
  // games: the running context for sounds of its own, or null while there is none or he wants none (sand-sound.js).
  const tap = () => (ctx && s.sound && ctx.state === 'running' && !document.hidden ? { ctx, master, noise } : null)
  // The same for the score, which has a loudness of its own; duck: how much of it is left while somebody speaks.
  const music = () => (ctx && tuned() && ctx.state === 'running' && !document.hidden ? { ctx, out: tune } : null)
  const duck = (k) => void (k !== low && ((low = k), mix()))
  // The page goes for good inside another one, which may hold on to it for a while: no sound of it stays there.
  const end = () => {
    for (const v of voices) v.stop()
    for (const c of [ctx, spare]) c?.close().catch(() => {})
    ctx = spare = master = tune = noise = null
    asked = false
  }
  const it = { end, prepare, play, mix, update, narrate, tap, music, duck, speaking: () => voices.size > 0, playing: null }
  return it
}
